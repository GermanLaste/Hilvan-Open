const fs=require('fs'),path=require('path'),assert=require('assert'),{chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const url=require('url').pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../Hilvan.html'))).href;
  const page=await browser.newPage({viewport:{width:1600,height:950}});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.goto(url);
  const wrist=await page.evaluate(()=>{
   const source=presetSource(catalogEntries.find(e=>e.name==='Camisa de vestir'));
   if(!openPattern(source))throw Error('Camisa de vestir');
   const pairs=seamFit.options(),index=pairs.findIndex(p=>p.title==='Boca de manga y puño');
   document.getElementById('reviewOpen').click();
   return index
  });
  const amount=page.locator('#seamAmount'),apply=page.locator('#seamApply'),status=page.locator('#seamResult');
  await page.locator('#seamFit > summary').click();
  await page.locator('#seamChoice').selectOption(String(wrist));
  const current=page.locator('#seamCurrent'),report=page.locator('#seamReport');
  const initial=await page.evaluate(()=>JSON.stringify(saveState()));
  assert.match(await current.innerText(),/Manga.*mm.*Puño.*mm/i);
  assert(!await apply.isVisible()&&!await report.isVisible()&&!await page.isVisible('#seamLocked')&&!await page.isVisible('#seamBase'));
  await page.locator('#seamReduce').click();
  assert.match(await status.innerText(),/Vista previa/);
  assert(!await current.isVisible()&&await report.isVisible()&&!await page.isVisible('#seamDetails'));
  assert.equal(await page.locator('#seamMeasures tr').count(),2);
  assert.match(await page.innerText('#seamChanges'),/Ctrl \+ Z/);
  await report.locator('summary').click();
  assert(await page.isVisible('#seamDetails'));
  await page.locator('#seamDiscard').click();
  assert(await current.isVisible()&&!await apply.isVisible()&&!await report.isVisible());
  assert.equal(await amount.inputValue(),'0');
  assert.equal(await page.evaluate(()=>JSON.stringify(saveState())),initial);
  await amount.fill('5');
  await amount.press('Enter');
  assert(await apply.isEnabled()&&await apply.isVisible());
  const details=await page.textContent('#seamDetails');
  assert.match(details,/Otras uniones en las piezas que cambian · \d+/);
  const linked=Number(details.match(/Otras uniones en las piezas que cambian · (\d+)/)[1]);
  assert.equal(details.split('\n').filter(line=>line.includes(' · A / B en mm · ')&&line.includes(' → ')).length,linked);
  assert(!/NaN|Infinity/.test(details));
  assert.equal(details.split('\n').filter(line=>line.startsWith('Desvío de la proporción B/A ')).length,linked);
  const prior=await page.evaluate(index=>{
   const {part,start}=seamFit.options()[index].B[0];
   opFor(part.name,['cut',start,.37,0]);draw();
   piece=part.name;idx=start+1;
   return JSON.stringify([saveState(),vectorExport(scene),before.length,after.length,piece,idx]);
  },wrist);
  await apply.press('Enter');
  assert.match(await status.innerText(),/La edición cambió/);
  await amount.press('Enter');
  assert.match(await status.innerText(),/Puño.*deforma.*262,50 mm.*250,17 mm.*Se conserva/);
  assert(await apply.isDisabled()&&!await apply.isVisible());
  assert(await amount.evaluate(el=>document.activeElement===el));
  await amount.press('Escape');
  assert(!await page.locator('#reviewDialog').isVisible());
  assert.equal(await page.evaluate(()=>JSON.stringify([saveState(),vectorExport(scene),before.length,after.length,piece,idx])),prior);
  const [marked,vector]=JSON.parse(prior);
  await page.evaluate(()=>confirmProject());
  await page.locator('#load').setInputFiles({name:'camisa-marcada.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(marked))});
  await page.waitForFunction(()=>before.length===0);
  assert.equal(await page.evaluate(()=>vectorExport(scene)),vector);
  console.log('OK D107 · aviso con teclado, foco, propuesta vencida y reapertura con marca');
  const names=await page.evaluate(()=>catalogEntries.map(e=>e.name).sort((a,b)=>Number(b.startsWith('Camisa'))-Number(a.startsWith('Camisa'))));
  const results=[],folder=fs.mkdtempSync(path.join(require('os').tmpdir(),'hilvan-uniones-'));
  console.log('Copias de prueba en',folder);
  for(const [i,name] of names.entries()){
   const file=path.join(folder,i+'.json');
   const init=await page.evaluate(name=>{
    window.showSaveFilePicker=undefined;
    if(!openPattern(presetSource(catalogEntries.find(e=>e.name===name))))throw Error(name);
    const pairs=seamFit.options();
    const prior=vectorExport(scene);
    const samples=[];
    for(const [j,pair] of pairs.entries()){
     const one={title:pair.title,ratios:pair.ratio,mm:[]};
     for(const v of [-10,5,10]){
      const plan=seamFit.propose(pairs,j,v);
      if(plan.maxError>.001||!plan.result.length)throw Error(name+' '+pair.title);
      const copy=JSON.parse(JSON.stringify({...saveState(),ops:plan.edits}));
      const shapes=patternShapes(checkedOps(copy.ops,pattern.parts));
      const at=new Map(shapes.map(p=>[p.name,p]));
      const sum=path=>path.reduce((a,e)=>a+(e.weight||1)*walkLength(at.get(e.part.name).nodes,e.start,e.end),0);
      if(pairs.some(p=>Math.abs(sum(p.A)*p.ratio-sum(p.B))*mm>.001))throw Error('relación '+name);
      if(Math.abs(sum(pair.A)-pair.A.reduce((s,e)=>s+e.len,0)*(1+v/100))*mm>.001)throw Error('meta '+name);
      one.mm.push(plan.lengths)
     }
     samples.push(one)
    }
    if(prior!==vectorExport(scene))throw Error('cambio prematuro');
    // Probar también el selector y la reapertura de cada unión por separado.
    for(const [j,pair] of pairs.entries()){
     if(!openPattern(presetSource(catalogEntries.find(e=>e.name===name))))throw Error(name);
     openReview();
     const select=document.getElementById('seamChoice');
     select.value=String(j);select.dispatchEvent(new Event('change'));
     document.getElementById('seamAmount').value='5';
     document.getElementById('seamAmount').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));
     const apply=document.getElementById('seamApply');
     if(apply.hidden)throw Error(name+' '+pair.title);
     const report=document.getElementById('seamDetails').textContent;
     const listed=Number(report.match(/Otras uniones en las piezas que cambian · (\d+)/)[1]);
     if(report.split('Desvío de la proporción B/A ').length-1!==listed||/NaN|Infinity/.test(report))
      throw Error('Desvíos no verificables en '+name+' · '+pair.title);
     apply.click();
     const svg=vectorExport(scene),json=JSON.stringify(saveState()),copy=JSON.parse(json);
     confirmProject(); // Se guardó la copia en memoria antes de cambiar de molde.
     if(!openPattern(copy.source,copy.layer,copy)||vectorExport(scene)!==svg||JSON.stringify(saveState())!==json)throw Error(name+' '+pair.title+' reapertura');
    }
    openPattern(presetSource(catalogEntries.find(e=>e.name===name)));
    if(['Camisa de vestir','Buzo con capucha'].includes(name)){params.tuning={neckOpening:7};draw()}
    document.getElementById('reviewOpen').click();
    return {samples,prior:vectorExport(scene)}
   },name);
   await page.locator('#seamFit > summary').click({timeout:4000});
   await page.locator('#seamAmount').fill('5');
   await page.locator('#seamAmount').press('Enter');
   if(!await page.locator('#seamApply').isVisible())throw Error(name+' '+await page.locator('#seamResult').innerText());
   await page.locator('#seamApply').click();
   const read=()=>page.evaluate(()=>({json:JSON.stringify(saveState()),svg:vectorExport(scene)}));
   const edited=await read();
   assert(init.prior!==edited.svg,name);
   const download=page.waitForEvent('download',{timeout:6000});
   await page.evaluate(()=>document.getElementById('save').click());
   await (await download).saveAs(file);
   assert.equal(fs.readFileSync(file,'utf8'),edited.json);
   await page.reload();
   await page.locator('#load').setInputFiles(file);
   await page.waitForFunction(()=>typeof ops!=='undefined'&&Object.keys(ops).length>0,null,{timeout:5000});
   const restored=await read();
   assert(restored.svg===edited.svg&&restored.json===edited.json,name);
   results.push({name,file:i+'.json',bytes:fs.statSync(file).size,samples:init.samples});
   if(i%10===0)console.log(i+1,name);
  }
  assert(!errors.length,errors.join(','));
  fs.writeFileSync(path.join(folder,'edge.json'),JSON.stringify({version:browser.version(),results},null,2));
  console.log('OK',results.length)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
