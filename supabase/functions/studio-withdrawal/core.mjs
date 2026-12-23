export function parseAction(body){
 if(!body||typeof body!=='object'||Array.isArray(body))return null;
 if(body.action==='orders')return {action:'orders'};
 if(body.action!=='request'||body.confirmed!==true||typeof body.paymentId!=='string'||!/^pi_[a-zA-Z0-9_]{1,180}$/.test(body.paymentId))return null;
 const name=k=>typeof body[k]==='string'&&body[k].trim().length>=1&&body[k].trim().length<=100&&!/[\x00-\x1f\x7f-\x9f]/.test(body[k])?body[k].trim():null;
 const firstName=name('firstName'),lastName=name('lastName');
 return firstName&&lastName?{action:'request',paymentId:body.paymentId,firstName,lastName}:null;
}
export function receiptText(r){
 return [
  'Studio Inspiration — Accusé de réception de rétractation',
  'Nous avons reçu votre déclaration de rétractation du contrat indiqué ci-dessous.',
  'Référence de la demande : '+r.id,'Contrat Studio Inspiration+ : '+r.payment_id,
  'Nom et prénom : '+r.last_name+' '+r.first_name,'Adresse électronique : '+r.email,
  'Date et heure de réception (UTC) : '+new Date(r.submitted_at).toISOString(),
  'Déclaration : je vous notifie ma décision de me rétracter de ce contrat.',
  'La réception est enregistrée. Ce message ne confirme pas un remboursement déjà effectué.'
 ].join('\n');
}
export async function receiveWithdrawal({user,body,db,mail}){
 if(!user?.id||!user.email_confirmed_at||typeof user.email!=='string')return {status:401,body:{error:'auth_required'}};
 const a=parseAction(body);if(!a)return {status:400,body:{error:'invalid_request'}};
 if(a.action==='orders')return {status:200,body:{orders:await db.orders(user.id),email:user.email}};
 const r=await db.request(user.id,a.paymentId,a.firstName,a.lastName,user.email);
 if(!r)return {status:404,body:{error:'order_not_found'}};
 const receipt=receiptText(r);
 let state=r.ack_state;
 if(state!=='sent'&&state!=='review'){
  const token=await db.claim(user.id,r.id);
  if(token){
   let result;
   try{result=await mail(r,receipt);}catch{result={outcome:'review'};}
   try{state=await db.finish(user.id,r.id,token,result.outcome,result.provider??null)||'review';}
   catch{state='review';}
  }else{
   // Refresh the immutable record only; never send without the claim.
   try{ const latest=await db.request(user.id,a.paymentId,a.firstName,a.lastName,user.email);state=latest?.ack_state??'review';}catch{state='review';}
  }
 }
 return {status:200,body:{id:r.id,submittedAt:r.submitted_at,receipt,ackState:state}};
}
