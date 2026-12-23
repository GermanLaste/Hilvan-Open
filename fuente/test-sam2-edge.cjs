// SPDX-License-Identifier: MPL-2.0
// Intercambio real en el navegador con un resultado sintético del adaptador.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  await page.context().setOffline(true);page.setDefaultTimeout(6000);
  const loc=id=>page.locator('#'+id),click=id=>loc(id).click();
  const save=async id=>{
   const pending=page.waitForEvent('download');await click(id);
   return fs.readFileSync(await (await pending).path())
  };
  const point=async(x,y)=>{
   const box=await loc('jacketMap').boundingBox();
   await loc('jacketMap').click({position:{x:x*box.width,y:y*box.height}})
  };
  for(const width of [390,1366]){
   await page.setViewportSize({width,height:840});
   await page.goto(pathToFileURL(path.resolve(process.argv[2]||'fuente/plantilla.html')).href);
   const png=await page.evaluate(()=>{
    const c=document.createElement('canvas');c.width=400;c.height=320;
    c.getContext('2d').fillRect(80,64,240,192);return c.toDataURL().split(',')[1]
   });
   await loc('file').setInputFiles({name:'privada.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
   await loc('manualJacket').waitFor();await page.evaluate(()=>$('picture').decode());
   await click('manualJacket');await page.locator('#samPanel summary').click();
   await point(.1,.1);await click('samExport');assert(await loc('samRequest').isDisabled());
   await point(.9,.9);await point(.4,.4);
   await loc('samMode').selectOption('0');await point(.14,.14);
   const image=await save('samExport'),req=JSON.parse(await save('samRequest'));
   assert.equal(req.version,'HilvanSAM2Entrada1');assert.match(req.id,/^[a-f0-9]{32}$/);
   const digest=await page.evaluate(async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(bytes))),n=>n.toString(16).padStart(2,'0')).join(''),[...image]);
   assert.equal(req.sha256,digest);assert.deepEqual(req.points.map(p=>p[2]),[1,0]);
   assert(Math.abs(req.box[0]-.1)<.01&&Math.abs(req.box[3]-.9)<.01);
   const mask={version:'HilvanSAM2Mascara1',id:req.id,width:400,height:320,outline:[[.2,.2],[.8,.2],[.8,.8],[.2,.8]]};
   const read=async value=>{
    await loc('samFile').setInputFiles({name:'mask.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(value))})
   };
   for(const bad of [{id:'viejo'},{width:401},{outline:[[0,0],[1,1],[1,0],[0,1]]},{outline:[[0,0],[1,0],[1,1],[0,1]]},{outline:[[1,1],[1,2],[0,0]]}]){
    await read({...mask,...bad});assert(await loc('samUse').isHidden())
   }
   await read(mask);await click('samDiscard');assert(await loc('samUse').isHidden());
   await read(mask);await click('samUse');await click('confirmJacket');
   const report=JSON.parse(await save('jacketReport'));
   assert.deepEqual(report.deteccion.outline,mask.outline);assert.equal(report.deteccion.source,'SAM 2');
   assert.equal(report.lecturaRevisada.proporcion,null);assert(!/privada|data:image|sha256/.test(JSON.stringify(report)));
   assert(await loc('samRequest').isDisabled());assert(await loc('samImport').isDisabled())
  }
  assert.deepEqual(errors,[]);console.log('OK SAM 2 · PNG, pedido, marcas y máscara simulada en Edge sin conexión')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
