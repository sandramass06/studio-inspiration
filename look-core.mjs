import {shoppingSearch} from './recommendation-core.mjs';
// Preserve the palette supplied by the existing engine; no new color calculation.
export function completeLook(items,palette){
 if(!Array.isArray(items)||!Array.isArray(palette)||!palette.length||!palette.every(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)))return null;
 const seen=new Set();const result=[];
 for(const item of items){
 if(!item||typeof item.id!=='string'||seen.has(item.id)||!['mode','beaute','bijoux'].includes(item.universe)||!item.category||!palette.some(c=>c.toLowerCase()===String(item.color).toLowerCase()))continue;
 seen.add(item.id);result.push({...item});
 }
 return {palette:[...palette],items:result,complete:result.some(x=>x.universe==='mode')&&result.some(x=>x.universe==='bijoux')&&result.some(x=>x.universe==='beaute')};
}
export function shoppingList(items){
 if(!Array.isArray(items))return [];
 const seen=new Set();return items.flatMap(item=>{
 if(!item||typeof item.id!=='string'||seen.has(item.id))return [];
 const search=shoppingSearch({category:item.category,color:item.colorName,style:item.style,material:item.material});
 if(!search)return [];
 seen.add(item.id);return [{id:item.id,category:item.category,search,price:null,currency:'EUR',checked:false}];
 });
}
