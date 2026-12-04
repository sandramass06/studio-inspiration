// Reference state machine; server transaction must serialize per account.
export function quotaDecision(records,{id,fingerprint,premium=false}){
 if(typeof id!=='string'||!id||typeof fingerprint!=='string'||!fingerprint) return {kind:'invalid'};
 if(premium)return {kind:'premium'};
 const previous=records.find(r=>r.id===id);
 const used=records.filter(r=>r.status==='pending'||r.status==='completed').length;
 if(previous&&previous.fingerprint!==fingerprint)return {kind:'conflict'};
 if(previous?.status==='completed')return {kind:'replay',remaining:Math.max(0,3-used)};
 if(previous?.status==='pending')return {kind:'pending',remaining:Math.max(0,3-used)};
 if(used>=3)return {kind:'exhausted',remaining:0};
 return {kind:'reserve',remaining:2-used};
}
