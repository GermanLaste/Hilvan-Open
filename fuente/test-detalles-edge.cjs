const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:820}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(3500);
  const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href;
  await page.goto(url);
  const click=id=>page.click('#'+id);
  const snapshot=()=>page.evaluate(()=>JSON.stringify([saveState(),vectorExport(currentShapes())]));
  await page.evaluate(()=>{
   openPreset(catalogEntries.find(e=>e.name==='Remera boxy'));
   params.tuning={length:2};
   opFor(scene[1].name,['all',0,2,1]);draw()
  });
  const original=await snapshot();
  await click('addDetail');
  await page.fill('#detailX','0');assert(await page.isDisabled('#detailApply'));
  await page.fill('#detailX','66');await page.fill('#detailWidth','110');
  assert(await page.isEnabled('#detailApply'),await page.innerText('#detailStatus'));
  await click('detailApply');
  const added=await snapshot(),[state]=JSON.parse(added);
  assert.equal(state.format,'HilvanDXF8');assert.equal(state.placements.length,1);
  assert.equal(state.source.text,JSON.parse(original)[0].source.text);
  assert.equal(await page.evaluate(()=>currentShapes(true).length),4);
  assert.match(await page.evaluate(()=>$('changeRows').lastElementChild.textContent),/Pieza nueva/);
  assert.equal(await page.evaluate(()=>readDxf(exportPattern()).paths.length),5);
  assert.equal(await page.locator('.accessoryMark').count(),1);
  await click('undo');assert.equal(await snapshot(),original);await click('redo');assert.equal(await snapshot(),added);
  await click('addDetail');await page.fill('#detailAngle','10');await click('detailApply');
  const changed=await snapshot();assert.notEqual(changed,added);
  await click('addDetail');await page.selectOption('#detailPiece','');
  assert(await page.isDisabled('#detailApply'));await page.fill('#detailX','32');await click('detailApply');
  const two=await snapshot();assert.equal(JSON.parse(two)[0].pockets.length,2);
  // Un retoque posterior puede acercar las marcas sin sacar ninguna del delantero.
  assert(await page.evaluate(()=>{
   remember(lastSnap());
   const [a,b]=params.placements;b.x=a.x;
   const overlap=reviewPattern(reviewDefaults()).rows.some(r=>r.level==='warn'&&/otra marca/.test(r.body));
   revert(false);return overlap
  }),'Revisar molde tiene que avisar si las marcas se superponen');
  assert.equal(await snapshot(),two);
  await page.evaluate(()=>confirmProject());
  await page.setInputFiles('#load',{name:'prueba.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(JSON.parse(two)[0]))});
  await page.waitForFunction(()=>before.length===0);
  assert.equal(await snapshot(),two);
  await page.evaluate(()=>{
   const patch=scene.at(-1);
   remember(lastSnap());opFor(patch.name,['all',0,8,1]);draw();selectPart(patch.name)
  });
  await click('addDetail');
  assert(await page.isEnabled('#detailWidth'),'Mover la pieza suelta conserva el ajuste de ancho');
  await page.fill('#detailWidth','118');await click('detailApply');
  const moved=await snapshot();
  assert(await page.evaluate(()=>{
   const patch=scene.at(-1),base=pattern.parts.at(-1);
   return Math.abs(box(points(patch.nodes)).w*mm-118)<.001&&Math.abs(patch.nodes[0].p[0]-base.nodes[0].p[0]-8)<1e-6
  }),'Conservar el desplazamiento al redimensionar');
  await page.evaluate(()=>{const data=copy(saveState());confirmProject();openPattern(data.source,data.layer,data)});
  assert.equal(await snapshot(),moved);
  await page.evaluate(data=>{confirmProject();openPattern(data.source,data.layer,data)},JSON.parse(two)[0]);
  await click('addDetail');await click('detailRemove');assert.equal(await page.evaluate(()=>scene.length),5);
  await click('undo');assert.equal(await snapshot(),two);
  assert(await page.evaluate(()=>{
   const data=copy(saveState());data.pockets[0].w=-1;
   try{openPattern(data.source,data.layer,data)}catch{return true}return false
  }));
  assert.equal(await snapshot(),two);
  await page.reload();
  const picture='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jK9sAAAAASUVORK5CYII=';
  const init=()=>page.evaluate(src=>{reference(src);toggleReading(true);return $('prompt').value.length},picture);
  const length=await init();assert(length>2350&&length<60000,'Consigna · '+length);
  const item={tipo:'bolsillo_aplicado',vista:'frente',zona:'pecho',caja:[620,240,840,480],estado:'visible'};
  const reading={prenda:'Remera',visible:true,rasgos:'Remera de frente',manga:'corta',detalles:['Bolsillo'],silueta:[97,100,99],elementos:[item]};
  const answer=async obj=>page.fill('#answer',typeof obj==='string'?obj:JSON.stringify(obj));
  for(const data of [{...item,caja:[1,2,1,4]},{...item,mm:120},{...item,caja:[1,2,1001,3]},{...item,tipo:'otro'}]){
   await answer({...reading,elementos:[data]});assert(await page.innerText('#error'))
  }
  await answer(JSON.stringify(reading).replace('"estado":','"estado":"visible","estado":'));
  assert(await page.innerText('#error'));
  await answer(reading);await page.selectOption('#visualBase',{label:'Remera boxy'});
  await click('apply');await page.waitForSelector('#detailDialog[open]');
  assert.equal(await page.inputValue('#detailX'),'73');
  const plain=await snapshot();
  await click('detailApply');assert.equal(await page.evaluate(()=>scene.length),5);
  await click('undo');assert.equal(await snapshot(),plain);
  await click('redo');
  await page.evaluate(()=>{$('garment').value=autoTarget;toggleReading(true)});
  await answer(reading);await click('apply');
  assert.match(await page.innerText('#detailHint'),/Ya hay/);
  await click('detailSkip');assert.equal(await page.evaluate(()=>scene.length),5);
  await page.reload();await init();
  await answer({...reading,rasgos:'Vista de perfil'});await page.selectOption('#visualBase',{label:'Remera boxy'});
  await click('apply');assert(!await page.isVisible('#detailDialog'));assert.equal(await page.evaluate(()=>scene.length),4);
  for(const [estado,width] of [['dudoso',1366],['visible',1366],['visible',390]]){
   await page.setViewportSize({width,height:820});
   await page.reload();await init();
   const shirt=await page.evaluate(()=>trackName);
   await answer({...reading,prenda:'Campera',manga:'larga',rasgos:'Campera frontal',detalles:['Recorte'],
    elementos:[{tipo:'recorte',vista:'frente',zona:'delantero',linea:[500,450,850,570],estado}]});
   await page.selectOption('#visualBase',{label:shirt});await click('apply');
   assert.equal(await page.isVisible('#reviewDialog'),estado==='visible');
   assert.equal(await page.evaluate(()=>scene.length),8);
   assert.equal(await page.evaluate(()=>deskB),width>960);
   if(estado==='visible'){
    assert.match(await page.innerText('#jacketResult'),/8 → 9 piezas/);
    assert(await page.isDisabled('#jacketOpen')&&await page.isDisabled('#jacketSave'),'Confirmar antes de abrir o guardar · '+width);
    await click('jacketConfirm');await click('jacketOpen');assert.equal(await page.evaluate(()=>scene.length),9);
    await click('undo');assert.equal(await page.evaluate(()=>scene.length),8)
   }
  }
  await page.setViewportSize({width:1366,height:820});
  await page.reload();
  const sport=await page.evaluate(()=>{
   const base=catalogEntries.find(e=>e.name==='Remera de equipo');
   openPreset(withSportExtra(base,sportExtras.find(([name])=>name==='Parche redondo')));
   return scene.length
  });
  assert.equal(sport,6);
  await click('addDetail');
  assert.match(await page.innerText('#detailPiece option:checked'),/Usar el existente/);
  assert(await page.isDisabled('#detailWidth'));
  await page.fill('#detailX','68');await page.fill('#detailY','38');
  await click('detailApply');
  assert.equal(await page.evaluate(()=>scene.length),sport);
  assert.equal(await page.evaluate(()=>readDxf(exportPattern()).paths.length),sport);
  assert.equal(await page.evaluate(()=>params.placements.length),1);
  assert.equal(await page.evaluate(()=>saveState().format),'HilvanDXF1');
  await click('undo');assert.equal(await page.evaluate(()=>params.placements?.length||0),0);
  await click('redo');assert.equal(await page.evaluate(()=>params.placements.length),1);
  const savedSport=await snapshot();
  await page.evaluate(()=>{const saved=copy(saveState());confirmProject();openPattern(saved.source,saved.layer,saved)});
  assert.equal(await snapshot(),savedSport);
  assert.deepEqual(errors,[]);
  console.log('OK bolsillo · edición previa, 2 piezas, conflictos, historial, JSON, SVG y DXF')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
