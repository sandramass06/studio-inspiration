import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
// Route EVERYTHING locally. Even the public site URL is served by Playwright
// from this checkout; no Supabase, Stripe or analytics requests leave Chromium.
const root=fileURLToPath(new URL('../',import.meta.url));
const testEnvironment=process.env.STUDIO_BROWSER_ENV==='isolated';
const origin=testEnvironment?'https://integration-quota-isole.studio-inspiration-test.pages.dev':'https://studio-inspiration.pages.dev';
const apiOrigin=testEnvironment?'https://nnyxfabephnwuybadlwo.supabase.co':'https://hhckfginbjmoaflfqsfx.supabase.co';
const sessionKey=testEnvironment?'studio-inspiration-isolated-session-v1':'studio-inspiration-production-session-v1';
const account={id:'fixture-account-A',email:'studio@example.invalid',email_confirmed_at:'2026-12-01'};
const session={access_token:'fixture-token',refresh_token:'fixture-refresh'};
const browser=await chromium.launch({headless:true, ...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const context=await browser.newContext({viewport:{width:393,height:873},isMobile:true,hasTouch:true,serviceWorkers:'block'});
let premium=true,remaining=3, malformed=false, offline=false, expire=false, statusCalls=0, analyses=0, refinements=0, checkoutCalls=0, waitStatus=null;
let releaseStatus,seenStatus;
let lastRequest;
await context.route('**/*',async route=>{
 const req=route.request(),u=new URL(req.url());
 if(u.origin===origin){
  const path=resolve(root,'.'+decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname));
  if(!path.startsWith(root.endsWith(sep)?root:root+sep))return route.abort();
  try{if(!(await stat(path)).isFile())return route.abort();}catch{return route.abort();}
  const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'}[extname(path)];
  return route.fulfill({path,...(mime?{contentType:mime}:{})});
 }
 if(u.origin!==apiOrigin)return route.abort();
 const headers={'access-control-allow-origin':origin,'access-control-allow-headers':'apikey,authorization,content-type','access-control-allow-methods':'GET,POST,OPTIONS'};
 if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
 let status=200,json={};
 const auth=req.headers().authorization;
 if(u.pathname==='/auth/v1/user'){status=(expire||auth!=='Bearer fixture-token')?401:200;json=account;}
 else if(u.pathname==='/auth/v1/token'){status=400;json={};}
 else if(u.pathname==='/auth/v1/logout'){status=204;}
 else if(u.pathname.endsWith('/checkout')){checkoutCalls++;status=403;}
 else if(u.pathname==='/functions/v1/studio-quota-analysis'){
  assert.equal(auth,'Bearer fixture-token');
  const data=req.postDataJSON();
  if(data.action==='status'){
   statusCalls++;
   json=malformed?{premium:'true'}:{premium,remaining};if(offline){status=503;json={error:'unavailable'};}
   if(waitStatus){const pending=waitStatus;waitStatus=null;seenStatus();await pending;}
  }else if(data.action==='analyze_premium'){
   if(!premium){status=409;json={kind:'access_changed',premium:false};}
   else json={premium:true,result:{palettes:['A','B','C'].map(title=>[title,[data.h,'#27598d','#913e5c','#d0bdad']])}};
  }else{
   if(data.action==='analyze'){analyses++;lastRequest=data.requestId;if(!premium)remaining--;}
   if(data.action==='refine'){refinements++;assert.equal(data.requestId,lastRequest);}
   json={premium,remaining,result:{palettes:['A','B','C'].map(title=>[title,[data.h,'#27598d','#913e5c','#d0bdad']])}};
  }
 }else return route.abort();
 return route.fulfill({status,headers,...(status===204?{}:{json})});
});
const page=await context.newPage();
page.on('dialog',d=>d.accept());
page.setDefaultTimeout(10000);
const refresh=page.getByRole('button',{name:'Actualiser mes accès',exact:true});
const msg=page.locator('#account-message');
const lib=page.locator('#inspirations-open');
async function textIncludes(locator,text){await locator.filter({hasText:text}).waitFor();}
async function sync(){await refresh.click();await page.waitForFunction(()=>!Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='Actualiser mes accès')?.disabled);}
try{
 await page.addInitScript(({key,session})=>{if(!sessionStorage.getItem('seeded')){localStorage.setItem(key,JSON.stringify(session));sessionStorage.setItem('seeded','1');}},{key:sessionKey,session});
 await page.goto(origin);
 await textIncludes(msg,'Accès complet retrouvé');
 assert.equal(await lib.isVisible(),true);assert.equal(await page.locator('#account-buy').isHidden(),true);
 console.log('PASS premium accordé à la connexion, achats fermés');
 premium=false;remaining=3;await sync();await textIncludes(msg,'analyses gratuites');
 assert.equal(await lib.isHidden(),true);assert.equal(await page.locator('#photo').isEnabled(),true);
 console.log('PASS droits premium retirés et quota restauré sans rechargement');
 await page.locator('#photo').setInputFiles(resolve(root,'studio-bague.webp'));
 await page.locator('#harmonies .harmony').nth(2).waitFor();
 assert.equal(analyses,1);assert.equal(remaining,2);
 const imageInput=await page.locator('#photo').inputValue();
 const imageSrc=await page.locator('#preview').getAttribute('src');
 offline=true;await sync();await textIncludes(msg,'Connexion temporairement indisponible');
 assert.equal(await page.locator('#atelier').isHidden(),true);
 offline=false;await sync();
 assert.equal(await page.locator('#photo').inputValue(),imageInput);
 assert.equal(await page.locator('#preview').getAttribute('src'),imageSrc);
 assert.equal(await page.locator('#harmonies .harmony').count(),3);
 await page.evaluate(()=>window.studioAnalyze('#881122','mode',[0,0,0]));
 assert.equal(analyses,1);assert.equal(refinements,1);assert.equal(remaining,2);
 console.log('PASS actualisation gratuite : photo et analyse conservées, aucune consommation supplémentaire');
 premium=true;await sync();await textIncludes(msg,'Accès complet retrouvé');
 assert.equal(await lib.isVisible(),true);assert.equal(await page.locator('#photo').inputValue(),'');
 console.log('PASS accès complet restauré automatiquement dans le parcours');
 const before=analyses,creditsBefore=remaining;premium=false;
 await assert.rejects(page.evaluate(()=>window.studioAnalyze('#881122','mode',[0,0,0])),/access_changed/);
 assert.equal(analyses,before);assert.equal(remaining,creditsBefore);assert.equal(await lib.isHidden(),true);
 premium=true;await sync();await textIncludes(msg,'Accès complet retrouvé');
 console.log('PASS analyse premium refusée sans consommation gratuite');
 malformed=true;await sync();await textIncludes(msg,'Connexion temporairement indisponible');
 assert.equal(await lib.isHidden(),true);assert.equal(await page.locator('#atelier').isHidden(),true);
 malformed=false;await sync();await textIncludes(msg,'Accès complet retrouvé');
 console.log('PASS réponse invalide : accès fermé, reprise après nouvelle vérification');
 // Simulate a later logout while an earlier status response is held.
 const other=await context.newPage();await other.goto(origin);
 await other.locator('#account-message').filter({hasText:'Accès complet retrouvé'}).waitFor();
 waitStatus=new Promise(resolve=>{releaseStatus=resolve;});
 const arrived=new Promise(resolve=>{seenStatus=resolve;});
 await refresh.click();await arrived;
 await other.evaluate(key=>localStorage.removeItem(key),sessionKey);
 await page.locator('#account-logout').waitFor({state:'hidden'});
 const completed=page.waitForResponse(r=>r.url().endsWith('/functions/v1/studio-quota-analysis')&&r.request().method()==='POST');
 releaseStatus();await completed;
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 await page.waitForFunction(()=>document.getElementById('account-message').textContent.includes('Connecte-toi'));
 assert.equal(await lib.isHidden(),true);assert.equal(await page.locator('#atelier').isHidden(),true);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),sessionKey),null);
 console.log('PASS déconnexion transversale : une ancienne réponse premium ne rouvre pas les droits');
 await other.close();
 // Expired session: no refresh token accepted, the session is cleared.
 await page.evaluate(({key,session})=>localStorage.setItem(key,JSON.stringify(session)),{key:sessionKey,session});
 await page.reload();await textIncludes(msg,'Accès complet retrouvé');
 expire=true;await refresh.click();
 await page.locator('#account-logout').waitFor({state:'hidden'});
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),sessionKey),null);
 assert.equal(await lib.isHidden(),true);
 console.log('PASS session expirée : saisie et droits privés effacés');
 assert.equal(checkoutCalls,0);
 console.log('PASS aucune tentative de paiement, '+statusCalls+' vérifications simulées');
}finally{await browser.close();}
