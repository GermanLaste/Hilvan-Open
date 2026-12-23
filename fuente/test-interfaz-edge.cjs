// Prueba opcional del HTML autónomo y la entrada local. Sin fotos ni cuentas.
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');

async function checkLayout(page,step){
 const problems=await page.evaluate(()=>{
  const issues=[];
  if(document.documentElement.scrollWidth>innerWidth)issues.push('ancho del documento');
  for(const el of document.querySelectorAll('#welcome,#startCard,#editor,#reviewDialog,#seamFit,#workSide,button,select')){
   if(el.clientWidth&&el.scrollWidth>el.clientWidth+4)issues.push(el.id||el.textContent.trim().slice(0,40))
  }
  return issues
 });
 assert.deepEqual(problems,[],step+' · desborde de controles')
}

async function alternateDesk(page){
 await page.setViewportSize({width:1093,height:614});
 await page.locator('#homeJacket').click();
 const state=()=>page.evaluate(()=>JSON.stringify([saveState(),piece,idx,handle,center,zoom,frame.u,before,after,dirty]));
 const original=await state();
 assert.equal(await page.locator('#deskB').getAttribute('aria-pressed'),'true');
 const regions=await page.evaluate(()=>['partsList','preview','reference','inspector'].map(id=>document.getElementById(id).getBoundingClientRect().toJSON()));
 const [tree,board,ref,inspector]=regions;
 assert(tree.width>0&&tree.right<=board.x&&board.width>540&&board.height>300);
 assert(board.right<=ref.x&&ref.bottom<=inspector.y);
 assert(await page.locator('#deskB').isHidden());
 assert(await page.locator('#modes').isHidden());
 assert(await page.locator('#snap').isHidden());
 await page.locator('#viewSettings').press('Enter');
 assert(await page.locator('#modes').isVisible());
 assert(await page.locator('#snap').isVisible());
 for(const id of ['treeToggle','sideToggle']){
  const toggle=page.locator('#'+id);
  await toggle.press('Space');
  assert.equal(await toggle.getAttribute('aria-expanded'),'false');
  assert((await page.locator('#preview').boundingBox()).width>board.width);
  await toggle.press('Enter');
  assert.equal(await toggle.getAttribute('aria-expanded'),'true')
 }
 await page.locator('#simpleCheck').click();
 await page.setViewportSize({width:1536,height:864});
 await page.locator('#deskB').press('Enter');
 assert.equal(await state(),original);
 assert.equal(await page.locator('#deskB').getAttribute('aria-pressed'),'false')
}

async function initialDesk(page,width){
 const initial=width>=961;
 const active=()=>page.locator('#deskB').getAttribute('aria-pressed');
 await page.setViewportSize({width,height:768});
 await page.locator('#homeJacket').click();
 assert.equal(await active(),String(initial));
 const original=await page.evaluate(()=>JSON.stringify(saveState()));
 await page.setViewportSize({width:initial?768:1366,height:844});
 await page.evaluate(()=>draw());
 assert.equal(await active(),String(initial));
 await page.locator('#viewSettings').press('Enter');
 await page.locator('#deskB').press('Enter');
 assert.equal(await active(),String(!initial));
 assert.equal(await page.evaluate(()=>JSON.stringify(saveState())),original);
 await page.setViewportSize({width,height:768});
 await page.locator('#homeButton').click();
 await page.locator('#homeJacket').click();
 assert.equal(await active(),String(!initial));
 await page.reload();
 await page.locator('#homeJacket').click();
 assert.equal(await active(),String(initial))
}

async function precisionDesk(page){
 await page.setViewportSize({width:1093,height:614});
 await page.locator('#homeJacket').click();
 assert.equal(await page.locator('#deskB').getAttribute('aria-pressed'),'true');
 const key=k=>page.keyboard.press(k);
 const original=await page.evaluate(()=>JSON.stringify(saveState()));
 await page.locator('#partsList .active').focus();
 await key('ArrowDown');
 assert(await page.evaluate(()=>piece===scene[1].name&&document.activeElement.dataset.part===piece&&!before.length));
 await key('ArrowRight');
 for(const [shortcut,expected] of [['D','measure'],['U','seam'],['I','add'],['V','point']]){
  await key('Control+k');
  await page.locator('#commandQuery').fill(shortcut);
  await key('Enter');
  assert.equal(await page.evaluate(()=>tool),expected)
 }
 const error=await page.evaluate(()=>{
  const screen=stage.querySelector('svg g[transform]').getScreenCTM();
  const q=new DOMPoint(600,400).matrixTransform(screen);
  return dist(world({clientX:q.x,clientY:q.y}),[600,400])*mm
 });
 assert(error<.001,'Inversa de la cámara en mm · '+error);
 await page.locator('#anchorIndex').fill('2');await key('Enter');
 assert.equal(await page.evaluate(()=>idx),1);
 assert.equal(await page.evaluate(()=>JSON.stringify(saveState())),original)
}

