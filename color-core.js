// Pure color extraction, independent of DOM and universe.
(function(root){
function lab(r,g,b){
 const f=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};
 r=f(r);g=f(g);b=f(b);
 const t=v=>v>.008856?Math.cbrt(v):7.787*v+16/116;
 const x=t((.4124564*r+.3575761*g+.1804375*b)/.95047),y=t(.2126729*r+.7151522*g+.072175*b),z=t((.0193339*r+.119192*g+.9503041*b)/1.08883);
 return [116*y-16,500*(x-y),200*(y-z)];
}
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const hex=a=>'#'+a.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
function extract(data,w,h){
 const step=Math.max(1,Math.ceil(Math.sqrt(w*h/18000))), bins=new Map(),edges=[];
 for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){
 const i=(y*w+x)*4;if(data[i+3]<128)continue;
 const rgb=[data[i],data[i+1],data[i+2]],l=lab(...rgb);
 if(x<step||y<step||x>=w-step||y>=h-step)edges.push(l);
 const key=rgb.map(v=>Math.floor(v/16)).join(',');
 let b=bins.get(key);if(!b){b={sum:[0,0,0],n:0,edge:0};bins.set(key,b);}
 b.n++;rgb.forEach((v,j)=>b.sum[j]+=v);
 if(x<step||y<step||x>=w-step||y>=h-step)b.edge++;
 }
 if(!bins.size)return [];
 const all=[...bins.values()].map(b=>({...b,rgb:b.sum.map(v=>v/b.n)}));
 for(const b of all)b.lab=lab(...b.rgb);
 const edgeTotal=edges.length;
 const background=all.filter(b=>edgeTotal&&b.edge/edgeTotal>.22).sort((a,b)=>b.edge-a.edge)[0];
 const foreground=background?all.filter(b=>dist(b.lab,background.lab)>12):all;
 const total=all.reduce((n,b)=>n+b.n,0),fg=foreground.reduce((n,b)=>n+b.n,0);
 const candidates=(fg>=total*.08?foreground:all).sort((a,b)=>b.n-a.n);
 const clusters=[];
 for(const b of candidates){
 const c=clusters.find(c=>dist(c.lab,b.lab)<13);
 if(c){c.rgb=c.rgb.map((v,j)=>(v*c.n+b.rgb[j]*b.n)/(c.n+b.n));c.n+=b.n;c.lab=lab(...c.rgb);}
 else clusters.push({rgb:b.rgb.slice(),lab:b.lab,n:b.n});
 }
 const mass=candidates.reduce((n,b)=>n+b.n,0);
 return clusters.sort((a,b)=>b.n-a.n).filter((c,i)=>i===0||c.n>=mass*.035).slice(0,5).map(c=>hex(c.rgb));
}
function rgb(h){return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16))}
function name(h){
h=h.toLowerCase();
const names={'#f5f0e5':'écru','#b89a62':'doré','#252525':'noir','#d8a6b2':'rose poudré','#f5e9e2':'beige rosé','#bdb6ae':'gris taupe','#a5b39a':'vert sauge','#d5bfa5':'beige naturel','#faf7f0':'blanc cassé'};
Object.assign(names,{'#65715a':'vert kaki grisé','#9b7773':'rose taupe','#c17b78':'rose chaud','#d69a9e':'rose poudré','#c78970':'terracotta douce','#b59a9e':'rose taupe','#b9a08c':'beige rosé','#a88e9e':'mauve grisé'});
if(names[h])return names[h];
const [r,g,b]=rgb(h),max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;
if(max<45)return 'noir';
if(min>235)return 'blanc';
if(d<25&&!(d>=15&&((g>r+5&&g>b+8)||(r>g+8&&Math.abs(g-b)<9)||(r>g+5&&g>b+5))))return l<100?'gris foncé':l<175?'gris moyen':'gris clair';

let hue=max===r?60*((g-b)/d%6):max===g?60*((b-r)/d+2):60*((r-g)/d+4);
hue=(hue+360)%360;
if(d<65){
 if(hue<15||hue>=345)return l>=175?'rose poudré':l>=115?'vieux rose':'bordeaux grisé';
 if(hue>=15&&hue<45&&d<40&&l>=105&&l<155)return 'taupe';
 if(hue>=15&&hue<45)return l>=155?'beige chaud':l>=105?'marron clair':'marron foncé';
 if(hue>=45&&hue<70)return l>=155?'kaki clair':l>=100?'kaki':'olive foncé';
}
  if(d>=25){
if(hue>=15&&hue<45){
if(l<75)return 'chocolat';
if(l<120)return 'marron';
if(l>=155&&l<200&&d<100)return d<=70?'beige chaud':'camel';
if(l>=200&&d<90)return 'sable';
}
if(hue>=70&&hue<165){
if(l<100)return 'vert forêt';
if(d<65&&l>140)return 'vert sauge';
if(hue<100&&l<160)return 'kaki';
}
if(hue>=165&&hue<210&&l<130)return hue<185?'vert pétrole':'bleu pétrole';
if(hue>=210&&hue<260&&l<100)return 'bleu marine';
if(hue>=285&&hue<315&&d<100)return 'violet grisé';
if(hue>=315&&hue<345&&d<100&&l>140)return 'vieux rose';
  }
if(hue<15||hue>=345)return l<90?'bordeaux':l>180?'rose clair':'rouge';
if(hue<45)return l<110?'marron':l>180?'beige chaud':'terracotta';
if(hue<70)return 'jaune';
if(hue<165)return 'vert';
if(hue<200)return 'turquoise';
if(hue<260)return 'bleu';
if(hue<300)return 'violet';
return 'rose';
}


