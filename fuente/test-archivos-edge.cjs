// Selector sustituido. Edge escribe un archivo real en su almacenamiento privado.
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const url='https://hilvan.test/';
  const html=path.resolve(process.argv[2]||path.join(__dirname,'../Hilvan.html'));
  const context=await browser.newContext();
  // Origen seguro local para el almacenamiento, sin servidor ni tráfico externo.
  const files=new Map([[url,html]]);
  if(path.basename(html)==='plantilla.html'){
   const template=require('node:fs').readFileSync(html,'utf8');
   files.set(url+'mesa.css',path.join(path.dirname(html),'mesa.css'));
   for(const [,name] of template.matchAll(/<script src="([\w-]+\.js)"><\/script>/g))
    files.set(url+name,path.join(path.dirname(html),name))
  }
  await context.route('**/*',route=>{
   const file=files.get(route.request().url());
   return file?route.fulfill({path:file}):route.abort()
  });
  const page=await context.newPage();
  await page.goto(url);
  await page.click('#homeJacket');
  const result=await page.evaluate(async()=>{
   const root=await navigator.storage.getDirectory();
   window.showSaveFilePicker=()=>root.getFileHandle('ensayo.json',{create:true});
   const copy=jacketPilot.proposal(null,[45,57,true]).split.saved;
   openPattern(copy.source,copy.layer,copy);
   const data=JSON.stringify(saveState());
   await saveDesign();
   if(dirty||saveNotice!=='saved')throw Error('Guardado incompleto');
   window.showSaveFilePicker=()=>{throw new DOMException('Cancelado','AbortError')};
   remember(lastSnap());opFor(scene[0].name,['all',0,1,1]);draw();
   await saveDesign();
   if(!dirty)throw Error('Se perdió el aviso tras cancelar');
   revert(false);
   const lengths=parts=>parts.slice(0,2).map(p=>reviewOutline(p.nodes).perimeter);
   const original=lengths(scene).map(n=>n*mm);
   const tests=['mm','cm'].map(unit=>{
    const reread=preparePattern({name:'prueba.dxf',text:exportPattern(unit)});
    const errors=lengths(reread.parts).map((n,i)=>Math.abs(n*reread.scale-original[i]));
    if(reread.units!==unit||reread.parts.length!==10||errors.some(n=>!Number.isFinite(n)||n>.01))throw Error('Escala DXF '+unit);
    return {unit,errors}
   });
   return {data,original,tests}
  });
  await page.close();
  const next=await context.newPage();
  await next.goto(url);
  const text=await next.evaluate(async()=>{
   const root=await navigator.storage.getDirectory(),handle=await root.getFileHandle('ensayo.json');
   return (await handle.getFile()).text()
  });
  assert.equal(text,result.data);
  await next.locator('#load').setInputFiles({name:'ensayo.json',buffer:Buffer.from(text),mimeType:'application/json'});
  await next.waitForFunction(()=>scene.length===10);
  assert.equal(await next.evaluate(()=>JSON.stringify(saveState())),text);
  console.log('OK · destino simulado, escritura, cancelación y nueva pestaña',result.original,JSON.stringify(result.tests))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
