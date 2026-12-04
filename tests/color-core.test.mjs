import assert from 'node:assert/strict';
import '../color-core.js';
const {extract,lab,dist}=globalThis.StudioColors;
function fixture(bg,fg){const w=100,h=100,d=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=x>=20&&x<80&&y>=20&&y<80?fg:bg;d.set([...c,255],(y*w+x)*4);}return extract(d,w,h);}
for(const [bg,fg,expected] of [[[240,240,240],[224,212,197],'#e0d4c5'],[[255,255,255],[20,45,80],'#142d50'],[[245,245,245],[140,45,65],'#8c2d41'],[[230,230,230],[185,154,98],'#b99a62']])assert.equal(fixture(bg,fg)[0],expected);
assert.equal(fixture([240,240,240],[240,240,240])[0],'#f0f0f0');
assert.equal(extract(new Uint8ClampedArray(400),10,10).length,0);
assert.ok(dist(lab(224,212,197),lab(225,213,198))<2);
console.log('7 color extraction checks passed');

for(const [h,n] of [['#e0c0c0','rose poudré'],['#c0c0a0','kaki clair'],['#e0e0e0','gris clair'],['#a08060','marron clair'],['#e0d4c5','beige chaud']])assert.equal(globalThis.StudioColors.name(h),n);
console.log('5 naming checks passed');
