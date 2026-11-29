import {eligibleModels} from './catalog-core.mjs';
// Existing objects are preserved; suggestions are separate and use supplied palette.
export function decorPlan(existing,models,palette,filters={}){
 if(!Array.isArray(existing)||!Array.isArray(palette)||!palette.length||!palette.every(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)))return null;
 const kept=existing.filter(x=>x&&typeof x.category==='string').map(x=>({...x}));
 const occupied=new Set(kept.map(x=>x.category));
 const suggestions=[];
 for(const m of eligibleModels(models,{...filters,universe:'deco'}).sort((a,b)=>a.id.localeCompare(b.id))){
 if(occupied.has(m.category))continue;
 occupied.add(m.category);suggestions.push({id:m.id,category:m.category,asset:m.asset,color:palette[suggestions.length%palette.length],price:null});
 if(suggestions.length===4)break;
 }
 return {kept,suggestions,palette:[...palette]};
}
