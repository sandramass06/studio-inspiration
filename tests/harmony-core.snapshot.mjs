function hex(a){return '#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('')}
function rgb(h){return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16))}
function mix(a,b,t){return hex(rgb(a).map((v,i)=>v*(1-t)+rgb(b)[i]*t))}
function name(h){
h=h.toLowerCase();
const names={'#f5f0e5':'écru','#b89a62':'doré','#252525':'noir','#d8a6b2':'rose poudré','#f5e9e2':'beige rosé','#bdb6ae':'gris taupe','#a5b39a':'vert sauge','#d5bfa5':'beige naturel','#faf7f0':'blanc cassé'};
if(names[h])return names[h];
const [r,g,b]=rgb(h),max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;
if(max<45)return 'noir';
if(min>235)return 'blanc';
if(d<25)return l<100?'gris foncé':l<175?'gris moyen':'gris clair';

let hue=max===r?60*((g-b)/d%6):max===g?60*((b-r)/d+2):60*((r-g)/d+4);
hue=(hue+360)%360;
if(d<65){
 if(hue<15||hue>=345)return l>=175?'rose poudré':l>=115?'vieux rose':'bordeaux grisé';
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
if(hue>=165&&hue<210&&l<130)return 'bleu pétrole';
if(hue>=210&&hue<260&&l<100)return 'bleu marine';
if(hue>=300&&hue<345&&d<100&&l>140)return 'vieux rose';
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

const harmoniesMode={
  noir:[
    [['#f5f0e5','#292929'],['#722f37','#292929'],['#a8a8a8','#f5f0e5']],
    [['#d8a6b2','#d5bfa5'],['#c5b5d8','#292929'],['#f5e9e2','#79543b']],
    [['#a5b39a','#faf7f0'],['#a8bfd5','#faf7f0'],['#d5bfa5','#986a45']]
  ],
  blanc:[
    [['#243b53','#986a45'],['#292929','#292929'],['#722f37','#79543b']],
    [['#d8a6b2','#d5bfa5'],['#c5b5d8','#ae967c'],['#a8bfd5','#d5bfa5']],
    [['#595c40','#986a45'],['#526b65','#d5bfa5'],['#b56549','#79543b']]
  ],
  gris:[
    [['#243b53','#292929'],['#f5f0e5','#292929'],['#722f37','#292929']],
    [['#d8a6b2','#f5f0e5'],['#c5b5d8','#faf7f0'],['#a8bfd5','#292929']],
    [['#faf7f0','#292929'],['#a5b39a','#faf7f0'],['#526b65','#292929']]
  ],
  beige:[
    [['#243b53','#79543b'],['#292929','#292929'],['#722f37','#79543b']],
    [['#d8a6b2','#ae967c'],['#f5f0e5','#986a45'],['#a8bfd5','#79543b']],
    [['#595c40','#986a45'],['#faf7f0','#79543b'],['#526b65','#986a45']]
  ],
  marron:[
    [['#f5f0e5','#79543b'],['#243b53','#79543b'],['#292929','#292929']],
    [['#d8a6b2','#d5bfa5'],['#a8bfd5','#f5f0e5'],['#f5e9e2','#ae967c']],
    [['#a5b39a','#faf7f0'],['#595c40','#d5bfa5'],['#faf7f0','#986a45']]
  ],
  kaki:[
    [['#f5f0e5','#292929'],['#292929','#986a45'],['#d5bfa5','#79543b']],
    [['#d8a6b2','#d5bfa5'],['#f5e9e2','#ae967c'],['#f5f0e5','#986a45']],
    [['#faf7f0','#986a45'],['#a5b39a','#f5f0e5'],['#d5bfa5','#79543b']]
  ],
  vert:[
    [['#f5f0e5','#292929'],['#292929','#292929'],['#d5bfa5','#79543b']],
    [['#d8a6b2','#d5bfa5'],['#f5e9e2','#ae967c'],['#faf7f0','#986a45']],
    [['#a5b39a','#faf7f0'],['#f5f0e5','#986a45'],['#d5bfa5','#79543b']]
  ],
  marine:[
    [['#f5f0e5','#79543b'],['#722f37','#79543b'],['#a8a8a8','#292929']],
    [['#d8a6b2','#d5bfa5'],['#a8bfd5','#faf7f0'],['#f5e9e2','#ae967c']],
    [['#faf7f0','#986a45'],['#d5bfa5','#79543b'],['#a8bfd5','#faf7f0']]
  ],
  bleu:[
    [['#243b53','#243b53'],['#f5f0e5','#79543b'],['#292929','#292929']],
    [['#d8a6b2','#d5bfa5'],['#f5e9e2','#ae967c'],['#c5b5d8','#faf7f0']],
    [['#faf7f0','#986a45'],['#d5bfa5','#79543b'],['#243b53','#faf7f0']]
  ],
  rose:[
    [['#292929','#292929'],['#243b53','#243b53'],['#f5f0e5','#79543b']],
    [['#f5e9e2','#d5bfa5'],['#c5b5d8','#faf7f0'],['#a8a8a8','#faf7f0']],
    [['#faf7f0','#986a45'],['#a5b39a','#d5bfa5'],['#d5bfa5','#79543b']]
  ],
  rouge:[
    [['#292929','#292929'],['#f5f0e5','#79543b'],['#243b53','#243b53']],
    [['#d8a6b2','#d5bfa5'],['#f5e9e2','#ae967c'],['#a8a8a8','#292929']],
    [['#faf7f0','#986a45'],['#d5bfa5','#79543b'],['#a8bfd5','#faf7f0']]
  ],
  terracotta:[
    [['#f5f0e5','#79543b'],['#292929','#292929'],['#d5bfa5','#79543b']],
    [['#f5e9e2','#ae967c'],['#f5f0e5','#d5bfa5'],['#d5bfa5','#986a45']],
    [['#a5b39a','#d5bfa5'],['#faf7f0','#986a45'],['#595c40','#79543b']]
  ]
};
function calculate(h,universe,rotationTenues){const neutral=Math.max(...rgb(h))-Math.min(...rgb(h))<35;
const opposite=hex(rgb(h).map(v=>255-v));
const palettes=[
['Chic et élégant',[h,'#f5f0e5','#b89a62','#252525']],
['Doux et féminin',[h,neutral?'#d8a6b2':mix(h,'#ffffff',.65),'#f5e9e2','#bdb6ae']],
['Naturel et moderne',[h,neutral?'#a5b39a':mix(opposite,'#b5b09a',.65),'#d5bfa5','#faf7f0']]
];
  palettes.forEach(([title,list],style)=>{
const alternatives=[
['#722f37','#243b53','#b89a62','#f5f0e5'],
['#d8a6b2','#bdb6ae','#c5b5d8','#f5e9e2'],
['#a5b39a','#d5bfa5','#526b65','#faf7f0']
][style];
const distance=(a,b)=>Math.hypot(...rgb(a).map((v,i)=>v-rgb(b)[i]));
for(let i=1;i<list.length;i++){
if(list.slice(0,i).some(c=>distance(c,list[i])<55)){
list[i]=alternatives.find(a=>list.slice(0,i).every(c=>distance(c,a)>=55))||list[i];
}
}
});
  palettes.forEach(([title,list])=>{
const choices=['#d5bfa5','#526b65','#d8a6b2','#243b53','#a5b39a','#722f37','#f5f0e5','#795239','#b89a62','#252525'];
for(let i=1;i<list.length;i++){
const used=list.slice(0,i);
const valid=c=>used.every(a=>name(a)!==name(c)&&Math.hypot(...rgb(a).map((v,j)=>v-rgb(c)[j]))>=45);
if(!valid(list[i])){
list[i]=choices.find(valid)||list[i];
}
}
});
  
if(universe==='mode'){
  const couleur=name(h).toLowerCase();
  let famille='beige';
  if(/noir/.test(couleur))famille='noir';
  else if(/blanc|écru|ivoire/.test(couleur))famille='blanc';
  else if(/gris/.test(couleur))famille='gris';
  else if(/kaki|olive/.test(couleur))famille='kaki';
  else if(/marine/.test(couleur))famille='marine';
  else if(/terracotta|orange|rouille/.test(couleur))famille='terracotta';
  else if(/marron|camel|chocolat|brun/.test(couleur))famille='marron';
  else if(/bordeaux|rouge/.test(couleur))famille='rouge';
  else if(/rose|lilas|violet/.test(couleur))famille='rose';
  else if(/vert/.test(couleur))famille='vert';
  else if(/bleu/.test(couleur))famille='bleu';
  palettes.forEach((palette,style)=>{
    const variantes=harmoniesMode[famille][style];
    const tour=rotationTenues[style]%variantes.length;
    const [haut,accessoire]=variantes[tour];
    palette[1]=[h,haut,accessoire,style===2?haut:accessoire];
  });
}

  if(universe!=='mode'){
const variants=[
[['#f5f0e5','#243b53','#986a45'],['#292929','#d5bfa5','#722f37']],
[['#d8a6b2','#c5b5d8','#f5e9e2'],['#a8bfd5','#faf7f0','#ae967c']],
[['#a5b39a','#d5bfa5','#79543b'],['#526b65','#faf7f0','#986a45']]
];
palettes.forEach((palette,i)=>{const turn=rotationTenues[i]%3;if(!turn)return;const used=[h];for(const c of [...variants[i][turn-1], '#243b53','#f5f0e5','#722f37','#a5b39a','#292929','#d8a6b2']){if(used.length===4)break;if(used.every(a=>Math.hypot(...rgb(a).map((v,j)=>v-rgb(c)[j]))>=35))used.push(c);}if(used.length===4)palette[1]=used;});
}
return palettes;}


export {calculate,name};
