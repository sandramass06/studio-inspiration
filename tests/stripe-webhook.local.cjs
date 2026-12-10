// Run with the pinned Stripe SDK available through NODE_PATH. Stripe API and
// Supabase are replaced by local fixtures. Signature verification uses the SDK.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {randomUUID}=require('node:crypto');
const {stripTypeScriptTypes}=require('node:module');
const StripeSDK=require('stripe');

const configuration={
 STRIPE_SECRET_KEY:'sk_test_'+randomUUID(),
 STRIPE_WEBHOOK_SECRET:'whsec_'+randomUUID(),
 STRIPE_PRICE_ID:'price_fixture'
};
const sdk=new StripeSDK(configuration.STRIPE_SECRET_KEY);
const userId='00000000-0000-0000-0000-000000000001';
const metadata={user_id:userId,product:'studio-full'};
const session={id:'cs_test_fixture',livemode:false,payment_status:'paid',mode:'payment',
 metadata,client_reference_id:userId,payment_intent:'pi_fixture',amount_total:1500,currency:'eur'};
const charge={id:'ch_fixture',livemode:false,paid:true,captured:true,
 payment_intent:'pi_fixture',amount:1500,amount_refunded:0,currency:'eur'};
let intent={id:'pi_fixture',livemode:false,status:'succeeded',metadata,
 amount_received:1500,currency:'eur',latest_charge:charge,created:1796140799};
let items={data:[{price:{id:configuration.STRIPE_PRICE_ID},quantity:1}],has_more:false};
let checkoutParams;
let rpcError=false;
const received=[];
class Stripe {
 constructor(){
  this.webhooks=sdk.webhooks;
  this.checkout={sessions:{
   listLineItems:async()=>items,
   create:async params=>{checkoutParams=params;return {url:'https://checkout.stripe.com/c/pay/cs_test_fixture'};}
  }};
  this.paymentIntents={retrieve:async(id,options)=>{
   assert.equal(id,intent.id);
   return options?.expand?intent:{...intent,latest_charge:charge.id};
  }};
 }
 static createSubtleCryptoProvider(){return StripeSDK.createSubtleCryptoProvider();}
}
function createClient(){
 return {
  auth:{getUser:async()=>({data:{user:{id:userId,email_confirmed_at:'fixture'}}})},
  from:()=>{const query={select:()=>query,eq:()=>query,maybeSingle:async()=>({data:null})};return query;},
  rpc:async(name,params)=>{
   assert.equal(name,'studio_apply_stripe_event');
   received.push(params);
   return {error:rpcError?new Error('fixture'):null};
  }
 };
}
function load(name,env=configuration){
 const source=fs.readFileSync('supabase/functions/'+name+'/index.ts','utf8').replace(/^import .*;\n/gm,'');
 let handler;
 new Function('Stripe','createClient','Deno',stripTypeScriptTypes(source))(
  Stripe,createClient,{env:{get:key=>env[key]},serve:callback=>handler=callback});
 return handler;
}
const send=async(handler,type,object,{id='evt_fixture',live=false,badSignature=false}={})=>{
 const payload=JSON.stringify({id,type,livemode:live,data:{object}});
 const signature=sdk.webhooks.generateTestHeaderString({payload,secret:configuration.STRIPE_WEBHOOK_SECRET});
 return handler(new Request('http://localhost/webhook',{method:'POST',
  headers:{'stripe-signature':badSignature?'invalid':signature},body:payload}));
};

(async()=>{
 const checkout=load('checkout');
 const checkoutResponse=await checkout(new Request('http://localhost/checkout',{method:'POST',headers:{
  Origin:'https://studio-inspiration-test.pages.dev',Authorization:'Bearer fixture'
 }}));
 assert.equal(checkoutResponse.status,200);
 assert.deepEqual(checkoutParams.metadata,metadata);
 assert.deepEqual(checkoutParams.payment_intent_data.metadata,metadata);

 const webhook=load('stripe-webhook');
 const completed='checkout.session.completed';
 assert.equal((await send(webhook,completed,session,{badSignature:true})).status,400);
 assert.equal((await send(load('stripe-webhook',{}),completed,session)).status,503);
 assert.equal(await (await send(webhook,completed,session,{live:true})).text(),'ignored');
 assert.equal(await (await send(webhook,completed,{...session,payment_status:'unpaid'})).text(),'ignored');
 assert.equal(await (await send(webhook,'checkout.session.async_payment_failed',session)).text(),'ok');
 items.has_more=true;
 assert.equal(await (await send(webhook,completed,session)).text(),'ignored');
 items.has_more=false;
 assert.equal(received.length,0);

 for(const type of [completed,'checkout.session.async_payment_succeeded']){
  assert.equal((await send(webhook,type,session)).status,200);
  assert.deepEqual(received.at(-1),{
   p_event_id:'evt_fixture',p_kind:'paid',p_payment_id:'pi_fixture',p_charge_id:'ch_fixture',
   p_currency:'eur',p_amount:1500,p_refunded:0,p_user_id:userId,p_started_at:intent.created
  });
 }
 for(const amount of [1200,400,1500]){
  assert.equal((await send(webhook,'charge.refunded',{...charge,amount_refunded:amount},
   {id:'evt_refund_'+amount})).status,200);
  assert.equal(received.at(-1).p_kind,'refund');
  assert.equal(received.at(-1).p_refunded,amount);
  assert.equal(received.at(-1).p_product_verified,true);
 }
 intent={...intent,metadata:{}};
 assert.equal((await send(webhook,'charge.refunded',{...charge,amount_refunded:1500})).status,200);
 assert.equal(received.at(-1).p_product_verified,false);
 intent={...intent,metadata,latest_charge:{...charge,amount_refunded:1500}};
 assert.equal((await send(webhook,completed,session)).status,200);
 assert.equal(received.at(-1).p_refunded,1500);
 rpcError=true;
 assert.equal((await send(webhook,completed,session)).status,500);
 console.log('Stripe SDK signatures, Checkout metadata, paid/refund routing and transactional retry passed locally.');
})().catch(err=>{console.error(err);process.exitCode=1;});
