import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');

const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
try {
 const page=await browser.newPage();
 page.setDefaultTimeout(7000);
 await page.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:4173/')?route.continue():route.abort());
 await page.goto('http://127.0.0.1:4173/');
 const metrics=await page.evaluate(async()=>{
  const results={};
  for(const [name,slug] of Object.entries(decorPilot)){
   const original=await loadPhoto('assets/decor/pilot/'+slug+'.webp');
   const rawMask=await loadPhoto('assets/decor/pilot/'+slug+'-mask.png');
   const model=await loadAsset(name);
   const expected=document.createElement('canvas');expected.width=original.width;expected.height=original.height;
   const ctx=expected.getContext('2d');ctx.drawImage(rawMask,0,0);
   const raw=ctx.getImageData(0,0,expected.width,expected.height).data;
   for(const target of ['#27598d','#913e5c']){
    const rendition=document.createElement('div');
    await drawPhoto(name,target,rendition);
    const canvas=rendition.querySelector('canvas');
    if(!canvas)throw Error(name+': '+rendition.textContent);
    const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
    const source=model.data.data;
    let changed=0,protectedPixels=0,bleed=0,incorrectWeight=0,alphaDifference=0,edgePixels=0;
    for(let i=0;i<pixels.length;i+=4){
     const isChanged=[0,1,2].some(channel=>pixels[i+channel]!==source[i+channel]);
     if(raw[i]===0){protectedPixels++;if(isChanged)bleed++;}
     if(raw[i]===255&&isChanged)changed++;
     if(raw[i]>0&&raw[i]<255)edgePixels++;
     if(Math.abs(model.mask[i/4]-raw[i]/255)>1e-6)incorrectWeight++;
     if(pixels[i+3]!==source[i+3])alphaDifference++;
    }
    results[name+' '+target]={changed,protectedPixels,bleed,incorrectWeight,alphaDifference,edgePixels,width:canvas.width,height:canvas.height};
   }
  }
  return results;
 });
 const originals=await page.evaluate(async()=>Promise.all(Object.keys(decorOriginals).map(async label=>{const holder=document.createElement('div');await drawPhoto(label,'#27598d',holder);return {label,rendered:!!holder.querySelector('canvas'),distinct:localPhotos[label]===localPhotos[decorOriginals[label]]&&!decorPilot[label]};})));
 assert.equal(originals.length,3);
 assert.ok(originals.every(model=>model.rendered&&model.distinct));
 const dimensions={Fauteuil:188,Tapis:185,Coussins:168,Plaid:158};
 for(const [id,result] of Object.entries(metrics)){
  assert.equal(result.width,dimensions[id.split(' ')[0]]);
  assert.equal(result.height,181);
  assert.ok(result.changed>12000,id);
  assert.ok(result.protectedPixels>10000,id);
  assert.ok(result.edgePixels>100,id);
  assert.equal(result.bleed,0,id);
  assert.equal(result.incorrectWeight,0,id);
  assert.equal(result.alphaDifference,0,id);
 }
 console.log(JSON.stringify(metrics,null,2));

 await page.evaluate(()=>{
  document.getElementById('atelier').hidden=false;
  window.studioAnalyze=async h=>({palettes:['A','B','C'].map(title=>[title,[h,'#27598d','#913e5c','#d0bdad']])});
 });
 await page.locator('[data-atelier-universe="deco"]').click();
 await page.locator('#piece').selectOption('Canapé');
 await page.evaluate(async()=>{await show('#a67667');document.getElementById('results').hidden=false;});
 const harmony=page.locator('#harmonies .harmony').first();
 const shopping=harmony.locator('details').filter({hasText:'Rechercher des articles similaires'});
 await shopping.locator('summary').click();
 const keep=shopping.getByRole('group',{name:/Je conserve/}).getByRole('checkbox').first();
 await keep.check();
 const keptLabel=await harmony.locator('.advice .studio-kept').textContent();
 await shopping.getByLabel('Matière',{exact:true}).selectOption('Maille');
 await shopping.getByRole('button',{name:'Appliquer à la composition'}).click();
 await shopping.getByText('Composition actualisée.').waitFor();
 assert.ok(await keep.isChecked());
 assert.equal(await harmony.locator('.advice .studio-kept').textContent(),keptLabel);
 const plaid=harmony.locator('.visual > div').filter({hasText:'Plaid'});
 assert.equal(await plaid.locator('canvas').count(),1);
 const link=shopping.getByRole('link',{name:/Plaid.*Maille/});
 assert.equal(await link.count(),1);
 const url=new URL(await link.getAttribute('href'));
 assert.equal(url.searchParams.get('tbm'),'shop');
 assert.match(url.searchParams.get('q'),/Plaid.*Maille.*décoration intérieure/);
 assert.deepEqual(JSON.parse(await harmony.getAttribute('data-palette')),['#a67667','#27598d','#913e5c','#d0bdad']);
 console.log('Atelier décoration : sélection Plaid, canvas masqué, requête shopping et palette préservée.');
 assert.equal(await harmony.getByRole('button',{name:'Ajouter à mes inspirations'}).count(),0);
 assert.equal(await harmony.getByRole('button',{name:'Télécharger l’image'}).count(),1);
 const references=page.getByRole('group',{name:'Objets déjà présents dans la pièce'});
 await references.getByLabel('Catégorie de l’objet').selectOption('Tapis');
 await references.getByLabel('Photo facultative de cet objet').setInputFiles('assets/test/pilot-shirt.png');
 await references.getByRole('button',{name:'Ajouter cet objet'}).click();
 const savedPhoto=harmony.locator('[data-decor-reference] img');
 await savedPhoto.waitFor();
 const photoUrl=await savedPhoto.getAttribute('src');
 await page.evaluate(()=>document.dispatchEvent(new Event('studio-account-reset')));
 assert.equal(await page.locator('#harmonies .harmony').count(),0);
 assert.equal(await references.getByRole('button',{name:'Retirer Tapis'}).count(),0);
 assert.equal(await page.evaluate(url=>fetch(url).then(()=>false,()=>true),photoUrl),true);
 console.log('Atelier isolé : sauvegarde cloud masquée, export proposé et photos libérées à la réinitialisation du compte.');

 if(process.env.DECOR_PROOF){
  await page.goto('http://127.0.0.1:4173/#proof');
  await page.evaluate(async()=>{
   const proof=document.createElement('main');
   proof.style.cssText='display:grid;grid-template-columns:repeat(4,190px);gap:10px;max-width:none;background:white;';
   for(const [name,slug] of Object.entries(decorPilot)){
    const cell=document.createElement('div');
    const title=document.createElement('strong');title.textContent=name;
    cell.append(title,document.createElement('br'),await loadPhoto('assets/decor/pilot/'+slug+'.webp'));
    for(const shade of ['#27598d','#913e5c'])await drawPhoto(name,shade,cell);
    proof.append(cell);
   }
   document.body.replaceChildren(proof);
  });
  await page.locator('main').screenshot({path:process.env.DECOR_PROOF});
 }
} finally {
 await browser.close();
}
