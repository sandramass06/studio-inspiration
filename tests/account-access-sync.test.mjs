import test from 'node:test';
import assert from 'node:assert/strict';
// Exercise the real account module with a small DOM/auth transport double.
// No browser, network, real user, payment or persistent database is required.
test('synchronization of account access, quota and stale responses',async()=>{
 class Element extends EventTarget{
  constructor(){super();this.hidden=false;this.disabled=false;this.style={};this.textContent='';this.children=[];this.value='';}
  querySelector(){return this.button??=new Element();}
  closest(){return this.parent??=new Element();}
  setAttribute(){}
  after(){}
  before(){}
  append(...nodes){this.children.push(...nodes);}
  replaceChildren(...nodes){this.children=nodes;}
  scrollIntoView(){}
 }
 const testEnvironment=process.env.STUDIO_BROWSER_ENV==='isolated';
 const origin=testEnvironment?'https://integration-quota-isole.studio-inspiration-test.pages.dev':'https://studio-inspiration.pages.dev';
 const apiOrigin=testEnvironment?'https://nnyxfabephnwuybadlwo.supabase.co':'https://hhckfginbjmoaflfqsfx.supabase.co';
 const elements=new Map(),storage=new Map(),doc=new EventTarget(),win=new EventTarget();
 doc.getElementById=id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id);};
 doc.createElement=()=>new Element();doc.createTextNode=text=>text;doc.querySelectorAll=()=>[];doc.visibilityState='visible';
 win.confirm=()=>true;
 Object.assign(globalThis,{document:doc,window:win,location:new URL(origin+'/'),localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}});
 const key=testEnvironment?'studio-inspiration-isolated-session-v1':'studio-inspiration-production-session-v1',session={access_token:'test-token',refresh_token:'test-refresh'};
 const account={id:'fixture-account-A',email:'studio@example.invalid',email_confirmed_at:'confirmed'};
 const accountB={id:'fixture-account-B',email:'other@example.invalid',email_confirmed_at:'confirmed'};
 const sessionB={access_token:'test-token-b',refresh_token:'test-refresh-b'};
 storage.set(key,JSON.stringify(session));
 const el=doc.getElementById;let refresh;
 const logout=el('account-logout');logout.after=button=>{refresh=button;};
 let premium=true,remaining=3,malformed=false,offline=false,legacyBackend=false,expired=false,analyses=0,premiumRequests=0,refines=0,pause=null,arrive,release,requestId,resets=0;
 doc.addEventListener('studio-account-reset',()=>resets++);
 globalThis.fetch=async(url,options)=>{
  assert.equal(new URL(url).origin,apiOrigin,'all requests must stay inside the selected backend');
  const path=new URL(url).pathname;const active=options.headers.Authorization==='Bearer test-token-b'?accountB:account;
  let result={},status=200;
  if(path==='/auth/v1/user'){status=expired?401:200;result=active;}
  else if(path==='/auth/v1/token'){status=400;}
  else if(path==='/auth/v1/logout'){status=204;}
  else if(path==='/functions/v1/studio-quota-analysis'){
   const body=JSON.parse(options.body);
   if(body.action==='status'){
    if(offline)throw Error('network');
    result=malformed?{premium:'true'}:{premium:active===account&&premium,remaining:active===account?remaining:3};
    if(pause){const pending=pause;pause=null;arrive();await pending;}
   }else if(body.action==='analyze_premium'){
    premiumRequests++;
    if(legacyBackend){status=400;result={error:'action'};}
    else if(!premium||active!==account){status=409;result={kind:'access_changed',premium:false};}
    else result={premium:true,result:{palettes:[]}};
   }else if(body.action==='analyze'){analyses++;requestId=body.requestId;if(!premium)remaining--;result={premium,remaining,result:{palettes:[]}};}
   else if(body.action==='refine'){refines++;assert.equal(body.requestId,requestId);result={remaining,result:{palettes:[]}};}
   else assert.fail('Unexpected analysis action');
  }else assert.fail('Unexpected network request: '+path);
  return new Response(status===204?null:JSON.stringify(result),{status,headers:{'Content-Type':'application/json'}});
 };
 const until=async condition=>{for(let n=0;n<200;n++){if(condition())return;await new Promise(r=>setTimeout(r,5));}assert.fail('Timed out waiting for account state');};
 const msg=()=>el('account-message').textContent;
 await import('../account.js');
 await until(()=>msg().includes('Accès complet retrouvé'));
 await new Promise(r=>setImmediate(r)); // allow the initial start() finally to settle.
 assert.equal(el('inspirations-open').hidden,false);assert.equal(el('account-buy').hidden,true);
 const sync=async()=>{refresh.onclick();await until(()=>!refresh.disabled);};
 premium=false;await sync();assert.equal(el('inspirations-open').hidden,true);assert.equal(el('photo').disabled,false);
 const resetsBefore=resets;
 await win.studioAnalyze('#881122','mode',[0,0,0]);assert.equal(remaining,2);assert.equal(analyses,1);
 await sync();assert.equal(resets,resetsBefore);
 // Temporary disconnection hides protected views but preserves the paid-for free photo session.
 offline=true;await sync();assert.equal(el('atelier').hidden,true);
 assert.equal(resets,resetsBefore);
 await assert.rejects(win.studioAnalyze('#123456','mode',[0,0,0]),/access_unverified/);
 assert.equal(analyses,1);assert.equal(remaining,2);
 offline=false;await sync();assert.equal(el('atelier').hidden,false);assert.equal(resets,resetsBefore);
 await win.studioAnalyze('#123456','mode',[0,0,0]);assert.equal(remaining,2);assert.equal(refines,1);assert.equal(analyses,1);
 remaining=0;const realNow=Date.now;
 try{const advanced=realNow()+16000;Date.now=()=>advanced;win.dispatchEvent(new Event('focus'));await until(()=>el('photo').disabled);}
 finally{Date.now=realNow;}
 assert.equal(resets,resetsBefore);assert.equal(analyses,1);await until(()=>!refresh.disabled);
 premium=true;await sync();assert.equal(el('inspirations-open').hidden,false);assert.ok(resets>resetsBefore);
 // A premium request is never silently downgraded into an ordinary quota-consuming one.
 const before=analyses,creditsBefore=remaining;
 legacyBackend=true;await assert.rejects(win.studioAnalyze('#112233','mode',[0,0,0]),/request_failed/);
 assert.equal(analyses,before);assert.equal(remaining,creditsBefore);
 legacyBackend=false;await win.studioAnalyze('#112233','mode',[0,0,0]);
 premium=false;await assert.rejects(win.studioAnalyze('#112233','mode',[0,0,0]),/access_changed/);
 assert.equal(premiumRequests,3);assert.equal(analyses,before);assert.equal(remaining,creditsBefore);
 assert.equal(el('inspirations-open').hidden,true);
 premium=true;await sync();
 malformed=true;await sync();assert.equal(el('atelier').hidden,true);assert.equal(el('inspirations-open').hidden,true);
 malformed=false;await sync();assert.equal(el('inspirations-open').hidden,false);
 pause=new Promise(r=>{release=r;});
 const arrived=new Promise(r=>{arrive=r;});
 refresh.onclick();await arrived;
 storage.delete(key);const changed=new Event('storage');Object.defineProperty(changed,'key',{value:key});win.dispatchEvent(changed);
 await until(()=>logout.hidden);release();await new Promise(r=>setTimeout(r,20));
 assert.equal(el('inspirations-open').hidden,true);assert.equal(el('atelier').hidden,true);
 assert.match(msg(),/Connecte-toi/);
 storage.set(key,JSON.stringify(session));win.dispatchEvent(changed);
 await until(()=>msg().includes('Accès complet retrouvé'));
 // Replace account A with B while the older premium response is pending.
 pause=new Promise(r=>{release=r;});
 const accountStatusArrived=new Promise(r=>{arrive=r;});refresh.onclick();await accountStatusArrived;
 storage.set(key,JSON.stringify(sessionB));win.dispatchEvent(changed);
 assert.equal(el('atelier').hidden,true);assert.equal(el('inspirations-open').hidden,true);
 await until(()=>el('account-email-label').textContent===accountB.email&&msg().includes('analyses gratuites'));
 release();await new Promise(r=>setTimeout(r,20));
 assert.equal(el('inspirations-open').hidden,true);assert.equal(el('photo').disabled,false);
 assert.equal(el('account-email-label').textContent,accountB.email);
 expired=true;await sync();assert.equal(storage.has(key),false);assert.equal(el('inspirations-open').hidden,true);
});
