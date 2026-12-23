// Edge real, catálogo incluido y mediciones ficticias. No se invoca la impresora.
const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  page.setDefaultTimeout(5000);
  const click=id=>page.click('#'+id),text=()=>page.innerText('#samplePreview');
  const state=()=>page.evaluate(()=>JSON.stringify(saveState()));
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href);
  await page.evaluate(()=>{
   openPreset(catalogEntries.find(e=>e.name==='Buzo con capucha'));
   const item=scene.find(p=>/^Bolsillo/.test(p.label)),target=scene.find(p=>/^Delantero/.test(p.label));
   params.placements=checkedPlacements([{name:item.name,target:target.name,x:50,y:69,angle:0}],pattern);
   draw()
  });
  const initial=await state();
  await click('reviewOpen');await click('sampleOpen');
  const first=await text();
  assert.match(first,/Buzo con capucha/);
  assert.match(first,/Costuras y revisión/);assert.match(first,/Piquetes · pendiente/);
  assert.match(first,/DXF mm .*coordenadas verificadas/);
  assert.match(first,/DXF cm .*coordenadas verificadas/);
  assert.match(first,/Centro en la caja de Delantero · 50 % .*69 %/);
  assert.equal(await page.locator('#samplePreview polygon').count(),1);
  const print=path=>page.pdf({format:'A4',path,margin:{top:'15mm',bottom:'15mm',left:'15mm',right:'15mm'}});
  if(process.argv[4])await print(process.argv[4]);
  const focus=()=>page.evaluate(()=>document.activeElement.id);
  await page.focus('#sampleNext');
  await page.keyboard.press('Enter');
  assert.equal(await focus(),'sampleCutCount');
  await page.selectOption('#samplePiece','0');
  await page.fill('#sampleCutCount','0');
  assert(await page.isDisabled('#samplePrint'));
  assert(await page.isDisabled('#sampleNext'));
  await page.fill('#sampleCutCount','2');
  await click('sampleNext');assert.equal(await focus(),'sampleGrain');
  await page.fill('#sampleGrain','Vertical');
  await click('sampleNext');assert.equal(await focus(),'sampleNotches');
  await page.fill('#sampleNotches','Uno en el borde 2');
  await click('sampleNext');assert.equal(await focus(),'sampleAllowance');
  assert.equal(await page.inputValue('#sampleEdge'),'-1');
  await page.fill('#sampleGrain','Vertical <svg onload=alert()>');
  await page.fill('#sampleAllowance','-4');
  assert(await page.isDisabled('#samplePrint'));
  await page.fill('#sampleAllowance','');
  await page.selectOption('#sampleEdge','0');
  await page.fill('#sampleAllowance','0');
  assert.match(await page.innerText('#sampleFill'),/Copiar 0 mm/);
  await click('sampleFill');
  assert.match(await text(),/1–\d+ · 0 mm/);
  await click('sampleUndoFill');
  await click('sampleNext');
  assert.equal(await focus(),'sampleAllowance');
  assert.equal(await page.inputValue('#sampleEdge'),'1');
  await page.fill('#sampleAllowance','7,5');
  await page.setViewportSize({width:320,height:720});
  await page.evaluate(()=>document.body.classList.add('largeText'));
  const fits=()=>page.evaluate(()=>$('sampleDialog').scrollWidth<=$('sampleDialog').clientWidth);
  assert(await fits(),'El botón de relleno desborda la ficha');
  await click('sampleFill');
  assert(await fits(),'Deshacer desborda la ficha');
  assert.equal(await focus(),'sampleUndoFill');
  assert.match(await text(),/1 · 0 mm \/ 2–\d+ · 7,5 mm/);
  await click('sampleUndoFill');
  assert.equal(await focus(),'sampleAllowance');
  await page.setViewportSize({width:1280,height:720});
  await page.evaluate(()=>document.body.classList.remove('largeText'));
  assert.match(await text(),/1 · 0 mm \/ 2 · 7,5 mm \/ 3–\d+ · pendiente/);
  await click('sampleFill');
  await click('sampleNext');
  assert.equal(await page.inputValue('#samplePiece'),'1');
  assert.equal(await focus(),'sampleCutCount');
  assert.equal(await page.inputValue('#sampleAllowance'),'');
  await page.selectOption('#samplePiece','0');
  assert(await page.isVisible('#sampleUndoFill'));
  await page.selectOption('#sampleEdge','0');
  assert.equal(await page.locator('#sampleEdgeDrawing path').count(),2);
  await page.fill('#sampleAllowance','1');
  assert(await page.isHidden('#sampleUndoFill'));
  await page.fill('#sampleAllowance','0');
  assert.match(await text(),/1 · 0 mm \/ 2–\d+ · 7,5 mm/);
  assert.equal(await page.locator('#samplePreview svg[onload]').count(),0);
  await page.fill('#sampleGrain','Vertical');
  await page.selectOption('#samplePiece','1');
  assert.equal(await page.inputValue('#sampleCutCount'),'');
  await page.selectOption('#samplePiece','0');
  assert.equal(await page.inputValue('#sampleCutCount'),'2');
  assert.equal(await page.inputValue('#sampleAllowance'),'');
  await page.fill('#sampleGrain','Paralelo al centro');
  assert.match(await text(),/1 · 0 mm \/ 2–\d+ · 7,5 mm/);
  assert(await page.isEnabled('#samplePrint'));
  const pdf=await print(process.argv[3]);
  assert.equal(pdf.subarray(0,4).toString(),'%PDF');
  assert(pdf.length>12000);
  await page.waitForSelector('#sampleDialog #samplePreview');
  await page.setViewportSize({width:360,height:720});
  await page.evaluate(()=>document.body.classList.add('largeText'));
  await page.emulateMedia({colorScheme:'dark'});
  await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
  await click('sampleNext');
  assert.equal(await focus(),'sampleCutCount');
  await page.fill('#sampleCutCount','0');
  assert(await page.isDisabled('#samplePiece'));
  await page.fill('#sampleAllowance','0');
  await page.fill('#sampleCutCount','1');
  await page.fill('#sampleGrain','Vertical');
  await page.fill('#sampleNotches','Sin piquetes');
  await page.selectOption('#samplePiece','0');
  await page.selectOption('#samplePiece','1');
  assert.equal(await page.inputValue('#sampleAllowance'),'0');
  const pieces=await page.locator('#samplePiece option').count();
  for(let i=2;i<pieces;i++){
   await click('sampleNext');
   assert.equal(await page.inputValue('#samplePiece'),String(i));
   await page.fill('#sampleCutCount','1');
   await page.fill('#sampleGrain','Vertical');
   await page.fill('#sampleNotches','Sin piquetes');
   await page.fill('#sampleAllowance','5');
  }
  assert(await page.isDisabled('#sampleNext'));
  assert.match(await text(),/Datos del taller completos/);
  await page.selectOption('#samplePiece','0');
  await page.fill('#sampleNotches','');
  await page.selectOption('#samplePiece',String(pieces-1));
  await click('sampleNext');
  assert.equal(await page.inputValue('#samplePiece'),'0');
  assert.equal(await focus(),'sampleNotches');
  assert(await fits());
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'sampleOpen');
  await click('sampleOpen');assert.match(await text(),/Paralelo al centro/);
  await click('sampleClose');await click('reviewClose');
  assert.equal(await state(),initial);
  const failures=await page.evaluate(()=>{
   const raw=exportPattern('cm'),parts=patternShapes(ops);
   return [
    ()=>checkGuide(raw,parts,mm,'mm'),
    ()=>checkGuide(raw,parts.slice(1),mm,'cm'),
    ()=>checkGuide(raw,parts,mm*1.1,'cm'),
    ()=>checkGuide(raw,[{...parts[0],layer:'otra'},...parts.slice(1)],mm,'cm')
   ].map(run=>{try{run();return false}catch{return true}})
  });
  assert.deepEqual(failures,[true,true,true,true]);
  await page.evaluate(()=>{mm=0;draw()});
  await click('reviewOpen');await click('sampleOpen');
  const unscaled=await text();
  assert.match(unscaled,/DXF pendiente de escala/);
  assert.doesNotMatch(unscaled,/Paralelo al centro|coordenadas verificadas/);
  await click('sampleClose');await click('reviewClose');
  const checked=await page.evaluate(()=>{
   let maxGap=0;
   const check=()=>{
    for(const unit of ['cm','mm'])exportGuide(unit,report=>{maxGap=Math.max(maxGap,report.maxGap)})
   };
   startTee('');mm=1;check();
   for(const entry of catalogEntries){openPattern(presetSource(entry));check()}
   return {catalog:catalogEntries.length,maxGap}
  });
  assert(checked.catalog>=123&&checked.maxGap<.1);
  assert.deepEqual(errors,[]);
  console.log('OK · ficha, PDF, márgenes por borde, datos pendientes y DXF mm/cm',checked)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
