// D103. Reproducir el recorte 45/57 después de ajustar la manga y el puño.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  for(const width of [1280,390]){
   const page=await browser.newPage({viewport:{width,height:850},hasTouch:true});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.setDefaultTimeout(6000);
   await page.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href);
   const click=id=>page.locator('#'+id).tap();
   const state=()=>page.evaluate(()=>JSON.stringify(saveState()));
   await page.tap('#homeExtras summary');await click('startLesson');await click('lessonNext');await click('seamGrow');await click('seamApply');
   await click('lessonEnd');
   const prior=await state();
   const sizes=()=>page.evaluate(()=>scene.filter(p=>/Manga|Puño/.test(p.label)).map(p=>reviewOutline(p.nodes).perimeter*mm));
   const before=await sizes();
   assert.equal(before.length,2);
   await click('simpleCheck');await click('simpleCut');
   for(const [id,value] of [['jacketLeft','45'],['jacketRight','57']]){
    assert.equal(await page.inputValue('#'+id),'');await page.fill('#'+id,value)
   }
   await page.check('#jacketExtend');await click('jacketPreview');
   assert.match(await page.innerText('#jacketResult'),/8 → 10 piezas/);
   assert.equal(await state(),prior);
   if(width>=961){
    assert(await page.isDisabled('#jacketOpen'));
    assert(await page.isDisabled('#jacketSave'));
    await click('jacketConfirm');
    assert(await page.isEnabled('#jacketOpen'));
    assert(await page.isEnabled('#jacketSave'));
   }
   const event=page.waitForEvent('download');
   await click('jacketSave');
   const file=await (await event).path();
   await click('jacketOpen');
   const snapshot=await state();
   assert.notEqual(snapshot,prior);
   assert.equal(await page.evaluate(()=>scene.length),10);
   assert.equal(await page.evaluate(()=>jacketPilot.cutPairs(pattern).length),12);
   (await sizes()).forEach((n,i)=>assert(Math.abs(n-before[i])<.01));
   await click('undo');assert.equal(await state(),prior);
   await click('redo');assert.equal(await state(),snapshot);
   await page.reload();
   const buffer=require('node:fs').readFileSync(file);
   await page.locator('#load').setInputFiles({name:'recorte.json',mimeType:'application/json',buffer});
   await page.waitForFunction(()=>scene.length===10);
   assert.equal(await page.evaluate(()=>jacketPilot.cutPairs(pattern).length),12);
   assert.equal(await state(),snapshot);
   assert.deepEqual(errors,[]);
   console.log('OK',width,'px · manga y puño conservados, recorte 45/57, deshacer, rehacer y reapertura');
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(String(e).slice(0,650),e.stack.split('\n').slice(-3));process.exitCode=1})
