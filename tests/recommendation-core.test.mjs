import assert from 'node:assert/strict';
import {selectModels,shoppingSearch} from '../recommendation-core.mjs';
const m={id:'a',universe:'mode',category:'chemise',audience:'homme',styles:['chic'],seasons:[],occasions:[],asset:'assets/models/a.webp',status:'approved',provenance:{source:'fixture',date:'2026-11-29',evidence:'fixture',commercial:true,modification:true,export:true,thirdPartyReviewed:true}};
const models=[m,{...m,id:'b'},{...m,id:'c',status:'draft'}];
assert.equal(selectModels(models,{},0,4).map(x=>x.id).join(','),'a,b');
assert.equal(selectModels(models,{},1,4).map(x=>x.id).join(','),'b,a');
assert.equal(selectModels(models,{},-1,1)[0].id,'b');
assert.equal(selectModels(models,{},0,4,['a'])[0].id,'b');
assert.equal(selectModels(models,{audience:'femme'}).length,0);
assert.equal(selectModels(models,{},0,0).length,0);
assert.equal(shoppingSearch({color:'bleu'}),null);
assert.equal(shoppingSearch({category:'chemise',color:'bleu marine'}).query,'chemise bleu marine');
assert.equal(shoppingSearch({category:'chemise'}).verifiedProduct,false);
assert.equal(shoppingSearch({category:'a&b'}).url,'https://www.google.com/search?q=a%26b');

const {personalizedShoppingSearch}=await import('../recommendation-core.mjs');
for(const universe of ['mode','deco','beaute','bijoux']){
 const result=personalizedShoppingSearch({category:'Article',color:'bleu',criteria:['Chic','Été'],universe});
 assert.ok(result.query.includes('bleu'));assert.ok(result.query.includes('Été'));assert.ok(result.url.endsWith('&tbm=shop'));assert.equal(result.verifiedProduct,false);
}
assert.equal(personalizedShoppingSearch({color:'bleu'}),null);
