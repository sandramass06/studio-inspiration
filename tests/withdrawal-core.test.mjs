import test from 'node:test';import assert from 'node:assert/strict';
import {parseAction,receiptText,receiveWithdrawal} from '../supabase/functions/studio-withdrawal/core.mjs';
let body={action:'request',paymentId:'pi_owned',firstName:' Élodie ',lastName:' D’Or ',confirmed:true};
const user={id:'account-a',email:'buyer@example.invalid',email_confirmed_at:'2026-12-01'};
const sample={id:'proof-id',payment_id:'pi_owned',first_name:'Élodie',last_name:'D’Or',email:user.email,submitted_at:'2026-12-22T09:00:12Z',ack_state:'pending'};
const setup=(outcome='sent')=>{let row=null,claim=false,calls=0;const db={
 orders:async u=>u===user.id?[{payment_id:'pi_owned'}]:[],
 request:async(u,p)=>{if(u!==user.id||p!=='pi_owned')return null;return {...(row??= {...sample})};},
 claim:async()=>{if(claim||row.ack_state!=='pending')return null;claim=true;row.ack_state='sending';return 'token';},
 finish:async(u,i,t,o)=>{assert.equal(t,'token');row.ack_state=o;claim=false;return o;}
 };const mail=async()=>{calls++;return {outcome,provider:'message-id'};};return {db,mail,calls:()=>calls,row:()=>row};};
for(const [label,invalid] of [['no confirmation',{...body,confirmed:false}],['no name',{...body,firstName:' '}],['control character',{...body,lastName:'Name\nB'}],['bad payment id',{...body,paymentId:'other-id'}],['oversized name',{...body,firstName:'a'.repeat(101)}],['unknown action',{action:'refund'}],['array',[]],['no body',null]])test('reject '+label,()=>assert.equal(parseAction(invalid),null));
test('trim names',()=>assert.deepEqual(parseAction(body),{action:'request',paymentId:'pi_owned',firstName:'Élodie',lastName:'D’Or'}));
test('immutable receipt includes date and statement and no promise of refund',()=>{let t=receiptText(sample);for(let v of ['2026-12-22T09:00:12.000Z','proof-id','pi_owned','Élodie','D’Or','buyer@example.invalid','ne confirme pas un remboursement'])assert.ok(t.includes(v));});
test('unauthenticated requests rejected',async()=>assert.equal((await receiveWithdrawal({user:null,body,...setup()})).status,401));
test('unverified email rejected',async()=>assert.equal((await receiveWithdrawal({user:{...user,email_confirmed_at:null},body,...setup()})).status,401));
test('list returns only owned contracts',async()=>assert.deepEqual((await receiveWithdrawal({user,body:{action:'orders'},...setup()})).body.orders,[{payment_id:'pi_owned'}]));
test('cross account returns not found and no mail',async()=>{const s=setup();assert.equal((await receiveWithdrawal({user:{...user,id:'other'},body,...s})).status,404);assert.equal(s.calls(),0);});
test('request and replay send once',async()=>{const s=setup();const a=await receiveWithdrawal({user,body,...s});const b=await receiveWithdrawal({user,body,...s});assert.equal(a.body.ackState,'sent');assert.deepEqual(a.body,b.body);assert.equal(s.calls(),1);});
test('concurrent requests only one mail',async()=>{const s=setup();await Promise.all([receiveWithdrawal({user,body,...s}),receiveWithdrawal({user,body,...s})]);assert.equal(s.calls(),1);});
test('ambiguous delivery does not claim sent',async()=>{const s=setup('review');const r=await receiveWithdrawal({user,body,...s});assert.equal(r.body.ackState,'review');assert.ok(r.body.receipt);await receiveWithdrawal({user,body,...s});assert.equal(s.calls(),1);});
test('explicit rejection permits retry, preserves receipt',async()=>{const s=setup('pending');const a=await receiveWithdrawal({user,body,...s});const b=await receiveWithdrawal({user,body,...s});assert.deepEqual(a.body,b.body);assert.equal(s.calls(),2);});
test('mail throw still returns recorded receipt',async()=>{const s=setup();const r=await receiveWithdrawal({user,body,db:s.db,mail:async()=>{throw Error('timeout')}});assert.equal(r.body.ackState,'review');assert.ok(r.body.receipt);});
test('database finish failure does not falsely claim sent',async()=>{const s=setup();s.db.finish=async()=>{throw Error('db failure');};const r=await receiveWithdrawal({user,body,...s});assert.equal(r.body.ackState,'review');assert.ok(r.body.receipt);});
