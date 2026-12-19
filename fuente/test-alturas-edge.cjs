// Prueba geométrica en el navegador. Para los controles visibles y archivos
// descargados usar también test-combinaciones-edge.cjs.
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const path=require('node:path'),{pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:920}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href);
  await page.click('#homeJacket');
  const results=await page.evaluate(()=>{
   const source=pattern.source,summary=[];
   const heights=[[45,57,true],[45,57,false],[50,50,true],[60,45,true],[70,65,true],[35,40,true],[65,73,true]];
   const original=JSON.stringify(saveState());
   for(const [i,{title}] of seamFit.options().entries()){
    let samples=0,maxGap=0;
    for(let percent=-10;percent<=10;percent++){
     if(!percent)continue;
     confirmProject();
     openPattern(source);
     if(JSON.stringify(saveState())!==original)throw Error('No se recuperó la base inicial');
     ops=seamFit.propose(seamFit.options(),i,percent).edits;
     draw();
     const adjusted=JSON.stringify(saveState());
     for(const levels of heights){
      const context=title+' '+percent+' % · '+levels;
      const {split}=jacketPilot.proposal(null,levels,{allowFrontOnly:true});
      const model=preparePattern(split.saved.source);
      const pairs=jacketPilot.cutPairs(model);
      if(pairs.length!==(split.extra?12:9))throw Error(context+' · faltan uniones');
      if(!!levels[2]!==!!(split.extra||split.alternative))throw Error(context+' · continuación');
      if(!levels[2]&&split.extra)throw Error(context+' · se dividió el panel');
      if(JSON.stringify(saveState())!==adjusted)throw Error(context+' · se alteró la mesa');
      for(const pair of pairs){
       const gap=Math.abs(pair.base)*model.scale;
       if(!(gap<.003))throw Error(context+' · '+pair.title+' · '+gap+' mm');
       maxGap=Math.max(maxGap,gap)
      }
      samples++
     }
    }
    summary.push({title,samples,maxGap})
   }
   return summary
  });
  assert.deepEqual(errors,[]);
  assert.equal(results.length,11);
  for(const item of results)assert.equal(item.samples,140);
  console.log(browser.version(),JSON.stringify(results));
  console.log('OK · 1540 recortes, diferencia máxima en mm',Math.max(...results.map(r=>r.maxGap)))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
