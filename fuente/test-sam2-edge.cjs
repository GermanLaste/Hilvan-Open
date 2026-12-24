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
   await click('morePhoto');await loc('manualJacket').waitFor();await page.evaluate(()=>$('picture').decode());
   assert(await loc('scanJacket').isHidden());
   await page.evaluate(()=>$('scanJacket').click());assert(await loc('localJacketResult').isHidden());
   await click('manualJacket');await page.locator('#samPanel summary').click();
   assert(await loc('confirmJacket').isHidden());
   assert(await loc('cancelJacket').isVisible());
   assert.doesNotMatch(await loc('samPanel').innerText(),/JSON|HilvanSAM/);
   assert.equal(await loc('samPanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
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
   await loc('samFile').setInputFiles({name:'incompleta.json',mimeType:'application/json',buffer:Buffer.from('{')});
   await page.waitForFunction(()=>$('samStatus').textContent.includes('No se pudo leer la máscara'));
   assert(await loc('samUse').isHidden());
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
  // Simular solo el canal nativo. Pegar no debe iniciar la inferencia ni descargar nada.
  page.on('download',()=>errors.push('Archivo intermedio inesperado'));
  await page.addInitScript(()=>{
   const bus=new EventTarget();
   window.sent=[];
   Object.defineProperty(window.chrome,'webview',{value:{
    addEventListener:bus.addEventListener.bind(bus),removeEventListener:bus.removeEventListener.bind(bus),
    postMessage:data=>sent.push(data)
   }});
   window.reply=(i,extra={})=>{
    const {id,width,height}=sent[i].request;
    bus.dispatchEvent(new MessageEvent('message',{data:{version:'HilvanSAM2Mascara1',id,width,height,
     outline:[[.2,.2],[.8,.2],[.8,.7],[.2,.7]],...extra}}))
   }
  });
  const url=pathToFileURL(path.resolve(process.argv[2]||'fuente/plantilla.html')).href;
  await page.goto('about:blank');
  await page.goto(url+'#hilvan-sam2');
  const paste=async width=>{
   await page.evaluate(async w=>{
    const c=document.createElement('canvas');c.width=w;c.height=300;
    c.getContext('2d').fillRect(70,40,160,215);
    const data=new DataTransfer(),blob=await new Promise(resolve=>c.toBlob(resolve));
    data.items.add(new File([blob],'ensayo.png',{type:'image/png'}));
    document.body.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,bubbles:true}))
   },width);
   await page.waitForFunction(w=>$('picture').naturalWidth===w&&!$('pasteNotice').hidden,width);
   await click('morePhoto');await page.evaluate(()=>{photoScan={worn:true,rect:[.3,.3,.4,.4]}})
  };
  const send=async n=>{await click('scanJacket');await page.waitForFunction(count=>sent.length===count,n)};
  await paste(320);assert.equal(await page.evaluate(()=>sent.length),0);
  await click('startTrace');
  const layer=loc('photoLayer'),{width:w,height:h}=await layer.boundingBox();
  for(const [x,y] of [[.2,.2],[.5,.2],[.5,.5],[.2,.2],[.6,.6],[.8,.6],[.8,.8]]){
   await layer.click({position:{x:x*w,y:y*h}})
  }
  assert.equal(await loc('traceOpen').innerText(),'Cerrar y editar');
  const summary=await loc('draftSummary').textContent();
  assert.match(summary,/2 contornos · 6 puntos/);
  assert(await loc('draftJacket').isHidden());await click('traceOptions');
  await click('draftJacket');await page.waitForFunction(()=>sent.length===1);
  assert.equal(await loc('scanJacket').getAttribute('aria-busy'),'true');
  await click('scanJacket');await page.evaluate(()=>reply(0));
  assert(await loc('localJacketResult').isHidden());
  await click('startTrace');assert.equal(await loc('draftSummary').textContent(),summary);
  assert(await loc('traceClose').isEnabled());assert(await loc('markUndo').isEnabled());
  await click('traceOptions');await click('draftJacket');await page.waitForFunction(()=>sent.length===2);
  await paste(330);await page.evaluate(()=>reply(1));
  assert(await loc('localJacketResult').isHidden());
  await send(3);
  assert(await page.evaluate(()=>sent[2].request.points.length===3&&sent[2].png.startsWith('iVBOR')));
  await page.evaluate(()=>reply(2,{width:331}));
  await loc('cancelJacket').waitFor();assert(await loc('confirmJacket').isDisabled());
  assert.match(await loc('jacketStatus').innerText(),/no pudo/);
  await click('cancelJacket');await send(4);
  await page.evaluate(()=>{reply(1);reply(3)});
  await loc('confirmJacket').waitFor();assert(await loc('confirmJacket').isEnabled());
  await page.locator('#samPanel summary').click();
  assert(await loc('samExport').isHidden());await click('samRefine');
  await page.waitForFunction(()=>sent.length===5);await page.evaluate(()=>reply(4));
  await click('samUse');await click('confirmJacket');await click('compareJacket');
  const reading=JSON.parse(await loc('answer').inputValue());
  assert.equal(reading.toma,'puesta');assert.equal(reading.proporcion,null);
  assert.deepEqual(errors,[]);console.log('OK SAM 2 · archivo, canal simulado, cancelación, cambio de foto y corrección sin descargas')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
