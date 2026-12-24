// Comprueba las descargas reales del navegador sin abrir el selector del sistema.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const file=path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'));

async function check(browser,width){
 const page=await browser.newPage({offline:true,viewport:{width,height:width===1440?900:800}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(10000);
 await page.addInitScript(()=>{window.showSaveFilePicker=undefined});
 await page.goto(pathToFileURL(file).href);
 const click=id=>page.click('#'+id),text=id=>page.innerText('#'+id);
 const snapshot=()=>page.evaluate(()=>JSON.stringify([saveState(),piece,dirty]));
 await page.fill('#homeSearch','Campera de entrenamiento');
 await page.locator('#sampleDrawing button').filter({hasText:'Campera de entrenamiento'}).first().click();
 await page.waitForSelector('#partsList .active');
 const original=await snapshot();
 if(width===1280)await click('textSize');
 await click('guide');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'guideSearch');
 await page.fill('#guideSearch','zzzzzz');
 assert.match(await text('guidePage'),/Sin resultados/);
 await page.fill('#guideSearch','sam 2');
 assert.match(await text('guidePage'),/SAM 2/);
 await page.keyboard.press('Escape');
 await page.waitForSelector('#tips',{state:'hidden'});
 const unit=width===1440?'cm':'mm';
 await page.selectOption('#deskUnit',unit);
 await click('openExports');
 assert.match(await text('exportPending'),/181/);
 assert(!await page.isVisible('#exportOptions'));
 await click('continueDraft');
 assert.match(await text('exportSize'),unit==='cm'?/30,20 × 72,40 cm/:/302,00 × 724,00 mm/);
 await click('exportCount');
 assert.equal(await page.locator('#exportRows div').count(),7);
 assert.equal(await page.locator('#exportRows div:first-child span:last-child').innerText(),unit==='cm'?'30,20 × 72,40':'302,00 × 724,00');
 assert(await page.locator('#exports').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 for(const [id,suffix] of [['dxfCm','audaces-cm.dxf'],['dxf','guia-mm.dxf'],['export','borrador.svg']]){
  const pending=page.waitForEvent('download');
  await click(id);
  const download=await pending;
  assert(download.suggestedFilename().endsWith(suffix));
  const raw=fs.readFileSync(await download.path(),'utf8');
  assert.match(raw,id==='export'?/<svg\b/:/SECTION/);
  assert.match(await text('exportResult'),/Descargas/);
 }
 await click('closeExports');
 assert.equal(await snapshot(),original);
 assert.deepEqual(errors,[]);
 await page.close();
 console.log('OK ayuda, aviso, medidas y tres descargas sin cambiar el proyecto · '+width+' px')
}
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{for(const width of [1440,1280])await check(browser,width)}
 finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
