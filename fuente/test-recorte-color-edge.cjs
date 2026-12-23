// SPDX-License-Identifier: MPL-2.0
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1350,height:900}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(/^https?:/,r=>{errors.push(r.request().url());return r.abort()});
  page.setDefaultTimeout(8000);
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href);
  const stats=await page.evaluate(()=>{
   const check=(ok,message)=>{if(!ok)throw Error(message)};
   const rectangle={name:'A',label:'Paño',closed:true,nodes:[[10,15],[210,15],[210,315],[10,315]].map(p=>({p}))};
   const calc=(spec,src=rectangle)=>photoDesign.colorPlan([src],{target:'A',mode:'band',start:25,end:50,tilt:0,bend:0,...spec},2);
   const original=JSON.stringify(rectangle),plan=calc({});
   check(plan.items.length===3&&plan.joins.every(j=>j.mm===400),'franja y escala');
   check(calc({mode:'both',tilt:5,bend:3}).joins.every(j=>j.mm>600),'dos uniones curvas');
   check(calc({mode:'right',tilt:130,bend:3}).items.length===2,'hombro');
   check(JSON.stringify(rectangle)===original,'original alterado');
   // Los pares sólo pueden trasladarse si se conserva el borde completo.
   const source={name:'Recorrido.dxf',text:drawDxf([{...rectangle,layer:'1',group:1,
    nodes:[[0,0],[100,0],[200,0],[200,300],[0,300]].map(p=>({p}))}],1)};
   check(openPattern(source),'abrir recorrido');
   const target=scene[0].name;
   const panel=()=>photoDesign.colorPlan(currentShapes(),{target,mode:'bottom',start:50,tilt:0,bend:0},mm);
   const path={name:target,start:0,end:2,via:1,backward:true};
   const bottom={name:target,start:3,end:4};
   restoreWalks([path,bottom]);resetWalkBook([{name:'Panel de foto 1',edges:[path,bottom]}]);
   const savedBefore=JSON.stringify(saveState());
   const checked=pieceKit.checkTransform(panel());
   check(JSON.stringify(saveState())===savedBefore&&checked.mapped,'simulación independiente');
   pieceKit.transform(panel());
   check(walks[0].name!==walks[1].name&&walks[0].backward&&walks[0].via!==undefined,'vía y sentido');
   check(walkBook.length===2&&walkBook[1].name==='Panel de foto 2','evitar nombres repetidos');
   check(walks.every(e=>Math.abs(walkLength(scene.find(p=>p.name===e.name).nodes,e.start,e.end)*mm-200)<.001),'largo después de separar');
   const afterCut=JSON.stringify(saveState());
   revert(false);check(JSON.stringify(saveState())===savedBefore,'deshacer traslado');
   revert(true);check(JSON.stringify(saveState())===afterCut,'rehacer traslado');
   const savedPanel=JSON.parse(afterCut);confirmProject();openPattern(source,savedPanel.layer,savedPanel);
   check(JSON.stringify(saveState())===afterCut,'reapertura del recorrido');
   // Separar de nuevo un paño debe conservar ambos pares anteriores.
   const again=photoDesign.colorPlan(currentShapes(),{target:walks[0].name,mode:'bottom',start:50,tilt:0,bend:3},mm);
   pieceKit.transform(again);
   const three=JSON.stringify(saveState());
   check(scene.length===3&&walkBook.length===3&&walks[0].via!==undefined,'tres paños y vía');
   const lengths=()=>walkBook.map(pair=>pair.edges.map(edge=>{
    const part=scene.find(p=>p.name===edge.name);
    return walkLength(part.nodes,edge.start,edge.end)*mm
   }));
   const sizes=lengths();
   check(sizes.slice(0,2).flat().every(n=>Math.abs(n-200)<.001),'largo de los pares anteriores');
   check(sizes[2][0]>200&&Math.abs(sizes[2][0]-sizes[2][1])<.001,'tercera unión curva');
   revert(false);check(JSON.stringify(saveState())===afterCut,'deshacer segundo recorte');
   revert(true);check(JSON.stringify(saveState())===three,'rehacer segundo recorte');
   confirmProject();check(openPattern(source,savedPanel.layer,JSON.parse(three)),'abrir tres paños');
   check(JSON.stringify(saveState())===three&&JSON.stringify(lengths())===JSON.stringify(sizes),'restaurar tres pares');
   confirmProject();openPattern(source);restoreWalks([{name:target,start:2,end:3},null]);
   const kept=JSON.stringify(saveState());
   let blocked=false;
   try{pieceKit.transform(panel())}catch(error){blocked=/atraviesa el recorte/.test(error.message)}
   check(blocked&&kept===JSON.stringify(saveState()),'bloquear un borde separado entre dos paños');
   restoreWalks([null,null]);
   const around={name:target,start:1,end:3,via:2,backward:true};
   resetWalkBook([{name:'Vuelta',edges:[around,bottom]}]);
   const initial=JSON.stringify(saveState());
   check(pieceKit.checkTransform(panel()).divided===1&&JSON.stringify(saveState())===initial,'propuesta por tramos');
   pieceKit.transform(panel());
   const separated=JSON.stringify(saveState());
   const verifyRuns=()=>{
    const [pair]=params.pieceSet.multiWalks,[a,b]=pair.edges;
    check(pair.name==='Vuelta'&&a.length===3&&a.every(e=>e.backward)&&a[1].via,'orden inverso y vía');
    const length=side=>side.reduce((s,e)=>s+walkLength(scene.find(p=>p.name===e.name).nodes,e.start,e.end)*mm,0);
    check(Math.abs(length(a)-400)<.001&&Math.abs(length(b)-200)<.001,'suma de los paños');
    tramos.open();
    check(!$('multiReview').hidden&&$('multiList').textContent.includes('Vuelta'),'informe visible')
    check($('multiList').textContent.includes('A − B · 200'),'diferencia intencional')
   };
   verifyRuns();revert(false);check(JSON.stringify(saveState())===initial,'deshacer informe');revert(true);verifyRuns();
   const stored=JSON.parse(separated);confirmProject();
   check(openPattern(source,stored.layer,stored)&&JSON.stringify(saveState())===separated,'reabrir informe');
   verifyRuns();
   stored.pieceSet.multiWalks[0].edges[0][0].name=target;
   let invalid=false;
   try{openPattern(source,stored.layer,stored)}catch{invalid=true}
   check(invalid&&JSON.stringify(saveState())===separated,'bloquear referencia al contorno quitado');
   const linkedPanel=params.pieceSet.multiWalks[0].edges[0][0].name;
   const recut=photoDesign.colorPlan(currentShapes(),{target:linkedPanel,mode:'top',start:50,tilt:0,bend:2},mm);
   check(pieceKit.checkTransform(recut).continued===1&&JSON.stringify(saveState())===separated,'aviso del segundo recorte');
   pieceKit.transform(recut);
   const threeRuns=JSON.stringify(saveState());
   const verifyThree=()=>{
    const [a,b]=params.pieceSet.multiWalks[0].edges;
    check(a.length===4&&a[2].via&&a.every(e=>e.backward)&&new Set(a.map(e=>e.name)).size===3,'vía tras dos recortes');
    const sum=side=>side.reduce((s,e)=>s+walkLength(scene.find(p=>p.name===e.name).nodes,e.start,e.end)*mm,0);
    check(Math.abs(sum(a)-400)<.001&&Math.abs(sum(b)-200)<.001,'largo tras dos recortes')
   };
   verifyThree();revert(false);check(JSON.stringify(saveState())===separated,'deshacer tres paños');
   revert(true);verifyThree();confirmProject();
   check(openPattern(source,stored.layer,JSON.parse(threeRuns))&&JSON.stringify(saveState())===threeRuns,'tres paños reabiertos');
   verifyThree();
   confirmProject();openPattern(source);
   resetWalkBook(Array.from({length:pairLimit},(_,i)=>({name:'Par '+i,edges:[path,bottom]})));
   const full=JSON.stringify(saveState());
   blocked=false;
   try{pieceKit.transform(panel())}catch(error){blocked=/espacio para guardar/.test(error.message)}
   check(blocked&&full===JSON.stringify(saveState()),'conservar el límite del libro de pares');
   const reject=fn=>{let blocked=false;try{fn()}catch{blocked=true}check(blocked,'se esperaba un bloqueo')};
   for(const spec of [{start:50,end:15},{start:0},{bend:NaN},{tilt:400},{mode:'both',start:60}])reject(()=>calc(spec));
   reject(()=>calc({mode:'top',start:50},{...rectangle,nodes:[[0,0],[100,0],[100,100],[70,100],[70,20],[30,20],[30,100],[0,100]].map(p=>({p}))}));
   const signals=(kind)=>{
    const w=240,h=280,rgba=new Uint8ClampedArray(4*w*h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     const inside=x>=30&&x<210&&y>=20&&y<260;
     const line=Math.round(108+(x-120)*.21);
     const v=!inside?250:kind==='diagonal'&&Math.abs(y-line)<=1?48:kind==='textura'&&y>135?88+15*((x+y)%2?1:-1):88;
     rgba.set([v,v,v,255],4*(y*w+x))
    }
    return photoDesign.inspect(rgba,w,h,'recortes').lines
   };
   check(!signals('liso').length,'liso');
   check(signals('diagonal').some(t=>t.axis==='H'&&t.b>t.a),'costura diagonal');
   check(signals('textura').some(t=>t.axis==='H'&&t.hint==='textura'),'cambio de textura');
   let tested=0;
   for(const entry of catalogEntries){
    confirmProject();openPreset(entry);
    const baseline=JSON.stringify(saveState()),parts=currentShapes().filter(p=>p.closed&&!p.localPocket);
    const main=parts.sort((a,b)=>reviewOutline(b.nodes).area-reviewOutline(a.nodes).area)[0];
    let proposal;
    for(const start of [52,65,43,77,31]){
     try{
      const plan=photoDesign.colorPlan(parts,{target:main.name,mode:'bottom',start,tilt:3,bend:2},mm);
      const preview=pieceKit.checkTransform(plan);
      check(preview.pairs.length===1&&preview.pairs[0].edges.length===2,'par nuevo');
      proposal=plan;break
     }catch{}
    }
    check(proposal?.items.length===2&&proposal.joins[0].mm>0,entry.name);
    check(baseline===JSON.stringify(saveState()),'edición alterada · '+entry.name);
    tested++
   }
   return tested
  });
  console.log('OK · recorte inclinado y curvo sobre '+stats+' bases, franja, laterales, escala y bloqueos');
  const click=id=>page.locator('#'+id).click();
  const state=()=>page.evaluate(()=>JSON.stringify(saveState()));
  async function prepare(name,kind){
   await page.evaluate(async([name,kind])=>{
    confirmProject();
    if(name)openPreset(catalogEntries.find(e=>e.name===name));
    else{
     const part={name:'Cuerpo',label:'Cuerpo',layer:'0',closed:true,
      nodes:[[100,0],[300,0],[380,200],[370,540],[30,540],[20,200]].map(p=>({p}))};
     openPattern({name:'Molde.dxf',text:drawDxf([part],1)})
    }
    const c=document.createElement('canvas');c.width=240;c.height=260;
    const g=c.getContext('2d'),rect=(color,...bounds)=>{g.fillStyle=color;g.fillRect(...bounds)};
    rect('#eee',0,0,240,260);rect('#334477',46,18,148,222);
    if(kind==='sport'){
     for(const x of [12,194]){rect('#334477',x,48,34,182);rect('#901322',x,133,34,97)}
     for(const x of [62,160])rect('#ffcc11',x,22,18,50)
    }else if(kind==='stripe'||kind==='trim'){
     rect('#ffcc11',46,144,148,28);
     if(kind==='trim')rect('#902233',46,212,148,28)
    }
    else if(kind==='side')for(const x of [46,179])rect('#ffcc11',x,18,15,220);
    displayPhoto(c.toDataURL());await $('picture').decode()
   },[name,kind])
  }
  const probe=label=>page.getByRole('button',{name:'Probar recorte · '+label,exact:true}).click();
  await prepare('Campera de entrenamiento','sport');
  const first=await state();
  await click('reviewOpen');await probe('Mangas');await click('panelCutConfirm');
  assert(await page.isEnabled('#panelCutApply'));
  await page.fill('#panelCutStart','77');assert(await page.isDisabled('#panelCutApply'));
  await click('panelCutCancel');assert(await page.isVisible('#reviewDialog'));assert.equal(first,await state());
  await click('reviewClose');
  let restoredCount=0,splitCount=0;
  for(const [name,kind,label,n,part] of [['Campera de entrenamiento','sport','Mangas',2,/Manga/],
   ['Campera de entrenamiento','sport','Hombros',2,/Delantero/],['Remera de equipo','sport','Hombros',3,/Delantero/],
   ['Buzo de entrenamiento','stripe','Franja horizontal',3,/Delantero/],['Jean recto','side','Laterales',2,/Delantero/],
   ['Minifalda','stripe','Franja horizontal',3,/Delantero/]]){
   await prepare(name,kind);
   if(name==='Minifalda')await page.setViewportSize({width:360,height:780});
   const before=await state();
   const seamReport=()=>page.evaluate(()=>reviewPattern(reviewDefaults()).rows.flatMap(row=>{
    const pair=row.action?.pair;
    return pair?.catalog?[{title:pair.title,a:pair.a*mm,b:pair.b*mm,base:pair.base*mm,
     count:pair.A.length+pair.B.length,divided:!!pair.divided}]:[]
   }));
   const priorSeams=await seamReport();
   await click('reviewOpen');await probe(label);
   assert.match(await page.locator('#panelCutPiece option:checked').innerText(),part);
   const notes=await page.innerText('#panelCutNotes');
   assert(notes.includes(n+' paños'),name+' · '+label+' · '+notes);
   await click('panelCutSeparate');
   assert.equal(await page.locator('#panelCutPreview path').count(),n);
   assert(await page.evaluate(()=>$('panelCutDialog').scrollWidth<=$('panelCutDialog').clientWidth+1));
   assert.equal(before,await state());
   await click('panelCutConfirm');await click('panelCutApply');
   const result=JSON.parse(await state());
   const sketch=await page.evaluate(()=>{
    const m=productModel(),p=productProfile(m,m.kind);
    const svg=productArt(p,'#112233','technical');
    return [!!p.s,svg.includes('data-panel-seam'),!svg.includes('NaN')]
   });
   assert.deepEqual(sketch,[true,true,true],name+' · reconstrucción del boceto');
   assert.equal(result.format,'HilvanDXF9');
   assert.equal(result.pieceSet.added.length,n);assert.equal(result.pieceSet.removed.length,1);
   assert.equal(result.walkBook.length,n-1);
   const currentSeams=await seamReport();
   assert.equal(currentSeams.length,priorSeams.length,name+' · cantidad de uniones');
   for(const [i,pair] of currentSeams.entries()){
    const prev=priorSeams[i];
    assert.equal(pair.title,prev.title);
    assert.equal(pair.base,prev.base);
    assert(Math.abs(pair.a-prev.a)<.001&&Math.abs(pair.b-prev.b)<.001,name+' · '+pair.title);
    if(pair.divided)restoredCount++;
    if(pair.count>prev.count)splitCount++
   }
   assert(await page.evaluate(()=>{
    const shapes=currentShapes();
    return walkBook.every(({edges})=>{
     const paths=edges.map(e=>{
      const nodes=shapes.find(p=>p.name===e.name).nodes;
      const ps=Array.from({length:1+walkSteps(nodes,e.start,e.end)},(_,j)=>nodes[(e.start+j)%nodes.length].p);
      if(e.backward)ps.reverse();
      return ps.map(p=>minus(p,ps[0]))
     });
     return edges[0].name!==edges[1].name&&!!edges[0].backward!==!!edges[1].backward&&
      paths[0].length===paths[1].length&&paths[0].every((p,i)=>dist(p,paths[1][i])*mm<.001)
    })
   }),name+' · correspondencia de recorridos');
   await page.evaluate(()=>revert(false));assert.equal(before,await state());
   const ok=await page.evaluate(()=>{
    revert(true);const saved=JSON.parse(JSON.stringify(saveState())),drawing=vectorExport(currentShapes()),scale=mm;
    const art=()=>{const m=productModel();return productArt(productProfile(m,m.kind),'#445566','cloth')};
    const svg=art(),dxf=drawDxf(currentShapes(),mm);
    confirmProject();
    return openPattern(saved.source,saved.layer,saved)&&drawing===vectorExport(currentShapes())&&
     JSON.stringify(walkBook)===JSON.stringify(saved.walkBook)&&scale===mm&&svg===art()&&dxf===drawDxf(currentShapes(),mm)&&!(/NaN|Infinity/.test(dxf))
   });
   assert(ok,name+' · reapertura');
   assert.deepEqual(await seamReport(),currentSeams)
   if(name==='Buzo de entrenamiento'){
    for(const pos of [0,2]){
     const firstCut=await state();
     const report=await page.evaluate(pos=>{
      const item=params.pieceSet.added[pos],part=scene.find(p=>p.kitId===item.id);
      if(pos===0)ops[part.name]=[];
      if(pos===2){
       remember(lastSnap());opFor(part.name,['all',0,12/mm,-8/mm]);opFor(part.name,['all',0,-3/mm,6/mm]);draw()
      }
      const spec={target:part.name,mode:'bottom',start:55,end:0,tilt:0,bend:2,key:'end',color:'#336677'};
      const plan=photoDesign.colorPlan(currentShapes(),spec,mm);
      plan.photoPanel=spec;
      const original=JSON.stringify(saveState());
      if(pos===2){
       const other=pattern.parts.find(p=>p.kitId&&p.name!==part.name),group=other.group;
       let rejected=false;
       try{other.group=part.group;pieceKit.checkTransform(plan)}
       catch(e){rejected=/misma inserción/.test(e.message)}
       finally{other.group=group}
       if(!rejected)throw Error('Se perdería parte del traslado compartido')
      }
      pieceKit.checkTransform(plan);
      if(original!==JSON.stringify(saveState()))throw Error('La propuesta cambió la edición');
      pieceKit.transform(plan);
      if(ops[part.name])throw Error('Quedó un traslado de una pieza retirada');
      const saved=copy(saveState()),art=()=>{const m=productModel();return productArt(productProfile(m,m.kind),'#445566','cloth')};
      const svg=art(),panel=verifiedColorPanels(pattern.parts)[0];
      if(!panel||panel.members.length!==4||panel.plan.joins.length!==3||!svg.includes('#336677'))throw Error('Falta el recorte nuevo');
      const current=pattern;
      for(const patch of [{first:1},{parent:99999},{color:'url(#otro)'},{start:NaN}]){
       const bad=copy(saved);
       Object.assign(bad.pieceSet.added.find(a=>a.photoPanel).photoPanel.steps[0],patch);
       let blocked=false;
       try{openPattern(bad.source,bad.layer,bad)}catch{blocked=true}
       if(!blocked||pattern!==current)throw Error('Se debe rechazar la cadena inválida')
      }
      revert(false);
      if(JSON.stringify(saveState())!==original)throw Error('No se recuperó el primer recorte');
      revert(true);confirmProject();
      if(!openPattern(saved.source,saved.layer,saved)||art()!==svg||JSON.stringify(saveState())!==JSON.stringify(saved))throw Error('Reapertura de la cadena');
      return panel.spec.steps[0].parent
     },pos);
     assert.equal(report,result.pieceSet.added[pos].id);
     const rerun=await seamReport();
     assert.equal(rerun.length,priorSeams.length);
     assert(rerun.every((pair,i)=>pair.title===priorSeams[i].title&&Math.abs(pair.a-priorSeams[i].a)<.001&&Math.abs(pair.b-priorSeams[i].b)<.001));
     await page.evaluate(text=>{const s=JSON.parse(text);confirmProject();openPattern(s.source,s.layer,s)},firstCut)
    }
    assert(await page.evaluate(()=>{
     const part=scene.find(p=>p.kitId),spec={target:part.name,mode:'bottom',start:55,end:0,tilt:0,bend:0,key:'end',color:'#336677'};
     const plan=photoDesign.colorPlan(currentShapes(),spec,mm);
     plan.photoPanel=spec;
     remember(lastSnap());opFor(part.name,['p',0,1/mm,0]);draw();
     const original=JSON.stringify(saveState());
     try{pieceKit.transform(plan);return false}
     catch(e){return /retoques de puntos/.test(e.message)&&original===JSON.stringify(saveState())}
    }),'Conservar los retoques individuales sin aplicar el recorte')
   }
  }
  assert(restoredCount&&splitCount,'Faltan uniones completas y divididas');
  console.log('OK relaciones de catálogo trasladadas',restoredCount,'con más tramos',splitCount);
  await prepare('Buzo de entrenamiento','trim');
  await click('reviewOpen');await probe('Franja horizontal');
  await click('panelCutConfirm');await click('panelCutApply');
  for(const step of [2,3]){
   const prior=await state();
   const name=await page.evaluate(()=>scene.filter(p=>p.kitId).sort((a,b)=>b.kitId-a.kitId)[0].name);
   await click('reviewOpen');
   const action=step===2?'Probar recorte':'Aplicar a otra pieza';
   await page.getByRole('button',{name:action+' · Terminación',exact:true}).click();
   await page.selectOption('#panelCutPiece',name);
   await page.selectOption('#panelCutMode','bottom');
   await page.fill('#panelCutStart','55');
   await page.fill('#panelCutBend','2');
   const note=await page.innerText('#panelCutNotes');
   assert(note.includes('Recorte '+step+' de la misma pieza.'),note);
   await click('panelCutConfirm');
   assert.equal(await state(),prior);
   await click('panelCutApply');
   const saved=await state();
   assert.equal(JSON.parse(saved).pieceSet.added.find(a=>a.photoPanel).photoPanel.steps.length,step-1);
   assert.equal(await page.evaluate(()=>{
    const s=copy(saveState());confirmProject();openPattern(s.source,s.layer,s);
    return verifiedColorPanels(pattern.parts)[0]?.members.length
   }),step+2);
   assert.equal(saved,await state())
  }
  assert(await page.evaluate(()=>{
   const original=JSON.stringify(saveState()),before=pattern;
   const bad=JSON.parse(original),steps=bad.pieceSet.added.find(a=>a.photoPanel).photoPanel.steps;
   steps[1].parent=steps[0].parent;
   try{openPattern(bad.source,bad.layer,bad);return false}
   catch{return pattern===before&&JSON.stringify(saveState())===original}
  }),'No se puede dividir dos veces el mismo paño retirado');
  await prepare('Campera de entrenamiento','sport');
  for(const label of ['Mangas','Hombros']){
   await click('reviewOpen');await probe(label);
   await click('panelCutConfirm');await click('panelCutApply')
  }
  assert(await page.evaluate(()=>{
   const saved=JSON.parse(JSON.stringify(saveState()));
   confirmProject();
   if(!openPattern(saved.source,saved.layer,saved))return false;
   const m=productModel(),p=productProfile(m,m.kind);
   const front=p.front,b=box(points(front.nodes));
   const end=front.appliedPanel.joins[0].seam.at(-1)[1];
   return m.parts.filter(p=>p.appliedPanel).length===2&&p.sleeve==='long'&&end<b.y+.4*b.h
  }),'reapertura de hombro y manga larga en la misma copia');
  await prepare(null,'stripe');await click('reviewOpen');await probe('Franja horizontal');
  await click('panelCutConfirm');await click('panelCutApply');
  assert(await page.evaluate(()=>{
   const s=JSON.parse(JSON.stringify(saveState())),prior=pattern;
   const rec=preparePattern({name:'vuelta.dxf',text:drawDxf(currentShapes(),mm)});
   if(rec.parts.filter(p=>p.closed).length!==3)return false;
   for(const patch of [{color:'url(#otro)'},{mode:'otro'},{target:'otro'},{key:'otro'},{start:-1}]){
    const invalid=JSON.parse(JSON.stringify(s));
    Object.assign(invalid.pieceSet.added[0].photoPanel,patch);
    try{openPattern(invalid.source,invalid.layer,invalid);return false}catch{if(pattern!==prior)return false}
   }
   return true
  }),'DXF de una capa y rechazo de datos de recorte inválidos');
  await prepare('Remera de equipo','plain');await click('reviewOpen');assert(await page.isHidden('#reviewColors'));
  await click('reviewClose');
  const base=await state();
  await page.evaluate(()=>referenceDetails({panels:readPhotoPanels([['delantero','H',35,45,3,'costura']])}));
  await click('reviewOpen');
  assert.match(await page.innerText('#colorProposals'),/ChatGPT · costura/);
  await page.locator('#colorProposals button').first().click();
  assert.equal(await page.inputValue('#panelCutTilt'),'-10');
  assert.equal(await page.inputValue('#panelCutBend'),'3');
  assert.equal(base,await state());
  await click('panelCutConfirm');await click('panelCutApply');
  assert.equal(JSON.parse(await state()).pieceSet.added[0].photoPanel.key,'seam');
  await page.evaluate(()=>{revert(false);const pic=currentPhoto;displayPhoto('');displayPhoto(pic);return $('picture').decode()});
  await click('reviewOpen');assert(await page.isHidden('#reviewColors'));
  const src=await page.evaluate(()=>currentPhoto);
  for(const catalog of [false,true]){
   await page.reload();
   await page.evaluate(async([src,catalog])=>{
    reference(src);await $('picture').decode();toggleReading(true);
    $('garment').value=catalog?'Campera':autoTarget;$('lotPrompt').checked=catalog;updateGarment()
   },[src,catalog]);
   const reading={prenda:'Campera',visible:true,toma:'puesta',rasgos:'Manga larga con recorte.',dudas:null,
    ajustes:null,proporcion:null,detalles:['Cierre','Cuello bajo'],manga:'larga',
    paneles:[['manga','H',63,53,3,'costura'],['delantero','H',31,31,-3,'textura']]};
   if(catalog)reading.base='Campera de entrenamiento';
   await page.fill('#answer',JSON.stringify(reading));
   if(!catalog)await page.selectOption('#visualBase',{label:'Campera de entrenamiento'});
   await click('apply');await click('reviewOpen');
   const rows=page.locator('#colorProposals>div');
   assert.equal(await rows.count(),2);
   await rows.nth(1).locator('button').click();
   // La mitad de la curva tiene un cuarto de su desvío.
   assert.equal(await page.inputValue('#panelCutStart'),'28');
   assert.equal(await page.inputValue('#panelCutBend'),'-0.7');
   await click('panelCutConfirm');await click('panelCutApply');
   assert.equal(JSON.parse(await state()).pieceSet.added[0].photoPanel.key,'seam')
  }
  await page.reload();
  await page.evaluate(async src=>{
   reference(src);await $('picture').decode();toggleReading(true);
   $('garment').value=autoTarget;updateGarment()
  },src);
  const zip={version:'HilvanVisual1',prenda:'Campera',visible:true,toma:'plana',espalda:null,
   manga:'larga',rasgos:'Cierre delantero entero, manga raglán larga y cuello bajo.',
   detalles:['Cierre','Raglán','Cuello bajo','Bolsillo','Puño','Banda de cintura'],proporcion:.52};
  const readZip=async patch=>page.evaluate(reading=>{
   $('answer').value=JSON.stringify(reading);$('answer').oninput();
   return $('error').textContent
  },{...zip,...patch});
  assert.match(await readZip({rasgos:'Cierre delantero entero y frente cerrado.'}),/Frente cerrado y Cierre/);
  assert.match(await readZip({detalles:[...zip.detalles,'Frente cerrado']}),/Frente cerrado y Cierre/);
  assert.equal(await readZip({}),'');
  assert.match(await page.innerText('#summary'),/tres anchos relativos/);
  const options=page.locator('#matches button');
  assert.match(await options.first().innerText(),/6 de 6/);
  assert(!(await options.allInnerTexts()).some(s=>/capucha|cuello alto/i.test(s)));
  assert(await page.isDisabled('#apply'));
  assert(!await page.evaluate(()=>!!pattern));
  assert(await page.evaluate(zip=>{
   const query=visualQuery('Campera',{...zip,manga:null,silueta:[47,50,45]});
   const make=(ratio,widths)=>({family:query.family,tags:query.tags,sleeve:'long',silhouette:{ratio,widths}});
   const close=make(.52,[.94,1,.9]),wide=make(.52,[.7,1,.9]),long=make(.35,[.94,1,.9]);
   const profiles=[wide,long,close],comparison=compareReachableJackets(profiles,query,catalogProposal);
   return !comparison.winner&&photoShortlist(profiles,query,comparison)[0].profile===close
  },zip),'orden por anchos normalizados y proporción sin forzar una propuesta');
  assert.equal(await readZip({rasgos:'Cremallera delantera entera.',proporcion:.78,silueta:[94,100,90]}),'');
  assert.match(await page.innerText('#summary'),/Perfil de la copia.*94 \/ 100 \/ 90/);
  const expected=await page.evaluate(()=>{
   const {entry,query,changes}=review().answer;
   const profile=catalogProfile(entry,query.family);
   if(pattern||!profile.tags.includes('Cuello bajo')||!profile.tags.includes('Raglán'))return null;
   if(shapeError(projectedCatalog(profile,changes),query)>=shapeError(profile.silhouette,query))return null;
   return changes
  });
  assert(expected&&Object.keys(expected).length);
  await click('apply');
  assert.deepEqual(await page.evaluate(()=>mm===pattern.scale&&params.tuning),expected);
  assert.deepEqual(await page.evaluate(()=>{revert(false);return params.tuning}),{});
  assert.deepEqual(await page.evaluate(()=>{revert(true);return params.tuning}),expected);
  console.log('OK · cierre entero, cuello bajo, proporciones y ajuste reversible de campera');
  assert.deepEqual(errors,[]);
  console.log('OK · foto, selección, vista previa, confirmación, móvil, historial, JSON y DXF')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
