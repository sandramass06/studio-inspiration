import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createQuotaClient,createPhotoSessionClient} from '../quota-client-core.mjs';

const input={h:'#aabbcc',universe:'deco',rotationTenues:[0,1,2]};
test('quota requests retain the identifier after an uncertain response',async()=>{
 const ids=[];
 let next=0;
 const client=createQuotaClient(async (action,body)=>{
  if(action==='status')return {remaining:0};
  ids.push(body.requestId);
  if(ids.length===1)throw new Error('network');
  return {remaining:0,result:{palettes:[]}};
 },()=>String(++next));
 await assert.rejects(client.analyze(input),/network/);
 assert.equal(client.canRetry(input),true);
 assert.equal(await client.status(),0);
 await client.analyze(input);
 assert.equal(client.canRetry(input),false);
 await client.analyze(input);
 assert.deepEqual(ids,['1','1','2']);
});
test('validates the server counter and retains pending reservations',async()=>{
 let exhausted=false;
 const client=createQuotaClient(async action=>action==='status'?{remaining:4}:exhausted?{kind:'exhausted',remaining:0}:{kind:'pending'},()=> 'request');
 await assert.rejects(client.status(),/invalid_quota/);
 assert.equal((await client.analyze(input)).kind,'pending');
 assert.equal(client.canRetry(input),true);
 exhausted=true;
 assert.equal((await client.analyze(input)).kind,'exhausted');
 assert.equal(client.canRetry(input),false);
});

test('concurrent identical requests share one call and cannot override the request ID',async()=>{
 let calls=0;
 const client=createQuotaClient(async(action,body)=>{
  calls++;assert.equal(body.requestId,'generated');
  await new Promise(resolve=>setTimeout(resolve,10));
  return {remaining:2,result:{palettes:[]}};
 },()=> 'generated');
 const results=await Promise.all([client.analyze({...input,requestId:'override'}),client.analyze(input)]);
 assert.equal(calls,1);assert.deepEqual(results[0],results[1]);
});

test('one credit per imported photo, including concurrent color and rotation changes',async()=>{
 const actions=[];let remaining=2,confirmed=0,id=0;
 const client=createPhotoSessionClient(()=>String(++id));
 const request=async(action,body)=>{
  actions.push([action,body?.requestId]);
  if(action==='status')return {remaining,premium:false};
  if(action==='analyze')remaining--;
  return {remaining,result:{palettes:[]}};
 };
 const run=i=>client.analyze(i,{revision:client.revision(),owner:'A',request,confirm:()=>{confirmed++;return true;},onRemaining:()=>{}});
 await Promise.all([run(input),run({...input,h:'#123456'}),run({...input,rotationTenues:[1,1,2]})]);
 assert.equal(remaining,1);assert.equal(confirmed,1);
 assert.deepEqual(actions,[['status',undefined],['analyze','1'],['refine','1'],['refine','1']]);
 client.reset();await run(input);assert.equal(remaining,0);
 await run({...input,h:'#223344'});assert.equal(remaining,0);
 client.reset();await assert.rejects(run(input),/quota_exhausted/);
 assert.equal(confirmed,2);
});
test('failed response retries the same reservation and original payload; cancel does not debit',async()=>{
 let id=0,confirmations=0,attempts=0,allow=false;const bodies=[];
 const client=createPhotoSessionClient(()=>String(++id));
 const run=i=>client.analyze(i,{revision:client.revision(),owner:'A',confirm:()=>{confirmations++;return allow;},onRemaining:()=>{},request:async(action,body)=>{
  if(action==='status')return {remaining:attempts===0?1:0};
  if(action==='analyze'){bodies.push(body);if(++attempts===1)throw Error('network');}
  return {remaining:0,result:{palettes:[]}};
 }});
 await assert.rejects(run(input),/quota_cancelled/);assert.equal(attempts,0);
 allow=true;await assert.rejects(run(input),/network/);
 await run({...input,h:'#123456'});
 assert.equal(attempts,2);assert.equal(confirmations,2);assert.deepEqual(bodies[0],bodies[1]);
});
test('reset invalidates in-flight work and separates the next photo or user',async()=>{
 let release;let charges=0;
 const client=createPhotoSessionClient(()=>String(charges+1));
 const run=(owner,request)=>client.analyze(input,{revision:client.revision(),owner,request,confirm:()=>true,onRemaining:()=>{}});
 const old=run('A',async(action)=>{if(action==='status')return new Promise(resolve=>{release=resolve;});charges++;return {remaining:2,result:{palettes:[]}};});
 client.reset();release({remaining:3});await assert.rejects(old,/auth/);assert.equal(charges,0);
 const request=async(action)=>{if(action==='status')return {remaining:3};charges++;return {remaining:2,result:{palettes:[]}};};
 await run('A',request);await run('B',request);assert.equal(charges,2);
});
test('premium transition does not ask for a free credit or refine a nonexistent reservation',async()=>{
 const actions=[];const client=createPhotoSessionClient(()=>String(actions.length));
 const run=i=>client.analyze(i,{revision:client.revision(),owner:'A',confirm:()=>{throw Error('unexpected confirmation');},onRemaining:r=>assert.equal(r,null),request:async(action)=>{actions.push(action);return action==='status'?{premium:true,remaining:0}:{premium:true,result:{palettes:[]}};}});
 await run(input);await run({...input,h:'#112233'});assert.deepEqual(actions,['status','analyze','analyze']);
});