// Jewelry-specific heuristic: prioritize warm metallic pixels and nearby detail,
// not the dominant neutral screenshot background. Never infer metal composition.
function jewelryName(h){
 const [r,g,b]=rgb(h),d=Math.max(r,g,b)-Math.min(r,g,b);
 if(r>=g&&g>b+18&&r-b>=30&&r-g<=65&&r>=115)return 'doré';
 if(r>g+18&&r>b+15&&Math.abs(g-b)<22&&r>=145)return 'or rose (teinte)';
 if(r>g+30&&g>b+12&&r<205)return 'cuivré';
 if(d<=22&&r>=100&&r<235)return 'gris argenté';
 return name(h);
}
function extractJewelry(data,w,h){
 const step=Math.max(1,Math.ceil(Math.sqrt(w*h/30000)));
 const bins=new Map(), samples=[], edgeBins=new Map();let total=0,edgeTotal=0;
 for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){
  const i=(y*w+x)*4;if(data[i+3]<128)continue;total++;
  const c=[data[i],data[i+1],data[i+2]],label=jewelryName(hex(c));
  samples.push({x,y,c,label});
  if(x<step||y<step||x>=w-step||y>=h-step){edgeTotal++;edgeBins.set(label,(edgeBins.get(label)||0)+1);}
  if(!['doré','or rose (teinte)','cuivré'].includes(label))continue;
  const key=label;let v=bins.get(key);if(!v){v={n:0,sum:[0,0,0],x:0,y:0};bins.set(key,v);}
  v.n++;v.x+=x;v.y+=y;c.forEach((a,j)=>v.sum[j]+=a);
 }
 const metals=[...bins.entries()].filter(([label,v])=>v.n>=Math.max(8,total*.008)&&(edgeBins.get(label)||0)<edgeTotal*.35).map(([,v])=>v).sort((a,b)=>b.n-a.n);
 if(!metals.length)return extract(data,w,h);
 const primary=metals[0],cx=primary.x/primary.n,cy=primary.y/primary.n;
 const radius=Math.min(w,h)*.24;
 const detail=new Map();let nearby=0;
 for(const p of samples){
  if(Math.hypot(p.x-cx,p.y-cy)>radius)continue;nearby++;
  const [r,g,b]=p.c,d=Math.max(r,g,b)-Math.min(r,g,b);
  if(p.label==='gris argenté'&&Math.max(r,g,b)<220&&Math.min(r,g,b)>105&&d<=12||d>=65&&!['doré','or rose (teinte)','cuivré'].includes(p.label)){
   let v=detail.get(p.label);if(!v){v={n:0,sum:[0,0,0]};detail.set(p.label,v);}
   v.n++;p.c.forEach((a,j)=>v.sum[j]+=a);
  }
 }
 const colors=metals.map(v=>hex(v.sum.map(a=>a/v.n)));
 for(const v of [...detail.values()].sort((a,b)=>b.n-a.n)){
  if(v.n<Math.max(6,nearby*.025))continue;
  const c=hex(v.sum.map(a=>a/v.n));if(colors.every(k=>dist(lab(...rgb(k)),lab(...rgb(c)))>15))colors.push(c);
 }
 return colors.slice(0,5);
}
root.StudioColors={extract,lab,dist,name,jewelryName,extractJewelry};
})(globalThis);
