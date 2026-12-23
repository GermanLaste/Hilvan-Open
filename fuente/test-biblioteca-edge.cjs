// Inicio y Biblioteca en Edge sin conexión. Cada ancho tiene su propia sesión.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href;

async function recorrido(browser,width){
 const page=await browser.newPage({viewport:{width,height:width<600?844:900},offline:true});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 page.setDefaultTimeout(6500);
 const l=selector=>page.locator(selector),click=id=>l('#'+id).click();
 const cards=l('#presetGrid .presetCard'),search=l('#presetSearch');
 const training=cards.filter({hasText:'Campera de entrenamiento'});
 async function panel(id){
  await l('#'+id).waitFor({state:'visible'});
  assert.deepEqual(await l('dialog[open]').evaluateAll(list=>list.map(el=>el.id)),id==='welcome'||id==='editor'?[]:[id]);
  const overflow=await l('#'+id).evaluate(el=>[el,document.documentElement,...el.querySelectorAll('.libraryContent')].filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>[e.id||e.className,e.scrollWidth,e.clientWidth]));
  assert.deepEqual(overflow,[],id+' desborda en '+width+' px')
 }
 async function source(name,id){
  await l('dialog[open] .libraryNav [data-source="'+name+'"]').click();
  await panel(id);
  assert.equal(await l('dialog[open] .libraryNav [aria-pressed="true"]').getAttribute('data-source'),name)
 }
 async function openFromDesk(){
  if(!await l('#catalogOpen').isVisible())await l('#deskMore summary').first().click();
  await click('catalogOpen');await panel('catalogPanel')
 }
 await page.goto(url);
 await panel('welcome');
 for(const id of ['homeCatalog','photoStart','askFile'])assert(await l('#'+id).isVisible(),id);
 await l('#homeCatalog').press('Enter');
 await panel('catalogPanel');
 await search.fill('Campera');
 assert.equal(await cards.count(),8);
 if(width===1280){
  await click('librarySize');
  assert.equal(await l('#librarySize').innerText(),'A−');
  await panel('catalogPanel');
  assert.equal(await search.inputValue(),'Campera');
  await source('saved','patterns');
  assert.equal(await l('#librarySize').innerText(),'A−');
  await source('included','catalogPanel');
  await click('librarySize')
 }
 await search.fill('prenda inexistente 999999');
 assert.equal(await cards.count(),0);
 assert(await l('#catalogError').isVisible());
 await click('resetCatalog');
 assert.equal(await search.inputValue(),'');
 assert.equal(await cards.count(),124);
 await search.fill('Campera');
 await training.locator('.favorite').click();
 assert.equal(await training.locator('.favorite').getAttribute('aria-pressed'),'true');
 await source('favorites','catalogPanel');
 assert.equal(await cards.count(),1);
 assert.equal(await training.count(),1);
 await training.locator('.favorite').click();
 assert.equal(await cards.count(),0);
 await source('saved','patterns');
 assert.equal(await l('#patternList .shelfThumb').count(),0);
 await source('folder','patterns');
 await l('.libraryNav [data-action=folder]').click();
 await panel('linkLot');
 await page.keyboard.press('Escape');
 await panel('patterns');
 assert.equal(await l('#patterns').getAttribute('data-source'),'folder');
 await source('bases','libraryPanel');
 await source('included','catalogPanel');
 await page.keyboard.press('Escape');
 await panel('welcome');
 assert.deepEqual(errors,[]);
 if(width===1440){
  // Al cambiar de base, cancelar la confirmación debe conservar hasta la ficha parcial.
  await l('#homeSearch').fill('Campera de entrenamiento');
  await l('#sampleDrawing button').filter({hasText:'Campera de entrenamiento'}).click();
  await panel('editor');
  await click('reviewOpen');await click('sampleOpen');
  await l('#sampleGrain').fill('Vertical');
  await click('sampleClose');await click('reviewClose');
  const state=()=>page.evaluate(()=>JSON.stringify([saveState(),piece,dirty]));
  assert(await page.evaluate(()=>dirty));
  const before=await state();
  await openFromDesk();await source('saved','patterns');await click('saveOriginal');
  const thumb=l('#patternList .shelfThumb').first();
  await thumb.waitFor();
  assert(await l('#patternList').evaluate(list=>list.lastElementChild.getBoundingClientRect().bottom<=list.getBoundingClientRect().bottom+1),'La tarjeta debe caber antes del aviso');
  await thumb.click();await panel('shelfZoom');
  await click('zoomClose');await panel('patterns');
  assert(await thumb.evaluate(el=>document.activeElement===el));
  await click('closePatterns');
  assert.equal(await state(),before);
  await openFromDesk();await search.fill('Camisa de vestir');
  let question;
  page.once('dialog',async dialog=>{question=dialog.message();await dialog.dismiss()});
  await cards.filter({hasText:'Camisa de vestir'}).locator('button').first().click();
  assert.match(question,/sin guardar/i);
  await panel('catalogPanel');
  await page.keyboard.press('Escape');await panel('editor');
  assert.equal(await state(),before)
 }else if(width===1280){
  await click('homeCatalog');await source('bases','libraryPanel');
  await click('startLibraryTee');await panel('editor');
  await openFromDesk();await source('bases','libraryPanel');
  assert.equal(await l('#baseList .choice').count(),3);
  const before=await page.evaluate(()=>JSON.stringify([saveState(),catalog]));
  await l('#importBases').setInputFiles({name:'lote-invalido.json',mimeType:'application/json',buffer:Buffer.from('{')});
  await page.waitForFunction(()=>document.getElementById('libraryError').textContent.trim().length>0);
  assert(await l('#libraryError').isVisible());
  assert(await l('#chooseBases').isEnabled());
  assert.equal(await l('#basesProgress').textContent(),'');
  assert.equal(await page.evaluate(()=>JSON.stringify([saveState(),catalog])),before,'Una carga inválida cambió el catálogo o el molde');
  await page.keyboard.press('Escape');await panel('editor')
 }
 assert.deepEqual(errors,[]);
 await page.context().close();
 console.log('OK Biblioteca · '+width+' px · búsqueda, favoritos, orígenes, teclado y vuelta')
}

(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{for(const width of [1440,1280,390])await recorrido(browser,width)}
 finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
