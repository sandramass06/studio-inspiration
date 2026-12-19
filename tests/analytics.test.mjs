import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
function run(source,hostname='studio-inspiration-test.pages.dev',token='phc_mock',initial=null){
 const nodes=[],requests=[],store=new Map();if(initial)store.set('studio-analytics-consent-v1',initial);
 const document={createElement(){const n={style:{},setAttribute(){},append(){}};nodes.push(n);return n;},querySelector(){return null;},body:{append(){}},addEventListener(){}};
 const window={};new Function('analyticsConfig','location','localStorage','crypto','fetch','document','window',source.replace(/^import .*;$/m,''))({token,host:'https://eu.i.posthog.com'},{hostname},{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},{randomUUID:()=> 'mock-id'},(url,opts)=>{requests.push({url,...opts,body:JSON.parse(opts.body)});return Promise.resolve();},document,window);
 return {requests,track:window.studioTrack,accept:()=>nodes[2].onclick(),refuse:()=>nodes[3].onclick()};
}
function checks(source,assert){
 const a=run(source);a.track('analysis_completed','mode');assert(a.requests.length===0,'no consent');a.accept();assert(a.requests.length===1,'accept');a.track('analysis_completed','mode');assert(a.requests.length===2,'allowed');a.track('private_event','mode');assert(a.requests.length===2,'whitelist');a.track('inspiration_saved','private@example.com');assert(!('universe' in a.requests[2].body.properties),'universe whitelist');assert(a.requests[2].credentials==='omit'&&a.requests[2].referrerPolicy==='no-referrer'&&a.requests[2].body.properties.$process_person_profile===false,'privacy');a.refuse();a.track('studio_visit');assert(a.requests.length===3,'withdrawal');const b=run(source,'studio-inspiration.pages.dev','phc_mock','yes');assert(b.requests.length===0,'production blocked');const c=run(source,undefined,'','yes');assert(c.requests.length===0,'missing token');const d=run(source,undefined,undefined,'no');d.track('studio_visit');assert(d.requests.length===0,'refusal');
}
checks(readFileSync(new URL('../analytics.js',import.meta.url),'utf8'),assert.ok);
console.log('Analytics privacy regression passed');
