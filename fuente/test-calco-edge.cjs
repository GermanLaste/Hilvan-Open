// SPDX-License-Identifier: MPL-2.0
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href;
  const page=await browser.newPage({viewport:{width:1366,height:768}}),errors=[],requests=[];
  page.setDefaultTimeout(5000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
  const click=id=>page.click('#'+id);
  const capture=async name=>{if(process.argv[3])await page.screenshot({path:path.join(process.argv[3],name+'.png')})};
  const trace=async()=>{
   if(!await page.isVisible('#startTrace'))await click('morePhoto');
   await click('startTrace');
   await page.waitForSelector('#photoLayer')
  };
  async function paste(){
   await page.goto(url);
   await page.evaluate(async()=>{
    const c=document.createElement('canvas'),ctx=c.getContext('2d');
    c.width=600;c.height=600;
    ctx.fillStyle='#eef2f2';ctx.fillRect(0,0,600,600);
    ctx.fillStyle='#225a8b';ctx.fillRect(120,120,360,360);
    const data=new DataTransfer(),blob=await new Promise(resolve=>c.toBlob(resolve));
    data.items.add(new File([blob],'prueba.png',{type:'image/png'}));
    document.body.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,bubbles:true}))
   });
   await page.waitForFunction(()=>$('picture').naturalWidth===600);
   await trace()
  }
  const layer=page.locator('#photoLayer');
  async function stroke(x,y,u=x,v=y){
   await layer.scrollIntoViewIfNeeded();
   const r=await layer.boundingBox(),move=(a,b)=>page.mouse.move(r.x+a*r.width,r.y+b*r.height);
   await move(x,y);await page.mouse.down();await move(u,v);await page.mouse.up()
  }
  await paste();
  assert(await page.isVisible('#draftIntro'));
  assert.equal(await page.locator('#traceShortcuts button:visible').count(),3);
  await stroke(.2,.2,.25,.17);await stroke(.8,.2);
  assert(await page.isHidden('#traceOpen'));
  await stroke(.8,.8);await stroke(.2,.8);
  assert.equal(await page.innerText('#draftActions #traceOpen'),'Cerrar y editar');
  await capture('calco-cerrar');
  const summary=await page.innerText('#draftSummary');
  await click('traceBack');await page.waitForSelector('#answer');
  await click('backPhoto');await trace();
  assert.equal(await page.innerText('#draftSummary'),summary);
  await click('traceOpen');
  assert(await page.evaluate(()=>!!pattern),await page.innerText('#markHint'));
  assert(await page.isHidden('#traceDraft'));
  await capture('calco-editar');
  const state=await page.evaluate(()=>saveState());
  assert.equal(state.format,'HilvanDXF1');
  assert.equal(state.mm,0);assert(state.photo);
  assert(await page.evaluate(()=>pattern.scale===0&&readDxf(pattern.source.text).units===0&&tool==='point'));
  assert(await page.evaluate(()=>patternShapes(ops)[0].nodes.some(n=>n.l&&n.r)));
  await assert.rejects(page.evaluate(()=>exportGuide()),/escala/);
  await page.goto(url);
  await page.evaluate(s=>loadProjectFile(new File([JSON.stringify(s)],'calco.json',{type:'application/json'})),state);
  assert.deepEqual(await page.evaluate(()=>saveState()),state);
  assert(await page.evaluate(()=>pattern.scale===0&&patternShapes(ops)[0].nodes.some(n=>n.l&&n.r)));
  // La primera pieza está cerrada y la segunda sigue abierta.
  await paste();
  await stroke(.1,.2);await stroke(.4,.2);await stroke(.2,.7);await click('traceClose');
  await stroke(.6,.2);await stroke(.9,.2);await stroke(.7,.7);
  assert.equal(await page.innerText('#draftSummary'),'2 contornos · 6 puntos');
  await click('traceOpen');
  assert(await page.evaluate(()=>pattern.parts.length===2&&pattern.parts.every(p=>p.closed)&&mm===0));
  // Una referencia empezada exige validación incluso si todavía falta el valor en mm.
  await paste();
  await stroke(.2,.2);await stroke(.8,.2);await stroke(.5,.8);await click('traceClose');
  assert.equal(await page.innerText('#traceOpen'),'Editar sin escala');
  await click('traceOptions');await page.click('#traceShortcuts [data-mark="scale"]');await stroke(.2,.9,.8,.9);
  await click('traceOpen');
  assert(!await page.evaluate(()=>!!pattern));
  assert.match(await page.innerText('#draftNext'),/distancia conocida/);
  await page.fill('#traceLength','360');await click('traceOpen');
  assert(await page.evaluate(()=>mm>0&&readDxf(exportGuide()).units===4),await page.innerText('#markHint'));
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  console.log('OK · Calco en PC, vuelta desde IA, edición y reapertura sin escala, validación de medida y exportación')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
