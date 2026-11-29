// Server-side adapter; dependencies must authenticate and validate before invoking.
export async function analyzeWithQuota({user,requestId,fingerprint,payload},{isPremium,reserve,finish,analyze,validateResult}){
 if(!user?.id||!user.email_confirmed_at)return {status:403,kind:'unconfirmed'};
 if(!/^[0-9a-f]{64}$/.test(fingerprint)||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(requestId))return {status:400,kind:'invalid'};
 if(await isPremium(user.id)){
  const result=await analyze(payload);
  if(!validateResult(result))throw Error('invalid analysis');
  return {status:200,result,premium:true};
 }
 const decision=await reserve(user.id,requestId,fingerprint);
 if(decision.kind==='replay')return {status:200,result:decision.result,remaining:decision.remaining};
 if(decision.kind!=='reserve')return {status:decision.kind==='exhausted'?429:409,kind:decision.kind,remaining:decision.remaining};
 let result;
 try{result=await analyze(payload);if(!validateResult(result))throw Error('invalid analysis');}
 catch(e){await finish(user.id,requestId,decision.attempt,null);throw e;}
 if(!await finish(user.id,requestId,decision.attempt,result))return {status:409,kind:'reservation_lost'};
 return {status:200,result,remaining:decision.remaining};
}
