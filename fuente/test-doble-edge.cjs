// Campera ficticia. Los dos órdenes se prueban desde la mesa, sin fotos.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');

async function check(page,sleeveFirst,extended,side){
 const click=id=>page.locator('#'+id).click();
 const state=()=>page.evaluate(()=>saveState());
 const marks=()=>page.evaluate(()=>walkBook.map(({name,edges})=>({
  name,edges:edges.map(e=>{
   const nodes=scene.find(p=>p.name===e.name).nodes;
   return {backward:!!e.backward,first:walkLength(nodes,e.start,e.via)*mm,last:walkLength(nodes,e.via,e.end)*mm}
  })
 })));
 async function verifyMarks(expected){
  const actual=await marks();
  assert.deepEqual(actual.map(p=>p.name),expected.map(p=>p.name));
  for(const [i,pair] of expected.entries())for(const [j,edge] of pair.edges.entries()){
   const stored=actual[i].edges[j];
   assert.equal(stored.backward,edge.backward,pair.name);
   for(const key of ['first','last'])assert(Math.abs(stored[key]-edge[key])<.001,pair.name+' · marca desplazada')
  }
 }
 async function cut(sleeve){
  const prior=await state(),id=sleeve?'sleeveReview':'jacketReview';
  await click('reviewOpen');
  const section=page.locator('#'+id);
  assert(await section.isVisible(),'Falta '+id);
  if(!await section.evaluate(el=>el.open))await section.locator('summary').first().click();
  if(sleeve){
   await page.selectOption('#sleeveSide',side);
   await page.fill('#sleeveDepthA','75');
   await page.fill('#sleeveDepthB','62');
   await click('sleevePreview');
   assert(await page.isVisible('#sleevePanel'),await page.innerText('#sleeveStatus'));
   await click('sleevePanel')
  }else{
   await page.check('#jacketCut');
   await page.fill('#jacketLeft','45');
   await page.fill('#jacketRight','57');
   await page.locator('#jacketExtend').setChecked(extended);
   await click('jacketPreview');
   assert(await page.isDisabled('#jacketOpen'));
   assert(await page.isDisabled('#jacketSave'));
   await click('jacketConfirm');
   assert(await page.isEnabled('#jacketOpen'));
   assert(await page.isEnabled('#jacketSave'));
   assert(await page.isVisible('#jacketOpen'),await page.innerText('#jacketResult'))
  }
  assert.deepEqual(await state(),prior,'La vista previa cambió la edición');
  await click(sleeve?'sleeveApply':'jacketOpen')
 }
 await click('homeJacket');
 await page.evaluate(()=>{
  const edge=(i,start,via,end,backward=false)=>({name:scene[i].name,start,via,end,...(backward?{backward}:{})});
  const sample=copy(saveState());
  sample.walkBook=[
   {name:'Cuello',edges:[edge(0,0,4,8,true),edge(4,0,1,2)]},
   {name:'Ruedo',edges:[edge(0,27,28,30),edge(2,10,11,12,true)]},
   {name:'Raglán',edges:[edge(3,11,15,19,true),edge(1,8,12,16)]}
  ];
  sample.walks=sample.walkBook[2].edges;
  openPattern(sample.source,sample.layer,sample)
 });
 const original=await state(),initial=await marks();
 await cut(sleeveFirst);
 await verifyMarks(initial);
 const first=await state();
 assert.equal(await page.evaluate(()=>scene.length),!sleeveFirst&&extended?10:9);
 await page.evaluate(()=>{
  $('pairName').value='Primera división';
  $('pairAdd').click()
 });
 const before=await state(),pairs=await marks();
 assert.equal(pairs.length,4);
 assert.deepEqual(before.walkBook[3].edges,first.walks);
 await cut(!sleeveFirst);
 const result=await state(),count=extended?11:10;
 assert.equal(result.format,'HilvanDXF6');
 await verifyMarks(pairs);
 const inspect=()=>page.evaluate(()=>{
  const found=reviewPattern(reviewDefaults()).rows.map(r=>r.action?.pair).filter(p=>p?.generated);
  return {
   count:scene.length,
   curves:scene.filter(p=>p.nodes.some(n=>n.r)).map(p=>p.nodes.filter(n=>n.r).length),
   cuts:found.filter(p=>p.cut).map(p=>p.title).sort(),
   gaps:found.filter(p=>p.equal).map(p=>Math.abs(p.a-p.b)*mm),
   svg:vectorExport(scene)
  }
 });
 const measured=await inspect();
 assert.equal(measured.count,count);
 assert.deepEqual(measured.curves,[2,2]);
 assert.deepEqual(measured.cuts,['Recorte nuevo · delantero','Recorte nuevo · manga',...(extended?['Recorte nuevo · panel']:[])]);
 assert(measured.gaps.length>=measured.cuts.length&&measured.gaps.every(v=>v<.01),'Diferencia de costuras');
 const step=async(id,expected)=>{
  await click(id);
  assert.deepEqual(await state(),expected,id+' · estado distinto')
 };
 await step('undo',before);
 await step('undo',first);
 await step('undo',original);
 await step('redo',first);
 await step('redo',before);
 await step('redo',result);
 const event=page.waitForEvent('download');
 await click('save');
 const buffer=fs.readFileSync(await (await event).path());
 assert.deepEqual(JSON.parse(buffer),result);
 await page.reload();
 await page.locator('#load').setInputFiles({name:'doble.json',mimeType:'application/json',buffer});
 await page.waitForFunction(n=>scene.length===n,count);
 assert.deepEqual(await state(),result);
 await verifyMarks(pairs);
 assert.deepEqual(await inspect(),measured);
 await step('undo',before);
 await step('redo',result);
 // Insertar un punto en la manga debe desplazar los índices, no las marcas.
 await page.evaluate(()=>{
  remember(lastSnap());
  opFor(walkBook[2].edges[0].name,['cut',0,.5,0]);
  draw()
 });
 const inserted=await state();
 assert.equal(inserted.walkBook[2].edges[0].via,result.walkBook[2].edges[0].via+1);
 await verifyMarks(pairs);
 await step('undo',result)
}

(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href;
  for(const first of [true,false])for(const extended of [true,false])for(const side of ['derecha','izquierda']){
   const label=[first?'manga y delantero':'delantero y manga',extended?'con panel':'solo frente',side].join(' · ');
   const page=await browser.newPage({viewport:{width:1440,height:920}});
   page.setDefaultTimeout(8500);
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{window.showSaveFilePicker=undefined});
   try{
    await page.goto(url);
    await check(page,first,extended,side);
    assert.deepEqual(errors,[]);
    console.log('OK ·',label)
   }catch(e){console.error(label,errors);throw e}
   finally{await page.close()}
  }
  console.log(browser.version(),'· ocho copias con pares, curvas, historial y reapertura')
 }finally{await browser.close()}
})().catch(e=>{console.error(String(e).slice(0,700),e.stack.split('\n').slice(-4));process.exitCode=1});
