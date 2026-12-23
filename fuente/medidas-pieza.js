// Medidas finales de la selección y posición de los accesorios en la copia.
const pieceMeasures=(()=>{
 const form=$('pieceSizing'),tip=$('sizeTip'),target=$('sizeTarget');
 const fields=[$('sizeWidth'),$('sizeHeight')];
 const accessory=p=>/bolsillo|refuerzo|canguro/i.test(p.label);
 const front=p=>/^(Delantero|Delantal|Frente|Cuerpo)\b/i.test(p.label);
 const placed=name=>params.placements?.find(m=>m.name===name);
 function explain(message,error=false){
  tip.textContent=message;tip.classList.toggle('warn',error)
 }
 function reveal(){
  if(form.hidden)return;
  revealPane(form);
  if(deskB)$('workSide').scrollTop=0
 }
 function update(part,b){
  const details=part.kitId||part.localPocket;
  const canPlace=pattern&&(part.kitId||pattern.shape.preset)&&accessory(part)&&scene.length>1;
  form.hidden=mode==='base'||tool==='measure'||tool==='seam'||!(details||canPlace||currentPhoto||(deskB&&pattern&&tool==='move'));
  if(form.hidden)return;
  form.dataset.photo=String(!!currentPhoto&&!details&&!canPlace);
  form.dataset.pieceOnly=String(!!pattern?.shape.garment&&!currentPhoto&&!details&&!canPlace);
  $('sizePieceName').textContent=pieceLabel(part);
  const unitName=dxfScale()?unit():'u';
  const factor=dxfScale()?displayFactor():1;
  $('sizeWidthLabel').textContent='Ancho ('+unitName+')';
  $('sizeHeightLabel').textContent='Alto ('+unitName+')';
  for(const [i,n] of [b.w,b.h].entries()){
   fields[i].value=String(+(n*factor).toFixed(4)).replace('.',',');
  }
  const location=placed(part.name);
  $('sizePlaceRow').hidden=!canPlace;
  if(canPlace){
   const others=scene.filter(p=>p!==part);
   target.replaceChildren();
   for(const p of others){
    const option=document.createElement('option');
    option.value=p.name;option.textContent=pieceLabel(p);target.append(option)
   }
   target.value=location?.target||others.find(front)?.name||others[0].name;
   target.onchange=()=>{
    $('sizePlace').textContent=location?.target===target.value?'Ver ubicación':location?'Reubicar':'Ubicar'
   };
   target.onchange()
  }
  explain(!dxfScale()?'Unidades del dibujo. Calibrá con Medir para usar cm o mm.':
   location?'Con Mover, arrastrá la marca sobre la pieza.':canPlace?'Elegí dónde ubicar la marca.':'')
 }
 function resize(e){
  e.preventDefault();
  if(form.hidden||drag||mode==='base'||!params)return;
  const part=selectedShape(),b=box(points(part.nodes)),factor=dxfScale()?displayFactor():1;
  const ratios=fields.map((field,i)=>{
   const text=field.value.trim().replace(',','.');
   if(!/^(?:\d+\.?\d*|\.\d+)$/.test(text)||!(+text>0))return NaN;
   const length=(i?b.h:b.w)*factor;
   if(+text===+length.toFixed(4))return 1;
   return +text/length
  });
  if(!ratios.every(r=>r>0&&Number.isFinite(r)))return explain('Ingresá dos medidas positivas.',true);
  if(ratios.every(r=>r===1))return explain('Las medidas ya coinciden.');
  const origin=[b.x+b.w/2,b.y+b.h/2];
  const nodes=copy(part.nodes);
  for(const node of nodes)for(const k of ['p','l','r']){
   if(node[k])node[k]=node[k].map((v,i)=>origin[i]+(v-origin[i])*ratios[i])
  }
  if(nodes.some(node=>['p','l','r'].some(k=>node[k]?.some(v=>!Number.isFinite(v)||Math.abs(v)>100000))))
   return explain('Ese tamaño excede el límite del dibujo. Revisá la unidad.',true);
  const candidate=scene.map(p=>p===part?{...p,nodes}:p);
  for(const m of params.placements||[]){
   if(m.name!==part.name&&m.target!==part.name)continue;
   const result=accessoryOutline(m,candidate);
   if(result?.warning)return explain(result.warning+' Reubicá la marca o ajustá las medidas.',true)
  }
  try{
   if(part.kitId)pieceKit.replaceShape(part,nodes);
   else{
    // El movimiento del punto ya traslada sus dos tiradores. Aplicar solo
    // la diferencia restante, conservando la secuencia de cortes original.
    const extra=[];
    nodes.forEach((node,i)=>{
     const before=part.nodes[i],delta=minus(node.p,before.p);
     for(const k of ['p','l','r'])if(node[k]){
      const d=k==='p'?delta:minus(minus(node[k],before[k]),delta);
      if(d.some(v=>Math.abs(v)>1e-10))extra.push([k,i,...d])
     }
    });
    if(!extra.length)return;
    const changes={...ops,[part.name]:(ops[part.name]||[]).concat(extra)};
    checkedOps(changes,pattern?.parts);
    remember(lastSnap());ops=changes
   }
  }catch{return explain('No se pudo aplicar ese tamaño. Revisá la escala y los límites de la pieza.',true)}
  mark=[];walkStart=null;draw();
  if((placed(part.name)||suggestion()?.name===part.name)&&canSketch())pinProduct();
  explain('Medidas aplicadas. Revisá las uniones.')
 }
 function suggestion(){
  if(!pattern?.shape.preset||!scene.some(p=>/^Bolsillo (canguro|x2)$/i.test(p.label)&&!p.kitId&&!placed(p.name)))return;
  const model=productModel(scene);
  return pocketSuggestion(model,productProfile(model,model.kind))
 }
 function locations(){
  const list=params.placements||[];
  if(tool!=='move')return list;
  if(drag?.kind==='placement'&&!placed(drag.location.name))return list.concat(drag.location);
  const mark=suggestion();
  return mark&&!accessoryOutline(mark,scene)?.warning?list.concat(mark):list
 }
 function place(){
  if(drag||mode==='base'||form.hidden||$('sizePlaceRow').hidden)return;
  const item=selectedShape(),base=scene.find(p=>p.name===target.value);
  if(!base||base===item)return;
  const original=placed(item.name),hint=suggestion();
  if(original?.target!==base.name){
   const marks=params.placements||[],prior=marks.filter(m=>m!==original);
   const positions=[[50,50],[65,40],[35,40],[50,70],[70,70],[30,70],[50,30],[25,50],[75,50]];
   if(original)positions.unshift([original.x,original.y]);
   if(hint?.name===item.name&&hint.target===base.name)positions.unshift([hint.x,hint.y]);
   const match=positions.map(([x,y])=>({angle:0,...original,name:item.name,target:base.name,x,y}))
    .find(m=>!accessoryOutline(m,scene,prior).warning);
   if(!match)return explain('No encontré lugar libre. Probá otras medidas o usá Revisar molde para indicar la posición.',true);
   const checked=checkedPlacements(prior.concat(match),pattern);
   remember(lastSnap());params.placements=checked
  }
  tool='move';mark=[];walkStart=null;draw();fitAll(base);
  if(canSketch()&&front(base))pinProduct();
  explain('Arrastrá la marca para cambiar la ubicación.')
 }
 function begin(e,location){
  const base=scene.find(p=>p.name===location.target);
  if(!base)return;
  const b=box(points(base.nodes));
  if(!b.w||!b.h)return;
  const start=lastSnap();
  piece=location.name;idx=0;handle='p';
  drag={kind:'placement',id:e.pointerId,x:e.clientX,y:e.clientY,start,location,b,base,delta:false};
  stage.setPointerCapture(e.pointerId);redesk();reveal()
 }
 function move(delta){
  const {location:m,b,start,base}=drag;
  const next={...m,x:m.x+100*delta[0]/b.w,y:m.y+100*delta[1]/b.h};
  const list=start.params.placements||[];
  const message=accessoryOutline(next,scene,list).warning;
  if(message||![next.x,next.y].every(n=>n>=0&&n<=100)){
   drag.problem=message||'La marca debe quedar dentro de la pieza.';
   explain(drag.problem,true);$('status').textContent=drag.problem;return
  }
  const exists=list.some(v=>v.name===m.name);
  params.placements=exists?list.map(v=>v.name===m.name?next:v):list.concat(next);
  if(!drag.delta&&front(base)&&canSketch())pinProduct();
  drag.delta=true;drag.problem='';
  redesk(true);explain('Moviendo la marca · Esc para cancelar.')
 }
 function finish(old,cancel){
  const end=placed(old.location.name);
  const unchanged=!end||Math.abs(end.x-old.location.x)+Math.abs(end.y-old.location.y)<1e-8;
  if(cancel||old.problem||!old.delta||unchanged)params=old.start.params;
  else remember(old.start);
  redesk();
  if(cancel||old.problem)explain(cancel?'Movimiento cancelado.':'Se recuperó la posición anterior. '+old.problem,true)
 }
 $('pieceSizeForm').onsubmit=resize;
 $('sizePlace').onclick=place;
 return {update,reveal,locations,begin,move,finish}
})();
