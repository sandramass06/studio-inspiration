export function createQuotaClient(request, makeId = () => crypto.randomUUID()) {
 const pending = new Map();
 const inflight = new Map();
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
   if(inflight.has(key))return inflight.get(key);
   const task=(async()=>{
   const requestId = pending.get(key) ?? makeId();
   pending.set(key,requestId);
   const data = await request('analyze',{...input,requestId});
   if (data?.kind === 'exhausted' && data.remaining === 0) {
    pending.delete(key);
    return data;
   }
   if (data?.kind === 'pending') return data;
   if(data?.premium===true && Array.isArray(data.result?.palettes)){pending.delete(key);return data;}
   if (!validRemaining(data?.remaining) || !Array.isArray(data.result?.palettes)) throw new Error('invalid_quota_result');
   pending.delete(key);
   return data;
   })();
   inflight.set(key,task);
   try{return await task;}finally{if(inflight.get(key)===task)inflight.delete(key);}
  }
 };
}

function validRemaining(value) {
 return Number.isInteger(value) && value >= 0 && value <= 3;
}

// One server reservation per imported photo; later selections refine that reservation.
export function createPhotoSessionClient(makeId = () => crypto.randomUUID()) {
 let generation=0, photo=null;
 const guard=revision=>{if(revision!==generation)throw Error('auth');};
 return {
  revision:()=>generation,
  reset(){generation++;photo=null;},
  async analyze(input,{revision,owner,request,confirm,onRemaining}){
   guard(revision);
   if(!photo||photo.owner!==owner||photo.initial.universe!==input.universe){
    photo={owner,id:makeId(),initial:{h:input.h,universe:input.universe,rotationTenues:[...input.rotationTenues]},attempted:false,ready:false,task:null};
   }
   const p=photo;
   const check=()=>{guard(revision);if(photo!==p)throw Error('auth');};
   const validResult=outcome=>Array.isArray(outcome?.result?.palettes);
   const send=async(action,body)=>{check();const result=await request(action,body);check();return result;};
   if(!p.ready){
    if(!p.task)p.task=(async()=>{
     const status=await send('status');
     if(!validRemaining(status?.remaining))throw Error('invalid_quota');
     onRemaining(status.premium===true?null:status.remaining);
     if(!p.attempted&&status.premium!==true){
      if(status.remaining===0)throw Error('quota_exhausted');
      if(!confirm('Cette photo utilise une analyse gratuite. Les changements de couleur sont inclus. Continuer ?'))throw Error('quota_cancelled');
     }
     p.attempted=true;
     const outcome=await send('analyze',{...p.initial,requestId:p.id});
     if(outcome?.kind==='pending')throw Error('quota_pending');
     if(outcome?.kind==='exhausted'){onRemaining(0);throw Error('quota_exhausted');}
     if(!validResult(outcome)||(!outcome.premium&&!validRemaining(outcome.remaining)))throw Error('invalid_quota_result');
     p.ready=true;p.premium=outcome.premium===true;p.result=outcome.result;
     onRemaining(p.premium?null:outcome.remaining);
    })();
    const task=p.task;
    try{await task;}finally{if(p.task===task)p.task=null;}
   }
   check();
   if(JSON.stringify(input)===JSON.stringify(p.initial))return p.result;
   if(p.premium){
    const outcome=await send('analyze',{...input,requestId:makeId()});
    if(!outcome?.premium||!validResult(outcome))throw Error('access_changed');
    onRemaining(null);return outcome.result;
   }
   const outcome=await send('refine',{...input,requestId:p.id});
   if(!validResult(outcome)||!validRemaining(outcome.remaining))throw Error('invalid_quota_result');
   onRemaining(outcome.remaining);return outcome.result;
  }
 };
}
