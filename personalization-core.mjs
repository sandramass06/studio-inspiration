import {eligibleModels} from './catalog-core.mjs';
// Budget is a user preference, not an estimated merchant price.
export function budgetPreference(min,max){
 if(!Number.isFinite(min)||!Number.isFinite(max)||min<0||max<min)return null;
 return {min,max,currency:'EUR',verifiedPrices:false};
}
export function replaceItem(items,index,models,filters={}){
 if(!Array.isArray(items)||!Number.isInteger(index)||index<0||index>=items.length)return null;
 const old=items[index];if(!old||!old.category||!old.universe)return null;
 const used=new Set(items.map(x=>x?.id));
 const next=eligibleModels(models,{...filters,category:old.category,universe:old.universe}).filter(x=>!used.has(x.id)).sort((a,b)=>a.id.localeCompare(b.id))[0];
 if(!next)return null;
 return items.map((x,i)=>i===index?{...x,id:next.id,asset:next.asset}:x);
}
