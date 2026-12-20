// La vista de la mesa y Ver prenda deben representar la misma edición.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:820}});
  const errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
  page.setDefaultTimeout(5000);
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href);
  const click=id=>page.locator('#'+id).click();
  const preset=name=>page.evaluate(name=>{
   confirmProject();openPreset(catalogEntries.find(e=>e.name===name))
  },name);
  const frame=()=>page.evaluate(async()=>{
   await new Promise(requestAnimationFrame);
   const image=$('liveSketch');
   if(!image.src||image.hidden)throw Error($('liveCaption').textContent);
   await image.decode();
   return image.src
  });
  const capture=async(name,selector)=>{
   if(process.argv[3])await page.locator(selector).screenshot({path:path.join(process.argv[3],name+'.png')})
  };
  const state=()=>page.evaluate(()=>JSON.stringify(saveState()));
  await preset('Buzo con capucha');
  const initial=await state();
  await click('showProduct');
  await page.fill('#productColor','#a65f62');
  const src=await page.getAttribute('#productImage','src');
  await capture('buzo','#product');
  await click('productPin');
  assert((await frame())===src);
  await capture('mesa','#editor');
  await click('enlargeSketch');
  assert(src===await page.getAttribute('#productImage','src'));
  await page.evaluate(()=>$('productImage').decode());
  const [download]=await Promise.all([page.waitForEvent('download'),click('productDownload')]);
  assert.equal(download.suggestedFilename(),'Hilvan-boceto.png');
  const png=require('node:fs').readFileSync(await download.path());
  assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16),1440);assert.equal(png.readUInt32BE(20),1440);
  await click('productClose');
  await click('reviewOpen');await page.click('#accessoryReview summary');
  await page.selectOption('#accessoryTarget',{label:'Delantero'});
  await page.fill('#accessoryX','50');await page.fill('#accessoryY','60');
  await click('accessoryApply');
  const raised=await frame();
  assert(raised!==src&&decodeURIComponent(raised).includes('data-accessory="marked"'));
  await click('enlargeSketch');
  assert.match(await page.inputValue('#productPrompt'),/lado, tamaño y posición/);
  await click('productClose');
  await click('undo');assert((await frame())===src);
  await click('showPiece');
  assert(await page.isVisible('#pieceDrawing'));
  assert((await state())===initial);
  await click('showSketch');
  const index=await page.evaluate(()=>{
   const pocket=scene.find(p=>/canguro/.test(p.label));
   piece=pocket.name;idx=1;setTool('point');
   return scene.findIndex(p=>p.name===piece)
  });
  const node=await page.locator('#preview .node[data-piece="'+index+'"][data-index="1"][data-type="p"]').boundingBox();
  const x=node.x+node.width/2,y=node.y+node.height/2;
  await page.mouse.move(x,y);await page.mouse.down();
  await page.mouse.move(x-7,y+4,{steps:3});
  const during=await frame();
  assert(during!==src,'El contorno debe cambiar durante el arrastre');
  await page.mouse.up();
  assert((await frame())===during);
  await click('undo');assert((await frame())===src);
  await preset('Remera de equipo');await click('showSketch');
  const old=await frame();
  await page.locator('input[data-adjustment="arm"]').press('End');
  const longer=await frame();assert(longer!==old,'cambio de largo');
  await page.evaluate(()=>$('undo').click());assert((await frame())===old,'deshacer');
  await page.evaluate(()=>$('redo').click());assert((await frame())===longer,'rehacer');
  await page.evaluate(()=>{mode='base';draw()});assert((await frame())===longer,'mirar el original');
  await preset('Remera de pádel');await click('showSketch');
  await page.evaluate(()=>{setTool('point');translatePoint(piece,'p',0,[0,8],null);draw()});
  const centered=await frame();
  await page.evaluate(()=>{translatePoint(piece,'p',0,[-3,0],null);draw()});
  const shifted=await frame();
  assert(shifted!==centered,'La V descentrada tiene que verse en el boceto');
  await click('enlargeSketch');assert(shifted===await page.getAttribute('#productImage','src'));
  assert.match(await page.inputValue('#productPrompt'),/punta descentrada/);
  assert.doesNotMatch(await page.inputValue('#productPrompt'),/extendida y simétrica/);
  await click('productClose');
  await click('tracePreview');assert.equal(await frame(),shifted);
  await click('traceApply');assert.equal(await frame(),centered);
  await click('undo');assert.equal(await frame(),shifted);
  await click('redo');assert.equal(await frame(),centered);
  await preset('Campera raglán con paneles');
  await page.evaluate(()=>{
   const saved=jacketPilot.proposal(null,[45,57,true]).split.saved;
   confirmProject();openPattern(saved.source,saved.layer,saved)
  });
  const split=await frame();
  assert(decodeURIComponent(split).includes('data-product-cut="panel"'));
  await click('enlargeSketch');assert(split===await page.getAttribute('#productImage','src'));
  await capture('campera','#productImage');await click('productClose');
  await click('showPiece');
  await page.evaluate(()=>{
   const check=(ok,where)=>{if(!ok)throw Error(where)};
   function open(name){
    confirmProject();openPreset(catalogEntries.find(e=>e.name===name))
   }
   function view(){
    const model=productModel(),profile=productProfile(model,model.kind);
    const svg=productArt(profile,'#a65f62');
    check(profile.s&&!/NaN|Infinity|undefined/.test(svg),'Perfil inválido');
    return svg
   }
   for(const [name,key] of [['Buzo canguro corto','hood'],['Buzo raglán de medio cierre','collar'],
    ['Campera raglán con paneles','panel'],['Remera de equipo','neckDepth'],
    ['Top de breteles finos','strap'],['Top al cuello nadador','elastic']]){
    open(name);const svg=view();
    params.tuning={[key]:8};
    check(view()!==svg,name+' sin cambios en '+key)
   }
   for(const name of ['Minifalda','Pollera larga']){
    open(name);check(productModel().kind==='Falda'&&!view().includes('data-product-sleeves'),name)
   }
   open('Crop top boxy');check(view().includes('data-product-sleeves'),'Crop top con mangas');
   for(const [name,label] of [['Gorro de punto','Banda'],['Bolso de tela','Manija x2'],['Camisa de vestir','Bolsillo x2']]){
    open(name);
    const svg=view(),item=scene.find(v=>v.label===label);
    opFor(item.name,['p',0,-5,-5]);
    check(svg!==view(),name+' · '+label)
   }
  });
  await page.setViewportSize({width:390,height:844});
  await page.reload();await preset('Remera boxy');await click('showSketch');await frame();
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await capture('movil','#reference');
  const boxy=await frame();
  await page.setInputFiles('#file',{name:'prueba.png',mimeType:'image/png',buffer:png});
  await page.waitForSelector('#photoBox img');
  await click('showSketch');assert((await frame())===boxy,'la foto no altera el dibujo');
  await click('showPhoto');assert(await page.isVisible('#photoBox'));
  await page.reload();await page.evaluate(()=>startTee(''));
  await click('showSketch');
  const synthetic=await frame();
  await page.locator('input[data-adjustment="neck"]').press('End');
  assert(synthetic!==await frame(),'escote en la remera sintética');
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  console.log('OK boceto lateral, color, edición, deshacer, rehacer, recortes y móvil sin envíos')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
