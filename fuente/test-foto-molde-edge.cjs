// Solo ilustraciones y lecturas simuladas. Ejercita la descarga real y el
// mismo lector de proyectos que usa el taller, sin consultas de red.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:820}}),errors=[];
  page.on('pageerror',e=>errors.push(e.stack));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  page.setDefaultTimeout(6000);
  await page.addInitScript(()=>{window.showSaveFilePicker=undefined});
  const url=pathToFileURL(path.resolve(process.argv[2]||'fuente/plantilla.html')).href;
  const click=id=>page.locator('#'+id).click();
  const read=obj=>page.fill('#answer',JSON.stringify(obj));
  const image=async(kind='Buzo',scene=null)=>{
   await page.goto(url);
   const png=await page.evaluate(async ([kind,scene])=>{
    const canvas=document.createElement('canvas'),image=new Image();
    canvas.width=canvas.height=600;
    image.src=sketchUri(scene?{kind,tags:scene.tags,sleeve:scene.sleeve,pouch:false}:
     {kind,tags:['Capucha','Raglán','Puño','Banda de cintura'],sleeve:'long',pouch:true},'#376769');
    await image.decode();
    const ctx=canvas.getContext('2d');
    ctx.drawImage(image,0,0,600,600);
    if(scene?.isolated){
     ctx.fillStyle='#fafafa';ctx.fillRect(0,0,600,600);
     const shirt=(dx,width)=>{
      ctx.save();ctx.translate(dx,0);ctx.scale(width,1);
      ctx.fillStyle='#284b6b';ctx.beginPath();
      for(const [x,y] of [[140,80],[210,80],[250,105],[290,80],[360,80],[440,185],[370,230],
       [340,185],[340,500],[160,500],[160,185],[130,230],[60,185]])ctx.lineTo(x,y);
      ctx.closePath();ctx.fill();ctx.fillStyle='#fafafa';ctx.fillRect(220,260,60,50);ctx.restore()
     };
     if(scene.isolated==='two'){shirt(0,.55);shirt(310,.55)}
     if(scene.isolated==='one')shirt(50,1);
     if(scene.isolated==='diagonal'){
      shirt(50,1);ctx.strokeStyle='#ef9632';ctx.lineWidth=5;
      ctx.beginPath();ctx.moveTo(220,340);ctx.lineTo(380,430);ctx.stroke()
     }
    }
    if(kind==='ambigua')ctx.drawImage(image,-200,15,600,600);
    if(scene?.effect==='oculta'){ctx.fillStyle='#ddd';ctx.fillRect(335,0,265,600)}
    if(scene?.effect==='estampa'){
     ctx.fillStyle='#e1a34b';
     for(let i=0;i<4;i++)ctx.fillRect(236,244+i*20,128,7)
    }
    if(scene?.effect==='sombra'){
     const g=ctx.createLinearGradient(165,140,410,470);
     for(const p of [0,.4,.65,.9])g.addColorStop(p,'#0000');
     g.addColorStop(.53,'#0008');g.addColorStop(.75,'#0004');
     ctx.fillStyle=g;ctx.fillRect(0,0,600,600)
    }
    return canvas.toDataURL().split(',')[1]
   },[kind,scene]);
   await page.setInputFiles('#file',{name:'ensayo.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
   await click('identifyPhoto');await page.waitForSelector('#photoIntro #copy')
  };
  await image();
  // Ilustración geométrica local. Las mangas se despegan después del
  // pecho, por lo que no corresponde inventar los tres anchos del torso.
  const jackets=await page.evaluate(()=>{
   const canvas=document.createElement('canvas'),w=canvas.width=384,h=canvas.height=384;
   const ctx=canvas.getContext('2d');
   function sample(mode){
    ctx.fillStyle='#eee';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#283349';ctx.beginPath();
    const split=mode==='abierta'?110:186;
    for(const [x,y] of [[165,20],[219,20],[219,38],[293,69],[314,335],[280,335],[266,split],
      [266,320],[118,320],[118,split],[104,335],[70,335],[91,69],[165,38]])ctx.lineTo(x,y);
    ctx.closePath();ctx.fill();ctx.fillStyle='#bac2cd';
    if(mode!=='sin cierre')ctx.fillRect(190,50,4,mode==='estampa'?95:270);
    if(mode!=='lisa')ctx.fillRect(120,288,144,3);
    ctx.strokeStyle='#eee';ctx.lineWidth=3;
    if(mode!=='lisa')for(const s of [-1,1]){
     if(s===1&&mode==='asimétrica')continue;
     ctx.beginPath();ctx.moveTo(192+s*39,52);ctx.lineTo(192+s*81,102);ctx.stroke();
     const count=typeof mode==='number'?mode:3;
     for(let k=0;k<count;k++){
      ctx.beginPath();ctx.moveTo(192+s*(96-7*k),80);ctx.lineTo(192+s*(114-7*k),304);ctx.stroke()
     }
    }
    if(mode==='cortada'){ctx.fillStyle='#eee';ctx.fillRect(259,0,125,h)}
    return jacketEvidence(ctx.getImageData(0,0,w,h).data,w,h)
   }
   return [3,'sin cierre','estampa','asimétrica','lisa','cortada','abierta',1,2,4].map(sample)
  });
  const [jacket,closed,print,oneSide,plain,cropped,openArms]=jackets;
  assert.deepEqual(jacket.tags.slice().sort(),['Banda de cintura','Cierre','Cuello bajo','Puño','Raglán']);
  assert.equal(jacket.sleeve,'larga');assert.equal(jacket.bands,3);
  assert.equal(jacket.widths,null);assert(Math.abs(jacket.ratio-148/300)<.01);
  assert.equal(Math.max(...openArms.widths),100);assert(Math.min(...openArms.widths)>=98);
  assert(jacket.regions.every(({x,y,w,h})=>x>=0&&y>=0&&w>0&&h>0&&x+w<=1&&y+h<=1));
  assert(jacket.lines.length===3&&jacket.lines.every(({a,b})=>[...a,...b].every(n=>n>=0&&n<=1)));
  assert(jacket.outline.length>=12);
  assert.equal(closed,null);assert.equal(print,null);assert.equal(cropped,null);
  assert.equal(oneSide.bands,0);assert(!oneSide.tags.includes('Raglán'));
  assert.deepEqual(plain.tags,['Cierre','Cuello bajo']);assert.equal(plain.bands,0);
  assert.deepEqual(jackets.slice(7).map(j=>j.bands),[1,2,0]);
  console.log('OK · indicios de campera en diez ilustraciones, franjas, abstención y proporciones sin escala');
  assert.match(await page.inputValue('#prompt'),/HilvanVisual1/);
  const valid={version:'HilvanVisual1',prenda:'Vestido',visible:true,rasgos:'Frente visible'};
  const cut={tipo:'recorte',vista:'frente',zona:'delantero',estado:'visible'};
  for(const invalid of [{version:'otra'},{detalles:['Puño','puno']},{manga:4},{manga:'incierta'},{zona:[5,4,1,2]},
    {paneles:[['delantero','H',25,32,4,'costura'],['delantero','H',25,32,4,'textura']]},
    {elementos:[{...cut,linea:[5,6,55,60]},{...cut,linea:[55,60,5,6]}]},
    {silueta:[2,3]},{proporcion:'dato'},{detalles:[{}]},{instruccion:'Aplicar'}]){
   await read({...valid,...invalid});
   assert(await page.innerText('#error'),JSON.stringify(invalid));
   assert(await page.isDisabled('#apply'));
   assert.equal(await page.evaluate(()=>!!params),false)
  }
  await read(valid);
  assert.equal(await page.innerText('#error'),'');
  assert(await page.evaluate(()=>{
   checkVisualFields({manga:'incierta'});
   return readPhotoPanels([['espalda','H',25,32,4,'costura'],['delantero','H',25,32,4,'costura']]).length===2
  }));
  assert(await page.evaluate(()=>{
   const good='{"cambios":[{"punto":1,"dx":2},{"punto":2,"dx":3}],"texto":"frente: \\"A:B\\""}';
   const invalid=['{"manga":null,"manga":"larga"}','{"cambios":[{"dx":50,"\\u0064x":1}]}',
    '{"forma":{"largo":0,"largo":1}}','{"__proto__":0,"__proto__":1}'];
   return parseResponse(good).obj.cambios.length===2&&invalid.every(raw=>{
    try{parseResponse(raw);return false}catch(error){return /repetidos/.test(error.message)}
   })
  }));
  // La clasificación se evalúa desde una lectura aportada. Las perturbaciones
  // de píxeles ejercitan el escaneo local sin convertirlo en una IA simulada.
  for(const [prenda,expected,effect,toma,manga,tags] of [
   ['Remera','Remera / camiseta de manga corta','estampa','plana','corta',['Cuello redondo']],
   ['Buzo','Buzo','sombra','puesta','larga',['Puño']],
   ['Campera','Campera','oculta','parcial',null,['Cierre']],
   ['Camisa','Camisa','sombra','plana','larga',['Cuello camisero']],
   ['Pantalón','Pantalón','oculta','parcial',null,['Banda de cintura']],
   ['Short','Short','estampa','plana',null,['Bolsillo']],
   ['Vestido','Vestido','sombra','puesta',null,['Breteles']],
   ['Calzas','Calza','estampa','plana',null,['Panel lateral']]
  ]){
   await image(prenda,{effect,tags,sleeve:manga==='corta'?'short':manga?'long':'none'});
   await read({...valid,prenda,toma,manga,detalles:tags,rasgos:'Frente con '+effect,
    proporcion:.75,silueta:[95,100,92]});
   assert.equal(await page.inputValue('#readingType'),expected,prenda);
   const checked=await page.evaluate(()=>{
    const q=review().query;
    return [q.tags,!!q.ratio,!!q.widths,!!params]
   });
   assert.deepEqual(checked,[tags,toma==='plana',toma==='plana',false],prenda)
  }
  console.log('OK · ocho lecturas simuladas con estampa, oclusión o sombra y límites de vista');
  // Banco geométrico independiente de las 100 fotos del protocolo de taller.
  // El patrón de verdad es el relleno original anterior a la perturbación.
  const outlines=await page.evaluate(()=>{
   const profiles=[
    [[35,10],[45,16],[55,16],[65,10],[85,26],[76,40],[68,34],[68,90],[32,90],[32,34],[24,40],[15,26]],
    [[37,22],[41,9],[59,9],[63,22],[78,26],[89,79],[78,82],[70,45],[70,90],[30,90],[30,45],[22,82],[11,79],[22,26]],
    [[40,9],[50,22],[60,9],[75,18],[92,74],[80,79],[68,40],[70,86],[30,86],[32,40],[20,79],[8,74],[25,18]],
    [[23,15],[77,15],[89,88],[56,88],[50,45],[44,88],[11,88]],
    [[27,25],[73,25],[80,76],[53,76],[50,54],[47,76],[20,76]],
    [[34,12],[66,12],[88,88],[12,88]],
    [[35,10],[46,18],[54,18],[65,10],[70,29],[64,44],[88,90],[12,90],[36,44],[30,29]],
    [[32,12],[38,12],[42,31],[58,31],[62,12],[68,12],[72,41],[76,86],[24,86],[28,41]],
    [[20,20],[80,20],[85,70],[70,82],[30,82],[15,70]],
    [[29,9],[71,9],[69,33],[75,47],[69,92],[54,92],[50,51],[46,92],[31,92],[25,47],[31,33]]
   ];
   const c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true});
   const size=c.width=c.height=160,read=()=>ctx.getImageData(0,0,size,size).data;
   const scores=[];let rejected=0;
   const fill=(vertices,color)=>{
    ctx.fillStyle=color;ctx.beginPath();
    for(const p of vertices)ctx.lineTo(...p);
    ctx.closePath();ctx.fill()
   };
   const start=performance.now();
   for(const profile of profiles)for(let test=0;test<10;test++){
    const xy=profile.map(([x,y])=>[(test===1?100-x:x)*1.6*(test===2 ? .75 : 1)+(test===2?10:0),y*1.6]);
    ctx.clearRect(0,0,size,size);fill(xy,'#000');
    const truth=read();
    ctx.clearRect(0,0,size,size);
    if(test!==3){ctx.fillStyle=test===4?'#1c2731':'#fff';ctx.fillRect(0,0,size,size)}
    const color=test===4?'#e2ad68':test===8?'#f7f7f7':'#275077';
    fill(xy,color);
    if(test===5){ctx.fillStyle='#fff';ctx.fillRect(69,49,23,12)}
    if(test===6){ctx.fillStyle='#0002';ctx.fillRect(0,0,66,size)}
    if(test===7){ctx.fillStyle='#ed931d';ctx.fillRect(66,53,25,4)}
    if(test===9){ctx.clearRect(0,0,size,size);for(const x of [0,80])fill(xy.map(([u,v])=>[x+u*.47,v]),color)}
    const detected=isolatedOutline(read(),size,size);
    if(test>=8){if(!detected)rejected++;continue}
    if(!detected){scores.push(0);continue}
    ctx.clearRect(0,0,size,size);fill(detected.map(([x,y])=>[x*size,y*size]),'#000');
    const actual=read();let union=0,common=0;
    for(let i=3;i<actual.length;i+=4){
     const expected=truth[i]>=128,found=actual[i]>=128;
     if(expected||found)union++;
     if(expected&&found)common++
    }
    scores.push(common/union)
   }
   return {usable:scores.filter(n=>n>=.9).length,rejected,
    average:scores.reduce((a,b)=>a+b,0)/scores.length,minimum:Math.min(...scores),ms:performance.now()-start}
  });
  console.log('Banco de 100 siluetas sintéticas',JSON.stringify(outlines));
  assert.equal(outlines.rejected,20);
  assert(outlines.usable>=76&&outlines.average>=.93);
  const layer=page.locator('#photoLayer');
  // La prueba de tamaño de recorte y de mm usa eventos fraccionarios.
  const precise=(x,y,u=x,v=y)=>layer.evaluate((c,[x,y,u,v])=>{
   const eventAt=(a,b)=>{
    const r=c.getBoundingClientRect();
    return {clientX:r.left+r.width*a,clientY:r.top+r.height*b,pointerId:-1,button:0}
   };
   c.onpointerdown(eventAt(x,y));c.onpointerup(eventAt(u,v))
  },[x,y,u,v]);
  for(const isolated of ['none','two','one','diagonal']){
   await image('Buzo',{isolated,tags:[],sleeve:'long'});await click('markPhoto');await click('detectOutline');
   if(isolated==='diagonal'){
    await click('rejectOutline');await page.selectOption('#markMode','line');await click('detectLines');
    assert.match(await page.innerText('#markHint'),/Líneas por revisar · 1\./);
    await click('acceptOutline');assert.match(await page.innerText('#markHint'),/1 marca de sesión/);
    await click('markUndo');assert.match(await page.innerText('#markHint'),/0 marcas/);
    await click('detectLines');await click('rejectOutline');assert(await page.isDisabled('#markUndo'));
    continue
   }
   if(isolated!=='one'){
    assert.match(await page.innerText('#markHint'),/No se aisló/);
    assert(!await page.isVisible('#acceptOutline'));
    if(isolated==='two'){
     await precise(.48,.95,.01,.04);await click('detectOutline');
     assert(await page.isVisible('#acceptOutline'));
     await click('rejectOutline');await click('markUndo')
    }
    continue
   }
   assert.match(await page.innerText('#markHint'),/Silueta estimada/);
   await page.selectOption('#markMode','line');await click('detectLines');
   assert.match(await page.innerText('#markHint'),/Sin líneas interiores/);
   await page.selectOption('#markMode','region');await click('detectOutline');
   assert(await page.isDisabled('#markUndo'));
   await click('rejectOutline');assert(await page.isDisabled('#markUndo'));
   await click('detectOutline');await click('acceptOutline');
   assert.match(await page.innerText('#draftNext'),/distancia conocida/);
   assert.equal(await page.inputValue('#markMode'),'move');
   assert.equal(await page.innerText('#traceOpen'),'Editar sin escala');
   await click('markUndo');assert.match(await page.innerText('#markHint'),/0 marcas/);
   await click('markRedo');assert(await page.isEnabled('#traceMirror'));
   assert(!await page.evaluate(()=>!!params));
   // El dibujo tiene una distancia ficticia de 480 mm en 480 px.
   await click('photoMore');await page.selectOption('#markMode','scale');
   await precise(.1,.9,.9,.9);await page.fill('#traceLength','480');
   assert.match(await page.innerText('#draftNext'),/Abrir calco editable/);
   await page.selectOption('#markMode','checkScale');await precise(.05,.25,.05,.75);
   await page.fill('#traceCheck','300');await page.fill('#traceTolerance','0');
   await click('traceOpen');
   assert(await page.evaluate(()=>!!pattern),await page.innerText('#markHint'));
   const measured=()=>page.evaluate(()=>{
    const part=patternShapes(ops)[0],bounds=box(points(part.nodes));
    const mmGuide=readDxf(exportPattern('mm')),cmGuide=readDxf(exportPattern('cm'));
    return {width:bounds.w*mm,height:bounds.h*mm,units:[mmGuide.units,cmGuide.units],
     count:mmGuide.paths.length,path:contour(part.nodes),points:part.nodes.length,
     cmWidth:box(cmGuide.paths[0].pts).w*10}
   });
   const autoShape=await measured();
   assert.equal(autoShape.count,1);assert.deepEqual(autoShape.units,[4,5]);
   assert(Math.abs(autoShape.width-380)<4&&Math.abs(autoShape.height-420)<4,JSON.stringify(autoShape));
   assert(Math.abs(autoShape.width-autoShape.cmWidth)<.001);
   const saved=await page.evaluate(()=>JSON.stringify(saveState()));
   await page.reload();await page.setInputFiles('#load',{name:'silueta.json',buffer:Buffer.from(saved),mimeType:'application/json'});
   await page.waitForFunction(()=>!!pattern);assert.deepEqual(await measured(),autoShape)
  }
  await image();
  const full=await page.evaluate(()=>currentPhoto);
  await click('markPhoto');
  await page.selectOption('#markMode','point');
  await layer.focus();await page.keyboard.press('Shift+ArrowRight');await page.keyboard.press('Enter');
  assert.match(await page.innerText('#markHint'),/1 marca de sesión/);
  await page.keyboard.press('Escape');assert(await page.evaluate(()=>document.activeElement===$('markMode')));
  await click('markUndo');
  await page.keyboard.press('Control+k');await page.fill('#commandQuery','Calcar prenda');
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.activeElement===$('photoLayer')&&$('markMode').value==='trace');
  await page.keyboard.press('Shift+Enter');assert.match(await page.innerText('#markHint'),/tirador/);
  await page.keyboard.press('Shift+ArrowRight');await page.keyboard.press('Enter');
  assert.match(await page.innerText('#markHint'),/1 marca de sesión/);
  await page.keyboard.press('Control+z');assert.match(await page.innerText('#markHint'),/0 marcas/);
  await page.selectOption('#markMode','region');
  const stroke=async(x,y,u,v)=>{
   // Al enfocar una medida, los controles pueden desplazar la foto fuera de la vista.
   await layer.scrollIntoViewIfNeeded();
   const box=await layer.boundingBox();
   await page.mouse.move(box.x+box.width*x,box.y+box.height*y);
   await page.mouse.down();await page.mouse.move(box.x+box.width*u,box.y+box.height*v,{steps:3});await page.mouse.up()
  };
  await precise(.2,.1,.7,.8);
  await page.check('#markEdges');
  assert.match(await page.innerText('#markHint'),/contraste/);
  await page.selectOption('#markMode','hidden');await stroke(.3,.3,.5,.5);
  await click('detectOutline');assert.match(await page.innerText('#markHint'),/zona oculta/);
  await click('markUndo');assert.match(await page.innerText('#markHint'),/1 marca de sesión/);
  await click('markRedo');assert.match(await page.innerText('#markHint'),/2 marcas/);
  await page.selectOption('#markMode','line');
  await page.selectOption('#markLine',{label:'Estampa'});await stroke(.35,.4,.62,.5);
  const pixels=()=>layer.evaluate(c=>c.toDataURL());
  const printed=await pixels();
  await page.selectOption('#markLine',{label:'Sombra'});await stroke(.35,.4,.35,.4);
  assert.match(await page.innerText('#markHint'),/3 marcas/);
  assert(printed!==await pixels());
  await click('markUndo');assert(printed===await pixels());
  const oldWidth=(await layer.boundingBox()).width;
  await click('photoMore');assert((await layer.boundingBox()).width>oldWidth);
  await click('markCrop');
  await page.waitForFunction(()=>$('picture').naturalWidth===300&&$('picture').naturalHeight===420);
  assert.equal(await page.inputValue('#answer'),'');
  await click('markRestore');
  await page.waitForFunction(()=>$('picture').naturalWidth===600);
  assert.equal(await page.evaluate(()=>currentPhoto),full);
  await page.selectOption('#markMode','trace');
  const tap=(x,y)=>stroke(x,y,x,y);
  await tap(.2,.2);await tap(.7,.2);await tap(.2,.7);await tap(.7,.7);
  await click('traceClose');await click('traceOpen');
  assert.match(await page.innerText('#markHint'),/cruces/);
  await page.selectOption('#markMode','scale');
  await stroke(.2,.15,.7,.15);await page.fill('#traceLength','300');
  await click('traceOpen');assert.match(await page.innerText('#markHint'),/cruces/);
  for(let i=0;i<4;i++)await click('markUndo');
  await page.selectOption('#markMode','trace');
  // Para medir a centésimas de mm usamos posiciones fraccionarias exactas.
  // El mouse real, probado arriba, redondea a píxeles de pantalla.
  await click('markUndo');await click('markUndo');
  await precise(.2,.2);await precise(.7,.2);await precise(.7,.7);await precise(.2,.7);
  await click('traceClose');await click('traceSmooth');
  const smooth=await pixels();
  await page.selectOption('#markMode','insert');await tap(.7625,.45);
  assert.match(await page.innerText('#markHint'),/5 marcas/);
  await click('markUndo');assert(smooth===await pixels());
  await click('markRedo');assert.match(await page.innerText('#markHint'),/5 marcas/);
  await page.selectOption('#markMode','scale');await precise(.2,.15,.7,.15);
  await page.fill('#traceLength','300');
  await page.selectOption('#markMode','checkScale');await precise(.1,.2,.1,.7);
  await page.fill('#traceCheck','200');await page.fill('#traceTolerance','3');
  await click('traceOpen');assert.match(await page.innerText('#markHint'),/Supera la tolerancia/);
  assert(!await page.evaluate(()=>!!pattern));
  await page.fill('#traceCheck','300');
  assert.match(await page.innerText('#traceResult'),/Dentro de tu tolerancia/);
  await stroke(.1,.2,.1,.4);assert.equal(await page.inputValue('#traceCheck'),'');
  await click('markUndo');assert.equal(await page.inputValue('#traceCheck'),'300');
  // Simular la pérdida de escala entre la escritura DXF y el lector.
  assert(await page.evaluate(()=>{
   const prepare=preparePattern;
   try{
    preparePattern=source=>{const data=prepare(source);data.scale*=1.01;return data};
    $('traceOpen').click();
    return !pattern&&$('markHint').textContent.includes('pierde geometría')
   }finally{preparePattern=prepare}
  }));
  await click('traceOpen');
  assert(await page.evaluate(()=>!!pattern),await page.innerText('#markHint'));
  const calco=await page.evaluate(()=>{
   const ns=patternShapes(ops)[0].nodes;
   return {json:JSON.stringify(saveState()),path:contour(ns),width:dist(ns[0].p,ns[1].p)*mm}
  });
  assert.match(calco.path,/C /);assert(Math.abs(calco.width-300)<.01,JSON.stringify([calco.width,calco.path]));
  assert(await page.evaluate(()=>{
   const ns=patternShapes(ops)[0].nodes;
   if(ns.length!==5||!ns[2].r||!ns[2].l)return false;
   // Las dos mitades del borde subdividido deben reproducir la curva original.
   const d=minus(ns[1].p,ns[0].p),v=minus(ns[3].p,ns[1].p);
   const old=[{p:ns[1].p,r:plus(ns[1].p,plus(d,v).map(x=>x/6))},
    {p:ns[3].p,l:plus(ns[3].p,minus(d,v).map(x=>x/6))}];
   const t=nearest(old,ns[2].p).t;
   return Array.from({length:41},(_,i)=>i/40).every(u=>
    dist(curve(old,0,u),u<t?curve(ns,1,u/t):curve(ns,2,(u-t)/(1-t)))*mm<.02)
  }));
  await page.keyboard.press('Control+k');await page.fill('#commandQuery','Superponer pieza');await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.activeElement===$('markOverlay')&&$('markOverlay').checked);
  await page.uncheck('#markShow');
  assert.match(await page.innerText('#markPiece'),/sin escala/);
  const pink=()=>layer.evaluate(c=>{
   const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
   let left=c.width,right=0;
   for(let i=0;i<d.length;i+=4)if(d[i]===246&&d[i+1]===164&&d[i+2]===255){
    const x=(i/4)%c.width;left=Math.min(left,x);right=Math.max(right,x)
   }
   return (right-left)/c.width
  });
  assert(await pink()>.98);
  await page.check('#markShow');await page.selectOption('#markMode','region');await stroke(.2,.2,.7,.7);
  await page.uncheck('#markShow');assert(Math.abs(await pink()-.5)<.02);
  await page.uncheck('#markOverlay');assert(await pink()<0);
  assert(calco.json===await page.evaluate(()=>JSON.stringify(saveState())));
  await page.reload();
  await page.setInputFiles('#load',{name:'calco.json',buffer:Buffer.from(calco.json),mimeType:'application/json'});
  await page.waitForFunction(()=>!!pattern);
  assert.equal(await page.evaluate(()=>contour(patternShapes(ops)[0].nodes)),calco.path);
  // Insertar en el borde de cierre y reflejar dos piezas no debe perder
  // la separación entre ellas al cambiar de coordenadas o al reabrir.
  await image();await click('markPhoto');await page.selectOption('#markMode','trace');
  await precise(.12,.2);await precise(.37,.2);await precise(.37,.7);await precise(.12,.7);
  await click('traceClose');await page.selectOption('#markMode','insert');await precise(.12,.45);
  await click('traceMirror');await page.selectOption('#markMode','scale');
  await precise(.1,.8,.9,.8);await page.fill('#traceLength','800');await click('traceOpen');
  assert(await page.evaluate(()=>pattern?.parts.length===2),await page.innerText('#markHint'));
  const dimensions=()=>page.evaluate(()=>{
   const [a,b]=patternShapes(ops).map(part=>part.nodes);
   return [a.length,b.length,dist(a[0].p,a[1].p)*mm,dist(a[1].p,b[1].p)*mm,dist(a[0].p,a.at(-1).p)*mm]
  });
  const pairSizes=await dimensions();
  assert.deepEqual(pairSizes.map(n=>Math.round(n*100)/100),[5,5,250,260,250]);
  const mirrored=await page.evaluate(()=>JSON.stringify(saveState()));
  await page.reload();
  await page.setInputFiles('#load',{name:'doble.json',buffer:Buffer.from(mirrored),mimeType:'application/json'});
  await page.waitForFunction(()=>!!pattern);
  assert.deepEqual(await dimensions(),pairSizes);
  await image();await click('markPhoto');await page.selectOption('#markMode','trace');
  for(const [x,y] of [[.2,.2],[.8,.2],[.8,.8],[.2,.8]])await precise(x,y);
  await click('traceClose');await click('traceSmooth');
  await page.selectOption('#markMode','divide');
  await precise(.2,.2,.8,.2);assert.match(await page.innerText('#markHint'),/vecinos/);
  await precise(.2,.2,.8,.8);assert.match(await page.innerText('#markHint'),/Dos paños/);
  await click('rejectOutline');assert.match(await page.innerText('#markHint'),/4 marcas/);
  await precise(.2,.2,.8,.8);await click('acceptOutline');
  assert.match(await page.innerText('#markHint'),/6 marcas/);
  await click('markUndo');assert.match(await page.innerText('#markHint'),/4 marcas/);
  await click('markRedo');await precise(.2,.2,.3,.2);
  assert.match(await page.innerText('#markHint'),/Extremo compartido/);
  await page.selectOption('#markMode','scale');await precise(.1,.9,.9,.9);
  await page.fill('#traceLength','800');await click('traceOpen');
  assert(await page.evaluate(()=>pattern?.parts.length===2),await page.innerText('#markHint'));
  const cutState=()=>page.evaluate(()=>{
   const shapes=patternShapes(ops);
   const lengths=walks.map(e=>walkLength(shapes.find(p=>p.name===e.name).nodes,e.start,e.end)*mm);
   return {lengths,book:walkBook,paths:shapes.map(p=>contour(p.nodes))}
  });
  const divided=await cutState();
  assert.equal(divided.book.length,1);assert(divided.paths.every(path=>path.includes('C ')));
  assert(divided.lengths.every(len=>Math.abs(len-Math.hypot(600,600))<.001));
  const panels=await page.evaluate(()=>JSON.stringify(saveState()));
  await page.reload();
  await page.setInputFiles('#load',{name:'paños.json',buffer:Buffer.from(panels),mimeType:'application/json'});
  await page.waitForFunction(()=>!!pattern);assert.deepEqual(await cutState(),divided);
  await image();await click('markPhoto');await page.selectOption('#markMode','trace');
  for(const [x,y] of [[.15,.15],[.85,.15],[.85,.25],[.85,.85],[.15,.85],[.15,.25]])await precise(x,y);
  await click('traceClose');await page.selectOption('#markMode','divide');await precise(.15,.25,.85,.25);
  const bend=amount=>page.evaluate(n=>{
   $('cutBend').value=String(n);$('cutBend').dispatchEvent(new Event('input'))
  },amount);
  await bend(-20);assert(!await page.isVisible('#acceptOutline'));
  assert.match(await page.innerText('#markHint'),/cruza|sale de/);
  await bend(15);assert.match(await page.innerText('#markHint'),/unión curva/);
  await click('acceptOutline');await page.selectOption('#markMode','scale');
  await precise(.1,.9,.9,.9);await page.fill('#traceLength','800');await click('traceOpen');
  const curved=await cutState();
  assert(curved.lengths[0]>700&&Math.abs(curved.lengths[0]-curved.lengths[1])<.001);
  assert(await page.evaluate(()=>{
   const shapes=patternShapes(ops);
   const [a,b]=walks.map(e=>({ns:shapes.find(p=>p.name===e.name).nodes,i:e.start}));
   const p=curve(a.ns,a.i,.5),q=mix(a.ns[a.i].p,next(a.ns,a.i).p,.5);
   return Math.abs(dist(p,q)*mm-105)<.001&&Array.from({length:41},(_,k)=>k/40).every(t=>
    dist(curve(a.ns,a.i,t),curve(b.ns,b.i,1-t))*mm<.001)
  }));
  const curvedJSON=await page.evaluate(()=>JSON.stringify(saveState()));
  await page.reload();
  await page.setInputFiles('#load',{name:'curva.json',buffer:Buffer.from(curvedJSON),mimeType:'application/json'});
  await page.waitForFunction(()=>!!pattern);assert.deepEqual(await cutState(),curved);
  // Tres paños. El segundo recorte se hace sobre el primer paño de la lista.
  // El orden de dibujo de las piezas no es el orden de creación de las uniones.
  await image();await click('markPhoto');await page.selectOption('#markMode','trace');
  for(const x of [.1,.3,.6,.9])await precise(x,.1);
  for(const x of [.9,.6,.3,.1])await precise(x,.9);
  await click('traceClose');await page.selectOption('#markMode','divide');
  await precise(.3,.1,.3,.9);await click('acceptOutline');
  await page.selectOption('#markMode','divide');await precise(.6,.1,.6,.9);
  await bend(10);await click('acceptOutline');
  await page.selectOption('#markMode','scale');await precise(.1,.95,.9,.95);
  await page.fill('#traceLength','800');await click('traceOpen');
  const threePanels=()=>page.evaluate(()=>{
   const parts=patternShapes(ops);
   const length=e=>walkLength(parts.find(p=>p.name===e.name).nodes,e.start,e.end)*mm;
   return {count:parts.length,active:walks.map(length),lengths:walkBook.map(pair=>pair.edges.map(length)),
    labels:walkBook.map(pair=>pair.name),paths:parts.map(p=>contour(p.nodes))}
  });
  const group=await threePanels();
  assert.equal(group.count,3);
  assert.deepEqual(group.labels,['Recorte de calco 1','Recorte de calco 2']);
  assert(group.lengths[0].every(n=>Math.abs(n-800)<.001),JSON.stringify(group.lengths));
  assert(group.lengths[1][0]>800&&Math.abs(group.lengths[1][0]-group.lengths[1][1])<.001);
  assert.deepEqual(group.active,group.lengths[1]);
  const threeJSON=await page.evaluate(()=>JSON.stringify(saveState()));
  await page.reload();
  await page.setInputFiles('#load',{name:'tres.json',buffer:Buffer.from(threeJSON),mimeType:'application/json'});
  await page.waitForFunction(()=>!!pattern);assert.deepEqual(await threePanels(),group);
  await image();await click('markPhoto');await page.selectOption('#markMode','trace');
  for(const [x,y] of [[.1,.1],[.5,.1],[.9,.1],[.9,.9],[.5,.9],[.1,.9]])await precise(x,y);
  await click('traceClose');await page.selectOption('#markMode','divide');
  await precise(.5,.1,.5,.9);await click('acceptOutline');
  await page.selectOption('#markMode','scale');await precise(.1,.95,.9,.95);await page.fill('#traceLength','800');
  for(const [mode,x] of [['fold',.2],['dart',.35],['seam',.7]]){
   await page.selectOption('#markMode',mode);await precise(x,.2,x,.75)
  }
  assert(!await page.isChecked('#traceGuides'));await page.check('#traceGuides');
  await precise(.25,.55,.75,.55);await click('traceOpen');
  assert.match(await page.innerText('#markHint'),/una sola pieza/);assert(!await page.evaluate(()=>!!pattern));
  await click('markUndo');await click('traceOpen');
  assert(await page.evaluate(()=>!!pattern),await page.innerText('#markHint'));
  const guideState=()=>page.evaluate(()=>{
   const shapes=patternShapes(ops),open=shapes.filter(p=>!p.closed),closed=shapes.filter(p=>p.closed);
   const guide=readDxf(exportPattern('cm'));
   return {layers:open.map(p=>p.layer).sort(),names:closed.map(p=>p.name),pair:walks.map(w=>w.name),
    moved:open.every(p=>{
     const owner=closed.find(q=>p.group===q.group);
     const shifted=patternShapes({[owner.name]:[['all',0,7,-3]]}).find(q=>q.name===p.name);
     return dist(plus(p.nodes[0].p,[7,-3]),shifted.nodes[0].p)<1e-7
    }),exported:guide.paths.filter(p=>!p.closed).map(p=>p.layer).sort()}
  });
  const guides=await guideState();
  assert.deepEqual(guides.layers,['COSTURA_INTERNA','DOBLEZ','PINZA']);
  assert.deepEqual(guides.exported,guides.layers);assert(guides.moved);
  assert.deepEqual(guides.pair,guides.names);
  const guideJSON=await page.evaluate(()=>JSON.stringify(saveState()));
  await page.reload();await page.setInputFiles('#load',{name:'guias.json',buffer:Buffer.from(guideJSON),mimeType:'application/json'});
  await page.waitForFunction(()=>!!pattern);assert.deepEqual(await guideState(),guides);
  await page.evaluate(()=>{
   const owner=selectedShape(),others=pattern.parts.filter(p=>!p.closed&&p.group!==owner.group);
   const report=()=>reviewPattern(reviewDefaults()).rows.filter(r=>r.title.startsWith('Guía interior'));
   const valid=report();
   if(valid.length!==3||valid.some(r=>r.level!=='info'))throw Error('No se verificaron las tres guías');
   const prior=ops;
   try{
    ops={...ops,[owner.name]:owner.nodes.map((_,i)=>['p',i,900,0])};
    const moved=report();
    if(moved.some(r=>r.level!==(r.action.name===owner.name?'warn':'info')))throw Error('Guía fuera del paño sin aviso');
   }finally{ops=prior}
   const expected=others.map(p=>p.layer).sort().join();
   if(!expected||others.length===3)throw Error('Faltan guías en uno de los paños');
   $('partDelete').click();
   if(!$('removePartInfo').textContent.includes('trazos abiertos'))throw Error('Falta el aviso sobre guías');
   $('confirmPartDelete').click();
   const check=()=>{
    const layers=readDxf(exportPattern()).paths.filter(p=>!p.closed).map(p=>p.layer).sort().join();
    if(layers!==expected||scene.length!==1)throw Error('Quedaron guías sin paño');
    if(report().length!==others.length)throw Error('Informe de guías sin actualizar');
   };
   check();revert(false);
   if(patternShapes(ops).filter(p=>!p.closed).length!==3)throw Error('No se recuperaron las guías');
   revert(true);check();
   const saved=saveState();confirmProject();
   if(!openPattern(pattern.source,saved.layer,saved))throw Error('No se pudo reabrir');
   check()
  });
  assert(await page.evaluate(()=>{
   // El máximo cae entre dos muestras del polígono de 128 intervalos.
   const a={p:[0,0],r:[330,-140]},b={p:[990,0],l:[660,-60]};
   const ns=[a,b,{p:[990,200]},{p:[0,200]}];
   const t=(440-Math.sqrt(440*440-4*240*140))/(2*240);
   const [x,y]=curve(ns,0,t),segment=[[x-2,y+.0001],[x+2,y+.0001]];
   return !!reviewCurveContact(ns,1,segment)&&!reviewCurveContact(ns,1,[[x-2,y+10],[x+2,y+10]])
  }));
  await image();
  await read({prenda:'Camisa',visible:true,toma:'plana',manga:'larga',espalda:'visible',
   rasgos:'Puño y espalda visibles.',detalles:['Puño'],forma:{manga:1,puño:1,espalda:1,largo:0},
   paneles:[['espalda','H',24,24,0,'costura']]});
  const facts=()=>page.evaluate(()=>{const q=review().query;return [Object.keys(q.shapeFacts),q.panels.length]});
  assert.deepEqual(await facts(),[['manga','puño','espalda','largo'],1]);
  await page.click('#correctFacts summary');
  await page.selectOption('#factBack','');
  assert.deepEqual(await facts(),[['manga','puño','largo'],0]);
  await page.selectOption('#factSleeve','corta');
  assert.deepEqual(await facts(),[['largo'],0]);
  await page.selectOption('#readingType',{label:'Campera'});
  assert.equal(await page.inputValue('#factSleeve'),'larga');
  await page.selectOption('#readingType',{label:'Camisa'});
  assert.equal(await page.inputValue('#factSleeve'),'corta');
  assert.deepEqual(await facts(),[['largo'],0]);
  assert.match(await page.innerText('#observedFacts'),/Corregido.*Manga corta/);
  await page.uncheck('#factList input[value="Puño"]');
  assert.match(await page.innerText('#observedFacts'),/Retirado.*Puño/);
  await page.check('#factList input[value="Puño"]');
  assert.match(await page.innerText('#observedFacts'),/Corregido.*Puño/);
  await click('resetFacts');
  assert.deepEqual(await facts(),[['manga','puño','espalda','largo'],1]);
  await page.click('#correctFacts summary');
  await page.uncheck('#factList input[value="Puño"]');
  if(!await page.isVisible('#answer'))await click('editAnswer');
  await read({prenda:'Camisa',visible:true,rasgos:'Puños, posible capucha, bolsillo lateral',detalles:['Cartera','Pinza']});
  const summary=await page.innerText('#observedFacts');
  assert.match(summary,/Observado.*Cartera.*Pinza/);
  assert.match(summary,/Probable.*Puño.*Bolsillo lateral/);
  assert(!summary.includes('Capucha'));
  assert(!await page.evaluate(()=>review().query.tags.includes('Pinza')));
  assert(await page.isChecked('#factList input[value="Puño"]'));
  assert(!summary.includes('Corregido'));
  await image();
  const mixed={prenda:'Campera',visible:true,toma:'plana',manga:'larga',espalda:'visible',
   rasgos:'Manga amplia. Recorte horizontal en delantero.',silueta:[80,100,95],
   detalles:['Manga montada','Raglán','Manga amplia','Recorte','Puño'],
   forma:{puño:1,brazo:1,largo:0},paneles:[['manga','H',24,24,0,'costura'],['delantero','H',30,30,0,'costura']],
   elementos:[{tipo:'recorte',zona:'delantero',vista:'frente',estado:'visible',linea:[0,300,900,300]}]};
  await read(mixed);
  assert.match(await page.innerText('#error'),/Manga montada.*Raglán/);
  assert(await page.isDisabled('#apply'));assert.equal(await page.locator('#matches button').count(),0);
  const remove=tag=>page.uncheck('#factList input[value="'+tag+'"]');
  await remove('Raglán');assert.equal(await page.innerText('#error'),'');
  await remove('Manga amplia');await remove('Puño');
  const corrected=()=>page.evaluate(()=>{
   const q=review().query;
   return [!!q.design?.volume,!!q.design?.divide,q.panels.length,q.elements.length,Object.keys(q.shapeFacts)]
  });
  assert.deepEqual(await corrected(),[false,true,2,1,['largo']]);
  await page.selectOption('#factSleeve','sin');
  assert.deepEqual(await corrected(),[false,true,1,1,['largo']]);
  await remove('Recorte');
  assert.deepEqual(await corrected(),[false,false,0,0,['largo']]);
  assert.deepEqual(JSON.parse(await page.inputValue('#answer')),mixed);
  await click('resetFacts');
  assert.match(await page.innerText('#error'),/Manga montada.*Raglán/);
  await remove('Manga montada');
  assert.deepEqual(await corrected(),[true,true,2,1,['puño','brazo','largo']]);
  await image();
  await read({prenda:'Jumpsuit de trabajo',visible:true,toma:'plana',rasgos:'Cierre frontal',manga:'larga',
   proporcion:.42,silueta:[60,75,100],forma:{tiro:1,largo:1}});
  assert.equal(await page.inputValue('#readingType'),'Enterito');
  assert.match(await page.innerText('#summary'),/Enterito sin base incluida/);
  assert(await page.isDisabled('#apply'));assert.equal(await page.locator('#matches button').count(),0);
  assert(await page.evaluate(()=>lotCategory('Enterito M.dxf')==='ENTERITOS'&&!lotMatches({family:'ENTERITOS'},'upper')));
  await page.selectOption('#readingType',{label:'Vestido'});
  assert(await page.evaluate(()=>{const q=review().query;return !q.ratio&&!q.shapeFacts&&!q.widths&&!q.tags.length}));
  await page.evaluate(text=>{originals=[{name:'Enterito M.dxf',text}]},JSON.parse(calco.json).source.text);
  await page.selectOption('#readingType',{label:'Enterito'});
  const sparse=page.locator('#matches button');
  assert.equal(await sparse.count(),1);
  assert.match(await sparse.innerText(),/Manga sin identificar/);
  assert.match(await sparse.innerText(),/Revisión manual · se abre sin ajustes/);
  assert(await page.isDisabled('#apply'));
  assert(await page.evaluate(()=>{
   const q=review().query,profile=savedPhotoEntries('ENTERITOS')[0];
   const known={...profile,sleeve:'long'},opposite={...profile,sleeve:'short'};
   const sorted=reviewableLocals([opposite,profile,known],q);
   return sorted.length===2&&sorted[0]===known&&sorted[1]===profile&&!lotCandidate([profile],q,null)
  }));
  await sparse.click();
  assert(await page.evaluate(()=>pattern.source.name==='Enterito M.dxf'&&!Object.keys(params.tuning).length));
  await image();
  await read({prenda:'Remera',visible:true,manga:'corta',rasgos:'Manga raglán',detalles:['Raglán']});
  await page.click('#correctFacts summary');await remove('Raglán');
  assert.equal(await page.inputValue('#readingType'),'Remera / camiseta de manga corta');
  assert(!await page.evaluate(()=>review().query.feature));
  await page.reload();await image();
  const trousers={prenda:'Pantalón',visible:true,toma:'puesta',rasgos:'Tiro alto y pierna amplia.',
   forma:{tiro:1,pierna:1,cintura:null,hombro:1},detalles:[],paneles:[['pierna','H',48,51,0,'costura']]};
  await read(trousers);
  assert.match(await page.innerText('#summary'),/tiro alto, pierna amplia/);
  assert(!/hombro caído|Ajustes de forma ·/.test(await page.innerText('#summary')));
  await page.reload();await image();
  await read({...trousers,forma:{tiro:8}});
  assert.match(await page.innerText('#error'),/forma/);
  await page.reload();
  const hoodie={prenda:'Buzo',visible:true,manga:'larga',rasgos:'Capucha y bolsillo canguro',
   detalles:['Capucha','Bolsillo canguro','Raglán','Puño','Banda de cintura'],proporcion:.83,espalda:null};
  const name='Buzo canguro de entrenamiento';
  const state=()=>page.evaluate(()=>JSON.stringify(saveState()));
  const sketch=()=>page.evaluate(async()=>{
   await new Promise(requestAnimationFrame);await $('liveSketch').decode();return $('liveSketch').src
  });
  const original=()=>page.evaluate(name=>presetSource(catalogEntries.find(e=>e.name===name)).text,name);
  const cards=page.locator('#matches button');
  await page.evaluate(()=>{
   const make=(key,x,w,reverse,unit)=>{
    const points=[[x,0],[x+w,0],[x+w,100],[x,100]];
    const nodes=(reverse?points.reverse():points).map(p=>({p}));
    return {name:key+'.dxf',key,text:drawDxf([{nodes,closed:true,label:'Panel',layer:'1',group:1}],1,unit)}
   };
   zoomItems=[make('Original',0,60,false,'mm'),make('Traslado',13,60,true,'cm'),make('Ancho',0,70,true,'mm')];
   zoomShelf(0)
  });
  await click('zoomPin');assert.equal(await page.locator('#zoomCompare svg').count(),2);
  assert.match(await page.innerText('#zoomComparison'),/0,01 mm · 1/);
  await click('zoomNext');assert.match(await page.innerText('#zoomComparison'),/0,01 mm · 0/);
  await page.evaluate(()=>{
   const extra={...zoomItems[1],name:'Sin escala.dxf',key:'Sin escala',
    text:zoomItems[1].text.replace(/(\$INSUNITS\s+70\s+)5\b/,(_,header)=>header+'0')};
   if(preparePattern(extra).scale)throw Error('Se necesita una variante sin unidad.');
   zoomItems.push(extra)
   const points=[[0,0],[30,0],[60,0],[60,100],[0,100]];
   const rotate=([x,y])=>[.8*x-.6*y+8,.6*x+.8*y-12];
   const nodes=points.map(p=>({p:rotate(p)})).reverse();
   zoomItems.push({name:'Giro.dxf',key:'Giro',text:drawDxf([{nodes,closed:true,label:'Paño',layer:'1',group:1}],1)});
   const outline=[[0,0],[32,0],[25,44],[0,56]];
   const key=points=>outlineKey(points.map(p=>({p})),1);
   if(!key(outline)||key(outline)!==key(outline.map(rotate))||key(outline)===key(outline.map(([x,y])=>[-x,y]))||
      key(outline)===key(outline.map(([x,y])=>[x*2,y*2])))throw Error('Rotación, espejo o escala');
   const curve=outline.map(p=>({p}));
   curve[0].r=[10,1];curve[1].l=[20,2];
   const reversed=curve.slice().reverse().map(({p,l,r})=>({p:rotate(p),l:r&&rotate(r),r:l&&rotate(l)}));
   if(outlineKey(curve,1)!==outlineKey(reversed,1))throw Error('Tiradores al invertir');
   reversed[2].r=rotate([20,3]);
   if(outlineKey(curve,1)===outlineKey(reversed,1))throw Error('Curva diferente');
  });
  await click('zoomVariants');await page.waitForSelector('#variantList');
  assert.match(await page.innerText('#variantStatus'),/2 con contornos compartidos · 1 sin comparar/);
  await page.selectOption('#variantList','4');
  assert.match(await page.innerText('#zoomComparison'),/0,01 mm · 1/);
  assert.equal(await page.innerText('#zoomName'),'Giro');
  await page.selectOption('#variantList','1');
  assert.match(await page.innerText('#zoomComparison'),/0,01 mm · 1/);
  assert.equal(await page.innerText('#zoomName'),'Traslado');
  await page.setViewportSize({width:390,height:844});
  assert(await page.evaluate(()=>$('shelfZoom').scrollWidth<=$('shelfZoom').clientWidth+1));
  await page.setViewportSize({width:1366,height:820});
  await click('zoomVariants');assert(!await page.isVisible('#variantBox'));
  await page.evaluate(()=>{zoomItems[4].text=zoomItems[2].text});
  await click('zoomVariants');await page.waitForSelector('#variantList');
  assert.match(await page.innerText('#variantStatus'),/1 con contornos compartidos · 1 sin comparar/);
  await click('zoomVariants');
  await page.evaluate(()=>{$('zoomVariants').click();$('zoomVariants').click()});
  assert(await page.evaluate(()=>!variantJob&&!$('variantList').children.length));
  await page.evaluate(()=>{zoomItems[0].text=zoomItems[2].text});
  await click('zoomVariants');
  assert(await page.evaluate(()=>!zoomPinned&&$('variantBox').hidden));
  assert.match(await page.innerText('#zoomError'),/Cambió el original/);
  await click('zoomClose');await page.waitForFunction(()=>!zoomPinned&&!zoomItems.length);
  await page.evaluate(()=>{
   const curve=(key,n,mirror=1,shift=0)=>{
    const pts=[[0,0],[130,0],[120,82]];
    for(let k=1;k<=n;k++){
     const a=k*Math.PI/(2*n);
     pts.push([80+40*Math.cos(a),82+40*Math.sin(a)+(k===n/2?shift:0)])
    }
    pts.push([12,113]);
    const nodes=pts.map(([x,y])=>({p:n===16?[140-y,mirror*x+5]:[x,y]}));
    if(n===16)nodes.reverse();
    return {name:key+'.dxf',key,text:drawDxf([{nodes,closed:true,label:'Paño',layer:'1',group:1}],1)}
   };
   zoomItems=[curve('Arco',32),curve('Menos vértices',16),curve('Reflejo',16,-1),curve('Desvío',16,1,4)];
   zoomShelf(0)
  });
  await click('zoomPin');await click('zoomVariants');await page.waitForSelector('#variantList');
  assert.equal(await page.locator('#variantList option').count(),2);
  assert.match(await page.innerText('#variantStatus'),/Sólo parecidos · 1/);
  await page.selectOption('#variantList','1');
  assert.match(await page.innerText('#zoomComparison'),/0,01 mm · 0.*64 puntos/);
  await click('zoomClose');await page.waitForFunction(()=>!zoomPinned&&!zoomItems.length);
  const geometryBench=await page.evaluate(()=>{
   const source=[[0,0],[251,0],[221,232],[146,371],[0,400]];
   function sample(i,variant){
    const a=i*Math.PI/50,c=Math.cos(a),s=Math.sin(a);
    const points=source.map(([x,y])=>{
     if(variant===1)x=-x;
     if(variant===2)x*=1.025;
     return [x*c-y*s+i,x*s+y*c-i]
    });
    if(i%2)points.reverse();
    points.push(...points.splice(0,i%points.length));
    const nodes=points.map(p=>({p})),key='Ensayo '+i+' '+variant;
    return {key,name:key+'.dxf',text:drawDxf([{nodes,layer:'1',group:1,label:'Paño',closed:true}],1,i%3?'cm':'mm')}
   }
   const cases=Array.from({length:300},(_,i)=>sample(Math.floor(i/3),i%3));
   const reference=pinGeometry(cases[0]);
   function run(){
    const matches=[0,0,0],start=performance.now();
    let reused=0;
    for(const [i,item] of cases.entries()){
     const previous=reference.matches.get(item),result=variantCounts(reference,item);
     if(result===previous)reused++;
     matches[i%3]+=result.common
    }
    return {matches,reused,time:performance.now()-start}
   }
   const runs=[run(),run()];
   for(let i=cases.length;i<=variantLimit;i++)variantCounts(reference,{...cases[1]});
   if(reference.matches.size!==variantLimit)throw Error('Límite de recuentos de variantes');
   return runs
  });
  for(const result of geometryBench)assert.deepEqual(result.matches,[100,0,0]);
  assert.deepEqual(geometryBench.map(b=>b.reused),[0,300]);
  console.log('OK variantes · 300 DXF ficticios · dos búsquedas en ms · '+geometryBench.map(b=>b.time.toFixed(2)).join(' y '));
  assert(!await page.evaluate(()=>!!params));
  assert.deepEqual(await page.evaluate(name=>{
   const first={...presetSource(catalogEntries.find(e=>e.name===name)),name:'Buzo A.dxf',key:'A',main:true};
   const same={...first,key:'B',main:false,name:'Buzo B.dxf'};
   const other={...same,key:'C',text:same.text+' '};
   const profile=originalProfile(first,'BUZOS');
   const [loaded]=refreshOriginals([first],[{...first}]);
   const [modified]=refreshOriginals([first],[{...first,text:other.text}]);
   return [matchingCopies([first,same,other]).map(o=>o.key),first.main,
    !!profile&&originalProfile(loaded,'BUZOS')===profile,originalProfiles.has(modified)]
  },name),[['A','B'],true,true,false]);
  const bench=await page.evaluate(()=>{
   const entries=Array.from({length:1500},(_,i)=>({name:i+'.ads',path:'Adultos/Buzo '+i+'.ads',
    family:'BUZOS',sizes:['M'],tags:['Puño'],sleeve:i%2?'long':'short'}));
   const run=()=>{
    const prior=photoLot;
    try{photoLot={entries};return shelfMatches('Adultos buzo puño manga larga talle M','folder').length}
    finally{photoLot=prior}
   };
   const t=performance.now(),cold=run(),start=performance.now();
   const old=folderIndex(entries[1]),counts=Array.from({length:10},run);
   const elapsed=performance.now()-start,reused=old===folderIndex(entries[1]);
   entries[1].tags[0]='Capucha';entries[3].sizes[0]='L';entries[5].sleeve='short';
   return {cold,counts,reused,after:run(),first:start-t,average:elapsed/10,
    family:lotCategory('Mameluco M.dxf')}
  });
  assert(bench.reused&&bench.cold===750&&bench.counts.every(n=>n===750)&&bench.after===747,JSON.stringify(bench));
  assert.equal(bench.family,'ENTERITOS');
  console.log('OK índice de 1500 fichas · primera búsqueda '+bench.first.toFixed(2)+' ms · repetida '+bench.average.toFixed(2)+' ms');
  const reasons=await page.evaluate(()=>{
   const q={family:'BUZOS',tags:['Capucha'],sleeve:'long',visual:true,ratio:.85};
   const p={family:q.family,tags:[]};
   return [photoReason(p,q),photoReason({...p,sleeve:'short'},q),Number.isFinite(lotScore(p,q,.85))]
  });
  assert.match(reasons[0],/Manga sin identificar/);
  assert.match(reasons[0],/por determinar/);
  assert.match(reasons[1],/alta · revisar construcción/);
  assert(reasons[2]);
  for(const scenario of ['buzo','ambigua','sin escala']){
   await image(scenario==='ambigua'?scenario:'Buzo');
   const source=await original();
   if(scenario==='ambigua'){
    await read({visible:false,prenda:null,rasgos:null});
    assert.match(await page.innerText('#error'),/Elegir un molde/);
    assert(await page.isDisabled('#apply'));assert.equal(await cards.count(),0);
    await click('backPhoto');await click('manualPhoto');await page.selectOption('#pickGarment',{label:'Buzo'})
   }else{
    await read({...hoodie,proporcion:scenario==='sin escala'?null:.83});
    assert.equal(await cards.count(),3);
    assert.match(await page.innerText('#observedFacts'),/Espalda desconocida/);
    assert.match(await cards.first().innerText(),/Bolsillo canguro/);
    assert.match(await cards.first().getAttribute('title'),/Coincidencias registradas/);
    assert.match(await cards.first().getAttribute('title'),/Adaptación estimada/);
    if(scenario==='buzo'){
     assert.match(await cards.first().innerText(),new RegExp(name));
     await page.click('#correctFacts summary');
     await page.uncheck('#factList input[value="Bolsillo canguro"]');
     assert(!await page.evaluate(()=>review().query.tags.includes('Bolsillo canguro')));
     await page.selectOption('#factSleeve','corta');
     assert(await page.isDisabled('#apply'));
     await click('resetFacts');
     assert.equal(await page.inputValue('#factSleeve'),'larga');
     assert(await page.evaluate(()=>review().query.tags.includes('Bolsillo canguro')))
    }
    await page.selectOption('#visualBase',{label:name})
   }
   await cards.filter({hasText:name}).first().click();
   await page.waitForSelector('#pieceSizing');
   const start=JSON.parse(await state());
   if(scenario==='buzo'){
    await page.evaluate(()=>openReview());
    await page.click('#assemblyReview summary');
    const row=page.locator('#assemblyList>div').last();
    assert.match(await row.innerText(),/Hipótesis de la base/);
    await row.locator('input').fill('Detalle de ensayo');
    await row.locator('select').selectOption('Descartar');
    const expectedPiece=await page.evaluate(()=>currentShapes().at(-1).name);
    await row.locator('button').first().click();
    assert.equal(await page.evaluate(()=>piece),expectedPiece);
    assert(await page.isVisible('#markPiece'));
    assert((await page.innerText('#markPiece')).includes(expectedPiece));
    assert(await page.evaluate(()=>document.activeElement===$('markOverlay')));
    await page.selectOption('#markMode','region');await precise(.25,.3,.75,.65);
    await click('markPhoto');await page.evaluate(()=>openReview());await page.click('#assemblyReview summary');
    await row.locator('button').filter({hasText:'Vincular zona actual'}).click();
    await page.evaluate(()=>$('reviewDialog').close());
    await click('markPhoto');await precise(.1,.2,.9,.8);
    await click('markPhoto');await page.evaluate(()=>openReview());await page.click('#assemblyReview summary');
    await row.locator('button').filter({hasText:'Ver zona vinculada'}).click();
    const linkedArea=await page.evaluate(()=>referenceMarks.frameCopy());
    assert(Math.abs(linkedArea.a[0]-.25)<1e-6&&Math.abs(linkedArea.b[1]-.65)<1e-6);
    await click('markUndo');assert(await page.evaluate(()=>Math.abs(referenceMarks.frameCopy().a[0]-.1)<1e-6));
    await click('markPhoto');
    await page.evaluate(()=>openReview());
    assert.equal(await row.locator('select').inputValue(),'Descartar');
    assert.equal(await row.locator('input').inputValue(),'Detalle de ensayo');
    await page.evaluate(()=>$('reviewDialog').close());
    assert.deepEqual(JSON.parse(await state()),start)
   }
   assert.equal(start.source.text,source);assert(start.photo);
   assert.equal(start.mm,await page.evaluate(()=>pattern.scale));assert(start.mm>0);
   await page.locator('#partsList button').filter({hasText:'Bolsillo canguro'}).click();
   await page.fill('#sizeWidth','38');await click('sizeApply');await click('fit');
   const sized=await state(),before=await sketch();
   assert.equal(await page.inputValue('#sizeWidth'),'38');
   const box=await page.locator('[data-placement]').first().boundingBox();
   const x=box.x+box.width/2,y=box.y+box.height*.68;
   await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+6,y-15,{steps:6});
   assert.notEqual(await sketch(),before);
   await page.mouse.up();
   const moved=await state(),art=await sketch();
   assert.notEqual(JSON.parse(moved).placements[0].x,50);
   await click('undo');assert.equal(await state(),sized);assert.equal(await sketch(),before);
   await click('redo');assert.equal(await state(),moved);assert.equal(await sketch(),art);
   const download=page.waitForEvent('download');
   await page.evaluate(()=>$('save').click());
   const buffer=fs.readFileSync(await (await download).path());
   assert.equal(buffer.toString(),moved);
   await page.reload();
   await page.setInputFiles('#load',{name:'copia.json',buffer,mimeType:'application/json'});
   await page.waitForFunction(()=>params?.placements?.length===1);
   assert.equal(await state(),moved);assert.equal(await original(),source);
   assert.equal(JSON.parse(moved).mm,start.mm);
   assert.equal(JSON.parse(moved).source.text,source);
   await page.evaluate(()=>pinProduct());assert.equal(await sketch(),art);
   console.log('OK',scenario,'· 38 cm, ubicación, boceto, historial, descarga, escala de la base y original')
  }
  await image();
  await read({prenda:'Remera',visible:true,manga:null,rasgos:'Mangas recogidas'});
  assert.equal(await page.inputValue('#readingType'),'');
  assert(await page.isDisabled('#apply'));
  assert.equal(await cards.count(),2);
  assert.match(await cards.last().innerText(),/manga larga/i);
  await page.selectOption('#readingType',{label:'Remera de manga larga'});
  assert.equal(await cards.count(),3);
  await page.click('#correctFacts summary');
  await page.check('#factList input[value="Bolsillo"]');
  await page.selectOption('#factSleeve','corta');
  assert.equal(await page.inputValue('#readingType'),'Remera / camiseta de manga corta');
  assert(await page.isChecked('#factList input[value="Bolsillo"]'));
  await click('resetFacts');
  assert.equal(await page.inputValue('#readingType'),'');
  if(!await page.isVisible('#answer'))await click('editAnswer');
  const zip={prenda:'Campera',visible:true,manga:'larga',rasgos:'Cierre frontal',detalles:['Capucha','Cierre','Puño','Banda de cintura','Bolsillo']};
  await read(zip);
  assert(await page.evaluate(()=>{
   const name=document.querySelector('#matches button strong').textContent.replace(/^Sugerida · /,'');
   return photoCatalog('Buzo').find(p=>p.name===name)?.tags.includes('Cierre')
  }));
  assert.equal(await page.inputValue('#readingType'),'Buzo');
  assert.match(await cards.last().innerText(),/Campera/);
  assert.match(await cards.last().innerText(),/sin ajustes/);
  await page.selectOption('#readingType',{label:'Campera'});
  assert.equal(await page.inputValue('#readingType'),'Campera');
  assert(!(await cards.allTextContents()).some(s=>s.includes('Buzo')));
  if(!await page.isVisible('#answer'))await click('editAnswer');
  await read(zip);
  await cards.last().click();
  assert(await page.evaluate(()=>pattern.source.name.startsWith('Campera')&&mm===pattern.scale&&!Object.keys(params.tuning).length));
  await image();
  for(const [prenda,detalles,base] of [
   ['Remera',['Escote en V'],/^Remera/],['Campera',['Cierre','Raglán','Panel lateral'],/^Campera/],
   ['Short',['Calza interior','Bolsillo'],/^Short/],['Jogger',['Puño de tobillo'],/^Jogger/],['Calzas',['Panel lateral','Bolsillo'],/^Calza/]
  ]){
   await read({visible:true,prenda,detalles,rasgos:prenda,...(prenda==='Remera'?{manga:'corta'}:{})});
   assert.equal(await cards.count(),3,prenda);
   assert.match((await cards.first().locator('strong').innerText()).replace(/^Sugerida · /,''),base);
   if(!await page.isVisible('#answer'))await click('editAnswer')
  }
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>applyTextSize(true));
  await click('markPhoto');
  assert(await page.evaluate(()=>$('markTools').scrollWidth<=$('markTools').clientWidth+1));
  for(const mode of ['line','divide','trace','scale','checkScale']){
   await page.selectOption('#markMode',mode);
   assert(await page.evaluate(()=>['markTools','traceTools','cutBendRow','markNature'].every(id=>
    $(id).hidden||$(id).scrollWidth<=$(id).clientWidth+1)),mode)
  }
  await page.click('#markHelp summary');assert(await page.isVisible('#markKeys'));
  await page.click('#markHelp summary');
  await click('markPhoto');
  await page.evaluate(name=>{
   originals=[{...presetSource(catalogEntries.find(e=>e.name===name)),name:'Buzo privado M.dxf'}]
  },name);
  await read(hoodie);
  await page.check('#preferWorkshop');
  assert.match(await cards.first().innerText(),/Buzo privado M/);
  assert(!await page.evaluate(()=>$('prompt').value.includes('privado')));
  await page.click('#correctFacts summary');
  assert(await page.evaluate(()=>['photoFacts','factList','matches'].every(id=>$(id).scrollWidth<=$(id).clientWidth+1)));
  await cards.first().click();
  assert(await page.evaluate(()=>pattern.source.text===originals[0].text&&mm===pattern.scale&&!Object.keys(params.tuning).length));
  // Ni una lectura con proporción ni una prenda identificable calibran un DXF sin unidades.
  await image();
  await page.evaluate(name=>{
   const source=presetSource(catalogEntries.find(e=>e.name===name));
   const text=source.text.replace(/(\$INSUNITS\s+70\s+)4\b/,(_,header)=>header+'0');
   originals=[{name:'Buzo sin unidad.dxf',text}];
   if(preparePattern(originals[0]).scale!==0)throw Error('La base de ensayo debe carecer de escala')
  },name);
  await read(hoodie);
  await page.check('#preferWorkshop');
  await cards.filter({hasText:'Buzo sin unidad'}).click();
  assert.equal(await page.innerText('#sizeWidthLabel'),'Ancho (u)');
  assert.equal(JSON.parse(await state()).mm,0);
  assert(await page.evaluate(()=>{try{exportPattern();return false}catch(e){return /escala/.test(e.message)}}));
  assert.deepEqual(errors,[]);
  console.log('OK · otras cinco prendas, correcciones, prioridad del taller y móvil')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
