// Dos orientaciones del recorte de manga. Solo se usan dibujos del catálogo.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');

async function check(page,side){
 const click=id=>page.locator('#'+id).click();
 const state=()=>page.evaluate(()=>saveState());
 await click('homeJacket');
 await page.evaluate(right=>{
  const edge=(piece,start,via,end,backward=false)=>({name:scene[piece].name,start,via,end,...(backward?{backward}:{})});
  const sample=copy(saveState());
  // El lado opuesto al panel recibe dos marcas nuevas sobre el segmento recto.
  const left=edge(3,10,11,12,true),other=edge(3,7,8,9);
  sample.walkBook=[
   {name:'Raglán',edges:[edge(3,11,15,19,true),edge(1,8,12,16)]},
   {name:'Cierre entero',edges:[right?left:other,edge(3,19,0,1,true)]},
   {name:'Sin manga',edges:[edge(0,0,4,8),edge(4,0,1,2,true)]},
   {name:'Cruza el panel',edges:[edge(1,8,12,16),right?other:left]}
  ];
  sample.walks=sample.walkBook[0].edges;
  openPattern(sample.source,sample.layer,sample)
 },side==='derecha');
 const lengths=()=>page.evaluate(()=>walkBook.slice(0,3).flatMap(pair=>pair.edges.flatMap(e=>{
  const nodes=scene.find(p=>p.name===e.name).nodes;
  return [walkLength(nodes,e.start,e.via)*mm,walkLength(nodes,e.via,e.end)*mm]
 })));
 const original=await state(),before=await lengths();
 assert.equal(before.length,12);
 await page.evaluate(()=>openReview());
 await page.locator('#sleeveReview summary').click();
 await page.selectOption('#sleeveSide',side);
 await click('sleevePreview');
 const note=await page.innerText('#sleeveStatus');
 assert.match(note,/3 de 4/);
 assert.match(note,/Cruza el panel/);
 assert.deepEqual(await state(),original);
 await click('sleevePanel');
 await click('sleeveApply');
 const edited=await state();
 assert.equal(edited.format,'HilvanDXF5');
 assert.equal(await page.evaluate(()=>scene.length),9);
 assert.deepEqual(edited.walkBook.map(p=>p.name),['Raglán','Cierre entero','Sin manga']);
 const direction=data=>data.walkBook.slice(0,3).flatMap(p=>p.edges.map(e=>!!e.backward));
 assert.deepEqual(direction(edited),direction(original));
 assert.deepEqual(edited.walks.map(e=>e.name).sort(),['Manga principal','Panel de manga']);
 assert.equal(edited.walkBook[0].edges[0].name,'Manga principal');
 const after=await lengths();
 after.forEach((n,i)=>assert(Math.abs(n-before[i])<.001,'Se desplazó la marca del tramo '+i));
 const history=async()=>{
  await click('undo');assert.deepEqual(await state(),original);
  await click('redo');assert.deepEqual(await state(),edited)
 };
 await history();
 const download=page.waitForEvent('download');
 await click('save');
 const buffer=fs.readFileSync(await (await download).path());
 assert.deepEqual(JSON.parse(buffer),edited);
 await page.reload();
 await page.locator('#load').setInputFiles({name:'manga.json',mimeType:'application/json',buffer});
 await page.waitForFunction(()=>scene.length===9);
 assert.deepEqual(await state(),edited);
 assert.deepEqual(await lengths(),after);
 await history();
 console.log('OK ·',side,'· dos paños, tres pares, marcas, sentido, cruce omitido, historial antes y después de reabrir')
}

(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const file=path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'));
  for(const side of ['derecha','izquierda']){
   const page=await browser.newPage({viewport:{width:1440,height:920}});
   page.setDefaultTimeout(8000);
   const errors=[];
   page.on('pageerror',error=>errors.push(error.message));
   await page.addInitScript(()=>{window.showSaveFilePicker=undefined});
   await page.goto(pathToFileURL(file).href);
   await check(page,side);
   assert.deepEqual(errors,[]);
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(String(e).slice(0,700),e.stack.split('\n').slice(-4));process.exitCode=1});
