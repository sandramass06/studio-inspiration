import Stripe from 'npm:stripe@17.7.0';
import {createClient} from 'npm:@supabase/supabase-js@2.49.4';
const stripeKey=Deno.env.get('STRIPE_SECRET_KEY');
const production=Deno.env.get('SUPABASE_URL')==='https://hhckfginbjmoaflfqsfx.supabase.co';
const stripe=production&&stripeKey?.startsWith('sk_live_')?new Stripe(stripeKey):null;
const origin='https://studio-inspiration.pages.dev';
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Content-Type':'application/json'};
const reply=(v:unknown,status=200)=>new Response(JSON.stringify(v),{status,headers});
Deno.serve(async req=>{
 if(req.headers.get('origin')!==origin)return reply({},403);
 if(req.method==='OPTIONS')return new Response(null,{headers});
 if(req.method!=='POST')return reply({},405);
 if(!stripe||Deno.env.get('STUDIO_SALES_ENABLED')!=='true')return reply({},503);
 try{
 const auth=req.headers.get('Authorization');if(!auth?.startsWith('Bearer '))return reply({},401);
 const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_ANON_KEY')!,{global:{headers:{Authorization:auth}}});
 const {data:{user},error}=await db.auth.getUser(auth.slice(7));if(error||!user?.email_confirmed_at)return reply({},401);
 const existing=await db.from('entitlements').select('active').eq('user_id',user.id).eq('product','studio-full').maybeSingle();
 if(existing.error)return reply({},503);if(existing.data?.active)return reply({error:'already_owned'},409);
 const priceId=Deno.env.get('STRIPE_PRICE_ID');if(!priceId)return reply({},503);
 const price=await stripe.prices.retrieve(priceId);if(!price.livemode||!price.active||price.currency!=='eur'||price.unit_amount!==1490||price.type!=='one_time')return reply({},503);
 const session=await stripe.checkout.sessions.create({mode:'payment',line_items:[{price:priceId,quantity:1}],customer_email:user.email,client_reference_id:user.id,metadata:{user_id:user.id,product:'studio-full'},payment_intent_data:{metadata:{user_id:user.id,product:'studio-full'}},success_url:origin+'/?payment=success',cancel_url:origin+'/?payment=cancel'});
 return reply({url:session.url});
 }catch{return reply({},503);}
});
