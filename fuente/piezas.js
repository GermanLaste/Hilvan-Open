// Plantillas de taller. Las medidas iniciales son ejemplos en mm, sin márgenes.
// En el proyecto se guarda cada contorno antes de los retoques posteriores.
const pieceKit=(()=>{
 const rect='M 0 0 L 100 0 L 100 100 L 0 100';
 const shapes=[
  ['Bolsillos','Bolsillo canguro',400,210,'M 0 60 Q 18 53 22 0 L 78 0 Q 82 53 100 60 L 100 100 L 0 100'],
  ['Bolsillos','Bolsillo canguro corto',344,162,'M 0 55 L 18 0 L 82 0 L 100 55 L 100 100 Q 50 92 0 100'],
  ['Bolsillos','Bolsillo medio canguro',195,218,'M 0 0 L 54 0 Q 65 54 100 63 L 100 100 L 0 100'],
  ['Bolsillos','Bolsillo aplicado',144,170,'M 0 0 L 100 0 L 100 72 Q 100 100 50 100 Q 0 100 0 72'],
  ['Bolsillos','Bolsillo en punta',130,154,'M 0 0 L 100 0 L 100 84 L 50 100 L 0 84'],
  ['Bolsillos','Bolsillo celular',98,175],
  ['Bolsillos','Bolsillo de llaves',106,74],
  ['Bolsillos','Bolsillo cargo',176,195,'M 0 0 L 100 0 L 100 90 L 90 100 L 10 100 L 0 90'],
  ['Bolsillos','Tapa de cargo',180,65,'M 0 0 L 100 0 L 100 80 L 50 100 L 0 80'],
  ['Bolsillos','Fondo de bolsillo',169,235,'M 0 0 L 100 0 L 100 70 Q 93 100 40 100 Q 0 100 0 76'],
  ['Bolsillos','Vista de bolsillo',166,42],
  ['Cuello y capucha','Tira de cuello',470,46],
  ['Cuello y capucha','Cuello alto',525,148],
  ['Cuello y capucha','Cuello polo',420,86,'M 0 0 Q 50 18 100 0 L 94 100 Q 50 77 6 100'],
  ['Cuello y capucha','Pie de cuello',425,36,'M 0 16 Q 50 -5 100 16 L 100 100 Q 50 80 0 100'],
  ['Cuello y capucha','Lateral capucha x2',298,350,'M 3 100 Q -3 54 6 22 C 14 -5 57 -3 76 5 Q 112 14 97 78 L 90 95 Q 41 88 3 100'],
  ['Cuello y capucha','Gajo central capucha',625,82,'M 15 0 Q 0 50 12 100 L 88 100 Q 100 50 85 0'],
  ['Terminaciones','Puño x2',194,110],
  ['Terminaciones','Banda de cintura',994,108],
  ['Terminaciones','Pretina',780,120],
  ['Terminaciones','Puño de tobillo x2',235,108],
  ['Terminaciones','Vivo de sisa',440,32],
  ['Terminaciones','Tapacierre',648,44],
  ['Terminaciones','Vista de cierre',220,48],
  ['Terminaciones','Bretel recto x2',390,38],
  ['Deportiva','Refuerzo de codo',136,173,'M 50 0 Q 100 0 100 48 Q 100 100 50 100 Q 0 100 0 48 Q 0 0 50 0'],
  ['Deportiva','Refuerzo de rodilla',198,220,'M 10 0 L 90 0 Q 108 46 94 92 Q 50 108 6 92 Q -8 46 10 0'],
  ['Deportiva','Refuerzo de entrepierna',92,188,'M 50 0 Q 65 31 100 50 Q 60 70 50 100 Q 40 70 0 50 Q 35 31 50 0'],
  ['Deportiva','Franja lateral',54,875],
  ['Deportiva','Banda bajo busto',702,85],
  ['Deportiva','Pasacordón',250,38],
  ['Deportiva','Parche rectangular',120,80]
 ].map(([category,label,w,h,d=rect])=>{
  const {vertices}=patternPart(label,d);
  return {category,label,w,h,nodes:vertices.map(p=>({p}))}
 });
 const check=(ok,msg='No se pueden recuperar los cambios de piezas.')=>{if(!ok)throw Error(msg)};
 const nameOf=id=>'Detalle '+id;
 const active=(model,p)=>!model.removedParts?.has(p.name);
 function reason(model){
  if(!model)return 'Abrí un molde del catálogo o un DXF para organizar las piezas.';
  if(model.ads)return 'La copia experimental ADS conserva sus piezas originales.';
  if(model.sleeve||jacketPilot.cutPairs(model)?.length||model.multiWalks?.length)return 'La copia dividida conserva las piezas de sus recortes.';
  if(model.layers.length!==1)return 'Para cambiar piezas, usá un DXF de una sola capa.';
  return ''
 }
 function sync(model,kit){
  if(!kit&&!model.removedParts&&!model.parts.some(p=>p.kitId))return;
  model.parts=model.parts.filter(p=>!p.kitId);
  model.removedParts=kit?.removed.length?new Set(kit.removed):null;
  // Sólo se guardan los nombres de los contornos. Al reabrir o deshacer,
  // reconstruir los trazos que quedan sin contorno en su propia inserción.
  if(model.removedParts){
   const empty=new Set(model.parts.filter(p=>p.closed&&!active(model,p)).map(p=>p.group));
   for(const p of model.parts)if(p.closed&&active(model,p))empty.delete(p.group);
   for(const p of model.parts)if(!p.closed&&empty.has(p.group))model.removedParts.add(p.name)
  }
  for(const item of kit?.added||[]){
   const name=nameOf(item.id);
   model.parts.push({name,label:item.label,group:name,kitId:item.id,layer:model.layers[0],closed:true,
    nodes:item.nodes.map((n,edge)=>({...n,edge}))})
  }
 }
 function panelSettings(c){
  check(c&&['bottom','top','left','right','both','band'].includes(c.mode)&&
   typeof c.key==='string'&&Object.hasOwn(colorZoneNames,c.key)&&
   typeof c.color==='string'&&/^#[0-9a-f]{6}$/i.test(c.color)&&
   [c.start,c.end,c.tilt,c.bend].every(Number.isFinite)&&c.start>0&&c.start<100&&
   c.end>=0&&c.end<=100&&Math.abs(c.tilt)<=300&&Math.abs(c.bend)<=35);
  const {mode,start,end,tilt,bend,key,color}=c;
  return {mode,start,end,tilt,bend,key,color}
 }
 function readPanel(c,id,removed){
  check(c&&typeof c.target==='string'&&removed.has(c.target));
  const panel={target:c.target,...panelSettings(c)};
  if(c.steps===undefined&&c.root===undefined)return panel;
  check(Array.isArray(c.steps)&&c.steps.length>0&&c.steps.length<=62);
  const live=new Set();
  let last=0;
  function expand(first,mode){
   check(Number.isSafeInteger(first)&&first>last);
   last=first+(['both','band'].includes(mode)?2:1);
   check(last<=100000);
   for(let k=first;k<=last;k++)live.add(k)
  }
  expand(c.root,c.mode);
  panel.root=c.root;
  panel.steps=c.steps.map(step=>{
   check(step&&live.delete(step.parent));
   const spec=panelSettings(step);
   expand(step.first,spec.mode);
   return {parent:step.parent,first:step.first,...spec}
  });
  check(live.size<=64&&panel.steps.at(-1).first===id);
  return panel
 }
 function validate(model,data){
  check(!reason(model)&&data&&Array.isArray(data.added)&&Array.isArray(data.removed));
  const base=model.parts.filter(p=>!p.kitId);
  const ids=new Set(),removed=new Set(data.removed);
  check(data.added.length<=64&&base.length+data.added.length<=500&&
   removed.size===data.removed.length&&removed.size<=base.length);
  for(const name of removed)check(base.some(p=>p.closed&&!p.localPocket&&p.name===name));
  check(data.added.length||base.some(p=>p.closed&&!removed.has(p.name)));
  let total=base.reduce((n,p)=>n+p.nodes.length,0);
  const validPoint=q=>Array.isArray(q)&&q.length===2&&q.every(v=>Number.isFinite(v)&&Math.abs(v)<=100000);
  const added=data.added.map(item=>{
   check(item&&Number.isSafeInteger(item.id)&&item.id>0&&item.id<=100000&&!ids.has(item.id));
   ids.add(item.id);
   check(typeof item.label==='string'&&item.label.length<=80&&item.label.trim()&&!/[<>\x00-\x1f]/.test(item.label));
   check(Array.isArray(item.nodes)&&item.nodes.length>=3&&item.nodes.length<=maxEditPart);
   total+=item.nodes.length;check(total<=maxEditPoints);
   const nodes=item.nodes.map((n,i,ns)=>{
    check(n&&validPoint(n.p)&&(n.r===undefined||validPoint(n.r))&&(n.l===undefined||validPoint(n.l))&&
     !!n.r===!!ns[(i+1)%ns.length]?.l);
    return {p:n.p,...(n.r?{r:n.r}:{}),...(n.l?{l:n.l}:{})}
   });
   const b=box(nodes.map(n=>n.p));
   check(b.w>0&&b.h>0);
   const result={id:item.id,label:item.label,nodes};
   if(item.photoPanel!==undefined)result.photoPanel=readPanel(item.photoPanel,item.id,removed);
   return result
  });
  const result={added,removed:[...removed]};
  if(data.multiWalks!==undefined){
   const available=base.filter(p=>!removed.has(p.name)&&!p.localPocket);
   const members=added.map(({id,nodes})=>({name:nameOf(id),nodes,closed:true}));
   const reports=tramos.read(data.multiWalks,available.concat(members));
   check(reports.length&&reports.every(p=>p.edges.some(side=>new Set(side.filter(e=>members.some(m=>m.name===e.name)).map(e=>e.name)).size>1)));
   result.multiWalks=reports
  }
  return result
 }
 function restore(model,saved){
  if(saved?.format!=='HilvanDXF9'){check(saved?.pieceSet===undefined);return}
  check(!saved.fit&&!saved.sleeve&&!saved.multiWalks&&['HilvanDXF1','HilvanDXF3','HilvanDXF4'].includes(saved.baseFormat));
  const data=validate(model,saved.pieceSet);
  check(data.added.length||data.removed.length);
  sync(model,data);return data
 }
 function update(){
  photoDesign.update();
  const note=reason(pattern)||(dxfFit?'Usá una copia sin adaptación por foto.':mode==='base'?'Volvé a Edición para cambiar piezas.':'');
  $('pieceActions').hidden=!pattern;
  $('partAdd').disabled=!!note||!(mm>0);
  $('partClone').disabled=!!note;
  $('partDelete').disabled=!!note||scene.length<=1;
  const tip=note||(!mm?'Calibrá la escala para agregar detalles.':'');
  $('pieceActionHint').hidden=!pattern||!tip;
  $('pieceActionHint').textContent=tip
 }
 function saveKit(data){
  if(data.added.length||data.removed.length)params.pieceSet=data;
  else delete params.pieceSet;
  sync(pattern,params.pieceSet)
 }
 const kit=()=>params.pieceSet||{added:[],removed:[]};
 const carriesRun=name=>kit().multiWalks?.some(pair=>pair.edges.some(side=>side.some(e=>e.name===name)));
 // Consolidar el contorno de una pieza libre conserva sus índices actuales,
 // incluso los puntos que se insertaron antes de cambiar las medidas.
 function replaceShape(part,nodes){
  const item=kit().added.find(a=>a.id===part.kitId);
  check(item);
  const current=copy(kit());
  for(const pair of current.multiWalks||[])for(const side of pair.edges)for(const edge of side){
   if(edge.name!==part.name)continue;
   for(const key of ['start','end'])edge[key]=part.nodes.findIndex(n=>n.edge===edge[key])
  }
  const data=validate(pattern,{...current,added:current.added.map(a=>a.id===item.id?{...a,nodes}:a)});
  remember(lastSnap());
  delete ops[part.name];saveKit(data)
 }
 function finish(name,message){
  piece=name;idx=0;handle='p';tool='move';mark=[];walkStart=null;mode='new';
  pattern.panel=null;draw();fitAll();
  pieceMeasures.reveal();$('status').textContent=message;
  $('partsList').querySelector('button.active')?.focus?.({preventScroll:true})
 }
 function canChange(){
  return !!params&&!drag&&mode!=='base'&&!dxfFit&&!reason(pattern)
 }
 function available(){return canChange()}
 function checkTransform({items,replace,photoPanel,joins=[],pieces}){
  check(available()&&mm>0&&pattern.scale===mm,'Revisá la base y la escala antes de transformar.');
  const uses=m=>m&&(replace.includes(m.name)||replace.includes(m.target));
  const previous=kit().multiWalks||[];
  const affected=pair=>pair.edges.some(side=>side.some(uses));
  const recut=previous.filter(affected);
  const linked=walks.some(uses)||walkBook.some(p=>p.edges.some(uses))||recut.length;
  check((!linked||joins.length&&replace.length===1&&pieces?.length===items.length)&&!(params.placements||[]).some(uses),
   'Hay recorridos o marcas en estas piezas. Trabajá en una copia sin ellos.');
  // El recorte se calcula sobre la posición actual. Un traslado puro no
  // cambia las anclas, pero puede pertenecer a toda una inserción de DXF.
  const shifted=replace.filter(name=>ops[name]?.length);
  check(!shifted.length||photoPanel&&shifted.every(name=>ops[name].every(op=>op[0]==='all')),
   'Usá una copia sin retoques de puntos en las piezas a transformar.');
  // Conservar las transformaciones anteriores y sus identificadores.
  const prior=kit(),sources=currentShapes().filter(p=>replace.includes(p.name));
  check(sources.length===replace.length&&sources.every(p=>p.closed&&!p.localPocket),'Revisá la selección de piezas.');
  for(const source of sources)if(shifted.includes(source.name)){
   check(!pattern.parts.some(p=>p.group===source.group&&p.name!==source.name&&active(pattern,p)),
    'El traslado incluye otras piezas de la misma inserción. Deshacé el movimiento antes de recortar.')
  }
  check(!pattern.parts.some(p=>!p.closed&&sources.some(s=>s.group===p.group)),
   'La pieza tiene guías interiores. Se conserva la copia para no dejar trazos sin pieza.');
  let added=prior.added.filter(a=>!sources.some(p=>p.kitId===a.id));
  const removed=prior.removed.concat(sources.filter(p=>!p.kitId).map(p=>p.name));
  const id=1+Math.max(0,...prior.added.map(a=>a.id));
  check(added.length+items.length<=64&&id+items.length<=100001,'Se alcanzó el límite de detalles de la copia.');
  if(photoPanel&&sources[0].kitId){
   const parent=sources[0].kitId;
   const group=verifiedColorPanels(pattern.parts).find(g=>g.members.some(m=>m.kitId===parent));
   if(group){
    const {spec,record}=group;
    const step={parent,first:id,...panelSettings(photoPanel)};
    photoPanel={...spec,root:spec.root||record.id,steps:[...(spec.steps||[]),step]};
    // La cabecera viaja con el primer paño nuevo. Nunca modificar la copia
    // guardada para Deshacer ni el estado usado por la vista previa.
    added=added.map(a=>a===record?{id:a.id,label:a.label,nodes:a.nodes}:a)
   }else photoPanel=null
  }
  const data={...prior,added:added.concat(items.map(({label,nodes},i)=>({id:id+i,label,nodes,...(!i&&photoPanel?{photoPanel}:{})}))),removed};
  let mapped=null,divided=0;
  if(linked){
   const targets=items.map(({nodes},i)=>({name:nameOf(id+i),nodes,closed:true}));
   const raw=pieces.map(({ps})=>({nodes:ps.map(p=>({p}))}));
   const transfer=walkTransfer({parts:targets,scale:mm},sources,raw,items.map(()=>0),mm);
   const move=edge=>uses(edge)?transfer(edge):edge;
   const active=walks.map(move);
   check(active.every((e,i)=>e||!walks[i]),'Un recorrido activo atraviesa el recorte. Usá Agregar par y después Limpiar en Uniones antes de separar.');
   const book=[],split=[];
   for(const pair of walkBook){
    const edges=pair.edges.map(move);
    if(edges.every(Boolean))book.push({...pair,edges});
    else split.push(pair)
   }
   if(split.length||recut.length){
    // Los tramos se anclan antes de mover los paños. Las piezas que
    // acompañan al recorte mantienen sus referencias originales.
    const linkedNames=new Set([...split.flatMap(pair=>pair.edges),...recut.flatMap(pair=>pair.edges.flat())].map(e=>e.name));
    const others=currentShapes().filter(p=>!replace.includes(p.name)&&linkedNames.has(p.name));
    check(others.every(p=>!p.localPocket&&p.nodes.every((n,i)=>n.edge===i)),
     'Faltan referencias originales en el otro lado del par. Revisá los puntos insertados.');
    const model={parts:targets.concat(others),scale:mm};
    const origins=items.map(()=>0).concat(others.map((_,i)=>i+1));
    const saved={format:'HilvanDXF9'};
    tramos.transfer(saved,model,sources.concat(others),raw.concat(others),origins,split,mm,recut);
    check(saved.multiWalks?.length===recut.length+split.length,'No se pudo seguir el recorrido completo entre los paños.');
    const updated=new Map(recut.map((pair,i)=>[pair,saved.multiWalks[i]]));
    data.multiWalks=previous.map(pair=>updated.get(pair)||pair).concat(saved.multiWalks.slice(recut.length));
    divided=split.length
   }
   mapped={active,book}
  }
  const pairs=[];
  check(walkBook.length-divided+joins.length<=pairLimit,'No hay espacio para guardar las uniones del recorte.');
  const used=new Set(walkBook.concat(data.multiWalks||[]).map(pair=>pair.name.toLowerCase()));
  let number=1;
  for(const join of joins){
   const edges=join.edges.map(({item,start,end,backward})=>{
    const nodes=items[item].nodes;
    check(Math.abs(walkLength(nodes,start,end)*mm-join.mm)<.001,'La longitud del recorte cambió al separar los paños.');
    return {name:nameOf(id+item),start,end,...(backward?{backward:true}:{})}
   });
   while(used.has('panel de foto '+number))number++;
   pairs.push({name:'Panel de foto '+number++,edges})
  }
  return {data:validate(pattern,data),id,pairs,mapped,divided,continued:recut.length}
 }
 function transform(plan){
  const {data,id,pairs,mapped}=checkTransform(plan);
  remember(lastSnap());
  for(const name of plan.replace)delete ops[name];
  saveKit(data);
  if(mapped)restoreWalks(mapped.active);
  if(pairs.length)resetWalkBook((mapped?.book||walkBook).concat(pairs));
  finish(nameOf(id),'Diseño aplicado a la copia. Verificá el desarrollo y las uniones de las piezas nuevas.')
 }
 function remove(){
  if(!canChange()||scene.length<2)return;
  const part=selectedShape(),name=part.name,source=pattern,version=materialRevision;
  if(carriesRun(name)){
   $('status').textContent='La pieza conserva un recorrido entre paños. Volvé a la copia anterior para quitarla.';
   return
  }
  const dialog=$('removePartDialog');
  const uses=m=>m.name===name||m.target===name;
  const marks=(params.placements||[]).filter(uses).length;
  const links=walkBook.filter(p=>p.edges.some(uses)).length;
  const guides=scene.some(p=>p.group===part.group&&p.name!==name)?0:
   pattern.parts.filter(p=>!p.closed&&p.group===part.group).length;
  const pairs=seamFit.options().filter(p=>[...p.A,...p.B].some(e=>e.part.name===name)).length;
  $('removePartName').textContent=part.label||name;
  $('removePartInfo').textContent='Se quita de esta copia. Podés deshacer el cambio.'+
   (guides?' También se quitarán los trazos abiertos del grupo ('+guides+').':'')+
   (marks?' Se quitarán '+marks+' marcas asociadas.':'')+
   (links||walks.some(w=>w&&uses(w))?' Se borrarán los recorridos que usan esta pieza.':'')+
   (pairs?' Dejarán de figurar '+pairs+' uniones relacionadas.':'');
  $('confirmPartDelete').onclick=()=>{
   if(!dialog.open||source!==pattern||version!==materialRevision||!canChange()||piece!==name)return;
   const prior=kit(),next={...prior,added:prior.added.filter(s=>s.id!==part.kitId),removed:prior.removed.slice()};
   if(!part.kitId&&!part.localPocket)next.removed.push(name);
   const target=scene.find(p=>p.name!==name).name;
   remember(lastSnap());
   workshop.retire(name);
   delete ops[name];
   if(marks)params.placements=params.placements.filter(m=>!uses(m));
   if(links)resetWalkBook(walkBook.filter(p=>!p.edges.some(uses)));
   if(walks.some(w=>w&&uses(w)))restoreWalks(walks.map(w=>w&&uses(w)?null:w));
   if(part.localPocket){
    params.pockets=params.pockets.filter(s=>s.id!==part.localPocket);
    pocketDesk.sync(pattern,params.pockets)
   }
   saveKit(next);dialog.close();finish(target,'Pieza quitada. Deshacer recupera la pieza y sus marcas.')
  };
  dialog.showModal()
 }
 function duplicate(){
  if(!canChange())return;
  const part=selectedShape(),b=box(points(part.nodes)),all=box(scene.flatMap(p=>points(p.nodes)));
  const prior=kit(),id=Math.max(0,...prior.added.map(p=>p.id))+1;
  const shift=[all.x+all.w+(mm?30/mm:18)-b.x,all.y-b.y];
  const nodes=part.nodes.map(n=>Object.fromEntries(['p','l','r'].filter(k=>n[k]).map(k=>[k,plus(n[k],shift)])));
  const label=('Copia '+id+' · '+(part.label||part.name).replace(/[<>\x00-\x1f]/g,'')).slice(0,80);
  try{
   const next=validate(pattern,{...prior,added:prior.added.concat({id,label,nodes})});
   remember(lastSnap());saveKit(next);
   finish(nameOf(id),'Copia independiente. Las marcas y uniones se mantienen en la pieza anterior.')
  }catch(e){$('status').textContent=e.message}
 }

 function svg(nodes,overlay=''){
  const b=box(points(nodes)),pad=Math.max(b.w,b.h)*.08;
  return '<svg viewBox="'+[b.x-pad,b.y-pad,b.w+2*pad,b.h+2*pad].join(' ')+'" aria-hidden="true">'+
   '<path d="'+contour(nodes)+'" fill="var(--piece)" stroke="var(--edge)" vector-effect="non-scaling-stroke" stroke-width="1.4"/>'+overlay+'</svg>'
 }
 // Ofrecer una referencia sólo para una manga inequívoca y una boca
 // recta. No estimar el estiramiento ni trasladar el ancho sin confirmación.
 function cuffWidth(parts,scale){
  const sleeves=parts.filter(p=>p.closed&&/^Manga\b/i.test(p.label));
  if(sleeves.length!==1||!(scale>0))return null;
  const s=sleeves[0],ns=s.nodes;
  if(/ragl[aá]n|superior|inferior|derecha|izquierda/i.test(s.label))return null;
  const b=box(points(ns)),bottom=b.y+b.h;
  const ends=ns.filter(n=>Math.abs(n.p[1]-bottom)*scale<.01);
  if(ends.length!==2||b.h<b.w*.8)return null;
  const edge=ns.findIndex((n,i)=>ends.includes(n)&&ends.includes(ns[(i+1)%ns.length]));
  if(edge<0||ns[edge].r||ns[(edge+1)%ns.length].l)return null;
  const width=dist(ends[0].p,ends[1].p)*scale;
  if(width<b.w*scale*.25||width>4000)return null;
  return +width.toFixed(2)
 }
 // Sólo equivalencias explícitas. Un cierre o un recorte no definen una pieza de taller.
 const aliases=new Map([
  ['FONDO BOLSILLO','FONDO DE BOLSILLO'],['VISTA CIERRE','VISTA DE CIERRE'],
  ['VISTA BOLSILLO','VISTA DE BOLSILLO'],['VIVO SISA','VIVO DE SISA'],['PIE CUELLO','PIE DE CUELLO'],
  ['BANDA CINTURA','BANDA DE CINTURA'],['TIRA CUELLO','TIRA DE CUELLO'],
  ['PUNO DE MANGA','PUNO'],['PUNO MANGA','PUNO'],['PUNO DE MANGAS','PUNO'],
  ['PUNO TOBILLO','PUNO DE TOBILLO'],['BRETELES','BRETEL RECTO'],['BRETEL','BRETEL RECTO'],
  ['LATERAL DE CAPUCHA','LATERAL CAPUCHA'],['GAJO CENTRAL DE CAPUCHA','GAJO CENTRAL CAPUCHA']
 ]);
 function key(label){
  const text=lotPlain(label).trim().replace(/\s+/g,' ').replace(/ [X×]\s*\d+$/,'')
   .replace(/^PUNOS\b/,'PUNO').replace(/^BOLSILLOS\b/,'BOLSILLO').replace(/^CAPUCHAS$/,'CAPUCHA');
  return aliases.get(text)||text
 }
 function templates(item){
  const wanted=key(item);
  return shapes.filter(s=>{
   const name=key(s.label);
   if(wanted==='BOLSILLO')return name.startsWith('BOLSILLO ');
   if(wanted==='BOLSILLO CANGURO')return name.includes('CANGURO');
   if(wanted==='CUELLO')return name.startsWith('CUELLO ')||name==='TIRA DE CUELLO';
   if(wanted==='CAPUCHA')return name.endsWith(' CAPUCHA');
   return name===wanted
  })
 }
 function suggestCuff(parts){
  if(!cuffWidth(parts,mm))return false;
  const sleeve=parts.find(p=>p.closed&&/^Manga\b/i.test(p.label));
  const b=box(points(sleeve.nodes));
  return b.h>=1.1*b.w&&!/corta|3\/4/i.test(sleeve.label)
 }
 function open(item,onAdded){
  if(!canChange()||!(mm>0))return;
  const choices=item?templates(item):shapes;
  if(!choices.length)return;
  const single=choices.length===1;
  const source=pattern,version=materialRevision,parts=currentShapes(),scale=mm;
  const prior=kit(),id=Math.max(0,...prior.added.map(p=>p.id))+1;
  const all=box(parts.flatMap(p=>points(p.nodes)));
  const dialog=$('partGallery'),search=$('partSearch'),cards=$('partCards'),filters=$('partFilters');
  const target=$('partTarget'),mark=$('partMark'),accept=$('partConfirm'),hint=$('partHint');
  const [w,h,x,y,angle]=['partWidth','partHeight','partX','partY','partAngle'].map(k=>$(k));
  const fronts=parts.filter(p=>/^(Delantero|Delantal|Frente|Cuerpo)\b/i.test(p.label));
  const front=fronts.find(p=>p.name===piece)||fronts[0]||selectedShape();
  target.replaceChildren();
  for(const part of parts){
   const opt=document.createElement('option');opt.value=part.name;opt.textContent=part.label;target.append(opt)
  }
  target.value=front.name;
  dialog.classList.toggle('fromReview',!!item);
  dialog.classList.toggle('single',single);
  $('partHeading').textContent=single?'Agregar '+choices[0].label.toLowerCase():item?'Elegí una plantilla':'Agregar pieza';
  const mouth=cuffWidth(parts,scale);
  const ratio=$('cuffPercent'),guide=$('cuffGuide');
  function updateCuff(){
   const v=ratio.valueAsNumber;
   const valid=mouth&&Number.isFinite(v)&&v>=40&&v<=150;
   $('cuffUse').disabled=!valid;
   $('cuffResult').textContent=valid?'Ancho propuesto · '+(mouth*v/100).toLocaleString('es-AR',{maximumFractionDigits:2})+' mm':'Indicá entre 40 y 150 %.'
  }
  ratio.oninput=updateCuff;
  $('cuffUse').onclick=()=>{
   if(!guide.hidden&&selected?.label==='Puño x2'&&!$('cuffUse').disabled){
    w.value=+(mouth*ratio.valueAsNumber/100).toFixed(2);render()
   }
  };
  let selected,category='Todos';
  const clean=text=>lotPlain(text).trim();
  function render(){
   accept.disabled=true;accept.onclick=null;
   const placing=!$('partPlacement').hidden&&mark.checked;
   $('partCoordinates').hidden=!placing;
   $('partSample').replaceChildren();hint.classList.remove('warn');
   try{
    const width=w.valueAsNumber,height=h.valueAsNumber;
    check([width,height].every(n=>n>=1&&n<=4000),'Indicá el ancho y el alto entre 1 y 4000 mm.');
    const b=box(points(selected.nodes));
    const nodes=selected.nodes.map(({p})=>({p:[all.x+all.w+(30+width*(p[0]-b.x)/b.w)/scale,all.y+height*(p[1]-b.y)/b.h/scale]}));
    const item={id,label:selected.label,nodes},patch={...item,name:nameOf(id),kitId:id};
    const data=validate(pattern,{...prior,added:prior.added.concat(item)});
    let location;
    if(placing){
     const base=parts.find(p=>p.name===target.value);
     location={name:patch.name,target:base.name,x:x.valueAsNumber,y:y.valueAsNumber,angle:angle.valueAsNumber};
     check([location.x,location.y].every(v=>v>=0&&v<=100)&&Math.abs(location.angle)<=180,'Usá centros de 0 a 100 % y un giro entre −180 y 180°.');
     const outline=accessoryOutline(location,parts.concat(patch));
     const overlay='<polygon points="'+outline.polygon.join(' ')+'" stroke="'+(outline.warning?'var(--error)':'var(--mark)')+
      '" fill="var(--mark)" fill-opacity=".24" vector-effect="non-scaling-stroke" stroke-width="1.7"/>';
     $('partSample').innerHTML=svg(base.nodes,overlay);
     check(!outline.warning,outline.warning+' Ajustá la marca o desactivá Marcar ubicación.')
    }else $('partSample').innerHTML=svg(nodes);
    hint.textContent=placing?'El centro se mide desde arriba a la izquierda. Se agrega la pieza suelta y su marca.':
     'Pieza suelta, sin márgenes. Revisá medidas y uniones antes de usarla.';
    accept.disabled=false;
    const apply=()=>{
     if(!dialog.open||source!==pattern||version!==materialRevision||scale!==mm||!canChange()||accept.onclick!==apply)return;
     remember(lastSnap());saveKit(data);
     if(location)params.placements=(params.placements||[]).concat(location);
     dialog.close();finish(patch.name,'Agregaste '+selected.label+'. Seleccioná Puntos para retocar el contorno.');
     if(onAdded)onAdded(patch.name,selected.label);
     else if(location&&fronts.some(p=>p.name===location.target)&&canSketch())pinProduct()
    };
    accept.onclick=apply
   }catch(e){hint.classList.add('warn');hint.textContent=e.message}
  }
  function choose(shape){
   selected=shape;
   for(const btn of cards.children)btn.setAttribute('aria-pressed',String(btn.dataset.label===shape.label));
   $('partChoice').textContent=shape.label;
   guide.hidden=shape.label!=='Puño x2'||!mouth;
   if(!guide.hidden){
    $('cuffMouth').textContent='Boca de manga en el molde · '+mouth.toLocaleString('es-AR')+' mm';
    ratio.value=100;updateCuff()
   }
   $('partExisting').hidden=!parts.some(p=>key(p.label||p.name)===key(shape.label)||
    shape.label==='Puño x2'&&/puño/i.test(p.label)&&!/tobillo/i.test(p.label));
   w.value=item&&!guide.hidden?mouth:shape.w;h.value=shape.h;angle.value=0;
   const pouch=shape.label.startsWith('Bolsillo canguro');
   $('partPlacement').hidden=!/bolsillo|refuerzo|canguro/i.test(shape.label);
   mark.checked=!item&&!$('partPlacement').hidden&&!!fronts.length&&!parts.some(p=>p.label===shape.label);
   x.value=pouch||/ x2$/.test(front.label)?50:65;y.value=pouch?71:45;
   render()
  }
  function list(){
   const words=clean(search.value).split(/\s+/);
   const entries=choices.filter(s=>(category==='Todos'||s.category===category)&&words.every(k=>clean(s.label+' '+s.category).includes(k)));
   cards.replaceChildren();cards.scrollTop=0;
   for(const s of entries){
    const btn=document.createElement('button');btn.dataset.label=s.label;
    btn.innerHTML=svg(s.nodes);
    const text=document.createElement('span');text.textContent=s.label;
    btn.append(text);btn.setAttribute('aria-pressed',String(s===selected));btn.onclick=()=>choose(s);cards.append(btn)
   }
   if(!entries.length){
    cards.textContent='Sin coincidencias. Probá otro nombre.';
    $('partSettings').hidden=true
   }else{
    $('partSettings').hidden=false;
    if(!entries.includes(selected))choose(entries[0])
   }
  }
  search.value='';filters.replaceChildren();
  for(const name of ['Todos',...new Set(shapes.map(s=>s.category))]){
   const btn=document.createElement('button');
   btn.textContent=name;btn.setAttribute('aria-pressed',String(category===name));
   btn.onclick=()=>{
    category=name;search.value='';
    for(const b of filters.children)b.setAttribute('aria-pressed',String(b===btn));
    list()
   };
   filters.append(btn)
  }
  search.oninput=list;
  for(const field of [w,h,x,y,angle])field.oninput=render;
  target.onchange=mark.onchange=render;
  list();
  dialog.showModal();dialog.scrollTop=0;
  if(item)(single?w:cards.firstElementChild).focus({preventScroll:true})
 }
 $('partAdd').onclick=()=>open();$('partClone').onclick=duplicate;$('partDelete').onclick=remove;
 $('partClose').onclick=()=>$('partGallery').close();
 $('partCancelDelete').onclick=()=>$('removePartDialog').close();
 return {sync,active,restore,update,open,duplicate,remove,shapes,replaceShape,available,key,templates,suggestCuff,checkTransform,transform}
})();
