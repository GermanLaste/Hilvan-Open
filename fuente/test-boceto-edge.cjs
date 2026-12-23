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
  const technical=await page.getAttribute('#productImage','src');
  assert(decodeURIComponent(technical).includes('class="draft"'));
  await click('sketchCompare');await page.locator('#sketchSplit').press('ArrowRight');
  const compare=await page.getAttribute('#productImage','src');
  assert(decodeURIComponent(compare).includes('clip-path="url(#left)"'));
  assert.equal(await page.inputValue('#sketchSplit'),'51');
  await click('sketchTechnical');assert.equal(await page.getAttribute('#productImage','src'),technical);
  await page.fill('#productColor','#a65f62');
  const src=await page.getAttribute('#productImage','src');
  assert(decodeURIComponent(src).includes('class="fabric"'));assert.equal(await state(),initial);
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
   const w=384,h=320,rgba=new Uint8ClampedArray(w*h*4);
   for(let i=0;i<w*h;i++)rgba.set([55,62,81,255],4*i);
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   check(!sleevePalette(rgba,w,h).stripes,'Falso positivo en tela plana');
   for(const side of [0,1]){
    for(let y=120;y<190;y++)for(const x of [41,49,57])
     for(let i=0;i<3;i++)rgba.set([180,183,186,255],4*(y*w+(side?w-x-i:x+i)));
    check(sleevePalette(rgba,w,h).stripes===(side?3:0),'La señal tiene que repetirse en ambos lados')
   }
  });
  assert(await page.isHidden('#bandCount'));
  await page.locator('#partsList button').filter({hasText:/Manga/}).first().click();
  const jacketState=await state();
  assert(await page.evaluate(()=>$('patternDetails').contains($('bandCount'))));
  await page.selectOption('#bandCount','3');
  const striped=decodeURIComponent(await frame());
  assert(striped.includes('data-sleeve-bands="3"')&&striped.includes('data-product-front="contour"'));
  await page.selectOption('#bandCount','0');
  assert(!decodeURIComponent(await frame()).includes('data-sleeve-bands'));
  assert.equal(await state(),jacketState);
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
   open('Camisa de vestir');
   const saved=JSON.stringify(saveState()),shirt=productModel(),front=shirt.parts.find(p=>p.label==='Delantero x2');
   const svg=()=>productArt(productProfile(shirt,shirt.kind),'#a45232');
   const shape=()=>new DOMParser().parseFromString(svg(),'image/svg+xml').querySelector('[data-product-front] path').getAttribute('d');
   const original=shape();
   check(svg().includes('data-button="suggested"'),'Botonadura de camisa');
   front.nodes=copy(front.nodes);
   front.nodes.at(-3).p[1]-=3;
   check(original!==shape(),'El dibujo debe seguir la curva real del bajo');
   check(saved===JSON.stringify(saveState()),'La proyección no debe editar el molde');
   for(const [name,index] of [['Jean recto',16],['Short de running con calza',28],['Minifalda',25],['Bermuda',24]]){
    open(name);
    const model=productModel(),profile=productProfile(model,model.kind),piece=profile.front;
    const original=view();
    check(original.includes('data-product-front="lower"'),name+' · delantero');
    piece.nodes=copy(piece.nodes);
    piece.nodes[index].p[1]-=3;
    check(original!==productArt(profile,'#a65f62'),name+' · curva editada')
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
  for(const name of ['Campera de entrenamiento','Campera raglán con paneles','Campera raglán entallada','Buzo raglán de medio cierre']){
   await preset(name);
   if(name==='Campera de entrenamiento'){
    await click('reviewOpen');
    await page.evaluate(()=>{$('reviewSettings').open=true});
    await page.fill('#reviewDetails','Cierre, Cuello alto, Banda de cintura, Puño');
    await click('reviewRun');
    for(const label of ['Banda de cintura','Puño']){
     await page.getByRole('button',{name:'Agregar · '+label,exact:true}).click();
     await click('partConfirm')
    }
    await click('reviewClose');
    // La campera con banda y puños pasa de nueve piezas a doce con el frunce.
    const beforeCut=await state();
    for(const front of [false,true]){
     await page.evaluate(front=>{
      const spec={cut:true,front,arm:true,level:35,axis:55,width:18,gain:25,sleeve:20,volume:15};
      pieceKit.transform(photoDesign.build(currentShapes(),spec,mm))
     },front);
     assert.equal(await page.evaluate(()=>scene.length),front?12:10);
     const cut=await state();
     await click('showSketch');
     const sketch=await frame();
     assert.equal(decodeURIComponent(sketch).match(/data-panel-seam="1"/g)?.length,front?6:2);
     assert.equal(await state(),cut);
     await page.evaluate(()=>revert(false));assert.equal(await state(),beforeCut);
     await page.evaluate(()=>revert(true));assert.equal(await frame(),sketch);
     await page.evaluate(()=>revert(false))
    }
    await page.evaluate(()=>{
     const spec={cut:true,front:true,level:35,axis:55,width:18,gain:25};
     pieceKit.transform(photoDesign.build(currentShapes(),spec,mm))
    });
    const saved=await state(),uri=await frame();
    await page.evaluate(raw=>{const s=JSON.parse(raw);confirmProject();openPattern(s.source,s.layer,s)},saved);
    await click('showSketch');assert.equal(await frame(),uri);assert.equal(await state(),saved);
    assert(await page.evaluate(()=>{
     const parts=currentShapes(),strip=parts.find(p=>p.label.startsWith('Franja x2'));
     const joined=()=>productModel(parts).parts.some(p=>p.designPanel);
     strip.nodes=strip.nodes.map(n=>({...n,p:plus(n.p,[17,5])}));
     if(!joined())return false;
     strip.nodes[0].p[0]+=1;
     return !joined()&&!productModel(parts.filter(p=>p!==strip)).parts.some(p=>p.designPanel)
    }));
    await page.evaluate(raw=>{const s=JSON.parse(raw);confirmProject();openPattern(s.source,s.layer,s)},beforeCut)
   }
   await page.locator('#partsList button').filter({hasText:'Cuello alto'}).first().click();
   assert(await page.isHidden('#bandCount'));
   const original=await state();
   const sizes=()=>page.evaluate(()=>{
    const bounds=rx=>box(points(currentShapes().find(p=>rx.test(p.label)).nodes));
    const band=bounds(/^Cuello alto$/);
    return [band.w,band.h,bounds(/^(Tapacierre|Vista de cierre x2)$/).w]
   });
   const before=await sizes();
   assert(await page.evaluate(()=>$('patternDetails').contains($('tryCollar'))));
   await click('tryCollar');
   const low=await page.getAttribute('#collarAfter','src');
   assert.notEqual(low,await page.getAttribute('#collarBefore','src'));
   assert(decodeURIComponent(low).includes('data-collar="low"'));
   assert.equal(await state(),original);
   await click('cancelCollar');assert.equal(await state(),original);
   await click('tryCollar');await page.keyboard.press('Escape');assert.equal(await state(),original);
   await click('tryCollar');await click('applyCollarDraft');
   assert.equal(await frame(),low);
   assert.match(await page.innerText('#partsList .active'),/Cuello bajo/);
   assert.equal(await page.innerText('#metricPiece'),'Cuello bajo');
   await click('showProduct');
   assert(!(await page.inputValue('#productPrompt')).includes('Cuello alto'));
   assert.equal(await page.getAttribute('#productImage','src'),low);
   assert(!await page.isVisible('#tryCollar'));
   await click('productClose');
   const after=await sizes();
   assert.equal(before[0],after[0]);
   assert(Math.abs(before[1]*.35-after[1])<1e-6);
   assert(Math.abs((before[1]-after[1])/2-(before[2]-after[2]))<1e-6);
   await page.evaluate(()=>revert(false));assert.equal(await state(),original);
   assert.match(await page.innerText('#partsList'),/Cuello alto/);
   await page.evaluate(()=>{revert(true);const saved=JSON.parse(JSON.stringify(saveState()));confirmProject();openPattern(saved.source,saved.layer,saved)});
   assert.deepEqual(await sizes(),after);
   assert.match(await page.innerText('#partsList'),/Cuello bajo/);
   assert(!await page.isVisible('#tryCollar'));
   if(name==='Campera de entrenamiento')assert.deepEqual(JSON.parse(await state()).pieceSet,JSON.parse(original).pieceSet)
  }
  await page.setViewportSize({width:390,height:844});
  await page.reload();await preset('Remera boxy');await click('showSketch');await frame();
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await capture('movil','#reference');
  const boxy=await frame();
  await page.setInputFiles('#file',{name:'prueba.png',mimeType:'image/png',buffer:png});
  await page.waitForSelector('#photoBox img');
  await click('showSketch');
  assert.equal(await page.evaluate(([a,b])=>{
   const shapes=s=>[...new DOMParser().parseFromString(decodeURIComponent(s.split(',')[1]),'image/svg+xml').querySelectorAll('path.shape')].map(p=>p.getAttribute('d')).join();
   return shapes(a)===shapes(b)
  },[boxy,await frame()]),true,'el color de la foto no altera los contornos');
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
