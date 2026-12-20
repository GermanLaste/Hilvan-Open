// Acciones de Piezas sobre datos del catálogo, sin fotos ni conexiones.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:820}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  page.setDefaultTimeout(4000);
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href);
  const click=id=>page.locator('#'+id).click();
  const select=text=>page.locator('#partsList button').filter({hasText:text}).first().click();
  const preset=name=>page.evaluate(name=>{confirmProject();openPreset(catalogEntries.find(e=>e.name===name))},name);
  const capture=async name=>{if(process.argv[3])await page.screenshot({path:path.join(process.argv[3],name+'.png')})};
  const state=()=>page.evaluate(()=>JSON.stringify(saveState()));
  const label=()=>page.evaluate(()=>selectedShape().label);
  const show=async()=>{if(!await page.isVisible('#partAdd'))await click('simplePieces')};
  const reopen=()=>page.evaluate(()=>{
   const d=JSON.parse(JSON.stringify(saveState())),art=exportPattern();
   confirmProject();openPattern(d.source,d.layer,d);
   return exportPattern()===art&&readDxf(art).paths.length===scene.length
  });
  const marked=()=>page.evaluate(()=>{
   const m=productModel();
   return productArt(productProfile(m,m.kind),'#a65f62').includes('data-accessory="marked"')
  });
  await preset('Buzo de entrenamiento');
  await show();await capture('piezas');
  const start=await state();
  assert(await page.evaluate(()=>pieceKit.shapes.length===32&&pieceKit.shapes.every(s=>{
   const o=reviewOutline(s.nodes);return o.empty<0&&o.area>0&&!reviewCrossing(o.lines)
  })));
  await click('partAdd');await capture('galeria');
  assert.equal(await page.locator('#partCards button').count(),32);
  await page.fill('#partSearch','sin coincidencia');
  assert(!await page.isVisible('#partConfirm'));
  await page.fill('#partSearch','canguro');
  assert.equal(await page.locator('#partCards button').count(),3);
  await page.fill('#partWidth','0');assert(await page.isDisabled('#partConfirm'));
  await page.fill('#partWidth','360');await page.fill('#partHeight','190');
  await page.fill('#partY','100');assert(await page.isDisabled('#partConfirm'));
  await page.fill('#partY','70');
  assert(await page.isEnabled('#partConfirm'),await page.textContent('#partHint'));
  await click('partConfirm');
  assert.equal(await label(),'Bolsillo canguro');assert(await marked());
  assert(await page.evaluate(()=>Math.abs(box(points(selectedShape().nodes)).w*mm-360)<.001));
  const added=await state();assert.equal(JSON.parse(added).format,'HilvanDXF9');
  await click('undo');assert.equal(await state(),start);
  await click('redo');assert.equal(await state(),added);
  await select('Bolsillo canguro');
  await click('partClone');assert.match(await label(),/^Copia/);
  assert(await page.evaluate(()=>params.placements.length===1&&scene.length===8&&currentShapes(true).length===6));
  await click('partDelete');await click('partCancelDelete');assert.match(await label(),/^Copia/);
  await click('partDelete');await click('confirmPartDelete');assert.equal(await state(),added);
  await select('Bolsillo canguro');await click('partDelete');await click('confirmPartDelete');
  assert(!await marked());assert.equal(await state(),start);
  await click('undo');assert(await marked());
  await select('Manga');await click('partDelete');await click('confirmPartDelete');
  assert(await page.evaluate(()=>!scene.some(p=>p.label.startsWith('Manga'))&&productProfile(productModel(),'Buzo').withoutSleeves));
  await click('partAdd');await page.fill('#partSearch','tira cuello');await click('partConfirm');
  assert.equal(await label(),'Tira de cuello');
  assert(await reopen());assert(await marked());
  assert(await page.evaluate(()=>{
   const bad=JSON.parse(JSON.stringify(saveState())),prior=pattern;
   bad.pieceSet.added[0].nodes[0].p[0]=null;
   try{openPattern(bad.source,bad.layer,bad)}catch{return pattern===prior}
   return false
  }));
  await page.evaluate(()=>$('backOriginal').click());
  assert.equal(await state(),start);
  // Un bolsillo de la herramienta anterior y un detalle nuevo deben coexistir.
  await preset('Remera boxy');
  await page.evaluate(()=>{params.tuning={length:2};draw()});
  await click('addDetail');await page.fill('#detailX','66');await page.fill('#detailWidth','110');
  await click('detailApply');
  const priorPocket=await state();assert.equal(JSON.parse(priorPocket).format,'HilvanDXF8');
  await select('Delantero');
  await page.evaluate(()=>{opFor(piece,['cut',0,.4,0]);draw()});
  const outline=()=>page.evaluate(()=>{
   const nodes=selectedShape().nodes,b=box(points(nodes));
   return nodes.map(n=>n.p.map((v,i)=>Math.round(1e6*(v-(i?b.y:b.x)))))
  });
  const shape=await outline();
  await click('partClone');assert.deepEqual(await outline(),shape);
  const clone=await label();assert.match(clone,/Copia/);
  assert(await reopen());await select(clone);
  await page.evaluate(()=>{
   const edges=[{name:piece,start:0,end:1},{name:scene[1].name,start:0,end:1}];
   restoreWalks(edges);resetWalkBook([{name:'Prueba',edges}]);draw()
  });
  const linked=await state();
  await click('partDelete');await click('confirmPartDelete');
  assert(await page.evaluate(()=>!walkBook.length&&!walks[0]&&!!walks[1]&&saveState().format==='HilvanDXF8'));
  await click('undo');assert.equal(await state(),linked);
  assert(await reopen());
  await select('Delantero');await click('partDelete');await click('confirmPartDelete');
  assert(await page.evaluate(()=>!params.placements?.length&&scene.some(p=>p.localPocket)));
  assert(await reopen());
  // Quitar hasta el último contorno y volver a abrir la edición.
  while(await page.evaluate(()=>scene.length>1)){
   await click('partDelete');await click('confirmPartDelete')
  }
  assert(await page.isDisabled('#partDelete'));assert(await reopen());
  await preset('Buzo de entrenamiento');
  await click('partAdd');await page.uncheck('#partMark');await click('partConfirm');
  assert(await page.evaluate(()=>{
   const m=productModel(),art=productArt(productProfile(m,m.kind),'#ab4645');
   return !art.includes('data-accessory=')&&!params.placements?.length
  }));
  // Ida y vuelta por el lector de archivos de la mesa, sin escribir datos personales.
  const file=await state();await page.reload();
  await page.locator('#load').setInputFiles({name:'buzo.json',mimeType:'application/json',buffer:Buffer.from(file)});
  await page.waitForFunction(()=>!!params?.pieceSet);assert.equal(await state(),file);
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>applyTextSize(true));
  await show();await click('partAdd');await capture('galeria-movil');
  assert(await page.evaluate(()=>['partGallery','partSelector','partCards'].every(id=>$(id).scrollWidth<=$(id).clientWidth+1)));
  await page.locator('#partFilters button').filter({hasText:'Deportiva'}).click();
  await page.locator('#partCards button').filter({hasText:'Franja lateral'}).click();
  await click('partConfirm');assert.equal(await label(),'Franja lateral');
  assert(await reopen());
  assert.deepEqual(errors,[]);
  console.log('OK Piezas · 32 detalles, ubicación, boceto, duplicar, quitar, historial, JSON, DXF y móvil');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
