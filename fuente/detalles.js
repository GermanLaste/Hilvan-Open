// Operación local v1. El origen y las dimensiones usan las coordenadas normalizadas
// de la fuente. La calibración de la mesa convierte los valores del formulario.
const pocketDesk=(()=>{
 const supports=model=>!!model?.shape?.preset&&!model.ads&&!model.sleeve&&
  /^Remera /.test(model.shape.preset.name)&&model.layers.length===1&&model.scale>0&&
  model.parts.some(p=>!model.removedParts?.has(p.name)&&/^Delantero\b/i.test(p.label));
 const fronts=parts=>parts.filter(p=>p.closed&&/^Delantero\b/i.test(p.label));
 const nameOf=id=>'Parche local '+id;
 const check=(ok,message)=>{if(!ok)throw Error(message)};
 function make(model,spec){
  const {id,x,y,w,h}=spec;
  check([1,2].includes(id)&&[x,y,w,h].every(n=>Number.isFinite(n)&&Math.abs(n)<=100000)&&
   w>0&&h>0&&w<=820&&h<=820,'Revisá las dimensiones del bolsillo.');
  const name=nameOf(id);
  // Mantener este trazado estable para reproducir los índices de los retoques.
  const nodes=patchV1().vertices.map(([a,b],edge)=>({p:[x+a*w/144,y+b*h/170],edge}));
  return {localPocket:id,name,group:name,label:'Bolsillo aplicado '+id,layer:model.layers[0],closed:true,nodes}
 }
 function sync(model,specs=[]){
  if(!specs.length&&!model.parts.some(p=>p.localPocket))return;
  model.parts=model.parts.filter(p=>!p.localPocket&&!p.kitId).concat(specs.map(s=>make(model,s)),model.parts.filter(p=>p.kitId))
 }
 function restore(model,saved){
  const error='No se puede reconstruir el bolsillo de esta copia.';
  if(saved?.format!=='HilvanDXF8'){
   check(saved?.pockets===undefined,error);return []
  }
  const {pockets,baseFormat}=saved;
  check(supports(model)&&!saved.fit&&['HilvanDXF1','HilvanDXF3','HilvanDXF4'].includes(baseFormat)&&
   Array.isArray(pockets)&&pockets.length>=1&&pockets.length<=2&&new Set(pockets.map(s=>s?.id)).size===pockets.length,error);
  const specs=pockets.map(({id,x,y,w,h})=>({id,w,h,x,y}));
  sync(model,specs);
  return specs
 }
 const fields=['detailWidth','detailHeight','detailX','detailY','detailAngle'].map(id=>$(id));
 function open(suggestions=[]){
  if(!supports(pattern)||drag||mode==='base')return;
  const dialog=$('detailDialog'),target=$('detailTarget'),menu=$('detailPiece'),apply=$('detailApply');
  const remove=$('detailRemove'),status=$('detailStatus'),drawing=$('detailDrawing');
  const parts=currentShapes(),choices=fronts(parts),specs=params.pockets||[],marks=params.placements||[];
  const existing=parts.filter(p=>/bolsillo|canguro/i.test(p.label));
  const revision=materialRevision,source=pattern,scale=mm;
  const valid=()=>source===pattern&&revision===materialRevision&&mm===scale&&!drag&&dialog.open;
  function option(select,value,text){
   const el=document.createElement('option');
   el.value=value;el.textContent=text;select.append(el)
  }
  target.replaceChildren();menu.replaceChildren();
  if(choices.length!==1||/doblez|panel|x2/i.test(choices[0]?.label))option(target,'','Elegí el delantero');
  for(const p of choices)option(target,p.name,p.label+' · '+p.name);
  for(const p of existing)option(menu,p.name,'Usar el existente · '+p.label);
  if(specs.length<2)option(menu,'',existing.length?'Agregar otro bolsillo':'Nuevo bolsillo aplicado');
  const pick=$('detailReading');
  pick.replaceChildren();pick.hidden=suggestions.length<2;
  suggestions.forEach((_,i)=>option(pick,String(i),'Bolsillo visible '+(i+1)));
  pick.onchange=()=>{if(specs.length<2)menu.value='';refresh()};
  const selected=()=>existing.find(p=>p.name===menu.value);
  const where=()=>choices.find(p=>p.name===target.value);
  const nextId=specs.some(s=>s.id===1)?2:1;
  function render(){
   apply.disabled=true;apply.onclick=null;drawing.innerHTML='';
   try{
    check(mm>0&&!dxfFit,'Primero confirmá la escala y usá una base sin adaptación DXF.');
    const front=where(),item=selected();
    check(front,'Elegí la pieza de destino para ver la propuesta.');
    const [width,height,x,y,angle]=fields.map(f=>f.value.trim()?Number(f.value):NaN);
    check([x,y,angle].every(Number.isFinite)&&x>=0&&x<=100&&y>=0&&y<=100&&Math.abs(angle)<=180,
     'Usá centros de 0 a 100 % y un giro entre −180° y 180°.');
    const id=item?.localPocket||nextId,old=specs.find(s=>s.id===id);
    const bounds=box(parts.filter(p=>p!==item).flatMap(p=>points(p.nodes)));
    const spec={id,w:old&&width===old.w*mm?old.w:width/mm,h:old&&height===old.h*mm?old.h:height/mm,x:old?.x??bounds.x+bounds.w+24/mm,y:old?.y??bounds.y};
    const patch=fields[0].disabled?item:make(pattern,spec);
    // El desplazamiento queda guardado en ops. Reproducirlo solo para validar
    // el nuevo contorno en su posición efectiva antes de confirmar.
    if(patch!==item)for(const op of ops[patch.name]||[])operate(patch.nodes,op);
    const placement={name:patch.name,target:front.name,x,y,angle};
    const prior=marks.find(m=>m.name===patch.name);
    if(prior?.gapMm!==undefined)placement.gapMm=prior.gapMm;
    const outline=accessoryOutline(placement,parts.filter(p=>p!==item).concat(patch),marks);
    const b=box(points(front.nodes)),pb=box(points(patch.nodes)),pad=b.w*.06;
    const stroke=' vector-effect="non-scaling-stroke" stroke-width="1.6"';
    drawing.innerHTML='<svg role="img" aria-label="Ubicación en el delantero y pieza suelta" viewBox="'+
     [b.x-pad,b.y-pad,b.w+pb.w+4*pad,Math.max(b.h,pb.h)+2*pad].join(' ')+'">'+
     '<path d="'+contour(front.nodes)+'" stroke="var(--edge)" fill="var(--piece)"'+stroke+'/>'+
     '<path d="'+contour(patch.nodes)+'" transform="translate('+(b.x+b.w+2*pad-pb.x)+' '+(b.y-pb.y)+')" stroke="var(--edge)" fill="var(--piece)"'+stroke+'/>'+
     '<polygon points="'+outline.polygon.join(' ')+'" stroke="'+(outline.warning?'var(--error)':'var(--mark)')+'" fill="var(--mark)" fill-opacity=".2"'+stroke+'/></svg>';
    check(!outline.warning,outline.warning);
    for(const p of [patch,front]){
     const path=reviewOutline(p.nodes);
     check(path.empty<0&&path.area>0&&!reviewCrossing(path.lines),'Revisá los cruces del contorno antes de ubicar el bolsillo.')
    }
    if(patch.localPocket)for(const other of parts.filter(p=>p!==item)){
     check(separate(points(patch.nodes),points(other.nodes)),'La pieza suelta toca otra pieza. Separalas antes de continuar.')
    }
    const list=marks.filter(m=>m.name!==patch.name).concat(placement);
    const updated=fields[0].disabled?specs:old?specs.map(s=>s===old?spec:s):specs.concat(spec);
    status.textContent='Revisá la posición y los márgenes. La marca se guarda en el proyecto. El DXF incluye solo las piezas.';
    apply.disabled=false;
    const accept=()=>{if(valid()&&apply.onclick===accept)commit(updated,list,front.name)};
    apply.onclick=accept
   }catch(e){status.textContent=e.message}
  }
  function separate(a,b){
   return accessoryFits(a,b,true)&&accessoryFits(b,a,true)
  }
  function commit(updated,list,name,deleted){
   remember(lastSnap());
   if(deleted)delete ops[deleted];
   if(updated.length)params.pockets=updated;else delete params.pockets;
   if(list.length)params.placements=list;else delete params.placements;
   sync(pattern,updated);
   piece=name;idx=0;handle='p';mode='new';mark=[];walkStart=null;
   dialog.close();draw();fitAll();stage.focus({preventScroll:true})
  }
  function refresh(){
   const item=selected(),saved=marks.find(m=>m.name===item?.name);
   if(saved)target.value=saved.target;
   const size=item&&box(points(item.nodes));
   const locked=!!item&&(!item.localPocket||ops[item.name]?.some(([kind])=>kind!=='all')||[...walks,...walkBook.flatMap(p=>p.edges)].some(w=>w?.name===item.name));
   fields[0].disabled=fields[1].disabled=locked;
   const values=item?[size.w*mm,size.h*mm,saved?.x??50,saved?.y??50,saved?.angle??0]:
    suggestions[Number(pick.value)]||[144,170,65,40,0];
   fields.forEach((f,i)=>{f.value=String(values[i]);f.oninput=render});
   $('detailHint').textContent=(suggestions.length?'Propuesta visual sobre la base. Confirmá el lado y las medidas. ':'Medidas de diseño sobre la base, sin margen de costura. ')+
    (locked?'La pieza existente conserva sus puntos. Para cambiar la forma, editala en la mesa.':'El centro se mide desde arriba a la izquierda del delantero.');
   if(suggestions.length&&item)$('detailHint').textContent='Ya hay un bolsillo en la copia. Revisá el existente antes de agregar otro.';
   apply.textContent=item?'Actualizar ubicación':'Agregar a esta copia';
   remove.hidden=!item?.localPocket;
   remove.onclick=()=>{
    if(!valid()||!item?.localPocket)return;
    if([...walks,...walkBook.flatMap(p=>p.edges)].some(w=>w?.name===item.name)||marks.some(m=>m.target===item.name)){
     status.textContent='Quitá primero los recorridos o marcas que usan este bolsillo.';return
    }
    commit(specs.filter(s=>s.id!==item.localPocket),marks.filter(m=>m.name!==item.name),choices[0].name,item.name)
   };
   render()
  }
  menu.onchange=refresh;target.onchange=render;
  if(existing.some(p=>p.name===piece))menu.value=piece;
  refresh();dialog.showModal()
 }
 $('addDetail').onclick=()=>open();
 $('detailSkip').onclick=$('detailClose').onclick=()=>$('detailDialog').close();
 return {open,sync,restore,supports}
})();

