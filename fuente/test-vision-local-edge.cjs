// Una ilustración en memoria. La descarga nunca debe contener el raster.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:820}}),errors=[];
  page.on('pageerror',e=>errors.push(e.stack));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  page.setDefaultTimeout(6000);
  const url=pathToFileURL(path.resolve(process.argv[2]||'fuente/plantilla.html')).href;
  const loc=id=>page.locator('#'+id),click=id=>loc(id).click();
  const upload=async blank=>{
   const data=await page.evaluate(empty=>{
    const c=document.createElement('canvas');c.width=c.height=384;
    const ctx=c.getContext('2d');ctx.fillStyle='#eee';ctx.fillRect(0,0,384,384);
    if(!empty){
     ctx.fillStyle='#283349';ctx.beginPath();
     for(const [x,y] of [[165,20],[219,20],[219,38],[293,69],[314,335],[280,335],[266,186],[266,320],[118,320],[118,186],[104,335],[70,335],[91,69],[165,38]])ctx.lineTo(x,y);
     ctx.closePath();ctx.fill();ctx.fillStyle='#bac2cd';ctx.fillRect(190,50,4,270);ctx.fillRect(120,288,144,3);
     ctx.strokeStyle='#eee';ctx.lineWidth=3;
     for(const s of [-1,1]){
      ctx.beginPath();ctx.moveTo(192+s*39,52);ctx.lineTo(192+s*81,102);ctx.stroke();
      for(let k=0;k<3;k++){
       ctx.beginPath();ctx.moveTo(192+s*(96-7*k),80);ctx.lineTo(192+s*(114-7*k),304);ctx.stroke()
      }
     }
    }
    return c.toDataURL().split(',')[1]
   },blank);
   await page.setInputFiles('#file',{name:'taller-privado.png',mimeType:'image/png',buffer:Buffer.from(data,'base64')});
   await click('morePhoto');await page.waitForSelector('#photoIntro #manualJacket');
   await page.evaluate(()=>$('picture').decode())
  };
  const direct=async()=>{
   await page.goto('about:blank');await page.goto(url+'#hilvan-sam2');
   // Simular únicamente la máscara de la ilustración. Las zonas se calculan en la mesa.
   await page.evaluate(()=>{
    samMask.automatic=async()=>[[165,20],[219,20],[219,38],[293,69],[314,335],[280,335],[266,186],[266,320],[118,320],[118,186],[104,335],[70,335],[91,69],[165,38]].map(p=>p.map(v=>v/384))
   })
  };
  await page.addInitScript(()=>Object.defineProperty(window.chrome,'webview',{value:{postMessage(){}}}));
  const scan=async()=>{await click('scanJacket');await loc('localJacketResult').waitFor()};
  await direct();await upload(false);await scan();
  assert(await loc('compareJacket').isVisible(),await loc('jacketStatus').innerText());
  const preview=()=>page.evaluate(()=>$('jacketMap').toDataURL());
  const all=await preview();await loc('jacketZone').selectOption({label:'Torso'});
  assert.notEqual(all,await preview());
  await click('markMouth');
  await loc('jacketMap').press('Escape');
  assert.equal(await loc('markMouth').getAttribute('aria-pressed'),'false');
  await click('markMouth');await loc('jacketMap').press('Enter');
  await loc('jacketMap').press('Shift+ArrowDown');await loc('jacketMap').press('Enter');
  assert(await page.locator('#jacketFacts input[value="Bolsillo"]').isChecked());
  await click('clearMouth');assert(await loc('clearMouth').isHidden());
  await click('markMouth');
  const point=async(x,y)=>{
   const box=await loc('jacketMap').boundingBox();
   await loc('jacketMap').click({position:{x:x*box.width,y:y*box.height}})
  };
  await point(.02,.02);assert.match(await loc('mouthStatus').innerText(),/dentro/);
  await point(.37,.59);await point(.36,.72);
  const pending=page.waitForEvent('download');await click('jacketReport');
  const raw=fs.readFileSync(await (await pending).path(),'utf8');
  assert(!/data:image|base64|taller-privado/.test(raw));
  const result=JSON.parse(raw);
  assert.equal(result.version,'HilvanZonas1');
  assert.equal(result.deteccion.source,'SAM 2');
  assert.deepEqual(result.deteccion.muestreo,[384,384]);
  assert.equal(result.bocaManual.length,2);
  assert(Math.abs(result.bocaManual[1][1]-.72)<.01);
  assert(result.fashionpedia.categorias.some(t=>t.id===32));
  assert(result.deteccion.regions.some(t=>t.label==='Torso'));
  assert(!result.deteccion.tags.includes('Bolsillo'));
  await click('compareJacket');
  assert.equal(await loc('error').textContent(),'');
  assert.deepEqual(JSON.parse(await loc('answer').inputValue()),result.lecturaRevisada);
  assert.match(await loc('matches').innerText(),/Campera/i);
  assert(await loc('scanJacket').isHidden());
  await direct();await page.setViewportSize({width:390,height:844});
  await upload(false);await scan();
  assert(await loc('compareJacket').isVisible());
  assert(await page.evaluate(()=>$('dialog').scrollWidth<=$('dialog').clientWidth+1));
  await click('scanJacket');assert(await loc('compareJacket').isHidden());
  await direct();await upload(true);await page.evaluate(()=>{samMask.automatic=async()=>null});await scan();
  assert.match(await loc('jacketStatus').textContent(),/SAM 2 no pudo/);
  assert(await loc('compareJacket').isHidden());
  await direct();await upload(false);
  // Simular una primera grilla sin contorno. La segunda recibe los píxeles originales.
  const attempts=await page.evaluate(async()=>{
   const detect=jacketEvidence,sizes=[];
   try{
    jacketEvidence=(data,w,h)=>{
     sizes.push([w,h]);
     return sizes.length>1?detect(data,w,h):null
    };
    await $('scanJacket').onclick();return sizes
   }finally{jacketEvidence=detect}
  });
  assert.deepEqual(attempts,[[384,384],[365,365]]);
  assert(await loc('compareJacket').isVisible());
  assert.equal(await loc('answer').inputValue(),'');
  for(const width of [390,1366]){
   await page.setViewportSize({width,height:844});
   await page.goto('about:blank');await page.goto(url);await upload(false);
   assert(await loc('scanJacket').isHidden());
   // Reproducir el resultado del detector de pose independientemente del color.
   await page.evaluate(()=>{photoScan={worn:true}});
   await click('manualJacket');
   const status=await loc('jacketStatus').innerText();
   assert.match(status,/Rodeá solo la campera/);
   assert.doesNotMatch(status,/campera puesta/i);
   await loc('jacketMap').press('Enter');await loc('jacketMap').press('Escape');
   assert(await loc('localJacketResult').isHidden());
   assert.equal(await page.evaluate(()=>document.activeElement.id),'manualJacket');
   await click('manualJacket');
   await point(.2,.2);await point(.8,.8);await point(.2,.8);await point(.8,.2);
   await click('confirmJacket');assert(await loc('compareJacket').isHidden());
   await click('resetJacket');
   await point(.2,.2);await point(.8,.2);await point(.8,.8);await point(.2,.8);
   await click('confirmJacket');await click('correctJacket');await click('undoJacket');
   await point(.25,.75);await click('confirmJacket');
   assert.equal(await page.locator('#jacketFacts input:checked').count(),0);
   await page.locator('#jacketFacts input[value="Cierre"]').check();
   await loc('jacketSleeve').selectOption('larga');
   await click('compareJacket');
   const obj=JSON.parse(await loc('answer').inputValue());
   assert.equal(obj.toma,'puesta');assert.equal(obj.manga,'larga');assert.deepEqual(obj.detalles,['Cierre']);
   for(const key of ['silueta','proporcion','ajustes'])assert.equal(obj[key],null);
   assert.equal(await loc('error').textContent(),'');
   assert.match(await loc('matches').innerText(),/Campera/i)
  }
  assert.deepEqual(errors,[]);
  console.log('OK · Máscara simulada, zonas, revisión manual, categorías, descarga sin foto, celular y fallo de SAM 2')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
