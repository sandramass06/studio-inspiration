export function createQuotaClient(request, makeId = () => crypto.randomUUID()) {
 const pending = new Map();
 const inputKey = input => JSON.stringify([input.h,input.universe,input.rotationTenues]);
 return {
  async status() {
   const data = await request('status');
   if (!validRemaining(data?.remaining)) throw new Error('invalid_quota');
   return data.remaining;
  },
  canRetry(input) { return pending.has(inputKey(input)); },
  async analyze(input) {
   const key = inputKey(input);
   const requestId = pending.get(key) ?? makeId();
   pending.set(key,requestId);
   const data = await request('analyze',{requestId,...input});
   if (data?.kind === 'exhausted' && data.remaining === 0) {
    pending.delete(key);
    return data;
   }
   if (data?.kind === 'pending') return data;
   if (!validRemaining(data?.remaining) || !Array.isArray(data.result?.palettes)) throw new Error('invalid_quota_result');
   pending.delete(key);
   return data;
  }
 };
}

function validRemaining(value) {
 return Number.isInteger(value) && value >= 0 && value <= 3;
}
