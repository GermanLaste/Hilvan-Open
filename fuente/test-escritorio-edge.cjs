const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage(),errors=[],requests=[];
  page.setDefaultTimeout(4500);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
  const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href;
  const file={name:'ensayo.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jK9sAAAAASUVORK5CYII=','base64')};
  const photo=async kind=>{
   if(kind==='file')await page.setInputFiles('#file',file);
   else await page.evaluate(({kind,bytes})=>{
    const data=new DataTransfer();
    data.items.add(new File([new Uint8Array(bytes)],'ensayo.png',{type:'image/png'}));
    document.body.dispatchEvent(kind==='drop'?new DragEvent(kind,{dataTransfer:data,bubbles:true}):
     new ClipboardEvent(kind,{clipboardData:data,bubbles:true}))
   },{kind,bytes:[...file.buffer]});
   await page.waitForFunction(()=>!!currentPhoto)
  };
  const capture=async name=>{if(process.argv[3])await page.screenshot({path:path.join(process.argv[3],name+'.png')})};
  const click=id=>page.click('#'+id);
  const key=k=>page.keyboard.press(k);
  const focused=()=>page.evaluate(()=>document.activeElement.id);
  const state=()=>page.evaluate(()=>JSON.stringify(saveState()));
  await page.setViewportSize({width:1366,height:768});
  for(const auto of [true,false]){
   await page.goto(url);await photo('paste');
   assert(await page.isHidden('#backPhoto'));assert(await page.isVisible('#startTrace'));
   assert.equal(await focused(),'manualPhoto');
   await key('Tab');assert.equal(await focused(),'startTrace');
   await key('Tab');assert.equal(await focused(),'identifyPhoto');
   await key('Enter');assert(await page.isHidden('#morePhoto'));
   assert.equal(await page.locator('#dialog input[type=checkbox]:visible').count(),0);
   if(!auto){
    await page.click('#photoClue summary');await page.selectOption('#garment',{label:'Bermuda'})
   }
   const prompt=await page.inputValue('#prompt');
   assert(prompt.includes('Bermuda amplia')&&prompt.includes('"legWidth"'));
   const reading={prenda:'Bermuda',visible:true,toma:'plana',rasgos:'Pierna ancha',dudas:null};
   const base='Bermuda amplia',cambios={legWidth:3};
   if(auto){
    await page.fill('#answer',JSON.stringify({...reading,catalogo:{base,cambios:{legWidth:11}}}));
    assert(await page.isDisabled('#apply'));assert(await page.innerText('#error'))
   }
   await page.fill('#answer',JSON.stringify({...reading,...(auto?{catalogo:{base,cambios}}:{base,ajustes:cambios})}));
   if(auto)await page.selectOption('#visualBase',{label:base});
   const card=page.locator('#matches .recommended');
   assert.match(await card.innerText(),/Ancho de pierna.*\+3/);
   await card.click();
   assert(await page.evaluate(()=>params.tuning.legWidth===3&&!!currentPhoto));
   await click('undo');assert(await page.evaluate(()=>!params.tuning.legWidth));
   await click('redo');assert(await page.evaluate(()=>params.tuning.legWidth===3))
  }
  // 1093 y 911 simulan el espacio de 1366 × 768 al 125 % y 150 %.
  for(const [width,height,kind] of [[1280,720,'paste'],[1024,768,'drop'],[1366,768,'file'],[1093,614,'drop'],[911,512,'paste'],[390,844,'paste']]){
   await page.setViewportSize({width,height});await page.goto(url);
   await page.evaluate(large=>applyTextSize(large),width===1366);
   await photo(kind);
   await page.waitForSelector('#photoIntro #manualPhoto');
   assert.equal(await focused(),'manualPhoto');
   assert.deepEqual(await page.locator('#photoRoutes button:visible').evaluateAll(list=>list.map(b=>b.id)),
    ['manualPhoto','startTrace','identifyPhoto']);
   if(width>=1024)assert(await page.evaluate(()=>$('photoBox').clientWidth>innerWidth*.4));
   assert(await page.evaluate(()=>$('photoBox').getBoundingClientRect().bottom<=$('photoFit').getBoundingClientRect().top));
   for(const id of ['copy','answer','sewReview','photoInstall','scanJacket'])assert(!await page.isVisible('#'+id));
   await capture('foto-'+width);
   await click('identifyPhoto');await page.waitForSelector('#photoIntro #copy');
   assert(await page.evaluate(()=>$('prompt').value===garmentPrompt(autoTarget,'',true)));
   for(const id of ['copy','answer']){
    assert(await page.evaluate(id=>{
     const r=$(id).getBoundingClientRect();
     return r.width&&r.top>=0&&r.bottom<=innerHeight&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===$(id)
    },id),width+' '+id)
   }
   assert.equal(await page.isVisible('#pasteNotice'),kind==='paste');
   if(width===1093||width===911){
    await click('backPhoto');assert.equal(await focused(),'manualPhoto');
    await page.locator('#manualPhoto').press('Enter');
    assert.equal(await focused(),'pickGarment');
    assert(!await page.isVisible('#dialog'));
    await page.selectOption('#pickGarment',{label:'Bermuda'});
    assert.equal(await page.inputValue('#garment'),'Bermuda');
    assert.equal(await page.locator('#matches button').count(),4);
    await key('Tab');
    assert(await page.evaluate(()=>$('matches').contains(document.activeElement)));
    await key('Enter');
    assert(await page.evaluate(()=>pattern.source.name.startsWith('Bermuda')&&currentPhoto===saveState().photo&&!!currentPhoto));
    continue
   }
   await page.click('#photoClue summary');await page.fill('#garmentDetail','La azul de la izquierda');
   assert.match(await page.inputValue('#prompt'),/azul de la izquierda/);
   await page.fill('#answer','{');assert(await page.innerText('#error'));
   await page.fill('#answer',JSON.stringify({prenda:'Remera',visible:true,rasgos:'Remera azul',detalles:['Bolsillo'],manga:'corta',proporcion:null}));
   await page.waitForSelector('#matches button');
   await page.selectOption('#visualBase',{label:'Remera boxy'});
   const cards=await page.locator('#matches button').evaluateAll(nodes=>nodes.map(n=>[n.innerText,n.querySelector('svg').getBoundingClientRect().height,n.scrollHeight-n.clientHeight]));
   assert.equal(cards.length,3);assert.match(await page.innerText('#visualBase'),/Remera de pádel/);
   assert.match(cards[0][0],/Elegida por vos/);
   assert(cards.every(([,height,extra])=>height>=86&&extra<=1),JSON.stringify(cards));
   await page.click('#matches button.recommended');
   const before=await state(),revision=await page.evaluate(()=>materialRevision);
   await photo('file');
   await page.waitForFunction(prev=>materialRevision>prev&&!$('answer').value,revision);
   assert.equal(await state(),before)
  }
  for(const width of [390,1366]){
   await page.setViewportSize({width,height:820});await page.goto(url);
   await photo('paste');await click('startTrace');
   const layer=page.locator('#photoLayer'),tool=name=>page.locator('#traceShortcuts [data-mark="'+name+'"]');
   assert.equal(await tool('trace').getAttribute('aria-pressed'),'true');
   assert(await page.isVisible('#draftIntro'));assert(await page.isHidden('#traceOpen'));
   assert(await page.isVisible('#photoBox #photoFit'));assert(await page.isHidden('#chat'));
   assert(await page.isHidden('#markMode'));assert(await page.isHidden('#traceLength'));
   await click('traceOptions');assert(await page.isVisible('#markMode'));
   await click('traceOptions');assert(await page.isHidden('#markMode'));
   await layer.scrollIntoViewIfNeeded();
   const {width:w,height:h}=await layer.boundingBox();
   for(const [x,y] of [[.2,.2],[.8,.2],[.5,.7],[.2,.2]])await layer.click({position:{x:x*w,y:y*h}});
   assert(await page.isEnabled('#traceMirror'));
   await click('traceBack');assert(await page.isVisible('#answer'));await click('backPhoto');
   await click('startTrace');assert(await page.isEnabled('#traceMirror'));
   assert(await page.isHidden('#draftIntro'));assert(await page.isVisible('#traceOpen'));
   await click('markUndo');assert(await page.isEnabled('#traceClose'));
   await click('markRedo');assert(await page.isEnabled('#traceMirror'));
   assert(await tool('insert').isHidden());
   await click('traceOptions');
   for(const name of ['move','erase','insert','scale','pan']){
    await tool(name).click();assert.equal(await page.inputValue('#markMode'),name)
   }
   assert(await page.evaluate(()=>$('markTools').scrollWidth<=$('markTools').clientWidth+1))
  }
  await page.setViewportSize({width:1366,height:820});await page.goto(url);
  await click('homeGuide');await click('guideClose');await click('homeJacket');
  assert(await page.isHidden('#simplePieces'));assert(await page.isVisible('#partsList'));
  const initial=await state();
  await click('reviewOpen');await capture('informe');
  assert(await page.evaluate(()=>$('reviewDialog').dataset.view==='full'&&$('reviewRows').getBoundingClientRect().y<innerHeight));
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'reviewOpen');
  await click('simpleCheck');await click('simpleSeams');await click('seamGrow');
  await capture('costura');
  assert.match(await page.innerText('#seamMeasures'),/231,00.*205,80/s);
  await page.fill('#seamAmount','3');await page.waitForSelector('#seamApply');
  assert.match(await page.innerText('#seamMeasures'),/226,60.*201,88/s);
  await click('seamDiscard');await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'simpleSeams');
  await key('Control+k');assert.equal(await focused(),'commandQuery');
  await page.fill('#commandQuery','Unidad de la mesa');await key('Enter');
  assert.equal(await focused(),'displayUnit');
  for(const [unit,size] of [['cm','60,40 × 63,00'],['mm','604,00 × 630,00'],['cm','60,40 × 63,00']]){
   await key(unit==='cm'?'Home':'End');
   assert.equal(await page.inputValue('#displayUnit'),unit);
   assert((await page.innerText('#measureRows')).includes(size));
   assert(await page.evaluate(()=>$('measurements').open&&document.activeElement===$('displayUnit')))
  }
  await click('measureHelp');assert.match(await page.innerText('#guidePage'),/Medidas por pieza/i);
  await click('guideClose');await click('closeMeasures');assert.equal(await state(),initial);
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  console.log('OK foto, pista, miniaturas, elección manual, informe, costuras y unidades por teclado');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
