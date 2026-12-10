import assert from 'node:assert/strict';
import {budgetPreference,replaceItem} from '../personalization-core.mjs';
const m={id:'b',universe:'mode',category:'haut',audience:'mixte',styles:[],seasons:[],occasions:[],asset:'assets/models/b.webp',status:'approved',provenance:{source:'fixture',date:'2026-11-29',evidence:'fixture',commercial:true,modification:true,export:true,thirdPartyReviewed:true}};
const items=[{id:'a',universe:'mode',category:'haut',color:'#123456'},{id:'c',universe:'mode',category:'bas'}];
assert.equal(budgetPreference(0,100).max,100);
assert.equal(budgetPreference(100,0),null);
assert.equal(budgetPreference(-1,100),null);
assert.equal(budgetPreference(0,Infinity),null);
assert.equal(budgetPreference(0,100).verifiedPrices,false);
assert.equal(replaceItem(items,0,[m])[0].id,'b');
assert.equal(replaceItem(items,0,[m])[0].color,'#123456');
assert.equal(replaceItem(items,0,[m])[1],items[1]);
assert.equal(replaceItem(items,1,[m]),null);
assert.equal(replaceItem(items,0,[{...m,status:'draft'}]),null);
assert.equal(items[0].id,'a');

const {composeInspiration,alternativesFor}=await import('../personalization-core.mjs');
const mode={universe:'mode',slots:['T-shirt','Baskets'],available:['Chemisier','T-shirt','Escarpins','Baskets'],existing:['Pull']};
assert.deepEqual(composeInspiration({...mode,criteria:[]}),['T-shirt','Baskets']);
assert.deepEqual(composeInspiration({...mode,criteria:['Chic']}),['Chemisier','Escarpins']);
const room={universe:'deco',slots:['Rideaux','Meuble','Fauteuil'],available:['Rideaux','Meuble','Fauteuil','Tapis'],existing:['Canapé','Fauteuil','Rideaux']};
assert.deepEqual(composeInspiration({...room,criteria:['Scandinave']}),['Meuble','Tapis']);
const jewelry={universe:'bijoux',slots:['Montre','Bracelet','Bague'],available:['Montre','Bracelet','Bague','Collier'],existing:['Boucles d’oreilles']};
assert.equal(composeInspiration({...jewelry,criteria:['Chic']})[0],'Collier');
assert.deepEqual(alternativesFor('deco','Tapis',['Tapis','Rideaux']),['Rideaux']);

assert.deepEqual(composeInspiration({universe:'mode',slots:['T-shirt'],available:['T-shirt'],existing:['T-shirt'],criteria:['Chic']}),[null]);
assert.deepEqual(composeInspiration({universe:'beaute',slots:['Blush','Vernis'],available:['Blush','Vernis','Rouge à lèvres','Fard à paupières'],existing:['Blush'],criteria:['Chic']}),['Rouge à lèvres','Fard à paupières']);