async function practice(page,width){
 await page.setViewportSize({width,height:840});
 await checkLayout(page,'Inicio');
 assert(await page.locator('#traceExample').isVisible());
 const direct=page.getByRole('button',{name:'Abrir campera raglán con paneles',exact:true});
 assert.equal(await direct.count(),1);
 await direct.click();
 assert.equal(await page.locator('#lessonPanel').isVisible(),false);
 await checkLayout(page,'Mesa');
 if(width<=960){
  await page.locator('#jumpControls').click();
  assert.equal(await page.evaluate(()=>document.activeElement.id),'simpleShape');
  await checkLayout(page,'Ajustes');
  await page.locator('#jumpDrawing').click();
  assert.equal(await page.evaluate(()=>document.activeElement.id),'preview')
 }
 await page.locator('#simpleCheck').click();
 await page.locator('#simpleSeams').click();
 await page.locator('#seamGrow').click();
 await checkLayout(page,'Propuesta');
 assert.equal(await page.locator('#seamMeasures tr').count(),2);
 await page.locator('#seamApply').click();
 await page.locator('#undo').click();
 await page.locator('#textSize').click();
 await checkLayout(page,'Texto grande')
}

async function tutorial(page,width){
 await page.setViewportSize({width,height:840});
 const item=id=>page.locator('#'+id);
 await page.click('#homeExtras summary');await item('startLesson').click();
 await checkLayout(page,'Práctica');
 assert.match(await item('lessonProgress').innerText(),/1 de 3/);
 const snapshot=()=>page.evaluate(()=>JSON.stringify(saveState()));
 const prior=await snapshot();
 await item('lessonNext').click();
 assert.match(await item('lessonReview').innerText(),/2 de 3/);
 await item('seamGrow').click();
 assert.equal(await snapshot(),prior);
 assert.match(await item('seamMeasures').innerText(),/231,00/);
 await item('seamApply').click();
 assert.match(await item('lessonProgress').innerText(),/3 de 3/);
 assert.notEqual(await snapshot(),prior);
 await item('lessonEnd').click();
 await item('undo').click();
 assert.equal(await snapshot(),prior);
 await item('guide').click();
 await item('guideNext').click();
 assert.match(await item('guidePage').innerText(),/Manga y puño/i);
 await item('guidePrev').click();
 assert.match(await item('guidePage').innerText(),/La mesa/i);
 await item('guideSearch').fill('manga puño');
 assert.match(await item('guidePage').innerText(),/205,8/);
 await item('guideClose').click();
 assert.equal(await snapshot(),prior)
}

async function guidedKeys(page,choice,union,previous){
 const active=()=>page.evaluate(()=>document.activeElement.id);
 const press=key=>page.keyboard.press(key);
 const item=id=>page.locator('#'+id);
 await page.click('#homeExtras summary');await item('lessonChoice').focus();
 await press('Home');
 for(let i=0;i<choice;i++)await press('ArrowDown');
 await press('Tab');
 assert.equal(await active(),'startLesson');
 await press('Enter');
 assert.equal(await active(),'lessonNext');
 assert.equal(await item('deskB').getAttribute('aria-pressed'),'true');
 if(previous){
  if(!await item('deskB').isVisible())await item('viewSettings').press('Enter');
  await item('deskB').press('Enter');
  assert.equal(await item('deskB').getAttribute('aria-pressed'),'false');
  await item('lessonNext').focus()
 }
 const snapshot=()=>page.evaluate(()=>({json:JSON.stringify(saveState()),svg:vectorExport(scene)}));
 const prior=await snapshot();
 await press('Enter');
 assert.equal(await active(),'seamGrow');
 assert.equal(await page.locator('#seamChoice option:checked').innerText(),union);
 await press('Enter');
 assert.deepEqual(await snapshot(),prior);
 const rows=await item('seamMeasures').locator('tr').evaluateAll(rows=>rows.map(r=>[...r.cells].slice(1).map(c=>c.innerText)));
 assert.equal(rows.length,2);
 for(const [before,after] of rows)assert.notEqual(before,after);
 await press('Tab');assert.equal(await active(),'seamApply');
 await press('Enter');
 assert.equal(await active(),'lessonNext');
 assert.match(await item('lessonProgress').innerText(),/3 de 3/);
 const edited=await snapshot();
 assert.notEqual(edited.svg,prior.svg);
 const download=page.waitForEvent('download',{timeout:6000});
 await press('Enter');
 const file=await (await download).path();
 await page.reload();
 await item('load').setInputFiles(file);
 await page.waitForFunction(()=>Object.keys(ops).length>0,null,{timeout:5000});
 assert.deepEqual(await snapshot(),edited)
}

