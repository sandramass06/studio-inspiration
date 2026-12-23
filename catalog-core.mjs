export const universes=Object.freeze(['mode','deco','beaute','bijoux']);
export function validateModel(m){
 if(!m||typeof m!=='object')return ['model'];
 const e=[];
 if(typeof m.id!=='string'||!/^[a-z0-9-]+$/.test(m.id))e.push('id');
 if(!universes.includes(m.universe))e.push('universe');
 if(typeof m.category!=='string'||!m.category.trim())e.push('category');
 if(!['femme','homme','mixte','non-applicable'].includes(m.audience))e.push('audience');
 for(const k of ['styles','seasons','occasions'])if(!Array.isArray(m[k])||m[k].some(v=>typeof v!=='string'||!v.trim()))e.push(k);
 if(typeof m.asset!=='string'||!/^assets\/models\/[a-z0-9-]+\.(webp|png)$/.test(m.asset))e.push('asset');
 const p=m.provenance;
 if(m.status!=='approved'||!p||!['source','date','evidence'].every(k=>typeof p[k]==='string'&&p[k].trim())||!['commercial','modification','export','thirdPartyReviewed'].every(k=>p[k]===true))e.push('rights');
 return e;
}
export function eligibleModels(models,filters={}){
 const counts=new Map();
 for(const m of models)if(m&&typeof m.id==='string')counts.set(m.id,(counts.get(m.id)||0)+1);
 return models.filter(m=>validateModel(m).length===0&&counts.get(m.id)===1&&(!filters.universe||m.universe===filters.universe)&&(!filters.category||m.category===filters.category)&&(!filters.audience||m.audience===filters.audience||m.audience==='mixte'||m.audience==='non-applicable')&&[['style','styles'],['season','seasons'],['occasion','occasions']].every(([f,k])=>!filters[f]||m[k].includes(filters[f])));
}
