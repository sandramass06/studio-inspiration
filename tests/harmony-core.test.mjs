import assert from 'node:assert/strict';
import {calculate,name} from './harmony-core.snapshot.mjs';
import '../color-core.js';
const colors=['#e0d4c5','#243b53','#722f37','#a5b39a','#252525','#faf7f0','#e0c0c0','#c0c0a0','#a08060','#ffcc00','#663399'];
let checks=0;
for(const h of colors){
 assert.equal(name(h),globalThis.StudioColors.name(h));
 for(const u of ['mode','deco','beaute','bijoux'])for(let turn=0;turn<3;turn++){
 const p=calculate(h,u,[turn,turn,turn]);assert.equal(p.length,3);
 for(const [title,list] of p){assert.ok(title);assert.equal(list.length,4);assert.equal(list[0],h);assert.ok(list.every(c=>/^#[0-9a-f]{6}$/i.test(c)));}
 checks++;
 }
}
console.log(checks+' harmony scenarios checked');
