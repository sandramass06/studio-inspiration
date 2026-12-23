import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeWithQuota} from '../quota-server-core.mjs';
import {quotaDecision} from '../quota-core.mjs';

const request = {
  user: {id:'alice', email_confirmed_at:'2026-11-29'},
  requestId: '00000000-0000-4000-8000-000000000001',
  payload: {h:'#AABBCC', universe:'mode', rotationTenues:[0,1,2]}
};

function fixture() {
  const accounts = new Map();
  const dependencies = {
    isPremium: async id => id === 'premium',
    reserve: async (userId, id, fingerprint) => {
      const records = accounts.get(userId) ?? new Map();
      accounts.set(userId, records);
      const decision = quotaDecision([...records.values()], {id, fingerprint});
      if (decision.kind === 'replay') return {...decision, result:records.get(id).result};
      if (decision.kind !== 'reserve') return decision;
      const attempt = (records.get(id)?.attempt ?? 0) + 1;
      records.set(id, {id, fingerprint, attempt, status:'pending'});
      return {...decision, attempt};
    },
    finish: async (userId, id, attempt, result) => {
      const row = accounts.get(userId).get(id);
      if (row.attempt !== attempt || row.status !== 'pending') return false;
      Object.assign(row, {result, status:result ? 'completed' : 'failed'});
      return true;
    },
    analyze: async input => ({color:input.h}),
    validateResult: result => Boolean(result?.color)
  };
  return {accounts, dependencies};
}

test('validates the account and payload before touching quota', async () => {
  const {accounts, dependencies} = fixture();
  assert.equal((await analyzeWithQuota({...request,user:{id:'alice'}},dependencies)).status,403);
  assert.equal((await analyzeWithQuota({...request,payload:{...request.payload,rotationTenues:[0,1,3]}},dependencies)).status,400);
  assert.equal(accounts.size,0);
});

test('derives the fingerprint from canonical analysis input and replays safely', async () => {
  const {dependencies} = fixture();
  const first = await analyzeWithQuota(request, dependencies);
  const replay = await analyzeWithQuota({...request,payload:{rotationTenues:[0,1,2],universe:'mode',h:'#aabbcc'}}, dependencies);
  assert.deepEqual(replay,first);
  const conflict = await analyzeWithQuota({...request,payload:{...request.payload,universe:'deco'}}, dependencies);
  assert.equal(conflict.kind,'conflict');
});

test('three concurrent successes per account, with separate premium access', async () => {
  const {accounts, dependencies} = fixture();
  const results = await Promise.all([1,2,3,4].map(n => analyzeWithQuota({
    ...request, requestId:request.requestId.slice(0,-1)+n
  }, dependencies)));
  assert.deepEqual(results.map(result=>result.status).sort(),[200,200,200,429]);
  const second = await analyzeWithQuota({...request,user:{...request.user,id:'bob'}},dependencies);
  assert.equal(second.remaining,2);
  const premium = await analyzeWithQuota({...request,user:{...request.user,id:'premium'}},dependencies);
  assert.equal(premium.premium,true);
  assert.equal(accounts.has('premium'),false);
});

test('invalid result releases the reservation and a lost attempt returns no result', async () => {
  const {dependencies} = fixture();
  await assert.rejects(analyzeWithQuota(request,{...dependencies,analyze:async()=>null}),/invalid analysis/);
  assert.equal((await analyzeWithQuota(request,dependencies)).status,200);
  const next = {...request,requestId:request.requestId.slice(0,-1)+'2'};
  assert.deepEqual(await analyzeWithQuota(next,{...dependencies,finish:async()=>false}),{status:409,kind:'reservation_lost'});
});

test('premium-only requests never reserve free credits after entitlement expires', async () => {
  const {accounts, dependencies} = fixture();
  let called=0;
  const guarded={...dependencies,
    reserve:async()=>{called++;assert.fail('unexpected free reservation');},
    finish:async()=>assert.fail('unexpected free completion'),
    analyze:async()=>{called++;assert.fail('unexpected analysis');}
  };
  assert.deepEqual(await analyzeWithQuota({...request,premiumOnly:true},guarded),
    {status:409,kind:'access_changed',premium:false});
  assert.equal(called,0);
  assert.equal(accounts.size,0);
  // A normal free request still consumes exactly one credit after explicit consent.
  assert.equal((await analyzeWithQuota(request,dependencies)).remaining,2);
});

test('premium-only requests require a valid authenticated user and full payload',async()=>{
  const {accounts,dependencies}=fixture();
  const paid={...request,premiumOnly:true,user:{...request.user,id:'premium'}};
  assert.equal((await analyzeWithQuota(paid,dependencies)).premium,true);
  assert.equal(accounts.size,0);
  assert.equal((await analyzeWithQuota({...paid,user:{id:'premium'}},dependencies)).status,403);
  assert.equal((await analyzeWithQuota({...paid,payload:{...paid.payload,h:'#zzzzzz'}},dependencies)).status,400);
  assert.equal(accounts.size,0);
});
