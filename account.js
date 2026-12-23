import {config} from './account-config.js?v=isolated-sync-20261223';
import {checkoutUrl} from './account-core.mjs';
import {createQuotaClient} from './quota-client-core.mjs';
const el=id=>document.getElementById(id), say=t=>el('account-message').textContent=t, diag=t=>el('auth-diagnostic').textContent=t;
const form=el('account-form'), logout=el('account-logout'), buy=el('account-buy'), enter=el('account-enter'), atelier=el('atelier');
const inspirationDownloads=new Set();
function clearInspirationDownloads(){for(const url of inspirationDownloads)URL.revokeObjectURL(url);inspirationDownloads.clear();}
function inspirationDownloadUrl(encoded){const raw=atob(encoded.split(',')[1]);const bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);const url=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));inspirationDownloads.add(url);return url;}
let session=null, user=null, busy=false, selectedUniverse=null;
let accessRevision=0, accessTier=null, accessAccount=null, quotaRevision=0, accessSuspended=false;
let initialized=false, refreshing=false, refreshRun=0, lastAccessCheck=0;
const refreshButton=document.createElement('button');
refreshButton.type='button';refreshButton.textContent='Actualiser mes accès';refreshButton.hidden=true;
logout.after(refreshButton);
const test=config.url==='https://nnyxfabephnwuybadlwo.supabase.co' && location.origin==='https://integration-quota-isole.studio-inspiration-test.pages.dev';
const production=config.url==='https://hhckfginbjmoaflfqsfx.supabase.co' && location.origin==='https://studio-inspiration.pages.dev';
const isolated=test||production;
const purchaseEnabled=false; // Commercial launch hold: no checkout in this release.
const quotaPreview=false;
const key=test?'studio-inspiration-isolated-session-v1':'studio-inspiration-production-session-v1';
const quotaStatus=document.createElement('p');quotaStatus.setAttribute('role','status');quotaStatus.hidden=true;
document.getElementById('account-message').after(quotaStatus);
let freeQuota=null;
const atelierQuota=document.createElement('p');atelierQuota.setAttribute('role','status');atelierQuota.hidden=true;
const upload=el('photo').closest('.atelier-upload');upload.before(atelierQuota);
const quotaOffer=document.createElement('section');quotaOffer.hidden=true;quotaOffer.style.cssText='padding:18px;margin:12px 0;border:1px solid #c9b9a5;border-radius:14px;background:#faf5ee;color:#382e25;';
const offerTitle=document.createElement('h3');offerTitle.textContent='Tes 3 analyses gratuites sont utilisées';
const offerText=document.createElement('p');offerText.textContent='Continue à explorer les quatre univers avec l’accès complet et les analyses illimitées.';
const offerPrice=document.createElement('strong');offerPrice.textContent='Accès complet — 14,90 €';
const offerButton=document.createElement('button');offerButton.type='button';offerButton.disabled=!purchaseEnabled;offerButton.textContent=purchaseEnabled?'Débloquer Studio Inspiration+':'Achats bientôt disponibles';
const offerNote=document.createElement('p');offerNote.textContent=test?'Paiement simulé Stripe — aucune somme réelle débitée.':purchaseEnabled?'Paiement unique de 14,90 € via Stripe.':'Ouverture des achats prochainement.';
quotaOffer.append(offerTitle,offerText,offerPrice,document.createElement('br'),offerButton,offerNote);upload.before(quotaOffer);
function renderQuota(remaining){const exhausted=remaining===0;el('photo').disabled=exhausted;upload.hidden=exhausted;upload.style.display=exhausted?'none':'';quotaOffer.hidden=!exhausted;atelierQuota.hidden=remaining===null;atelierQuota.textContent=remaining===null?'':quotaMessage(remaining);quotaStatus.textContent=remaining===null?'':quotaMessage(remaining);}
const quotaMessage=(remaining)=>'Analyses gratuites restantes : '+remaining+' sur 3.'+(remaining===0?' L’accès complet est nécessaire pour continuer.':'');

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function api(path,{method='GET',body,token}={}){
 if(!isolated)throw Error('configuration');
 const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),10000);
 try{
 const response=await fetch((quotaPreview?location.origin+'/__studio_preview':config.url)+path,{method,headers:{apikey:quotaPreview?'local-preview':config.anonKey,...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:controller.signal,cache:'no-store'});
 const data=await response.json().catch(()=>null);
 if(!response.ok&&!(isolated&&path==='/functions/v1/studio-quota-analysis'&&[409,429].includes(response.status))){const e=new Error('request_failed');e.status=response.status;throw e;}return data;
 }finally{clearTimeout(timer);}
}
function store(s){if(!s?.access_token||!s?.refresh_token)throw new Error('invalid_session');localStorage.setItem(key,JSON.stringify(s));session=s;}
function clear(){localStorage.removeItem(key);session=null;user=null;}
function read(){try{return JSON.parse(localStorage.getItem(key)||'null');}catch{return null;}}
async function locked(fn){
 if(!navigator.locks)return fn();
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),5000);
 try{return await navigator.locks.request(key,{signal:controller.signal},()=>{clearTimeout(timer);return fn();});}finally{clearTimeout(timer);}
}
async function validateSession(){
 session=read();if(!session)return null;
 try{return await api('/auth/v1/user',{token:session.access_token});}
 catch(e){if(e.status!==401&&e.status!==403)throw e;}
 try{store(await api('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:session.refresh_token}}));return await api('/auth/v1/user',{token:session.access_token});}
 catch(e){if([400,401,403].includes(e.status)){clear();return null;}throw e;}
}
function validate(){return locked(validateSession);}
function hide(){accessSuspended=false;accessTier=null;accessAccount=null;refreshButton.hidden=true;freeQuota=null;renderQuota(null);quotaStatus.hidden=true;clearInspirationDownloads();el("inspirations-open").hidden=true;el("inspirations").hidden=true;el("inspirations-list").replaceChildren();buy.hidden=true;enter.hidden=true;atelier.hidden=true;}
function resetAtelier(){document.dispatchEvent(new Event('studio-account-reset'));}
function guest(message='Connecte-toi pour retrouver tes achats.'){accessRevision++;hide();resetAtelier();form.hidden=false;form.querySelector('button').disabled=false;logout.hidden=true;el('account-email-label').textContent='';say(message);diag('Session absente');}
function validRemaining(value){return Number.isInteger(value)&&value>=0&&value<=3;}
function currentAccess(revision,accountId,token){
 return revision===accessRevision&&user?.id===accountId&&read()?.access_token===token;
}
async function access(revision=++accessRevision){
 const accountId=user?.id,token=session?.access_token,quotaAtRequest=quotaRevision;
 if(!accountId||!token||!isolated)throw Error('configuration');
 form.hidden=true;logout.hidden=false;refreshButton.hidden=false;el('account-email-label').textContent=user.email||'';
 if(!accessTier)say('Vérification de tes accès…');
 const status=await api('/functions/v1/studio-quota-analysis',{method:'POST',body:{action:'status'},token});
 if(!currentAccess(revision,accountId,token))return false;
 if(typeof status?.premium!=='boolean'||(!status.premium&&user.email_confirmed_at&&!validRemaining(status.remaining)))throw Error('invalid_access');
 const tier=status.premium?'paid':user.email_confirmed_at?'free':'unconfirmed';
 const same=accessAccount===accountId&&accessTier===tier;
 if(!same){
  if(accessTier)resetAtelier();
  hide();
  accessTier=tier;accessAccount=accountId;
 }
 accessSuspended=false;refreshButton.hidden=false;
 if(tier==='paid'){
  el('inspirations-open').hidden=false;enter.hidden=false;atelier.hidden=false;
  say('Accès complet retrouvé. Aucun nouvel achat nécessaire.');
 }else if(tier==='free'){
  if(!same||!freeQuota)freeQuota=createQuotaClient(async(action,body)=>{
   const active=await validate();
   if(active?.id!==accountId||accessAccount!==accountId||accessTier!=='free'||accessSuspended)throw new Error('auth');
   return api('/functions/v1/studio-quota-analysis',{method:'POST',body:{action,...body},token:session.access_token});
  });
  quotaStatus.hidden=false;
  if(!same||quotaRevision===quotaAtRequest)renderQuota(status.remaining);
  buy.hidden=!purchaseEnabled;buy.disabled=!purchaseEnabled;buy.textContent=test?'Acheter l’accès complet – 14,90 € (test)':'Acheter l’accès complet – 14,90 €';
  say(status.remaining===0?'Tes trois analyses gratuites sont utilisées.':'Ton compte est prêt à utiliser les analyses gratuites.');
  enter.hidden=false;atelier.hidden=false;
 }else{
  buy.hidden=!purchaseEnabled;buy.disabled=!purchaseEnabled;
  say('Confirme ton adresse e-mail pour retrouver tes accès.');
 }
 lastAccessCheck=Date.now();
 diag('Session vérifiée');return true;
}
function suspendAccess(){
 // Preserve only the in-memory photo/request ID of a previously verified account.
 // No private view or new request is allowed until rights are verified again.
 accessSuspended=true;atelier.hidden=true;enter.hidden=true;buy.hidden=true;
 quotaStatus.hidden=true;clearInspirationDownloads();libraryRequest++;
 el('inspirations-open').hidden=true;el('inspirations').hidden=true;el('inspirations-list').replaceChildren();
}
function failure(error){
 accessRevision++;
 const transient=error?.message!=='invalid_access'&&(!error?.status||error.status>=500||error.status===429);
 if(transient&&accessTier&&read()){
  suspendAccess();say('Connexion temporairement indisponible. Actualise tes accès pour reprendre ton analyse.');
  form.hidden=true;refreshButton.hidden=false;
 }else{
  hide();resetAtelier();say('Connexion temporairement indisponible. Réessayez.');
  form.hidden=false;form.querySelector('button').disabled=false;refreshButton.hidden=!read();
 }
 diag('Service indisponible');
}
async function refreshAccess({force=false}={}){
 if(!initialized||busy)return;
 if(!force&&(refreshing||Date.now()-lastAccessCheck<15000))return;
 const revision=++accessRevision;
 const run=++refreshRun;
 refreshing=true;refreshButton.disabled=true;
 try{
  const active=await validate();
  if(revision!==accessRevision)return;
  if(!active){user=null;guest();return;}
  if(user?.id!==active.id){hide();resetAtelier();}
  user=active;
  await access(revision);
 }catch(error){if(revision===accessRevision)failure(error);}
 finally{if(run===refreshRun){refreshing=false;refreshButton.disabled=false;}}
}
refreshButton.onclick=()=>void refreshAccess({force:true});
function openUniverse(value){
 if(atelier.hidden||enter.hidden)return false;
 const select=el('universe');
 if(value&&Array.from(select.options).some(o=>o.value===value)){select.value=value;select.dispatchEvent(new Event('change',{bubbles:true}));}
 location.hash='atelier';atelier.scrollIntoView({block:'start'});return true;
}
document.querySelectorAll('[data-universe]').forEach(a=>a.addEventListener('click',e=>{selectedUniverse=a.dataset.universe;if(openUniverse(selectedUniverse))e.preventDefault();}));
enter.onclick=e=>{if(openUniverse(selectedUniverse))e.preventDefault();};
form.onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;const b=form.querySelector('button');b.disabled=true;
 try{await api('/auth/v1/otp?redirect_to='+encodeURIComponent(location.origin+location.pathname+'?auth_return=1'),{method:'POST',body:{email:el('account-email').value.trim(),create_user:true}});window.studioTrack?.('login_link_requested');say('Consulte ta boîte e-mail pour te connecter.');}
 catch(e){say(e.status===429?'Trop de demandes. Patientez avant de réessayer.':'Envoi indisponible. Réessayez.');}finally{busy=false;b.disabled=false;}};
logout.onclick=async()=>{
 if(busy)return;
 busy=true;accessRevision++;refreshRun++;refreshing=false;refreshButton.disabled=false;
 try{
  await locked(async()=>{
   if(await validateSession())await api('/auth/v1/logout?scope=local',{method:'POST',token:session.access_token});
   clear();
  });
  guest();
 }catch{say('Déconnexion impossible. Réessayez.');}
 finally{busy=false;}
};
offerButton.onclick=()=>buy.click();
buy.onclick=async()=>{if(busy||!purchaseEnabled)return;busy=true;buy.disabled=true;try{user=await validate();if(!user){guest();return;}const data=await api('/functions/v1/checkout',{method:'POST',body:{},token:session.access_token});window.studioTrack?.('checkout_started');location.assign(checkoutUrl(data.url));}catch{say('Paiement indisponible. Réessayez.');}finally{busy=false;buy.disabled=!purchaseEnabled;}};
async function start(){
 hide();form.querySelector('button').disabled=true;diag('Vérification de la connexion');
 const url=new URL(location.href),hash=new URLSearchParams(url.hash.slice(1)),p=k=>hash.get(k)||url.searchParams.get(k);
 const token=p('access_token'),refresh=p('refresh_token'),returning=!!(token||refresh||p('error')||p('error_code')||url.searchParams.has('auth_return'));
 if(returning){for(const k of ['access_token','refresh_token','provider_token','provider_refresh_token','expires_in','expires_at','token_type','type','code','error','error_code','error_description','auth_return'])url.searchParams.delete(k);url.hash='compte';history.replaceState(null,'',url.pathname+url.search+url.hash);}
 if(returning&&token&&refresh){await locked(async()=>{await api('/auth/v1/user',{token});store({access_token:token,refresh_token:refresh});});}
 user=await validate();
 if(!user){guest(returning?'Demandez un nouveau lien si votre connexion n’a pas abouti.':undefined);return;}
 await access();
 if(url.searchParams.get('payment')==='success'&&el('inspirations-open').hidden){for(let i=0;i<8&&el('inspirations-open').hidden;i++){await sleep(2000);await access();}}
 if(url.searchParams.get('payment')==='cancel'&&!buy.hidden)say('Paiement annulé. Aucun achat confirmé. Tu peux réessayer quand tu le souhaites.');
 if(url.searchParams.get('payment')==='success'&&el('inspirations-open').hidden)say('Confirmation du paiement en attente. Actualise cette page dans quelques instants.');
 if(returning||url.searchParams.has('payment'))el('compte').scrollIntoView();
}
window.addEventListener('storage',e=>{
 if(e.key!==key||!initialized||busy)return;
 if(!read()){session=null;user=null;refreshRun++;refreshing=false;refreshButton.disabled=false;guest();return;}
 if(accessTier)suspendAccess();
 void refreshAccess({force:true});
});
window.addEventListener('focus',()=>{if(read())void refreshAccess();});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&read())void refreshAccess();});
start().catch(failure).finally(()=>{initialized=true;});

