// Navegación desde el botón de cada recorte hasta la mesa con teclado.
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(8000);
  const file=path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'));
  const key=k=>page.keyboard.press(k);
  const focus=async id=>assert.equal(await page.evaluate(()=>document.activeElement.id),id);
  const state=()=>page.evaluate(()=>JSON.stringify(saveState()));
  for(const sleeve of [false,true]){
   await page.goto(pathToFileURL(file).href);
   await page.click('#homeJacket');
   await page.click('#simpleCheck');
   const prior=await state();
   await page.focus(sleeve?'#simpleSleeve':'#simpleCut');
   await key('Enter');
   await focus(sleeve?'sleeveSide':'jacketLeft');
   await key('Tab');
   await focus(sleeve?'sleeveStart':'jacketRight');
   if(sleeve){
    await key('Enter');await focus('sleevePanel');
    assert.equal(await page.getByRole('group',{name:/dos paños unidos/}).count(),1);
    await key('Tab');await key('Tab');await focus('sleeveUnsure');
    await key('Enter');await focus('sleevePreview');
    await key('Enter');await focus('sleevePanel');
    await key('Enter');await focus('sleeveApply')
   }else{
    await key('Control+a');await page.keyboard.type('12');await key('Enter');
    await focus('jacketResult');
    assert.match(await page.innerText('#jacketResult'),/32 y 88/);
    await key('Escape');await focus('simpleCut');await key('Enter');
    await focus('jacketLeft');await page.keyboard.type('45');await key('Tab');await page.keyboard.type('57');await key('Tab');await focus('jacketExtend');await key('Space');await key('Shift+Tab');await key('Enter');
    await focus('jacketConfirm');
    assert(await page.isDisabled('#jacketOpen'));
    await key('Space');assert(await page.isEnabled('#jacketOpen'));
    await key('Tab');await focus('jacketSkip');
    for(const option of ['jacketPrint','jacketUnsure']){
     if(await page.isVisible('#'+option)){await key('Tab');await focus(option)}
    }
    await key('Tab');await focus('jacketOpen')
   }
   assert.equal(await state(),prior);
   await key('Enter');await focus('preview');
   assert.equal(await page.evaluate(()=>scene.length),sleeve?9:10);
   await key('Control+z');assert.equal(await state(),prior);
   await page.reload()
  }
  assert.deepEqual(errors,[]);
  console.log('OK',browser.version(),'· teclado en ambos recortes, error, salida, regreso al dibujo y deshacer')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
