const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:960}});
  page.setDefaultTimeout(6000);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(require('node:url').pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href);
  await page.evaluate(()=>{
   window.showSaveFilePicker=undefined;
   openPattern(presetSource(catalogEntries.find(e=>e.name==='Camisa de vestir')));
   setTool('seam')
  });
  const click=selector=>page.locator(selector).click();
  const read=()=>page.evaluate(()=>saveState());
  const mark=async end=>{
   await page.locator('input.walkInput').nth(0).fill('1');
   await page.locator('input.walkInput').nth(1).fill(String(end));
   await page.getByRole('button',{name:'Marcar borde',exact:true}).click()
  };
  await mark(2);await mark(3);
  const old=await read();assert(!old.walkBook);
  await click('#bookSummary');
  await page.fill('#pairName','Primero');await click('#pairAdd');
  await page.getByRole('button',{name:'Cambiar',exact:true}).first().click();
  await mark(4);
  await page.fill('#pairName','Segundo');await click('#pairAdd');
  const edited=await read();
  assert.equal(edited.walkBook.length,2);
  assert.deepEqual(edited.walkBook[0].edges,old.walks);
  assert.notDeepEqual(edited.walkBook[1].edges,old.walks);
  await page.selectOption('#pairChoice','0');await click('#pairLoad');
  assert.deepEqual((await read()).walks,old.walks);
  await page.getByRole('button',{name:'Otro lado'}).first().click();
  await page.fill('#pairName','Primero invertido');await click('#pairUpdate');
  const changed=await read();
  assert.deepEqual(changed.walkBook[0].edges,changed.walks);
  assert.notDeepEqual(changed.walks,old.walks);
  await click('#pairRemove');assert.equal((await read()).walkBook.length,1);
  await click('#undo');assert.deepEqual(await read(),changed);
  await click('#redo');assert.equal((await read()).walkBook.length,1);
  await click('#undo');assert.deepEqual(await read(),changed);
  const file=path.join(fs.mkdtempSync(path.join(require('node:os').tmpdir(),'hilvan-pares-')),'camisa.json');
  const download=page.waitForEvent('download');
  await page.evaluate(()=>document.getElementById('save').click());
  await (await download).saveAs(file);
  assert.deepEqual(JSON.parse(fs.readFileSync(file,'utf8')),changed);
  await page.reload();await page.locator('#load').setInputFiles(file);
  await page.waitForFunction(()=>walkBook.length===2);
  assert.deepEqual(await read(),changed);
  await page.evaluate(()=>{
   remember(lastSnap());opFor(walks[0].name,['cut',0,.5,0]);draw()
  });
  const inserted=await read();
  const adjusted=structuredClone(changed.walkBook);
  for(const {edges} of adjusted)for(const edge of edges){
   if(edge.name!==changed.walks[0].name)continue;
   if(edge.start>0)edge.start++;
   if(edge.end>0)edge.end++
  }
  assert.deepEqual(inserted.walkBook,adjusted);
  await click('#undo');assert.deepEqual(await read(),changed);
  assert(await page.evaluate(()=>{
   const bad=copy(saveState());bad.walkBook[0].edges[1].start=-1;
   try{openPattern(bad.source,bad.layer,bad);return false}catch(e){return /extremos/.test(e.message)}
  }));
  assert.deepEqual(await read(),changed);
  await page.reload();
  await page.locator('#load').setInputFiles({name:'anterior.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
  await page.waitForFunction(()=>walks.every(Boolean));
  assert.deepEqual(await read(),old);
  assert.deepEqual(errors,[]);
  console.log('OK · Pares manuales, historial, validación y reapertura',browser.version(),file)
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
