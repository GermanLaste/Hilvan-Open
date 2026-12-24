'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');
const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href;

async function report(browser,width){
 const page=await browser.newPage({viewport:{width,height:width===1440?900:800},offline:true});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(9000);
 const l=s=>page.locator(s),click=id=>l('#'+id).click(),text=id=>l('#'+id).textContent();
 await page.goto(url);
 await page.fill('#homeSearch','Campera de entrenamiento');
 await l('#sampleDrawing button').filter({hasText:'Campera de entrenamiento'}).first().click();
 await l('#partsList .active').waitFor();
 await page.selectOption('#deskUnit','cm');
 const project=()=>page.evaluate(()=>JSON.stringify(saveState())),initial=await project();
 await click('reviewOpen');
 await page.evaluate(()=>document.fonts.ready);
 assert.match(await text('reviewScope'),/7 contornos.*Medidas en cm/);
 assert.match(await text('reviewRows'),/15,4276 cm/);
 const bounds=await l('.reviewReport').evaluate(r=>{
  const [right,left]=Array.from(r.children,e=>e.getBoundingClientRect());
  return left.right<right.left&&r.scrollWidth<=r.clientWidth+1
 });
 assert(bounds,'Las columnas de revisión se superponen');
 await l('#reviewFilters button[value=suggest]').click();
 assert.equal(await l('.reviewRow').count(),7);
 const preview=l('.reviewRow button[aria-expanded]').first();
 await preview.click();
 assert.equal(await preview.getAttribute('aria-expanded'),'true');
 await preview.click();
 await l('#reviewSettings summary').click();
 await page.fill('#reviewBase','-0,5');
 await click('reviewRun');
 assert.match(await text('reviewError'),/tolerancias/);
 await page.fill('#reviewBase','0,015');
 await page.fill('#reviewGoal','30,2');
 await page.fill('#reviewLimit','0');
 await click('reviewRun');
 assert.equal(await text('reviewError'),'');
 assert.match(await text('reviewRows'),/pedido 30,2 cm ± 0 cm/);
 await click('sampleOpen');
 assert.match(await text('samplePreview'),/15,4276 cm/);
 await page.selectOption('#sampleUnit','mm');
 assert.match(await text('samplePreview'),/Medidas en mm/);
 assert.match(await text('samplePreview'),/154,276 mm/);
 await page.keyboard.press('Escape');
 await l('#reviewDialog').waitFor();
 assert.match(await text('reviewScope'),/Medidas en mm/);
 await l('#reviewSettings summary').click();
 assert.equal(await l('#reviewBase').inputValue(),'0,15');
 assert.equal(await l('#reviewGoal').inputValue(),'302');
 assert.equal(await l('#reviewLimit').inputValue(),'0');
 await click('reviewClose');
 assert.equal(await project(),initial);
 assert.deepEqual(errors,[]);
 await page.close();
 console.log('OK informe · filtros, bordes, criterios y unidades sin editar el proyecto · '+width+' px')
}
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{for(const width of [1440,1280])await report(browser,width)}
 finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
