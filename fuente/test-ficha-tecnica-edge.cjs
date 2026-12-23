// Edge real, catálogo incluido y mediciones ficticias. No se invoca la impresora.
const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');

// Ejemplo 08/08–09 del Atlas. Los datos de confección son ficticios.
async function taller(page){
 const click=id=>page.click('#'+id),value=id=>page.inputValue('#'+id);
 const edition=()=>page.evaluate(()=>saveState());
 const geometry=()=>page.evaluate(()=>[JSON.stringify(scene),exportPattern('mm'),exportPattern('cm'),vectorExport(scene)]);
 const pending=async(missing,edges)=>{
  const count=await page.evaluate(()=>workshop.summary());
  assert.deepEqual([count.missing,count.edges,count.total],[missing,edges,7])
 };
 const reopen=async data=>{
  await page.reload();
  await page.setInputFiles('#load',{name:'prueba.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  await page.waitForFunction(()=>!!pattern&&scene.length===7);
  assert.equal(await page.evaluate(()=>dirty),false)
 };
 await page.fill('#homeSearch','Campera de entrenamiento');
 await page.locator('#sampleDrawing button').filter({hasText:'Campera de entrenamiento'}).click();
 await page.waitForSelector('#partsList .active');
 await page.selectOption('#deskUnit','cm');
 const old=await edition(),original=await geometry();
 assert.equal(old.taller,undefined);
 await pending(7,181);
 await click('openExports');
 assert.match(await page.innerText('#exportPending'),/181/);
 assert(await page.isHidden('#exportOptions'));
 await click('reviewPending');
 assert(await page.isHidden('#exports'));
 assert(await page.isVisible('#sampleDialog'));
 assert(await page.isHidden('#samplePiece'));
 assert.match(await page.textContent('#samplePreview'),/Medidas en cm/);
 await page.selectOption('#sampleUnit','mm');
 assert.match(await page.textContent('#samplePreview'),/Medidas en mm/);
 await page.selectOption('#sampleUnit','cm');
 assert.equal(await value('sampleCutCount'),'');
 assert.equal((await edition()).taller,undefined,'x2 no confirma una cantidad al abrir');
 await click('sampleUseCount');
 assert.equal(await value('sampleCutCount'),'2');
 await page.fill('#sampleCutCount','3');
 await page.fill('#sampleGrain','Vertical');
 await page.fill('#sampleNotches','Uno en el borde 2');
 await page.selectOption('#sampleEdge','0');
 await page.fill('#sampleAllowance','0');
 await page.selectOption('#sampleEdge','8');
 await page.fill('#sampleAllowance','0,75');
 assert.equal(await page.evaluate(()=>dirty),true);
 await pending(7,179);
 const partial=await edition(),item=partial.taller.piezas[0];
 assert.equal(partial.format,old.format);
 assert.equal(partial.taller.version,1);
 assert.equal(partial.taller.piezas.length,1);
 assert.equal(item.bordes,42);
 assert.equal(item.cantidadCorte,3,'La cantidad manual puede diferir de x2');
 assert.equal(item.hilo,'Vertical');
 assert.equal(item.piquetes,'Uno en el borde 2');
 assert.deepEqual(item.margenesMm,{'1':0,'9':7.5});
 await click('sampleFill');
 await pending(6,139);
 const filled=(await edition()).taller.piezas[0].margenesMm;
 assert.equal(Object.keys(filled).length,42);
 assert.equal(filled[1],0);
 assert.equal(filled[42],7.5);
 await click('sampleUndoFill');
 assert.deepEqual(await edition(),partial);
 assert.deepEqual(await geometry(),original);
 // Fallo simulado de escritura. Después se descarga y se abre un archivo real en Edge.
 await page.evaluate(()=>{window.showSaveFilePicker=async()=>{throw Error('Escritura denegada')}});
 await click('sampleSave');
 await page.waitForFunction(()=>!fileSession.busy);
 assert.match(await page.innerText('#sampleSaveStatus'),/no se pudo|error/i);
 assert(await page.evaluate(()=>dirty));
 assert.deepEqual(await edition(),partial);
 await page.evaluate(()=>{window.showSaveFilePicker=undefined});
 const download=page.waitForEvent('download');
 await page.keyboard.press('Control+s');
 const file=JSON.parse(fs.readFileSync(await (await download).path(),'utf8'));
 assert.deepEqual(file,partial);
 assert.match(await page.innerText('#sampleSaveStatus'),/verificá la descarga/i);
 assert(await page.evaluate(()=>dirty));
 await click('sampleConfirmDownload');
 assert.equal(await page.evaluate(()=>dirty),false);
 await click('sampleClose');
 await page.waitForSelector('#exports');
 assert.match(await page.innerText('#exportPending'),/179/);
 await click('continueDraft');
 assert(await page.isVisible('#exportOptions'));
 assert(await page.isVisible('#dxf'));
 assert(await page.isEnabled('#dxf'));
 await click('closeExports');
 await reopen(file);
 await pending(7,179);
 await page.selectOption('#deskUnit','mm');
 assert.deepEqual(await edition(),partial);
 assert.deepEqual(await geometry(),original);
 assert.equal(await page.evaluate(()=>dirty),false);
 await click('reviewOpen');await click('sampleOpen');
 assert.equal(await value('sampleCutCount'),'3');
 assert.equal(await value('sampleGrain'),'Vertical');
 assert.equal(await value('sampleNotches'),'Uno en el borde 2');
 await page.selectOption('#sampleEdge','0');assert.equal(await value('sampleAllowance'),'0');
 await page.selectOption('#sampleEdge','8');assert.equal(await value('sampleAllowance'),'7,5');
 await page.selectOption('#sampleEdge','9');assert.equal(await value('sampleAllowance'),'');
 await click('sampleClose');await click('reviewClose');
 const changed=structuredClone(file);
 changed.ops[item.pieza]=[['p',0,1,0]];
 await reopen(changed);
 await pending(7,181);
 const review=(await edition()).taller;
 assert.equal(review.porRevisar[0].cantidadCorte,3);
 assert.deepEqual(review.porRevisar[0].margenesMm,item.margenesMm);
 assert(!review.piezas?.length);
 await reopen({...changed,taller:review});
 await click('reviewOpen');await click('sampleOpen');
 assert(await page.isVisible('#samplePrior'));
 assert.match(await page.textContent('#samplePrior'),/Vertical/);
 assert.equal(await value('sampleCutCount'),'');
 await page.selectOption('#sampleEdge','8');
 assert.equal(await value('sampleAllowance'),'');
 await click('sampleClose');await click('reviewClose');
 for(const invalid of [{...file.taller,version:999},{...file.taller,piezas:[{...item,margenesMm:{43:1}}]}]){
  await reopen({...file,taller:invalid});
  assert(await page.evaluate(()=>workshop.summary().invalid));
  assert.match(await page.innerText('#saveStatus'),/taller|ficha/i);
  assert.equal((await edition()).taller,undefined);
  await click('reviewOpen');await click('sampleOpen');
  assert.match(await page.innerText('#sampleSave'),/Guardar copia/);
  await page.evaluate(()=>{
   window.confirm=()=>true;
   window.showSaveFilePicker=async()=>({
    name:'PRUEBA.json',
    createWritable(){window.originalTocado=true;throw Error('No abrir el original')}
   })
  });
  await page.keyboard.press('Control+s');
  await page.waitForFunction(()=>!fileSession.busy&&fileSession.issue);
  assert.match(await page.innerText('#sampleSaveStatus'),/No se pudo guardar/);
  assert.match(await page.evaluate(()=>fileSession.error),/nombre diferente/);
  assert.equal(await page.evaluate(()=>!!window.originalTocado),false);
  await click('sampleClose');await click('reviewClose');
  assert.deepEqual(await geometry(),original)
 }
 await reopen(old);
 await pending(7,181);
 assert.equal((await edition()).taller,undefined);
 await page.reload()
}
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  page.setDefaultTimeout(5000);
  const click=id=>page.click('#'+id),text=()=>page.textContent('#samplePreview');
  const state=()=>page.evaluate(()=>JSON.stringify(saveState()));
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href);
  await taller(page);
  await page.evaluate(()=>{
   openPreset(catalogEntries.find(e=>e.name==='Buzo con capucha'));
   const item=scene.find(p=>/^Bolsillo/.test(p.label)),target=scene.find(p=>/^Delantero/.test(p.label));
   params.placements=checkedPlacements([{name:item.name,target:target.name,x:50,y:69,angle:0}],pattern);
   draw()
  });
  await page.selectOption('#deskUnit','mm');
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
  const selectPiece=i=>page.locator('#sampleList button').nth(i).click();
  await selectPiece(0);
  await page.fill('#sampleCutCount','0');
  assert(await page.isDisabled('#samplePrint'));
  assert(await page.isDisabled('#sampleSave'));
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
  assert(await page.isDisabled('#sampleSave'));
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
  await selectPiece(0);
  assert(await page.isVisible('#sampleUndoFill'));
  await page.selectOption('#sampleEdge','0');
  assert.equal(await page.locator('#sampleEdgeDrawing path').count(),2);
  await page.fill('#sampleAllowance','1');
  assert(await page.isHidden('#sampleUndoFill'));
  await page.fill('#sampleAllowance','0');
  assert.match(await text(),/1 · 0 mm \/ 2–\d+ · 7,5 mm/);
  assert.equal(await page.locator('#samplePreview svg[onload]').count(),0);
  await page.fill('#sampleGrain','Vertical');
  await selectPiece(1);
  assert.equal(await page.inputValue('#sampleCutCount'),'');
  await selectPiece(0);
  assert.equal(await page.inputValue('#sampleCutCount'),'2');
  assert.equal(await page.inputValue('#sampleAllowance'),'');
  await page.fill('#sampleGrain','Paralelo al centro');
  assert.match(await text(),/1 · 0 mm \/ 2–\d+ · 7,5 mm/);
  assert(await page.isEnabled('#samplePrint'));
  await click('sampleView');
  await click('samplePrint');
  assert(await page.isVisible('#samplePrintWarning'));
  assert(await page.isVisible('#sampleDraft'));
  const pdf=await print(process.argv[3]);
  assert.equal(pdf.subarray(0,4).toString(),'%PDF');
  assert(pdf.length>12000);
  await page.waitForSelector('#sampleDialog #samplePreview');
  await click('sampleEdit');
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
  const {taller:workshopData,...base}=JSON.parse(await state());
  assert.equal(workshopData.version,1);
  assert.deepEqual(base,JSON.parse(initial));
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
  await page.reload();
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
  console.log('OK · ficha, PDF, datos pendientes, guardado, reapertura, contorno, incompatibilidad y DXF mm/cm',checked)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
