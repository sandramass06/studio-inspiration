import test from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
// Execute the actual Edge entrypoint with a Deno runtime double and fake HTTP.
// No request leaves this process, no actual account or key is used.
test('Edge integration: premium-only never consumes free credits; legacy free flow remains valid',async()=>{
 const testVariant=Boolean(process.env.STUDIO_EDGE_TEST_FILE);
 const project=testVariant?'https://nnyxfabephnwuybadlwo.supabase.co':'https://hhckfginbjmoaflfqsfx.supabase.co';
 const origin=testVariant?'https://integration-quota-isole.studio-inspiration-test.pages.dev':'https://studio-inspiration.pages.dev';
 let handler,premium=false,remaining=3,reserves=0,finishes=0,calls=0;
 globalThis.Deno={env:{get:k=>({SUPABASE_URL:project,SUPABASE_ANON_KEY:'test-public',SUPABASE_SERVICE_ROLE_KEY:'test-private'})[k]},serve:fn=>{handler=fn;}};
 globalThis.fetch=async(url,options)=>{
  calls++;const u=new URL(url);assert.equal(u.origin,project);
  let result,status=200;
  if(u.pathname==='/auth/v1/user'){
   if(options.headers.Authorization!=='Bearer fixture'){status=401;result={};}
   else result={id:'synthetic-user',email_confirmed_at:'confirmed'};
  }else if(u.pathname==='/rest/v1/entitlements'){
   assert.equal(u.searchParams.get('user_id'),'eq.synthetic-user');
   result=premium?[{product:'studio-full'}]:[];
  }else if(u.pathname.endsWith('/studio_quota_status'))result=remaining;
  else if(u.pathname.endsWith('/studio_quota_reserve')){
   const body=JSON.parse(options.body);assert.equal(body.p_user,'synthetic-user');
   reserves++;remaining--;result={kind:'reserve',remaining,attempt:1};
  }else if(u.pathname.endsWith('/studio_quota_finish')){
   const body=JSON.parse(options.body);assert.equal(body.p_user,'synthetic-user');
   assert.equal(body.p_result.palettes.length,3);finishes++;result=true;
  }else assert.fail('Unexpected outbound request: '+u.pathname);
  return new Response(JSON.stringify(result),{status,headers:{'Content-Type':'application/json'}});
 };
 await import(testVariant?pathToFileURL(resolve(process.env.STUDIO_EDGE_TEST_FILE)).href:new URL('../supabase/functions/studio-quota-analysis/index.ts',import.meta.url));
 assert.equal(typeof handler,'function');
 const payload={requestId:'00000000-0000-4000-8000-000000000001',h:'#aabbcc',universe:'mode',rotationTenues:[0,1,2]};
 const call=async(body,auth='Bearer fixture',requestOrigin=origin)=>{
  const reply=await handler(new Request('https://fixture.invalid',{method:'POST',headers:{Origin:requestOrigin,'Content-Type':'application/json',...(auth?{Authorization:auth}:{})},body:JSON.stringify(body)}));
  return {status:reply.status,body:await reply.json().catch(()=>null)};
 };
 assert.equal((await call({action:'analyze_premium',...payload},null)).status,401);assert.equal(calls,0);
 assert.equal((await call({action:'analyze_premium',...payload},'Bearer fixture','https://foreign.invalid')).status,403);assert.equal(calls,0);
 assert.equal((await call({action:'analyze_premium',...payload},'Bearer bad')).status,401);
 const denied=await call({action:'analyze_premium',...payload,premium:true});
 assert.deepEqual(denied,{status:409,body:{status:409,kind:'access_changed',premium:false}});
 assert.equal(reserves,0);assert.equal(finishes,0);assert.equal(remaining,3);
 premium=true;
 for(const universe of ['mode','deco','beaute','bijoux']){
  const paid=await call({action:'analyze_premium',...payload,universe});
  assert.equal(paid.status,200);assert.equal(paid.body.premium,true);assert.equal(paid.body.result.palettes.length,3);
 }
 assert.equal(reserves,0);assert.equal(finishes,0);assert.equal(remaining,3);
 premium=false;
 const free=await call({action:'analyze',...payload});
 assert.equal(free.status,200);assert.equal(free.body.remaining,2);
 assert.equal(reserves,1);assert.equal(finishes,1);
 const info=await call({action:'status'});assert.deepEqual(info.body,{remaining:2,premium:false});
});