let photoSession=null;
window.studioResetPhotoSession=()=>{photoSession=null;};
window.studioAnalyze=async(h,universe,rotationTenues)=>{
 if(accessSuspended)throw Error('access_unverified');
 const u=await validate();if(!u){user=null;guest();throw Error('auth');}
 if(u.id!==accessAccount){await refreshAccess({force:true});throw Error('access_changed');}
 if(accessSuspended)throw Error('access_unverified');
 const input={h,universe,rotationTenues};
 if(freeQuota){
  const quota=freeQuota;
  const token=session.access_token;
  if(!photoSession||photoSession.user!==u.id||photoSession.universe!==universe)photoSession={user:u.id,universe,id:crypto.randomUUID(),initial:input,ready:false,task:null};
  const p=photoSession;
  if(!p.ready){
   if(!p.task)p.task=(async()=>{
    const remaining=await quota.status();
    if(photoSession!==p||quota!==freeQuota||accessSuspended||read()?.access_token!==token)throw Error('auth');
    if(!remaining&&!p.attempted)throw Error('quota_exhausted');
    if(!p.attempted&&!window.confirm('Cette photo utilise une analyse gratuite. Les changements de couleur sont inclus. Continuer ?'))throw Error('quota_cancelled');
    p.attempted=true;
    const outcome=await api('/functions/v1/studio-quota-analysis',{method:'POST',body:{action:'analyze',requestId:p.id,...p.initial},token});
    if(photoSession!==p||quota!==freeQuota||accessSuspended||read()?.access_token!==token)throw Error('auth');
    if(validRemaining(outcome.remaining)){quotaRevision++;renderQuota(outcome.remaining);}
    if(outcome.premium===true){await refreshAccess({force:true});throw Error('access_changed');}
    if(!outcome.result)throw Error(outcome.kind==='pending'?'quota_pending':'quota_exhausted');
    if(!validRemaining(outcome.remaining))throw Error('invalid_quota');p.ready=true;return outcome.result;
   })();
   let first;try{first=await p.task;}finally{p.task=null;}
   if(JSON.stringify(input)===JSON.stringify(p.initial))return first;
  }
  const outcome=await api('/functions/v1/studio-quota-analysis',{method:'POST',body:{action:'refine',requestId:p.id,...input},token});
  if(photoSession!==p||quota!==freeQuota||accessSuspended||read()?.access_token!==token||!outcome.result)throw Error('auth');
  if(!validRemaining(outcome.remaining))throw Error('invalid_quota');quotaRevision++;renderQuota(outcome.remaining);return outcome.result;
 }
 if(accessTier!=='paid')throw Error('access_changed');
 const token=session.access_token;
 const outcome=await api('/functions/v1/studio-quota-analysis',{method:'POST',body:{action:'analyze_premium',requestId:crypto.randomUUID(),...input},token});
 if(read()?.access_token!==token||accessAccount!==u.id||accessTier!=='paid'||accessSuspended)throw Error('auth');
 if(!outcome.premium||!outcome.result){await refreshAccess({force:true});throw Error('access_changed');}const result=outcome.result;
 window.studioTrack?.('analysis_completed',universe);return result;
};

