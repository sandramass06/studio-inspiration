import Stripe from 'npm:stripe@17.7.0';
import {createClient} from 'npm:@supabase/supabase-js@2.49.4';

const stripeKey=Deno.env.get('STRIPE_SECRET_KEY');
const production=Deno.env.get('SUPABASE_URL')==='https://hhckfginbjmoaflfqsfx.supabase.co';
const stripe=production&&stripeKey?.startsWith('sk_live_')?new Stripe(stripeKey):null;
const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const priceId=Deno.env.get('STRIPE_PRICE_ID');
const signingSecret=Deno.env.get('STRIPE_WEBHOOK_SECRET');

Deno.serve(async req=>{
 if(req.method!=='POST')return new Response('',{status:405});
 if(!stripe||!priceId||!signingSecret)return new Response('unavailable',{status:503});

 let event:Stripe.Event;
 try{
  event=await stripe.webhooks.constructEventAsync(
   await req.text(),req.headers.get('stripe-signature')||'',signingSecret,undefined,Stripe.createSubtleCryptoProvider()
  );
 }catch{return new Response('',{status:400});}
 if(event.livemode!==true)return new Response('ignored');

 try{
  if(event.type==='charge.refunded'){
   const charge=event.data.object;
   if(charge.livemode!==true||!charge.paid||!charge.captured
      ||typeof charge.payment_intent!=='string'||charge.amount!==1490||charge.currency!=='eur'||charge.amount_refunded<=0)return new Response('ignored');
   const intent=await stripe.paymentIntents.retrieve(charge.payment_intent);
   if(intent.livemode!==true||intent.latest_charge!==charge.id){
    return new Response('ignored');
   }
   const {error}=await db.rpc('studio_apply_stripe_event',{
    p_event_id:event.id,p_kind:'refund',p_payment_id:intent.id,p_charge_id:charge.id,
    p_currency:charge.currency,p_amount:charge.amount,p_refunded:charge.amount_refunded,
    p_product_verified:intent.metadata?.product==='studio-full'
   });
   if(error)throw error;
  }else if(event.type==='checkout.session.completed'||event.type==='checkout.session.async_payment_succeeded'){
   const session=event.data.object;
   const userId=session.metadata?.user_id;
   if(session.livemode!==true||session.amount_total!==1490||session.currency!=='eur'||session.payment_status!=='paid'||session.mode!=='payment'
      ||session.metadata?.product!=='studio-full'||!userId||session.client_reference_id!==userId
      ||typeof session.payment_intent!=='string')return new Response('ignored');
   const items=await stripe.checkout.sessions.listLineItems(session.id);
   if(items.has_more||items.data.length!==1||items.data[0].price?.id!==priceId||items.data[0].quantity!==1){
    return new Response('ignored');
   }
   const intent=await stripe.paymentIntents.retrieve(session.payment_intent,{expand:['latest_charge']});
   const charge=intent.latest_charge;
   if(intent.livemode!==true||intent.status!=='succeeded'||intent.metadata?.product!=='studio-full'
      ||intent.metadata.user_id!==userId||intent.amount_received!==session.amount_total||intent.currency!==session.currency
      ||!charge||typeof charge==='string'||charge.livemode!==true||!charge.paid||!charge.captured
      ||charge.payment_intent!==intent.id||charge.amount!==intent.amount_received||charge.currency!==session.currency){
    return new Response('ignored');
   }
   const {error}=await db.rpc('studio_apply_stripe_event',{
    p_event_id:event.id,p_kind:'paid',p_payment_id:intent.id,p_charge_id:charge.id,
    p_currency:charge.currency,p_amount:charge.amount,p_refunded:charge.amount_refunded,
    p_user_id:userId,p_started_at:intent.created,p_product_verified:true
   });
   if(error)throw error;
  }
  return new Response('ok');
 }catch{return new Response('retry',{status:500});}
});
