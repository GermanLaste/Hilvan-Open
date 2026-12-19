const {chromium}=require('playwright-core');
const path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');

function matrix(){
 const check=(ok,message)=>{if(!ok)throw Error(message)};
 const src=presetSource(catalogEntries.find(e=>e.name===trackName));
 const open=saved=>{
  confirmProject();check(openPattern(saved.source,saved.layer,copy(saved)),'Apertura')
 };
 const fresh=()=>{confirmProject();check(openPattern(src),'Campera inicial')};
 const cut=(kind,q,extend=true)=>kind==='M'?sleeveCut.candidate(q).saved:
  jacketPilot.proposal(null,[45,57,extend]).split.saved;
 const snap=()=>JSON.stringify([saveState(),vectorExport(scene)]);
 const select=name=>scene.find(p=>p.name===name);
 const insert=(part,edge,values)=>{
  let upper=1;
  for(const t of values.slice().reverse()){
   opFor(part.name,['cut',edge,t/upper,0]);upper=t
  }
  draw()
 };
 const lengths=edge=>{
  const ns=select(edge.name).nodes;
  const result=[walkLength(ns,edge.start,edge.via)*mm,walkLength(ns,edge.via,edge.end)*mm];
  return edge.backward?result.reverse():result
 };
 const compare=(before,after)=>check(before.every((n,i)=>Math.abs(n-after[i])<.001),'Cambió un intervalo');
 let transported=0,blocked=0,named=0,reported=0,orientation=0,fixture;
 for(const [a,b] of [[.25,.75],[.18,.70],[.31,.80]])for(const side of ['derecha','izquierda']){
  const q={side,a,b,d1:80,d2:65},right=side==='derecha';
  const edge=right?8:10,lo=right?a:1-b,hi=right?b:1-a;
  for(const order of ['FM','MF']){
   const fm=order==='FM';
   function first(extend=true){
    fresh();open(cut(order[0],q,extend))
   }
   const second=()=>cut(order[1],q);
   const mold=()=>scene.find(p=>p.label==='Manga raglán x2');
   const panel=()=>scene.find(p=>p.name==='Panel de manga');
   const coatEdge=()=>scene[0].nodes.length-1;
   function finish(old){
    const prior=snap(),saved=second();
    check(snap()===prior,'La vista previa modificó la edición');
    check(saved.format==='HilvanDXF7'&&saved.sleeve.marks.length>0,'Falta la identidad guardada');
    open(saved);
    check(scene.length===11&&scene.filter(p=>p.nodes.some(n=>n.r)).length===2,'Paños de la copia');
    const pairs=reviewPattern(reviewDefaults()).rows.map(r=>r.action?.pair).filter(p=>p?.generated);
    check(pairs.length===15&&pairs.filter(p=>p.equal).every(p=>Math.abs(p.a-p.b)*mm<.003),'Relaciones del recorte');
    const after=snap();open(saveState());check(snap()===after,'Cambió al reabrir');
    revert(false);check(snap()===prior,'Deshacer desde el archivo perdió marcas');
    revert(true);check(snap()===after,'Rehacer cambió el recorte');
    if(old)check(old(saved.sleeve.marks),'Marca en el paño o posición incorrectos');
    transported++;
    return saved
   }
   for(const t of [.10,.22,.42,.77,.90]){
    first();
    if(!fm&&!(t>lo&&t<hi)){
     // En la manga ya separada el parámetro es local a su panel.
     insert(panel(),0,[t]);finish(m=>m[0].target.name==='Panel de manga'&&Math.abs(m[0].target.t-t)<1e-9)
    }else if(!fm){
     const local=(t-lo)/(hi-lo);
     insert(panel(),0,[local]);finish(m=>m[0].target.name==='Panel de manga'&&Math.abs(m[0].target.t-local)<1e-9)
    }else{
     insert(mold(),edge,[t]);
     const [start,end]=t<lo?[0,lo]:t>hi?[hi,1]:[lo,hi];
     finish(m=>(m[0].target.name==='Panel de manga')===(lo<t&&t<hi)&&
      Math.abs(m[0].target.t-(t-start)/(end-start))<1e-9);
     orientation++
    }
   }
   first();
   const paño=fm?scene[1]:scene[0],k=fm?0:coatEdge();
   insert(paño,k,[.5]);finish();
   for(const backward of [false,true]){
    first();
    const p=fm?mold():panel(),j=fm?edge:0;
    const values=[.20,.42,.68].map(t=>fm?lo+(hi-lo)*t:t);
    insert(p,j,values);
    const other=scene.find(p=>p.label==='Cuello alto');
    const e={name:p.name,start:j+1,via:j+2,end:j+3,backward};
    const name='Vía en el panel';
    walkBook=checkedWalkBook([{name,edges:[e,{name:other.name,start:0,via:1,end:2}]}],pattern.parts,ops);
    const prior=lengths(e);
    finish();const pair=walkBook.find(p=>p.name===name);
    check(pair&&pair.edges[0].name==='Panel de manga'&&!!pair.edges[0].backward===backward,'Se perdió el par nombrado');
    compare(prior,lengths(pair.edges[0]));named++
   }
   for(const backward of [false,true]){
    first();
    const p=fm?mold():scene[0],j=fm?edge:coatEdge();
    insert(p,j,[.42]);
    const other=scene.find(p=>p.label==='Cuello alto');
    const e={name:p.name,start:j,via:j+1,end:fm?j+2:0,backward};
    const name='Vía entre paños';
    walkBook=checkedWalkBook([{name,edges:[e,{name:other.name,start:0,end:2}]}],pattern.parts,ops);
    const prior=lengths(e);
    finish();
    const report=pattern.multiWalks.find(p=>p.name===name);
    check(report&&report.edges[0].filter(e=>e.via).length===1,'Falta la vía del informe');
    const blocks=[0,0];let i=0;
    for(const item of report.edges[0]){
     blocks[i]+=walkLength(select(item.name).nodes,item.start,item.end)*mm;
     if(item.via)i++
    }
    compare(prior,blocks);reported++
   }
   for(const change of [
    ()=>opFor((fm?mold():panel()).name,['p',0,3/mm,0]),
    ()=>{const p=fm?mold():panel();const j=fm?edge:p.nodes.findIndex(n=>n.r);if(fm)opFor(p.name,['bend',j,0,0]);opFor(p.name,['r',j,3/mm,0])},
    ()=>{const p=fm?mold():panel();insert(p,fm?edge:p.nodes.findIndex(n=>n.r),[fm?lo:.5])},
    ...(fm?[()=>insert(mold(),edge,[hi]),()=>insert(mold(),edge,[lo+.0001])]:[])
   ]){
    first();change();draw();
    const prior=snap(),history=before.length;
    let error;try{second()}catch(e){error=e}
    check(error&&snap()===prior&&before.length===history,'Se aceptó un cambio incompatible');blocked++
   }
   // Sin continuación del panel y con traslación además de la marca.
   fresh();open(cut(order[0],q,false));
   const p=fm?mold():scene[0],j=fm?edge:coatEdge();
   opFor(p.name,['all',0,3/mm,1/mm]);
   insert(p,j,[.42]);const prior=snap(),noPanel=cut(order[1],q,false);
   open(noPanel);check(noPanel.format==='HilvanDXF7'&&scene.length===10,'Delantero solo');
   revert(false);check(snap()===prior,'Historial de delantero solo');
   if(!fixture)fixture=noPanel;
  }
 }
 open(fixture);const intact=snap();
 for(const mutate of [
  d=>{d.mm*=2},d=>{d.sleeve.origin.mm*=2},d=>{d.sleeve.version=2},
  d=>{d.sleeve.marks[0].revision=2},d=>{d.sleeve.marks[0].target.t=.05},
  d=>{d.sleeve.marks[0].target.backward=true},d=>{d.sleeve.marks.push(d.sleeve.marks[0])},
  d=>{d.sleeve.origin.ops[d.sleeve.marks[0].source.name].pop()}
 ]){
  const invalid=copy(fixture);mutate(invalid);
  let rejected=false;try{open(invalid)}catch{rejected=true}
  check(rejected&&snap()===intact,'Archivo incompatible reemplazó la edición')
 }
 return {transported,blocked,named,reported,orientation,fixture,vector:vectorExport(scene)}
}