const library=el('inspirations'), list=el('inspirations-list'), message=el('inspirations-status'), filter=el('inspirations-filter');
const libraryButton='display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:11px 14px;border:1px solid #756653;border-radius:12px;font:inherit;cursor:pointer;';
function libraryIcon(type){const paths={eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>'};return '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+paths[type]+'</svg>';}
let libraryRequest=0;
async function librarySession(){if(!isolated)throw Error('configuration');if(accessSuspended||accessTier!=='paid')throw Error('premium_required');const u=await validate();if(!u||u.id!==accessAccount||accessSuspended)throw Error('auth');const token=session.access_token;const status=await api('/functions/v1/studio-quota-analysis',{method:'POST',body:{action:'status'},token});if(status?.premium!==true||read()?.access_token!==token||accessSuspended||accessTier!=='paid'||u.id!==accessAccount)throw Error('premium_required');return {u,token};}
if(isolated)window.studioSaveInspiration=async(universe,title,image)=>{const {u,token}=await librarySession();await api('/rest/v1/studio_inspirations',{method:'POST',token,body:{user_id:u.id,universe,title,image}});window.studioTrack?.('inspiration_saved',universe);if(!library.hidden)await loadLibrary();};
async function loadLibrary(){const n=++libraryRequest;clearInspirationDownloads();list.replaceChildren();message.textContent='Chargement…';try{const {u,token}=await librarySession();const rows=await api('/rest/v1/studio_inspirations?select=id,universe,title,created_at&order=created_at.desc&limit=100'+(filter.value?'&universe=eq.'+encodeURIComponent(filter.value):''),{token});if(n!==libraryRequest||library.hidden||read()?.access_token!==token)return;message.textContent=rows.length?'':'Aucune inspiration enregistrée.';for(const row of rows){const card=document.createElement('div');card.className='harmony';const title=document.createElement('strong');title.textContent=row.title+' — '+({mode:'Mode',deco:'Décoration',beaute:'Maquillage',bijoux:'Bijoux'}[row.universe]);card.append(title);const date=document.createElement('p');date.textContent='Enregistrée le '+new Date(row.created_at).toLocaleDateString('fr-FR');date.style.cssText='font-size:13px;color:#756653;margin:6px 0 14px;';card.append(date);const view=document.createElement('button');view.innerHTML=libraryIcon('eye')+' Consulter';view.style.cssText=libraryButton+'background:#756653;color:white;';view.onclick=async()=>{try{const {token}=await librarySession();const data=await api('/rest/v1/studio_inspirations?select=image&id=eq.'+encodeURIComponent(row.id),{token});if(library.hidden||accessSuspended||read()?.access_token!==token||!data[0]||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(data[0].image))return;const img=document.createElement('img');img.src=data[0].image;img.style.cssText='display:block;width:100%;height:auto;border-radius:12px;margin-top:16px;';const a=document.createElement('a');a.className='cta';a.href=inspirationDownloadUrl(data[0].image);a.download='Studio-Inspiration.jpg';a.innerHTML=libraryIcon('download')+' Télécharger l’image';a.style.cssText=libraryButton+'background:transparent;color:#51463b;text-decoration:none;margin-top:12px;';card.append(img,a);view.disabled=true;}catch{message.textContent='Consultation impossible.';}};const del=document.createElement('button');del.innerHTML=libraryIcon('trash')+' Supprimer';del.style.cssText=libraryButton+'background:transparent;color:#80534c;border-color:#cbb5ac;';del.onclick=async()=>{if(!confirm('Supprimer cette inspiration ?'))return;try{const {token}=await librarySession();await api('/rest/v1/studio_inspirations?id=eq.'+encodeURIComponent(row.id),{method:'DELETE',token});await loadLibrary();}catch{message.textContent='Suppression impossible.';}};const actions=document.createElement('div');actions.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;';actions.append(view,del);card.append(actions);list.append(card);}}catch{if(n===libraryRequest)message.textContent='Chargement impossible. Réessaie.';}}
el('inspirations-open').onclick=()=>{if(!isolated||accessSuspended||accessTier!=='paid')return;library.hidden=false;library.scrollIntoView({block:'start'});loadLibrary();};filter.onchange=loadLibrary;

// Pre-launch feature: kept disabled until the contract and delivery checks are complete.
if(config.withdrawalEnabled===true&&isolated&&typeof config.withdrawalSupportEmail==='string'&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.withdrawalSupportEmail)){
 import('./withdrawal-ui.mjs').then(({mountWithdrawal})=>mountWithdrawal({
  supportEmail:config.withdrawalSupportEmail,
  request:async body=>{
   const active=await validate();
   if(!active?.id||!active.email_confirmed_at)throw Error('auth_required');
   const data=await api('/functions/v1/studio-withdrawal',{method:'POST',body,token:session.access_token});
   if((await validate())?.id!==active.id)throw Error('auth_required');
   return data;
  }
 })).catch(()=>{});
}
