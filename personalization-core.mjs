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

// Keywords describe editorial suggestions from the existing model library.
const preferences = {
 mode: {
  Casual:['T-shirt','Jean droit','Baskets','Sac souple'],
  Chic:['Chemisier','Escarpins','Petit sac','Blazer'],
  Classique:['Chemisier','Pantalon / Jean','Mocassins','Sac','Trench'],
  Bohème:['Jupe','Bottines','Sac bandoulière','Debardeur'],
  Minimaliste:['T-shirt','Jean droit','Mocassins','Petit sac'],
  Été:['Debardeur','Jupe','Ballerines'], Hiver:['Haut / Pull','Bottines','Veste'],
  Printemps:['Chemisier','Trench','Ballerines'], Automne:['Gilet / Cardigan','Bottines','Trench'],
  Travail:['Chemisier','Pantalon / Jean','Mocassins','Blazer'],
  Soirée:['Escarpins','Petit sac'], Cérémonie:['Blazer','Escarpins','Petit sac'],
  Quotidien:['T-shirt','Jean droit','Baskets'], Vacances:['Debardeur','Baskets','Sac souple'],
  Droite:['Jean droit'], Ajustée:['Chemisier','Blazer'], Ample:['Haut / Pull','Sac souple']
 },
 deco: {
  Moderne:['Mur','Meuble','Tapis'], Scandinave:['Meuble','Tapis','Coussins','Plaid'],
  Bohème:['Rideaux','Tapis','Coussins','Plaid'], Classique:['Fauteuil','Rideaux','Mur'],
  Bois:['Meuble'], Lin:['Rideaux','Coussins'], Maille:['Plaid'], Velours:['Fauteuil','Canapé','Coussins'], Métal:['Meuble'],
  Réception:['Fauteuil','Coussins'], Fêtes:['Rideaux','Coussins'], Quotidien:['Tapis','Meuble'],
  Printemps:['Rideaux','Mur'], Été:['Rideaux','Tapis'], Automne:['Fauteuil','Tapis','Plaid'], Hiver:['Coussins','Tapis','Plaid']
 },
 bijoux: {
  Casual:['Bracelet','Montre'], Chic:['Boucles d’oreilles','Collier'],
  Classique:['Montre','Collier'], Bohème:['Bracelet','Boucles d’oreilles'], Minimaliste:['Bague','Montre'],
  Soirée:['Boucles d’oreilles','Bague'], Cérémonie:['Collier','Bague'],
  Travail:['Montre','Bracelet'], Quotidien:['Montre','Bague'], Vacances:['Bracelet','Bague'],
  Été:['Bracelet'], Hiver:['Bague'], Printemps:['Collier'], Automne:['Montre']
 },
 beaute: {
  Casual:['Blush','Vernis'], Chic:['Rouge à lèvres','Fard à paupières'],
  Classique:['Rouge à lèvres','Vernis'], Bohème:['Fard à paupières','Blush'], Minimaliste:['Blush','Vernis'],
  Quotidien:['Blush'], Soirée:['Fard à paupières'], Cérémonie:['Rouge à lèvres'],
  Travail:['Vernis','Blush'], Vacances:['Blush','Vernis'],
  Printemps:['Blush'], Été:['Vernis'], Automne:['Fard à paupières'], Hiver:['Rouge à lèvres']
 }
};
const modeFamilies = [
 ['Chemisier','Haut / Pull','T-shirt','Debardeur','Gilet / Cardigan'],
 ['Pantalon / Jean','Jean droit','Jupe'],
 ['Escarpins','Mocassins','Bottines','Ballerines','Baskets'],
 ['Sac','Petit sac','Sac bandoulière','Sac souple'], ['Blazer','Trench','Veste']
];

export function alternativesFor(universe, category, available) {
 const pool = universe === 'mode' ? modeFamilies.find(family => family.includes(category)) ?? [] : available;
 return pool.filter(candidate => available.includes(candidate) && candidate !== category);
}

export function composeInspiration({universe, slots, available, existing, criteria}) {
 const votes = preferences[universe] ?? {};
 const score = category => criteria.reduce((total, criterion) => total + Number(votes[criterion]?.includes(category) ?? false), 0);
 const used = new Set(existing);
 if (!criteria.length && !slots.some(category => used.has(category))) return [...slots];
 if (universe !== 'mode') {
  const pool = [...new Set([...slots,...available])].filter(category => !used.has(category));
  return pool.sort((a,b) => score(b)-score(a)).slice(0,slots.length);
 }
 return slots.map((category,index) => {
  const reserved = slots.slice(index+1);
  const candidates = [category,...alternativesFor(universe,category,available)]
   .filter(candidate => !used.has(candidate) && (candidate === category || !reserved.includes(candidate)));
  const next = candidates.sort((a,b) => score(b)-score(a))[0] ?? null;
  used.add(next);
  return next;
 });
}

// Some categories currently have a single illustration. These are search variants.
export const makeupVariants = {
 'Rouge à lèvres':['Satiné','Mat','Brillant'],
 'Fard à paupières':['Mat','Nacré','Métallisé'],
 'Blush':['Poudre','Crème','Liquide'],
 'Vernis':['Brillant','Mat','Nacré']
};
