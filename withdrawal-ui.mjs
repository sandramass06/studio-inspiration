export function mountWithdrawal({request,supportEmail}){
 const footer=document.querySelector('.site-footer');if(!footer)return;
 const e=(tag,text)=>{const x=document.createElement(tag);if(text)x.textContent=text;return x;};
 const link=e('a','Renoncer à un contrat');link.href='#retractation';link.style.cssText='display:block;margin:10px auto;text-decoration:underline;color:inherit';
 const section=e('section');section.id='retractation';section.className='home-section';section.hidden=true;
 const heading=e('h2','Rétractation');heading.tabIndex=-1;
 const description=e('p','Identifiez la commande concernée, puis confirmez votre décision. Aucun frais pour envoyer la demande.');
 const status=e('p');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const content=e('div'),load=e('button','Afficher mes commandes');load.type='button';load.className='cta';
 const authLink=e('a','Me connecter à mon compte');authLink.href='#compte';
 const contact=e('p');
 if(supportEmail&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supportEmail)){
  contact.append(document.createTextNode('Si vous ne retrouvez pas votre commande ou votre accès, contactez-nous : '));
  const mail=e('a',supportEmail);mail.href='mailto:'+supportEmail;contact.append(mail);
 }
 section.append(heading,description,load,status,content,contact);
 footer.before(section);footer.append(link);
 let epoch=0,downloadUrl=null;
 const clear=()=>{epoch++;content.replaceChildren();status.textContent='';if(downloadUrl)URL.revokeObjectURL(downloadUrl);downloadUrl=null;load.disabled=false;};
 const reset=()=>{clear();section.hidden=true;};
 const open=()=>{section.hidden=false;heading.focus();section.scrollIntoView({block:'start'});};
 link.addEventListener('click',ev=>{ev.preventDefault();open();void refresh();});
 if(location.hash==='#retractation'){open();void refresh();}
 document.addEventListener('studio-account-reset',reset);
 window.addEventListener('storage',reset);
 async function refresh(){
  clear();const n=epoch;load.disabled=true;status.textContent='Recherche de vos commandes…';
  try{
   const data=await request({action:'orders'});if(n!==epoch)return;
   if(!data||!Array.isArray(data.orders))throw Error('response');
   if(!data.orders.length){status.textContent='Aucun achat associé à ce compte. Si vous avez payé, contactez le service client.';return;}
   status.textContent='Sélectionnez le contrat dont vous souhaitez vous rétracter.';
   const form=e('form');form.style.cssText='display:grid;gap:12px;max-width:620px';
   const labelInput=(label,type,id)=>{const l=e('label',label);l.htmlFor=id;const input=e('input');input.id=id;input.type=type;input.required=true;input.maxLength=100;input.autocomplete=id==='withdraw-first'?'given-name':'family-name';input.style.cssText='display:block;width:100%;margin-top:5px';l.append(input);return [l,input];};
   const orderLabel=e('label','Commande');orderLabel.htmlFor='withdraw-order';
   const order=e('select');order.id='withdraw-order';order.required=true;order.style.cssText='display:block;width:100%;margin-top:5px';
   for(const p of data.orders){const date=new Date(p.paid_at).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'});const text='Studio Inspiration+ · '+date+' · '+(p.amount/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR'})+' · '+p.payment_id.slice(-8)+(p.request_id?' · Demande déjà reçue':'');const option=e('option',text);option.value=p.payment_id;order.append(option);}
   orderLabel.append(order);
   const [firstLabel,first]=labelInput('Prénom','text','withdraw-first'),[lastLabel,last]=labelInput('Nom','text','withdraw-last');
   const email=e('p','Accusé de réception à l’adresse de votre compte : '+data.email);
   const next=e('button','Vérifier ma déclaration');next.type='submit';next.className='cta';
   form.append(orderLabel,firstLabel,lastLabel,email,next);content.append(form);
   form.addEventListener('submit',ev=>{
    ev.preventDefault();if(!form.reportValidity()||!first.value.trim()||!last.value.trim())return;
    const body={action:'request',paymentId:order.value,firstName:first.value.trim(),lastName:last.value.trim(),confirmed:true};
    const review=e('div');review.append(e('h3','Confirmer votre décision'),e('p',body.firstName+' '+body.lastName),e('p','Contrat : '+body.paymentId),e('p','Je notifie ma décision de me rétracter de ce contrat.'));
    const confirm=e('button','Confirmer la rétractation');confirm.type='button';confirm.className='cta';
    const back=e('button','Modifier');back.type='button';back.onclick=()=>{content.replaceChildren(form);next.focus();};review.append(confirm,back);content.replaceChildren(review);confirm.focus();
    confirm.onclick=async()=>{
     confirm.disabled=true;back.disabled=true;status.textContent='Envoi de la déclaration…';
     try{
      const result=await request(body);if(n!==epoch)return;
      if(!result?.id||!result.receipt)throw Error('response');
      content.replaceChildren(e('h3','Déclaration reçue'),e('p','Référence : '+result.id),e('p','Reçue le '+new Date(result.submittedAt).toLocaleString('fr-FR')));
      status.textContent=result.ackState==='sent'?'Accusé transmis au service de messagerie. Aucun remboursement n’est encore confirmé.':'Votre demande est enregistrée. L’envoi de l’accusé par e-mail n’est pas confirmé. Téléchargez votre preuve.';
      if(downloadUrl)URL.revokeObjectURL(downloadUrl);
      downloadUrl=URL.createObjectURL(new Blob([result.receipt],{type:'text/plain;charset=utf-8'}));
      const download=e('a','Télécharger mon accusé de réception');download.className='cta';download.href=downloadUrl;download.download='Studio-Inspiration-retractation-'+result.id+'.txt';content.append(download);
      if(result.ackState==='pending'){const retry=e('button','Réessayer l’envoi de l’accusé');retry.type='button';retry.onclick=()=>{content.append(review);confirm.disabled=false;back.disabled=false;confirm.click();};content.append(retry);}
     }catch{if(n===epoch){status.textContent='Réception non confirmée. Réessayez : votre déclaration ne sera pas enregistrée deux fois.';confirm.disabled=false;back.disabled=false;}}
    };
   });
  }catch(err){
   if(n!==epoch)return;
   if(err?.message==='auth_required'||err?.status===401){status.textContent='Connectez-vous avec l’adresse utilisée lors de votre achat.';content.append(authLink);}
   else status.textContent='Service temporairement indisponible. Réessayez ou utilisez le contact indiqué.';
  }finally{if(n===epoch)load.disabled=false;}
 }
 load.onclick=refresh;
}
