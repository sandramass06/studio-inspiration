// Optional analytics; no collection until explicit consent and deployment configuration.
import {analyticsConfig} from './analytics-config.js';
const key='studio-analytics-consent-v1';
const allowed=new Set(['studio_visit','demo_viewed','login_link_requested','checkout_started','analysis_completed','inspiration_saved']);
const universes=new Set(['mode','deco','beaute','bijoux']);
let choice=null, id=null;
try{choice=localStorage.getItem(key)}catch{}
function track(event,universe){
 if(choice!=='yes'||!allowed.has(event)||!analyticsConfig.token||analyticsConfig.host!=='https://eu.i.posthog.com')return;
 if(!id)id=crypto.randomUUID();
 const properties={distinct_id:id,$process_person_profile:false,$geoip_disable:true,environment:location.hostname==='studio-inspiration-test.pages.dev'?'test':'production'};
 if(universes.has(universe))properties.universe=universe;
 fetch(analyticsConfig.host+'/i/v0/e/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({api_key:analyticsConfig.token,event,properties}),credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}).catch(()=>{});
}
window.studioTrack=track;
const panel=document.createElement('section');panel.setAttribute('aria-label','Préférences statistiques');panel.style.cssText='max-width:900px;margin:20px auto;padding:18px;border:1px solid #d8cbbd;border-radius:14px;background:#faf7f2;color:#51463b;';
const p=document.createElement('p');p.textContent='Statistiques facultatives : aidez-nous à améliorer Studio Inspiration. Aucun envoi de vos photos ou de votre adresse e-mail.';
const yes=document.createElement('button'),no=document.createElement('button');yes.textContent='Accepter';no.textContent='Refuser';for(const b of [yes,no])b.style.cssText='margin:5px;padding:10px 16px;border:1px solid #756653;border-radius:9px;background:white;color:#51463b;font:inherit;cursor:pointer;';
const settings=document.createElement('button');settings.textContent='Préférences statistiques';settings.style.cssText='margin:12px;padding:8px;border:0;background:transparent;color:inherit;text-decoration:underline;cursor:pointer;';
function set(v){choice=v;try{localStorage.setItem(key,v)}catch{}panel.hidden=true;if(v==='yes')track('studio_visit');else id=null;}
yes.onclick=()=>set('yes');no.onclick=()=>set('no');settings.onclick=()=>{panel.hidden=!panel.hidden;};
panel.append(p,yes,no);panel.hidden=choice==='yes'||choice==='no';const footer=document.querySelector('.site-footer');if(footer){footer.before(panel);footer.append(settings);}else document.body.append(panel,settings);
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#demo-"]');if(a)track('demo_viewed',a.getAttribute('href').slice(6));});
if(choice==='yes')track('studio_visit');
