// Cada caso empieza con una campera sin retoques. Solo se usan datos del catálogo.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');

async function check(page,index,percent){
 const click=id=>page.locator('#'+id).click();
 const state=()=>page.evaluate(()=>JSON.stringify(saveState()));
 await click('homeJacket');
 const source=await state();
 const targetLength=()=>page.evaluate(i=>{
  const pair=seamFit.options()[i];
  return pair.A.reduce((sum,e)=>{
   const part=scene.find(p=>p.name===e.part.name);
   return sum+(e.weight||1)*walkLength(part.nodes,e.start,e.end)*mm
  },0)
 },index);
 const target=await targetLength()*(1+percent/100);
 await click('simpleCheck');
 await click('simpleSeams');
 await page.selectOption('#seamChoice',String(index));
 await click(percent>0?'seamGrow':'seamReduce');
 assert(await page.isVisible('#seamApply'),await page.innerText('#seamResult'));
 await click('seamApply');
 const adjusted=await state();
 assert(adjusted!==source,'No se aplicó el ajuste');
 assert(Math.abs(await targetLength()-target)<.01,'El cambio no alcanzó el porcentaje pedido');
 const sizes=await page.evaluate(()=>scene.map(p=>reviewOutline(p.nodes).perimeter*mm));
 assert.equal(sizes.length,8);
 await click('simpleCut');
 await page.fill('#jacketLeft','45');
 await page.fill('#jacketRight','57');
 await page.check('#jacketExtend');
 await click('jacketPreview');
 assert.match(await page.innerText('#jacketResult'),/8 → 10 piezas/);
 assert(await state()===adjusted,'La vista previa modificó la mesa');
 assert(await page.isDisabled('#jacketOpen'));
 assert(await page.isDisabled('#jacketSave'));
 await click('jacketConfirm');
 assert(await page.isEnabled('#jacketOpen'));
 assert(await page.isEnabled('#jacketSave'));
 const event=page.waitForEvent('download');
 await click('jacketSave');
 const buffer=fs.readFileSync(await (await event).path());
 await click('jacketOpen');
 const snapshot=await state();
 const inspect=()=>page.evaluate(()=>{
  if(scene.length!==10)throw Error('Se esperaban diez piezas');
  const pairs=jacketPilot.cutPairs(pattern);
  const length=edges=>edges.reduce((v,e)=>v+walkLength(e.part.nodes,e.start,e.end)*mm,0);
  const gaps=pairs.map(p=>Math.abs(length(p.A)-length(p.B)));
  const perimeters=scene.map(p=>reviewOutline(p.nodes).perimeter*mm);
  // Restar ambas caras de cada división para recuperar el perímetro original.
  const whole=i=>perimeters[i]+perimeters[i+1]-2*walkLength(scene[i+1].nodes,0,2)*mm;
  return {gaps,sizes:[whole(0),perimeters[2],whole(3),...perimeters.slice(5)]}
 });
 const result=await inspect();
 assert.equal(result.gaps.length,12,'Faltan pares de costura');
 const maxGap=Math.max(...result.gaps);
 const error=Math.max(...sizes.map((v,i)=>Math.abs(v-result.sizes[i])));
 assert(maxGap<.01,'Diferencia de costura de '+maxGap+' mm');
 assert(error<.01,'Variación de perímetro de '+error+' mm');
 await click('undo');
 assert(await state()===adjusted,'Deshacer no recuperó los ajustes');
 await click('redo');
 assert(await state()===snapshot,'Rehacer no recuperó el recorte');
 await page.reload();
 await page.locator('#load').setInputFiles({name:'campera.json',mimeType:'application/json',buffer});
 await page.waitForFunction(()=>scene.length===10);
 assert(await state()===snapshot,'La copia reabierta difiere de la mesa');
 assert.deepEqual(await inspect(),result);
 return {error,maxGap}
}

(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:920}});
  const errors=[],results=[];
  page.setDefaultTimeout(7000);
  page.on('pageerror',err=>errors.push(err.message));
  const file=path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'));
  await page.goto(pathToFileURL(file).href);
  await page.click('#homeJacket');
  const labels=await page.evaluate(()=>seamFit.options().map(pair=>pair.title));
  assert.equal(labels.length,11);
  for(const [index,title] of labels.entries())for(const percent of [5,-5]){
   await page.reload();
   const label=title+' '+percent+' %';
   try{results.push(await check(page,index,percent));console.log('OK',label)}
   catch(err){errors.push(label+' · '+err.message.slice(0,280))}
  }
  assert.deepEqual(errors,[]);
  console.log(browser.version(),results.length,'casos · diferencia máxima en mm',
   'perímetros',Math.max(...results.map(r=>r.error)),'costuras',Math.max(...results.map(r=>r.maxGap)))
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
