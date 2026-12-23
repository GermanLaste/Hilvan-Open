// Avisos de forma sobre el contorno local. Datos ficticios y catálogo, sin red.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:820}}),errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  page.setDefaultTimeout(5500);
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href);
  const click=id=>page.locator('#'+id).click();
  const guides=await page.evaluate(()=>{
   const owner={closed:true,group:1,name:'Paño',label:'Paño',layer:'1',
    nodes:[[0,0],[100,0],[100,100],[60,100],[60,30],[40,30],[40,100],[0,100]].map(p=>({p}))};
   const report=(points,extra=[],scale=1)=>{
    const line={closed:false,group:1,layer:'PINZA',nodes:points.map(p=>({p}))};
    const rows=[];
    reviewGuides([owner,line,...extra],scale,(level,title,body)=>rows.push({level,title,body}));
    return rows[0]
   };
   // El atajo entre el primer y último punto saldría por la concavidad.
   const path=[[20,80],[20,15],[80,15],[80,80]];
   return [report(path),report([[20,15],[20,80],[80,80]]),report([[20,15],[40,30],[60,15]]),
    report([[20,15],[20,80],[20,80]]),report(path,[{...owner,name:'Otro'}]),report(path,[],0)]
  });
  assert.deepEqual(guides.map(r=>r.level),['info','warn','warn','warn','pending','pending']);
  assert.match(guides[0].title,/3 tramos/);assert.match(guides[1].title,/Tramo 2 de 2/);
  assert.match(guides[2].title,/Tramo 1 de 2/);assert.match(guides[3].body,/consecutivos/);
  const capture=async name=>{if(process.argv[3])await page.screenshot({path:path.join(process.argv[3],name+'.png')})};
  const preset=async name=>{
   await page.evaluate(name=>{confirmProject();openPreset(catalogEntries.find(e=>e.name===name))},name);
   await page.click('[data-tool=point]');await click('focusPiece')
  };
  const state=()=>page.evaluate(()=>JSON.stringify(saveState()));
  const visible=()=>page.isVisible('#traceNotice');
  const title=()=>page.textContent('#traceTitle');
  const edit=op=>page.evaluate(op=>{remember(lastSnap());opFor(piece,op);draw()},op);
  await preset('Buzo de entrenamiento');
  const audit=await page.evaluate(()=>{
   const nodes=[[0,0],[50,0],[50,40],[0,40]].map((p,edge)=>({p,edge}));
   const original=reviewGeometry(nodes,1);
   const actions=[['cut',0,.5,0],['cut',1,.25,0],['cut',0,.25,0]];
   for(const op of actions)operate(nodes,op);
   const refs=edgeIntervals(4,actions);
   return [refs.map(r=>[r.edge,r.from,r.to]),nodes.map(n=>n.edge),reviewGeometry(nodes,1).cross,
    reviewOutline(nodes.reverse()).direction*original.info.direction,edgeIntervals(4,[['cut',4,.1,0]])]
  });
  assert.deepEqual(audit,[[[0,0,.125],[0,.125,.5],[0,.5,.625],[0,.625,1],[1,0,1],[2,0,1],[3,0,1]],[0,0,0,0,1,2,3],null,-1,null]);
  const start=await state();
  assert(!await visible());
  const node=page.locator('.node[data-piece="0"][data-index="0"][data-type="p"]');
  const b=await node.boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
  await page.mouse.move(x,y);await page.mouse.down();
  await page.mouse.move(x+12,y+41,{steps:7});assert(!await visible());
  await page.mouse.up();
  assert(await visible());assert.match(await title(),/punta descentrada/);
  assert.match(await page.textContent('#traceMessage'),/Punto 1.*mm a la izquierda/);
  const moved=await state();
  await capture('aviso-escote');
  assert.equal(await page.locator('#preview [data-trace=mirror]').count(),1);
  await click('traceLocate');
  assert(await page.evaluate(()=>idx===0&&handle==='p'&&tool==='point'&&document.activeElement===stage));
  await click('traceNext');
  assert.match(await title(),/quiebre lateral/);
  assert.equal(await page.locator('#preview [data-trace=kink] path').count(),1);
  await capture('guia-escote');
  await click('traceDismiss');assert(!await visible());
  assert.equal(await state(),moved);
  await click('reviewOpen');
  const row=page.locator('#reviewRows .reviewRow').filter({hasText:'punta descentrada'});
  await row.getByRole('button',{name:'Ver punto'}).click();
  assert(await visible());assert.match(await title(),/punta descentrada/);
  assert.equal(await state(),moved);
  await click('undo');assert(!await visible());assert.equal(await state(),start);
  await click('redo');assert(await visible());assert.equal(await state(),moved);
  await page.evaluate(()=>{const d=copy(saveState());confirmProject();openPattern(d.source,d.layer,d);setTool('point')});
  assert(await visible());assert.equal(await state(),moved);
  const tip=()=>page.evaluate(()=>scene[0].nodes[0].p);
  const offAxis=await tip();
  const preview=page.locator('#preview [data-trace-center]');
  await click('tracePreview');
  assert.equal(await preview.count(),1);
  assert.equal(await state(),moved);
  assert(await page.evaluate(()=>document.activeElement===$('traceApply')));
  await click('traceKeep');
  assert(!await visible());assert.equal(await state(),moved);
  assert.equal(await preview.count(),0);
  await click('reviewOpen');
  await row.getByRole('button',{name:'Ver punto'}).click();
  await click('tracePreview');
  const previewPath=await preview.getAttribute('d');
  await click('traceApply');
  const centered=await state(),newTip=await tip();
  assert.equal(newTip[1],offAxis[1]);
  assert(newTip[0]<offAxis[0]);
  assert(await page.evaluate(path=>{
   const ns=scene[0].nodes;
   return reviewMirror(ns,0)&&path==='M '+ns.at(-1).p.join(' ')+' '+segment(ns,ns.length-1)+' '+segment(ns,0)
  },previewPath));
  assert.equal(await preview.count(),0);
  await click('undo');assert.equal(await state(),moved);
  await click('redo');assert.equal(await state(),centered);
  await page.evaluate(()=>{const d=copy(saveState());confirmProject();openPattern(d.source,d.layer,d);setTool('point')});
  assert.equal(await state(),centered);
  await page.evaluate(s=>{const d=JSON.parse(s);confirmProject();openPattern(d.source,d.layer,d);setTool('point')},moved);
  await click('tracePreview');
  await page.keyboard.press('ArrowRight');
  assert.equal(await preview.count(),0);
  assert(!await page.isVisible('#traceApply'));
  await click('undo');assert.equal(await state(),moved);
  assert(await page.evaluate(()=>!vectorExport(scene).includes('data-trace')&&!exportPattern().includes('Sugerencia')));
  await page.setViewportSize({width:390,height:844});await page.evaluate(()=>applyTextSize(true));
  await click('tracePreview');
  await page.locator('#preview').scrollIntoViewIfNeeded();await capture('aviso-movil');
  assert(await page.evaluate(()=>{
   const box=$('traceNotice').getBoundingClientRect(),panel=stage.getBoundingClientRect();
   return box.left>=panel.left&&box.right<=panel.right+1&&$('traceNotice').scrollWidth<=$('traceNotice').clientWidth+1
  }));
  await page.setViewportSize({width:1366,height:820});
  await preset('Remera boxy');
  // Los extremos, el eje y todas las muestras de ambos lados quedan alineados.
  await page.evaluate(()=>{
   const a=scene[0].nodes,tip=plus(a[0].p,[0,24]);
   opFor(piece,['p',0,0,24]);
   for(const sign of [1,-1])for(let i=1;i<8;i++){
    const j=(a.length+i*sign)%a.length;
    opFor(piece,['p',j,...minus(mix(tip,a.at(sign*8).p,i/8),a[j].p)])
   }
   draw()
  });
  assert(!await visible(),'Una V limpia no debe generar avisos');
  await edit(['cut',2,.33,0]);assert(!await visible());
  await edit(['p',3,0,3]);assert.match(await title(),/asimetría/);
  assert(!await page.isVisible('#tracePreview'));
  await click('undo');assert(!await visible());
  await edit(['all',0,20,3]);assert(!await visible());
  await preset('Remera de pádel');
  await edit(['p',0,0,8]);assert(!await visible());
  await edit(['p',0,2,0]);assert.match(await title(),/punta descentrada/);
  await edit(['p',3,0,6]);assert.match(await title(),/punta descentrada/);
  await click('tracePreview');await click('traceApply');
  assert.match(await title(),/asimetría/);
  // Un tramo colapsado en la misma pieza impide ofrecer una aplicación.
  await click('undo');
  await page.evaluate(()=>{
   const ns=scene[0].nodes;
   remember(lastSnap());opFor(piece,['p',5,...minus(ns[6].p,ns[5].p)]);draw()
  });
  const invalid=await state();
  assert.match(await title(),/coinciden/);
  await click('traceNext');await click('tracePreview');
  assert.match(await page.textContent('#traceMessage'),/Revisá los bordes/);
  assert(!await page.isVisible('#traceApply'));
  assert.equal(await state(),invalid);
  await preset('Remera de equipo');
  await edit(['p',3,0,.01]);assert(!await visible());
  await edit(['p',3,0,6]);assert.match(await title(),/asimetría/);
  await click('traceNext');assert.match(await title(),/zigzag|quiebre/);
  await preset('Camisa de vestir');
  await edit(['p',2,1,0]);
  assert(await page.evaluate(()=>!reviewPattern(reviewDefaults()).rows.some(r=>r.action?.name===piece&&r.action.grip&&/simetría/.test(r.body))));
  await page.evaluate(()=>{confirmProject();startTee('');setTool('point')});
  await edit(['cut',0,.5,0]);assert(!await visible());
  await edit(['p',1,4,5]);assert.match(await page.textContent('#traceMessage'),/4 u a la izquierda/);
  await click('undo');await edit(['line',0,0,0]);await edit(['line',1,0,0]);
  assert(!await visible(),'V de dos rectas después de dividir una curva');
  await page.evaluate(()=>{ops={};draw()});
  await edit(['r',0,8,12]);assert.match(await page.textContent('#traceMessage'),/tirador de salida/);
  await click('traceLocate');assert(await page.evaluate(()=>handle==='r'));
  await preset('Buzo con capucha');
  await page.evaluate(()=>{const [dx,dy]=minus(scene[0].nodes[1].p,scene[0].nodes[0].p);opFor(piece,['p',0,dx,dy]);draw()});
  assert.match(await title(),/coinciden/);
  await preset('Remera boxy');
  await page.evaluate(()=>{
   const p=scene[0];
   // Invertir el orden de dos vértices vecinos crea un cruce nuevo.
   const d=minus(p.nodes[3].p,p.nodes[2].p);
   opFor(piece,['p',2,...d]);opFor(piece,['p',3,-d[0],-d[1]]);draw()
  });
  assert.match(await title(),/cruce/);
  // Dos lados pueden ser simétricos y, aun así, tener un quiebre.
  await preset('Buzo de entrenamiento');
  await page.fill('#anchorIndex','4');await click('pickAnchor');
  await page.check('#mirror');
  await page.locator('#preview').focus();await page.keyboard.press('ArrowDown');
  assert(!await visible());
  for(let i=0;i<3;i++)await page.keyboard.press('Shift+ArrowDown');
  assert.match(await title(),/zigzag|quiebre/);
  assert(await page.evaluate(()=>reviewMirror(scene[0].nodes,0)));
  await page.evaluate(()=>$('modes').children[2].click());assert(!await visible());
  await page.evaluate(()=>$('modes').children[0].click());assert(await visible());
  // Comprobar el redondeo de DXF en las primeras piezas de todo el catálogo.
  const count=await page.evaluate(()=>{
   let tested=0,paired=0;
   for(const entry of catalogEntries){
    confirmProject();openPreset(entry);
    const base=scene[0],name=base.name;
    ops={[name]:[['all',0,23,8],['cut',0,.372,0]]};
    if(traceAdvice.check(currentShapes()[0],base.nodes))throw Error('Traslado o inserción · '+entry.name);
    tested++;
    if(mirrorStart(base.nodes,0)<0)continue;
    paired++;
    for(const amount of [.05,3]){
     ops={[name]:[['p',0,amount/mm,0]]};
     const items=traceAdvice.check(currentShapes()[0],base.nodes,true).items;
     if(items.some(item=>item.axis===0)!==(amount===3))throw Error('Desvío de '+amount+' mm · '+entry.name)
    }
   }
   return {tested,paired}
  });
  assert.deepEqual(count,{tested:123,paired:60});
  assert.deepEqual(errors,[]);
  console.log('OK avisos · 123 bases, 60 ejes verticales, vista previa y centrado de V, asimetría intencional, bloqueo por contacto, zigzag, guía, curva, media pieza, inserción, traslado, unidad sin escala, historial, revisión y móvil');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
