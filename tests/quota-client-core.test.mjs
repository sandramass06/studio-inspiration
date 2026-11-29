import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createQuotaClient} from '../quota-client-core.mjs';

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
