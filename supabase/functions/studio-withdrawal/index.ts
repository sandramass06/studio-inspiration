import {createClient} from 'npm:@supabase/supabase-js@2.49.4';
import {receiveWithdrawal} from './core.mjs';

const url=Deno.env.get('SUPABASE_URL')||'';
const production=url==='https://hhckfginbjmoaflfqsfx.supabase.co';
const test=url==='https://nnyxfabephnwuybadlwo.supabase.co';
const origin=production?'https://studio-inspiration.pages.dev':test?'https://integration-quota-isole.studio-inspiration-test.pages.dev':'';
const anon=Deno.env.get('SUPABASE_ANON_KEY')||'';
const admin=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||'';
const enabled=Deno.env.get('STUDIO_WITHDRAWAL_ENABLED')==='true';
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{
 'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info',
 'Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store','Vary':'Origin'
}});
Deno.serve(async req=>{
 if(!origin||req.headers.get('origin')!==origin)return reply({},403);
 if(req.method==='OPTIONS')return new Response(null,{headers:reply({}).headers});
 if(req.method!=='POST')return reply({},405);
 if(!enabled||!anon||!admin)return reply({error:'not_available'},503);
 const token=req.headers.get('Authorization')?.match(/^Bearer (\S+)$/)?.[1];
 if(!token)return reply({error:'auth_required'},401);
 try{
  const auth=createClient(url,anon,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:{user},error}=await auth.auth.getUser(token);
  if(error||!user?.email_confirmed_at||!user.email)return reply({error:'auth_required'},401);
  const raw=await req.text();if(raw.length>4000)return reply({error:'invalid_request'},400);
  let body;try{body=JSON.parse(raw);}catch{return reply({error:'invalid_request'},400);}
  const service=createClient(url,admin,{auth:{persistSession:false,autoRefreshToken:false}});
  const rpc=async(name:string,args:Record<string,unknown>)=>{const {data,error}=await service.rpc(name,args);if(error)throw Error('database');return data;};
  const db={
   orders:(u:string)=>rpc('studio_withdrawal_orders',{p_user:u}),
   request:(u:string,p:string,f:string,l:string,e:string)=>rpc('studio_withdrawal_request',{p_user:u,p_payment:p,p_first:f,p_last:l,p_email:e}),
   claim:(u:string,id:string)=>rpc('studio_withdrawal_claim_ack',{p_user:u,p_id:id}),
   finish:(u:string,id:string,t:string,o:string,m:string|null)=>rpc('studio_withdrawal_finish_ack',{p_user:u,p_id:id,p_token:t,p_outcome:o,p_provider:m})
  };
  const mail=async(r:{id:string,email:string},text:string)=>{
   // The test environment must never send a real email, even when enabled.
   if(!production)return {outcome:'review'};
   const key=Deno.env.get('STUDIO_WITHDRAWAL_BREVO_KEY');const sender=Deno.env.get('STUDIO_WITHDRAWAL_SENDER_EMAIL');
   if(!key||!sender||!/^\S+@\S+\.\S+$/.test(sender))return {outcome:'review'};
   try{
    const response=await fetch('https://api.brevo.com/v3/smtp/email',{
     method:'POST',headers:{'api-key':key,'Content-Type':'application/json','Accept':'application/json'},
     body:JSON.stringify({sender:{name:'Studio Inspiration',email:sender},to:[{email:r.email}],subject:'Studio Inspiration — Accusé de réception',textContent:text,headers:{idempotencyKey:r.id}}),
     signal:AbortSignal.timeout(7000)
    });
    if(!response.ok)return {outcome:response.status===429?'pending':'review'};
    const data=await response.json();return typeof data.messageId==='string'&&data.messageId.length<=500&&data.messageId.length>0?{outcome:'sent',provider:data.messageId}:{outcome:'review'};
   }catch{return {outcome:'review'};}
  };
  const result=await receiveWithdrawal({user,body,db,mail});
  return reply(result.body,result.status);
 }catch{return reply({error:'unavailable'},503);}
});