async function keyboard(page){
 const item=id=>page.locator('#'+id);
 const search=async query=>{
  await item('commandOpen').click();
  await item('commandQuery').fill(query);
  await page.locator('#commandResults button').first().click()
 };
 await item('homeSearch').fill('camisa de vestir');
 await page.locator('#sampleDrawing button').first().click();
 assert.match(await item('patternName').innerText(),/Camisa de vestir/);
 await search('escote, pie y cuello');
 const key=await page.evaluate(()=>document.activeElement.id);
 assert.match(key,/^tune/);
 await item(key).press('ArrowRight');
 const state=()=>page.evaluate(()=>JSON.stringify(saveState()));
 const prior=await state();
 await search('ajustar uniones');
 await item('seamAmount').fill('11');
 await item('seamAmount').press('Enter');
 assert(!await item('seamApply').isVisible());
 assert.match(await item('seamResult').innerText(),/entero/);
 await item('seamGrow').click();
 assert(await item('seamApply').isVisible());
 await item('seamAmount').fill('3');
 assert(!await item('seamApply').isVisible());
 await item('seamApply').waitFor({state:'visible'});
 assert.match(await item('seamMeasures').innerText(),/Puño/);
 await item('seamApply').click();
 const edited=await state();
 assert.notEqual(prior,edited);
 await item('undo').click();assert.equal(await state(),prior);
 await item('redo').click();assert.equal(await state(),edited);
 await item('reviewOpen').click();assert.equal(await item('reviewTitle').innerText(),'Revisar molde')
}

(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 const compiled=path.resolve(process.argv[2]||path.join(__dirname,'../Hilvan.html'));
 try{
  async function run(file,test){
   const page=await browser.newPage({viewport:{width:1366,height:768}}),errors=[];
   page.setDefaultTimeout(6000);
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.showSaveFilePicker=undefined});
   await page.goto(pathToFileURL(file).href);
   await test(page);
   assert.deepEqual(errors,[]);
   await page.close()
  }
  for(const width of [320,390,768,1280,1440]){
   await run(compiled,page=>practice(page,width));
   console.log('OK interfaz · '+width+' px')
  }
  for(const file of new Set([compiled,path.join(__dirname,'plantilla.html')])){
   for(const width of [320,1366])await run(file,async page=>{
    await page.setViewportSize({width,height:780});
    page.on('dialog',dialog=>dialog.accept());
    await page.locator('#traceExample').press('Enter');
    await page.waitForSelector('#acceptOutline');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'acceptOutline');
    assert.equal(await page.inputValue('#traceLength'),'480');
    assert(await page.evaluate(()=>!params));
    assert.equal(await page.innerText('#draftTitle'),'Silueta propuesta');
    assert(!await page.isVisible('#pickGarment'));
    await page.click('#markPhoto');
    assert(!await page.isVisible('#traceDraft'));
    assert.match(await page.innerText('#pickHint'),/Volvé a Marcar/);
    await page.click('#markPhoto');
    assert(await page.isVisible('#acceptOutline'));
    await page.click('#rejectOutline');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'detectOutline');
    assert.match(await page.innerText('#pickHint'),/Detectar contorno/);
    await page.click('#markPhoto');await page.click('#markPhoto');
    assert(!await page.isVisible('#traceDraft'));
    assert(!await page.isVisible('#acceptOutline'));
    await page.click('#detectOutline');
    assert.equal(await page.inputValue('#traceLength'),'480');
    await page.click('#acceptOutline');
    assert.match(await page.innerText('#draftNext'),/Abrir calco editable/);
    await page.click('#markPhoto');assert(!await page.isVisible('#traceDraft'));
    await page.click('#markPhoto');assert(await page.isVisible('#traceDraft'));
    await page.click('#traceOpen');
    await page.waitForFunction(()=>!!pattern&&!photoFocus);
    assert(!await page.isVisible('#traceDraft'));
    assert(await page.evaluate(()=>scene.length===1&&Math.abs(box(points(scene[0].nodes)).w*mm-840)<8));
    await page.click('#homeButton');await page.waitForSelector('#welcome');
    assert.equal(await page.inputValue('#traceLength'),'');
    assert(await page.evaluate(()=>!currentPhoto&&!params))
   });
   for(const width of [960,961])await run(file,page=>initialDesk(page,width));
   await run(file,alternateDesk);
   console.log('OK mesa B · disposición alternativa, plegado y vuelta sin perder la cámara');
   await run(file,precisionDesk);
   console.log('OK precisión B · árbol, comandos, ancla e inversa de cámara');
   await run(file,keyboard);
   for(const [i,title] of ['Boca de manga y puño','Escote, pie y cuello','Cintura y pretina'].entries()){
    for(const previous of [false,true])await run(file,page=>guidedKeys(page,i,title,previous));
    console.log('OK teclado y reapertura · '+title)
   }
   for(const width of [390,1280])await run(file,page=>tutorial(page,width));
   console.log('OK '+path.basename(file)+' · búsqueda, teclado, propuesta e historial')
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