(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href);
  const {fixture,vector,...counts}=await page.evaluate(matrix);
  assert.deepEqual(counts,{transported:120,blocked:48,named:24,reported:24,orientation:30});
  await page.reload();
  await page.locator('#load').setInputFiles({name:'marcas.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
  await page.waitForFunction(()=>pattern?.sleeve?.format==='HilvanDXF7');
  assert.equal(await page.evaluate(()=>vectorExport(scene)),vector);
  await page.evaluate(()=>revert(false));
  assert.equal(await page.evaluate(()=>JSON.stringify(saveState())),JSON.stringify(fixture.sleeve.origin));
  await page.evaluate(()=>revert(true));
  assert.equal(await page.evaluate(()=>vectorExport(scene)),vector);
  await page.evaluate(()=>revert(false));
  await page.locator('#reviewOpen').click();
  const review=page.locator('#sleeveReview');
  if(!await review.evaluate(el=>el.open))await review.locator('summary').first().click();
  const {side,a,b,d1,d2}=fixture.sleeve.request;
  await page.locator('#sleeveSide').selectOption(side);
  for(const [field,value] of [['sleeveStart',a*100],['sleeveEnd',b*100],['sleeveDepthA',d1],['sleeveDepthB',d2]])
   await page.locator('#'+field).fill(String(value));
  await page.locator('#sleevePreview').click();
  assert.match(await page.locator('#sleeveStatus').innerText(),/Marcas trasladadas a la copia: 1/);
  await page.locator('#sleevePanel').click();
  await page.locator('#sleeveApply').click();
  assert.equal(await page.evaluate(()=>vectorExport(scene)),vector);
  assert.deepEqual(errors,[]);
  console.log('OK',browser.version(),counts,'12 delanteros solos, 8 archivos rechazados, carga, deshacer y vista previa en la mesa');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
