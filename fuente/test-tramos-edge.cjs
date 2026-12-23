const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  for(const sleeve of [true,false]){
   const page=await browser.newPage({viewport:{width:1440,height:900}});
   page.setDefaultTimeout(7000);
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href);
   const click=id=>page.locator('#'+id).click();
   await click('homeJacket');
   const lengths=await page.evaluate(arm=>{
    const edge=(i,start,end)=>({name:scene[i].name,start,end,backward:true});
    const edges=arm?[edge(3,7,9),edge(3,10,12)]:[edge(0,13,29),edge(2,12,0)];
    const sample=copy(saveState());
    sample.walkBook=[{name:'Par <b>con marcas</b>',edges}];
    openPattern(sample.source,sample.layer,sample);
    return edges.map(e=>walkLength(scene.find(p=>p.name===e.name).nodes,e.start,e.end)*mm)
   },sleeve);
   await page.evaluate(()=>openReview());
   async function divide(arm){
    if(arm){
     await page.click('#sleeveReview summary');
     await click('sleevePreview');await click('sleevePanel');await click('sleeveApply')
    }else{
     await page.click('#jacketReview summary');
     await click('jacketCut');
     await page.fill('#jacketLeft','45');await page.fill('#jacketRight','57');
     await page.check('#jacketExtend');await click('jacketPreview');
     assert(await page.isDisabled('#jacketOpen'));
     assert(await page.isDisabled('#jacketSave'));
     await click('jacketConfirm');
     assert(await page.isEnabled('#jacketOpen'));
     assert(await page.isEnabled('#jacketSave'));
     await click('jacketOpen')
    }
   }
   await divide(sleeve);
   const snapshot=await page.evaluate(()=>saveState());
   const [report]=snapshot.multiWalks;
   assert.deepEqual(report.edges.map(side=>side.length),sleeve?[3,1]:[2,2]);
   assert(report.edges.flat().every(e=>e.backward));
   const inspect=async(end=0)=>{
    await page.evaluate(()=>openReview());
    await page.click('#multiReview summary');
    const body=await page.innerText('#multiList');
    assert(body.includes(report.name));
    assert(body.includes(sleeve?'Panel de manga':'Frente inferior'));
    assert(body.includes('A − B'));
    const before=await page.evaluate(()=>JSON.stringify(saveState()));
    const toggle=page.locator('#multiList summary').first();
    assert.equal(await page.locator('#multiList svg').count(),0);
    await toggle.press('Enter');await page.waitForSelector('#multiList svg');
    assert.equal(await page.locator('#multiList svg').count(),report.edges.flat().length);
    assert.match(await page.innerText('#multiList .seamPreview'),/A1.*→/);
    await toggle.press('Space');await page.waitForSelector('#multiList svg',{state:'detached'});
    assert.equal(await page.evaluate(()=>JSON.stringify(saveState())),before);
    assert.equal(await page.locator('#multiList b').count(),0);
    await toggle.press('Enter');
    const endpoint=page.locator('#multiList .seamPreview button').nth(end);
    await endpoint.press('Enter');
    assert(await page.evaluate(end=>{
     const item=pattern.multiWalks[0].edges[0][0];
     const expected=item.backward!==!!end?item.end:item.start;
     return !document.getElementById('reviewDialog').open&&piece===item.name&&tool==='point'&&
      selectedShape().nodes[idx].edge===expected&&document.activeElement===stage
    },end),'selección del extremo según el sentido');
    assert.equal(await page.evaluate(()=>JSON.stringify(saveState())),before);
    return page.evaluate(()=>pattern.multiWalks[0].edges.map(list=>list.reduce((sum,e)=>{
     const ns=scene.find(p=>p.name===e.name).nodes;
     const at=k=>ns.findIndex(n=>n.edge===k);
     return sum+mm*walkLength(ns,at(e.start),at(e.end))
    },0)))
   };
   (await inspect()).forEach((v,i)=>assert(Math.abs(v-lengths[i])<.001));
   await page.reload();
   await page.locator('#load').setInputFiles({name:'tramos.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(snapshot))});
   await page.waitForFunction(()=>pattern?.multiWalks?.length);
   assert.deepEqual(await page.evaluate(()=>saveState()),snapshot);
   await page.evaluate(()=>{
    const item=pattern.multiWalks[0].edges[0][0];
    remember(lastSnap());opFor(item.name,['cut',item.start,.5,0]);draw()
   });
   (await inspect(1)).forEach((v,i)=>assert(Math.abs(v-lengths[i])<.001));
   await click('undo');
   assert.deepEqual(await page.evaluate(()=>saveState()),snapshot);
   assert(await page.evaluate(()=>{
    const bad=copy(saveState());
    bad.multiWalks[0].edges[0][0].start=9000;
    try{openPattern(bad.source,bad.layer,bad);return false}catch(e){return /entre paños/.test(e.message)}
   }));
   await page.evaluate(()=>openReview());
   await divide(!sleeve);
   const combined=await page.evaluate(()=>saveState());
   assert.equal(combined.format,'HilvanDXF6');
   assert.equal(combined.multiWalks?.length,1);
   (await inspect()).forEach((v,i)=>assert(Math.abs(v-lengths[i])<.001));
   await page.reload();
   await page.locator('#load').setInputFiles({name:'doble.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(combined))});
   await page.waitForFunction(()=>pattern?.multiWalks?.length);
   (await inspect()).forEach((v,i)=>assert(Math.abs(v-lengths[i])<.001));
   assert.deepEqual(errors,[]);
   console.log('OK ·',sleeve?'manga':'delantero','· tramos, sentido, suma, reapertura, inserción y rechazo de extremos inválidos');
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(String(e).slice(0,640),e.stack.split('\n').slice(-4));process.exitCode=1});