// Las coordenadas de elementos pertenecen al frente de la prenda, nunca a la foto completa.
function readElements(list=[]){
 const invalid=()=>{throw Error('Revisá los elementos visibles, su tipo y sus coordenadas de 0 a 1000.')};
 if(!Array.isArray(list)||list.length>6)invalid();
 const seen=new Set();
 return list.map(item=>{
  if(!item||typeof item!=='object'||Array.isArray(item))invalid();
  const {tipo,vista,zona,estado}=item;
  const line=tipo==='recorte',key=line?'linea':'caja';
  if(!line&&tipo!=='bolsillo_aplicado'||vista!=='frente'||!['visible','dudoso'].includes(estado)||
   !['pecho','delantero','cintura','manga'].includes(zona)||!line&&zona==='manga'||
   Object.keys(item).some(k=>!['tipo','vista','zona','estado',key].includes(k)))invalid();
  const coords=item[key];
  if(coords!=null){
   if(!Array.isArray(coords)||coords.length!==4||!coords.every(n=>Number.isFinite(n)&&n>=0&&n<=1000))invalid();
   const [x,y,r,b]=coords;
   if(line?x===r&&y===b:x>=r||y>=b)invalid()
   const position=tipo+':'+coords.join(',');
   const reverse=tipo+':'+[r,b,x,y].join(',');
   if(seen.has(position)||line&&seen.has(reverse))invalid();
   seen.add(position)
  }
  return {tipo,vista,zona,estado,[key]:coords??null}
 })
}
function detailSummary(query){
 if(!query?.elements?.length){
  if(!query?.tags?.includes('Bolsillo'))return '';
  return query.family==='REMERAS'?'\nBolsillo · confirmá el tipo y la ubicación en Agregar detalle si es una remera compatible.':
   '\nBolsillo · verificá el tipo y la ubicación antes de agregarlo.'
 }
 return query.elements.map(item=>{
  const pocket=item.tipo==='bolsillo_aplicado';
  const ready=item.estado==='visible'&&(pocket?item.caja:item.linea)&&query.flat&&!query.uncertain&&!query.worn;
  return '\n'+(pocket?'Bolsillo aplicado':'Recorte')+' · '+item.zona+' · '+
   (ready?'revisá la propuesta en una base compatible.':'necesita confirmación de la pieza y la ubicación.')
 }).join('')
}
function proposeDetails(query){
 if(photoDesign.suggest(query))return;
 if(!query?.elements?.length)return;
 const visible=query.elements.filter(e=>e.estado==='visible');
 const pockets=visible.filter(e=>e.tipo==='bolsillo_aplicado'),cuts=visible.filter(e=>e.tipo==='recorte');
 const flat=query.flat&&!query.uncertain&&!query.worn&&!photoScan?.worn&&!photoScan?.uncertain;
 const pending=note=>{$('status').textContent=note};
 if(pockets.length&&query.family==='REMERAS'&&pocketDesk.supports(pattern)){
  if(!flat||!mm||dxfFit||mode==='base')return pending('Bolsillo pendiente. Confirmá el frente, el lado y la escala en Agregar detalle.');
  const targets=currentShapes().filter(p=>p.label==='Delantero');
  if(targets.length!==1||pockets.some(e=>!e.caja)||pockets.length>2)
   return pending('Bolsillo pendiente. Elegí el delantero y la ubicación en Agregar detalle.');
  const b=box(points(targets[0].nodes));
  const suggestions=pockets.map(({caja:[x,y,r,d]})=>[
   +(b.w*mm*(r-x)/1000).toFixed(2),+(b.h*mm*(d-y)/1000).toFixed(2),(x+r)/20,(y+d)/20,0
  ]);
  return pocketDesk.open(suggestions)
 }
 if(cuts.length===1&&query.family==='CAMPERAS'&&flat&&cuts[0].linea&&jacketPilot.eligible()&&mm===pattern.scale&&!dxfFit){
  if(cuts[0].zona==='manga')return $('simpleSleevePhoto').onclick();
  const [x,y,r,b]=cuts[0].linea;
  // En el frente completo el cierre está al centro y la unión al panel a 35 % de él.
  if(cuts[0].zona==='delantero'&&Math.abs(x-500)<=25&&Math.abs(Math.abs(r-500)-350)<=30&&[y,b].every(n=>n>=320&&n<=880)){
   focusReview('jacketReview');
   $('jacketManual').onclick(true);
   $('jacketLeft').value=String(y/10);$('jacketRight').value=String(b/10);
   $('jacketPreview').onclick();
   $('jacketSource').textContent='Línea sugerida por la lectura. Verificá cierre, panel y sentido. Una estampa o una sombra no requiere división.';
   return
  }
 }
 pending('Detalle pendiente. Confirmá la construcción, la pieza y los extremos sobre una base compatible.')
}
