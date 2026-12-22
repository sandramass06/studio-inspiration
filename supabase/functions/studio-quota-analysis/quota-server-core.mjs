// The caller supplies a user verified by the server and a server-side entitlement check.
export async function analyzeWithQuota({user,requestId,payload,premiumOnly=false},{isPremium,reserve,finish,analyze,validateResult}){
 if(!user?.id||!user.email_confirmed_at)return {status:403,kind:'unconfirmed'};
 if(typeof requestId!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(requestId))return {status:400,kind:'invalid'};
 const {h,universe,rotationTenues}=payload??{};
 if(typeof h!=='string'||!/^#[0-9a-f]{6}$/i.test(h)||!['mode','deco','beaute','bijoux'].includes(universe)||
    !Array.isArray(rotationTenues)||rotationTenues.length!==3||![...rotationTenues].every(n=>Number.isInteger(n)&&n>=0&&n<3)){
  return {status:400,kind:'invalid'};
 }
 const input={h:h.toLowerCase(),universe,rotationTenues:[...rotationTenues]};
 const bytes=new TextEncoder().encode(JSON.stringify(input));
 const digest=await crypto.subtle.digest('SHA-256',bytes);
 const fingerprint=Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('');
 if(await isPremium(user.id)){
  const result=await analyze(input);
  if(!validateResult(result))throw Error('invalid analysis');
  return {status:200,result,premium:true};
 }
 // The premium-only operation must NEVER consume a free analysis.
 // Only the verified server-side entitlement grants premium access.
 if(premiumOnly)return {status:409,kind:'access_changed',premium:false};
 const decision=await reserve(user.id,requestId,fingerprint);
 if(decision.kind==='replay')return {status:200,result:decision.result,remaining:decision.remaining};
 if(decision.kind!=='reserve')return {status:decision.kind==='exhausted'?429:409,kind:decision.kind,remaining:decision.remaining};
 let result;
 try{result=await analyze(input);if(!validateResult(result))throw Error('invalid analysis');}
 catch(e){await finish(user.id,requestId,decision.attempt,null);throw e;}
 if(!await finish(user.id,requestId,decision.attempt,result))return {status:409,kind:'reservation_lost'};
 return {status:200,result,remaining:decision.remaining};
}
