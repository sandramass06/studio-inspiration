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
root.StudioColors={extract,lab,dist};
})(globalThis);
