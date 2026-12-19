// Pares en ambas mitades, marcas sobre una pieza entera y cruce no trasladable.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  for(const extended of [true,false]){
   const page=await browser.newPage({viewport:{width:1440,height:920}});
   const errors=[];
   page.on('pageerror',error=>errors.push(error.message));
   page.setDefaultTimeout(6000);
   await page.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href);
   const click=id=>page.locator('#'+id).click();
   await click('homeJacket');
   await page.evaluate(()=>{
    const edge=(piece,start,via,end)=>({name:scene[piece].name,start,via,end,backward:true});
    const sample=copy(saveState());
    sample.walkBook=[
     {name:'Cuello',edges:[edge(0,0,4,8),edge(4,0,1,2)]},
     {name:'Ruedo',edges:[edge(0,27,28,30),edge(2,10,11,12)]},
     {name:'Espalda',edges:[edge(1,16,20,24),edge(3,0,3,8)]},
     {name:'Frente dividido',edges:[edge(0,13,19,29),edge(2,12,18,0)]},
     {name:'Panel <b>lateral</b>',edges:[edge(2,3,6,11),edge(1,16,20,24)]}
    ];
    openPattern(sample.source,sample.layer,sample)
   });
   const state=()=>page.evaluate(()=>saveState());
   const lengths=()=>page.evaluate(()=>walkBook.slice(0,3).flatMap(({edges})=>edges.flatMap(edge=>{
    const nodes=scene.find(p=>p.name===edge.name).nodes;
    return [walkLength(nodes,edge.start,edge.via)*mm,walkLength(nodes,edge.via,edge.end)*mm]
   })));
   const original=await state(),prior=await lengths();
   await page.evaluate(()=>openReview());
   await page.locator('#jacketReview summary').click();
   await click('jacketCut');
   await page.fill('#jacketLeft','45');await page.fill('#jacketRight','57');
   if(extended)await click('jacketExtend');
   await click('jacketPreview');
   const note=await page.innerText('#jacketResult');
   assert(note.includes(extended?'3 de 5':'4 de 5'));
   assert(note.includes(extended?'Quedan en el original «Frente dividido», «Panel <b>lateral</b>»':
    'Queda en el original «Frente dividido»'));
   assert(!note.includes('«Cuello»'));
   assert.equal(await page.locator('#jacketResult b').count(),0);
   assert.deepEqual(await state(),original);
   assert(await page.isDisabled('#jacketOpen'));
   assert(await page.isDisabled('#jacketSave'));
   await click('jacketConfirm');
   assert(await page.isEnabled('#jacketOpen'));
   assert(await page.isEnabled('#jacketSave'));
   const pending=page.waitForEvent('download');
   await click('jacketSave');
   const buffer=fs.readFileSync(await (await pending).path());
   await click('jacketOpen');
   const copy=await state();
   const expected=['Cuello','Ruedo','Espalda'];
   if(!extended)expected.push('Panel <b>lateral</b>');
   assert.deepEqual(copy.walkBook.map(p=>p.name),expected);
   assert(copy.walkBook.every(p=>p.edges.every(e=>e.backward)));
   assert.deepEqual(copy,JSON.parse(buffer));
   (await lengths()).forEach((n,i)=>assert(Math.abs(n-prior[i])<.001));
   await click('undo');assert.deepEqual(await state(),original);
   await click('redo');assert.deepEqual(await state(),copy);
   await page.reload();
   await page.locator('#load').setInputFiles({name:'pares.json',mimeType:'application/json',buffer});
   await page.waitForFunction(count=>walkBook.length===count,expected.length);
   assert.deepEqual(await state(),copy);
   assert.deepEqual(errors,[]);
   console.log('OK ·',extended?10:9,'piezas,',expected.length,'pares, sentido, marcas, omitidos por nombre, historial y reapertura');
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(String(e).slice(0,650),e.stack.split('\n').slice(-3));process.exitCode=1})
