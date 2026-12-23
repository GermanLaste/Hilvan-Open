// Edición de medidas, marcas arrastrables y lectura de una foto ficticia.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:820}}),errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  page.setDefaultTimeout(5000);
  const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href;
  const click=id=>page.locator('#'+id).click();
  const capture=async name=>{if(process.argv[3])await page.screenshot({path:path.join(process.argv[3],name+'.png')})};
  const preset=name=>page.evaluate(name=>{confirmProject();openPreset(catalogEntries.find(e=>e.name===name))},name);
  const state=()=>page.evaluate(()=>JSON.stringify(saveState()));
  const size=()=>page.evaluate(()=>{
   const b=box(points(selectedShape().nodes));
   return [b.w,b.h].map(x=>+(x*mm).toFixed(4))
  });
  const resize=async(w,h)=>{
   await page.fill('#sizeWidth',String(w));await page.fill('#sizeHeight',String(h));await click('sizeApply')
  };
  const sketch=()=>page.evaluate(async()=>{
   await new Promise(requestAnimationFrame);await $('liveSketch').decode();return $('liveSketch').src
  });
  const move=async(dx,dy,index=0)=>{
   const marker=page.locator('[data-placement]').nth(index);
   const b=await marker.boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.68;
   await page.mouse.move(x,y);await page.mouse.down();
   assert.equal(await page.evaluate(()=>drag?.kind),'placement');
   await page.mouse.move(x+dx,y+dy,{steps:5})
  };
  const reopen=()=>page.evaluate(()=>{
   const file=JSON.stringify(saveState()),d=JSON.parse(file),art=exportPattern();
   confirmProject();openPattern(d.source,d.layer,d);
   return file===JSON.stringify(saveState())&&exportPattern()===art
  });
  await page.goto(url);await preset('Buzo de entrenamiento');
  await click('partAdd');await click('partConfirm');
  const start=await state();
  await resize('-4',20);assert.equal(await state(),start);
  await resize(75,21);assert.equal(await state(),start);
  await resize('32,5',16);assert.deepEqual(await size(),[325,160]);
  const sized=await state(),first=await sketch();
  await capture('medidas-bolsillo');
  await click('undo');assert.equal(await state(),start);
  await click('redo');assert.equal(await state(),sized);
  await move(11,-18);
  assert((await sketch())!==first,'El boceto tiene que cambiar antes de soltar');
  await page.mouse.up();const moved=await state();
  assert.notEqual(JSON.parse(moved).placements[0].x,50);
  assert.deepEqual(JSON.parse(moved).pieceSet,JSON.parse(sized).pieceSet);
  await click('undo');assert.equal(await state(),sized);assert((await sketch())===first);
  await click('redo');assert.equal(await state(),moved);
  await move(-7,6);await page.keyboard.press('Escape');await page.mouse.up();
  assert.equal(await state(),moved);
  await move(180,-12);await page.mouse.up();assert.equal(await state(),moved);
  assert(await reopen());
  await page.locator('#partsList button').filter({hasText:'Bolsillo canguro'}).click();
  await click('partClone');await resize(10,9);assert.deepEqual(await size(),[100,90]);
  await click('sizePlace');assert.equal(JSON.parse(await state()).placements.length,2);
  assert(await reopen());
  await preset('Buzo canguro de entrenamiento');
  const builtin=await state();assert(!JSON.parse(builtin).placements);
  await move(6,-15);await page.mouse.up();
  assert.equal(JSON.parse(await state()).placements.length,1);
  await click('undo');assert.equal(await state(),builtin);
  await click('redo');assert(await reopen());
  await preset('Remera boxy');
  await click('addDetail');await click('detailApply');
  await page.locator('#partsList button').filter({hasText:'Bolsillo aplicado'}).click();
  await resize(11,12);assert.deepEqual(await size(),[110,120]);assert(await reopen());
  await page.evaluate(()=>{piece=scene[0].name;opFor(piece,['bend',0,0,0]);opFor(piece,['cut',0,.3,0]);draw()});
  await click('partClone');await resize(41,53);
  assert.deepEqual(await size(),[410,530]);
  assert(await page.evaluate(()=>selectedShape().nodes.some(n=>n.r)&&selectedShape().nodes.some(n=>n.l)));
  assert(await reopen());
  // Aplicar la lectura sin ajustes, después con ajustes sobre la misma base.
  await page.reload();
  const file={name:'prueba.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jK9sAAAAASUVORK5CYII=','base64')};
  await page.setInputFiles('#file',file);
  await click('identifyPhoto');await page.waitForSelector('#photoIntro #copy');
  await page.click('#photoClue summary');
  await page.selectOption('#garment',{label:'Bermuda'});
  const answer={prenda:'Bermuda',visible:true,base:'Bermuda amplia',rasgos:'Pierna ancha',dudas:'Cintura oculta'};
  const interpret=async obj=>{
   await page.fill('#answer',JSON.stringify(obj));await click('apply');
   await page.waitForSelector('#sizeWidth');
   assert(await page.evaluate(()=>pattern.pieceMode&&deskPage==='shape'&&pattern.panel.rows.length===2&&
    $('workSide').scrollTop===0&&$('sizeApply').getBoundingClientRect().bottom<=innerHeight));
   assert(await page.isVisible('#controls input[data-adjustment=w0]'))
  };
  await interpret(answer);await capture('medidas-foto');
  await page.click('#tools [data-tool=move]');
  await click('photoExpand');
  assert(await page.isHidden('#sizeWidth'));
  assert(await page.isVisible('#metricWidth')&&await page.isVisible('#metricHeight'));
  await click('photoExpand');
  assert(await page.isVisible('#sizeWidth')&&await page.isVisible('#sizeHeight'));
  await click('shapeScope');await click('simpleCheck');await click('chat');
  await interpret({...answer,ajustes:{legWidth:3,legLength:-2}});
  assert.deepEqual(JSON.parse(await state()).tuning,{legWidth:3,legLength:-2});
  await resize(29,48);assert.deepEqual(await size(),[290,480]);
  assert(await reopen());
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>applyTextSize(true));
  await resize(31,49);assert.deepEqual(await size(),[310,490]);
  assert(await page.evaluate(()=>['pieceSizing','pieceSizeForm','sizeApply'].every(id=>$(id).scrollWidth<=$(id).clientWidth+1)));
  // Elección automática por rasgos sin haber solicitado los controles del catálogo.
  await page.setViewportSize({width:1366,height:820});
  await page.reload();await page.setInputFiles('#file',file);await click('identifyPhoto');await page.waitForSelector('#photoIntro #copy');
  await page.fill('#answer',JSON.stringify({prenda:'Remera',visible:true,rasgos:'Remera azul',detalles:['Bolsillo'],manga:'corta',proporcion:null}));
  await page.waitForSelector('#matches button');
  await page.selectOption('#visualBase',{label:'Remera boxy'});await page.click('#matches button.recommended');
  assert(await page.isVisible('#pieceSizing'));
  await resize(46,65);assert.deepEqual(await size(),[460,650]);assert(await reopen());
  // Simular el resultado local de la interpretación en todas las bases.
  const checked=await page.evaluate(()=>{
   let count=0;
   for(const entry of catalogEntries){
    confirmProject();
    if(!applyGarment({source:presetSource(entry),changes:{},query:{tags:[]}}))throw Error('No se abrió '+entry.name);
    if(!currentPhoto||$('pieceSizing').hidden||deskPage!=='shape'||
      pattern.shape.garment&&(!pattern.pieceMode||pattern.panel.rows.length!==2))throw Error('Ajustar pieza · '+entry.name);
    if(!scene.every(p=>p.nodes.length))throw Error('Se perdió una pieza de '+entry.name);
    count++
   }
   return count
  });
  assert.equal(checked,124);
  // Una remera sintética sin escala se edita en unidades de dibujo.
  await page.evaluate(()=>{confirmProject();startTee(currentPhoto)});
  assert.equal(await page.innerText('#sizeWidthLabel'),'Ancho (u)');
  await resize(225,305);
  assert.deepEqual(await page.evaluate(()=>{
   const b=box(points(selectedShape().nodes));
   const saved=JSON.parse(JSON.stringify(saveState()));
   checkedOps(saved.ops);
   return [Math.round(b.w),Math.round(b.h),mm]
  }),[225,305,0]);
  // Conservar el ángulo y la separación mínima también en una pantalla táctil.
  await preset('Buzo de entrenamiento');
  await click('partAdd');
  await page.fill('#partWidth','150');await page.fill('#partHeight','105');
  await page.fill('#partAngle','15');await click('partConfirm');
  await page.evaluate(()=>{
   $('displayUnit').value='mm';$('displayUnit').onchange();
   params.placements[0].gapMm=12;draw()
  });
  assert.equal(await page.inputValue('#sizeWidth'),'150');
  await resize('165,5','115');assert.deepEqual(await size(),[165.5,115]);
  const rotated=await state();
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>{fitAll();$('preview').scrollIntoView({block:'center'})});
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true});
  const rect=await page.locator('[data-placement]').boundingBox();
  const touch=(type,dx=0,dy=0)=>cdp.send('Input.dispatchTouchEvent',{
   type,touchPoints:type==='touchEnd'?[]:[{x:rect.x+rect.width/2+dx,y:rect.y+rect.height/2+dy}]
  });
  await touch('touchStart');await touch('touchMove',3,-5);await touch('touchMove',5,-10);await touch('touchEnd');
  await cdp.detach();
  const location=JSON.parse(await state()).placements[0];
  assert.equal(location.angle,15);assert.equal(location.gapMm,12);assert(location.y<71);
  await page.evaluate(()=>revert(false));assert.equal(await state(),rotated);
  await page.evaluate(()=>revert(true));assert(await reopen());
  assert.deepEqual(errors,[]);
  console.log('OK medidas · bolsillo agregado, nativo y anterior, arrastre con mouse y táctil, giro, cancelación, duplicado curvo, foto con y sin ajustes, 124 bases, historial, JSON, DXF y móvil')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
