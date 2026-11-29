// Sélection déterministe de modèles déjà admissibles, sans modifier les palettes.
import {eligibleModels} from './catalog-core.mjs';
export function selectModels(models,filters={},offset=0,limit=4,excluded=[]){
 const pool=eligibleModels(models,filters).filter(m=>!excluded.includes(m.id)).sort((a,b)=>a.id.localeCompare(b.id));
 if(!pool.length)return [];
 const start=((Math.trunc(Number.isFinite(offset)?offset:0)%pool.length)+pool.length)%pool.length;
 const count=Math.min(pool.length,Math.max(0,Math.trunc(Number.isFinite(limit)?limit:4)));
 return Array.from({length:count},(_,i)=>pool[(start+i)%pool.length]);
}
export function shoppingSearch({category,color,style,material}={}){
 const parts=[category,color,style,material].filter(v=>typeof v==='string'&&v.trim()).map(v=>v.trim().slice(0,80));
 if(typeof category!=='string'||!category.trim())return null;
 const q=parts.join(' ');
 return {query:q,url:'https://www.google.com/search?q='+encodeURIComponent(q),kind:'external-search',verifiedProduct:false};
}
