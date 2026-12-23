// SPDX-License-Identifier: MPL-2.0
// Fotos ficticias, sin cargas de red. Comprobar los colores y el contorno por separado.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:850}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(/^https?:/,r=>{errors.push(r.request().url());return r.abort()});
  page.setDefaultTimeout(8000);
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href);
  const count=await page.evaluate(async()=>{
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   const canvas=document.createElement('canvas'),w=canvas.width=240,h=canvas.height=260;
   const c=canvas.getContext('2d');
   function rect(color,...bounds){c.fillStyle=color;c.fillRect(...bounds)}
   const analyze=k=>garmentColors(c.getImageData(0,0,w,h).data,w,h,k);
   const base='#334477',accent='#ffcc11',sleeve='#901322';
   function plain(){
    c.clearRect(0,0,w,h);rect(base,46,18,148,222)
   }
   check(!analyze('Pantalón'),'imagen vacía');
   rect('#eeeeee',0,0,w,h);
   check(!analyze('Campera'),'solo fondo');
   plain();rect('#445588',50,18,12,220);
   check(analyze('Camisa').zones.length===0,'sombra');
   rect(accent,64,30,18,30);
   check(!analyze('Remera').zones.length,'insignia aislada');
   plain();rect(accent,46,144,148,28);
   const stripe=analyze('Falda');
   check(stripe.zones.some(z=>z.key==='stripe'&&z.color===accent),'franja horizontal');
   plain();
   for(const y of [72,91,112])rect(accent,50,y,140,4);
   check(analyze('Buzo').zones.some(z=>z.spans?.length===3),'franjas de pecho');
   const data=new Uint8ClampedArray(w*h*4);
   for(let i=0;i<w*h;i++)data.set([30,38,56,255],4*i);
   for(let y=60;y<200;y+=5)for(let x of [30,36,42,198,204,210])data.set([240,240,240,255],(y*w+x)*4);
   check(!sleevePalette(data,w,h).stripes,'puntos sueltos en las mangas');
   plain();rect(accent,46,18,15,220);rect(accent,179,18,15,220);
   const pants=analyze('Pantalón');
   check(pants.zones.some(z=>z.key==='side'),'laterales de pantalón');
   plain();rect(accent,46,215,148,25);
   check(analyze('Short').zones.some(z=>z.key==='end'),'terminación');
   function sport(){
    rect('#eeeeee',0,0,w,h);rect(base,46,18,148,222);
    for(const x of [12,194]){
     rect(base,x,48,34,182);rect(sleeve,x,133,34,97)
    }
    for(const x of [62,160])rect(accent,x,22,18,50)
   }
   sport();
   const jacket=analyze('Campera');
   check(jacket.body===base&&jacket.zones.some(z=>z.key==='shoulder'&&z.color===accent)&&
    jacket.zones.some(z=>z.key==='arm'&&z.color===sleeve),'hombro y manga '+JSON.stringify(jacket));
   const kinds=new Set();
   for(const entry of catalogEntries){
    confirmProject();openPreset(entry);
    const model=productModel(),profile=productProfile(model,model.kind);
    const before=JSON.stringify(saveState());
    kinds.add(model.kind);
    const palette=lotLower(productFamily(model.kind))?pants:hasColorSleeves(model.kind)?jacket:stripe;
    const make=view=>productArt(profile,palette.body,view,50,palette);
    const cloth=make('cloth');
    check(!/NaN|Infinity|undefined/.test(cloth)&&!new DOMParser().parseFromString(cloth,'image/svg+xml').querySelector('parsererror'),entry.name);
    check(!make('technical').includes('data-color-zone'),entry.name+' · técnico');
    check(before===JSON.stringify(saveState()),entry.name+' · edición');
    if(['Campera de entrenamiento','Buzo raglán de medio cierre','Jean recto','Minifalda','Bolso de tela','Chaleco acolchado'].includes(entry.name)){
     check(cloth.includes('data-color-zone'),entry.name+' · proyección');
     const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(cloth);await img.decode()
    }
   }
   confirmProject();openPreset(catalogEntries.find(e=>e.name==='Campera de entrenamiento'));
   displayPhoto(canvas.toDataURL());await $('picture').decode();
   return [catalogEntries.length,kinds.size]
  });
  const state=()=>page.evaluate(()=>JSON.stringify(saveState()));
  await page.locator('#partsList button').filter({hasText:'Manga'}).first().click();
  const before=await state();
  await page.selectOption('#bandCount','3');
  await page.click('#showProduct');await page.click('#sketchCloth');
  const svg=async()=>decodeURIComponent(await page.getAttribute('#productImage','src'));
  assert((await svg()).includes('data-color-zone="arm"'));
  assert((await svg()).includes('data-sleeve-bands'));
  await page.click('#sketchTechnical');
  assert(!/data-sleeve-bands|data-color-zone/.test(await svg()));
  await page.click('#sketchCloth');
  await page.click('#productZones summary');
  await page.fill('[aria-label="Color · Mangas"]','#12ab34');
  assert((await svg()).includes('#12ab34'));
  await page.getByRole('checkbox',{name:'Mangas',exact:true}).uncheck();
  assert(!(await svg()).includes('data-color-zone="arm"'));
  assert((await svg()).includes('data-color-zone="shoulder"'));
  await page.setViewportSize({width:360,height:760});
  assert(await page.evaluate(()=>$('product').scrollWidth<=$('product').clientWidth+1));
  await page.click('#productClose');assert.equal(await state(),before);
  await page.evaluate(()=>displayPhoto(''));
  await page.click('#showProduct');assert(!(await svg()).includes('data-color-zone'));
  assert.deepEqual(errors,[]);
  console.log('OK color · '+count[0]+' bases, '+count[1]+' familias, contraste, sombras, corrección y móvil')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
