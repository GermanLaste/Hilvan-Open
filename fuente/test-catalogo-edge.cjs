const assert=require('assert'),path=require('path'),fs=require('fs');
const {chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:800},hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  page.setDefaultTimeout(4500);
  await page.goto(require('url').pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../Hilvan.html'))).href);
  await page.locator('#homeCatalog').tap();
  const search=page.locator('#coverageSearch'),cards=page.locator('#presetGrid .presetCard');
  await page.fill('#presetSearch','Campera');
  assert.equal(await cards.count(),8);
  assert.equal(await page.innerText('#catalogCount'),'8 resultados');
  const detail=cards.first().locator('.presetDetail');
  assert(await detail.isHidden());
  await page.tap('#presetDetails');
  assert(await detail.isVisible());
  await page.locator('#presetDetails').press('Enter');
  assert(await detail.isHidden());
  await page.selectOption('#categories','Abrigo');
  assert.equal(await cards.count(),1);
  await page.fill('#presetSearch','sin-coincidencias');
  assert(await page.isVisible('#resetCatalog'));
  await page.tap('#resetCatalog');
  assert.equal(await cards.count(),124);
  assert(await search.isHidden());
  await page.tap('#toggleCatalogFilters');
  assert(await search.isVisible());
  await search.fill('puno');
  assert.equal(await cards.count(),26);
  await search.fill('diseño');
  assert.equal(await cards.count(),1);
  assert.match(await cards.first().innerText(),/Delantal/);
  await search.fill('pie de cuello');
  await cards.filter({hasText:'Camisa de vestir'}).locator('button').first().tap();
  await page.evaluate(()=>{window.showSaveFilePicker=undefined;openReview()});
  await page.locator('#accessoryReview summary').tap();
  await page.fill('#accessoryX','44');
  await page.fill('#accessoryAngle','192');
  await page.locator('#accessoryApply').tap();
  assert.match(await page.innerText('#accessoryStatus'),/ángulo/);
  await page.fill('#accessoryAngle','30');
  await page.fill('#accessoryGap','-2');
  await page.locator('#accessoryApply').tap();
  assert.match(await page.innerText('#accessoryStatus'),/distancia mínima/);
  await page.fill('#accessoryGap','8.5');
  await page.locator('#accessoryApply').tap();
  const marker=page.locator('.accessoryMark');
  await marker.waitFor();
  assert.equal(await page.locator('.accessoryOutline').count(),1);
  assert.deepEqual(await page.evaluate(()=>{
   const border=[[0,0],[10,0],[10,10],[6,10],[6,4],[4,4],[4,10],[0,10]];
   return [
    accessoryFits([[1,1],[8,1],[8,2],[1,2]],border),
    accessoryFits([[1,1],[8,1],[8,8],[1,8]],border),
    accessoryFits([[0,1],[2,1],[2,2],[0,2]],border),
    accessoryFits([[11,1],[12,1],[12,2],[11,2]],border)
   ]
  }),[true,false,false,false]);
  await page.evaluate(()=>{
   const square=(name,size)=>({name,label:name,nodes:[[0,0],[size,0],[size,size],[0,size]].map(p=>({p}))});
   const parts=[square('base',20),square('item',10)];
   const placement={name:'item',target:'base',x:50,y:50,angle:0};
   const original=mm;
   try{
    mm=2;
    const check=gapMm=>accessoryOutline({...placement,gapMm},parts);
    if(check(10).warning||!check(10).clearance.includes('10 mm')||!check(10.1).warning.includes('mínimo'))throw Error('Distancia al borde');
    if(accessoryDistance([[2,2],[8,2],[8,6],[2,6]],[[0,0],[10,0],[10,10],[5,7],[0,10]])!==1)throw Error('Proyección inversa');
    mm=0;
    if(!check(10).warning.includes('escala')||check(10).clearance)throw Error('Sin escala');
    if(accessoryOutline(placement,parts).warning)throw Error('Proyecto sin distancia');
   }finally{mm=original}
  });
  const transform=await marker.getAttribute('transform');
  assert.match(transform,/rotate\(30\)/);
  await page.evaluate(()=>$('undo').click());
  assert.equal(await marker.count(),0);
  await page.evaluate(()=>$('redo').click());
  const data=await page.evaluate(()=>saveState());
  assert.equal(data.placements[0].x,44);
  assert.equal(data.placements[0].gapMm,8.5);
  const file=path.join(fs.mkdtempSync(path.join(require('os').tmpdir(),'hilvan-accesorios-')),'prueba.json');
  const download=page.waitForEvent('download');
  await page.evaluate(()=>$('save').click());
  await (await download).saveAs(file);
  await page.reload();
  await page.locator('#load').setInputFiles(file);
  await marker.waitFor();
  assert.equal(await marker.getAttribute('transform'),transform);
  assert.deepStrictEqual(await page.evaluate(()=>saveState()),data);
  await page.evaluate(()=>openReview());
  await page.locator('#accessoryReview summary').tap();
  assert.equal(await page.inputValue('#accessoryGap'),'8.5');
  await page.fill('#accessoryX','0');
  await page.locator('#accessoryApply').tap();
  await page.evaluate(()=>draw());
  assert(await page.isVisible('#status'));
  assert.match(await page.innerText('#status'),/toca o sale/);
  // El aviso usa el color de error del tema. Comprobar también el trazo
  // efectivo en el SVG, sin reconstruir el accesorio al cambiar de paleta.
  const outline=page.locator('.accessoryOutline'),warning=await page.evaluate(()=>saveState());
  const colors={light:'rgb(160, 38, 55)',dark:'rgb(255, 179, 182)'};
  const themes=new Set();
  for(let i=0;i<2;i++){
   const theme=await page.locator('html').getAttribute('data-theme');
   themes.add(theme);
   assert.equal(await outline.getAttribute('stroke'),'var(--error)');
   assert.equal(await outline.evaluate(el=>getComputedStyle(el).stroke),colors[theme]);
   await page.emulateMedia({colorScheme:'light'})
  }
  assert.deepEqual([...themes],['dark']);
  assert.deepStrictEqual(await page.evaluate(()=>saveState()),warning);
  await page.evaluate(()=>openReview());
  await page.locator('#accessoryReview summary').tap();
  assert.match(await page.innerText('#accessoryStatus'),/toca o sale/);
  await page.locator('#accessoryRemove').tap();
  assert.equal(await marker.count(),0);
  await page.evaluate(()=>draw());
  assert.doesNotMatch(await page.textContent('#status'),/toca o sale/);
  assert.deepStrictEqual(errors,[]);
  console.log('OK',browser.version(),'1366px · 26 puños, delantal, camisa, bolsillo girado, borde cóncavo, distancia mínima, sin escala, alerta, deshacer, rehacer, descarga y reapertura');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
