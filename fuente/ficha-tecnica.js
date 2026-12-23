// La ficha usa únicamente la edición activa y los criterios de Revisar molde.
// Los datos de confección pertenecen al contorno y la escala de esta sesión.
const sampleSheet=(()=>{
 const sessions=new WeakMap();
 const number=n=>String(+n.toFixed(3)).replace('.',',');
 const pending='pendiente';
 function add(parent,tag,text,style){
  const item=document.createElement(tag);
  item.textContent=text;
  if(style)item.className=style;
  parent.append(item);
  return item
 }
 function drawing(parent,nodes,edge=-1){
  const b=box(points(nodes)),pad=Math.max(b.w,b.h,1)*.06;
  const element=name=>document.createElementNS('http://www.w3.org/2000/svg',name);
  const svg=element('svg');
  svg.setAttribute('viewBox',[b.x-pad,b.y-pad,b.w+2*pad,b.h+2*pad].join(' '));
  const stroke=(d,selected)=>{
   const p=element('path');
   p.setAttribute('d',d);
   p.setAttribute('fill','none');
   p.setAttribute('stroke',selected?'var(--warning)':'currentColor');
   p.setAttribute('stroke-width',selected?'5':'1.6');
   p.setAttribute('vector-effect','non-scaling-stroke');
   svg.append(p)
  };
  stroke(contour(nodes),false);
  if(edge>=0)stroke('M '+nodes[edge].p.join(' ')+' '+segment(nodes,edge),true);
  parent.replaceChildren(svg);
  return svg
 }
 function margins(values){
  const ranges=[];
  for(let i=0;i<values.length;){
   let j=i+1;
   while(j<values.length&&values[j]===values[i])j++;
   ranges.push((j===i+1?i+1:(i+1)+'–'+j)+' · '+(values[i]===null?pending:String(values[i]).replace('.',',')+' mm'));
   i=j
  }
  return ranges.join(' / ')
 }
 function checkDxf(unit){
  try{
   let report;
   exportGuide(unit,check=>{report=check});
   const {paths,closedCount,maxGap}=report;
   return 'DXF '+unit+' · '+closedCount+' contornos cerrados de '+paths+' trazos. Unidad, capas y coordenadas verificadas. Diferencia máxima de perímetro '+number(maxGap)+' mm.'
  }catch(e){return 'Detené la revisión del DXF '+unit+' · '+e.message}
 }
 function open(result){
  const factor=dxfScale(),pieces=currentShapes(),scope=$('reviewScope').textContent;
  if(!sessions.has(fileSession))sessions.set(fileSession,new Map());
  const saved=sessions.get(fileSession);
  const page=$('samplePreview'),select=$('samplePiece'),edge=$('sampleEdge');
  const count=$('sampleCutCount'),grain=$('sampleGrain'),notches=$('sampleNotches'),allowance=$('sampleAllowance');
  const next=$('sampleNext'),fill=$('sampleFill'),undoFill=$('sampleUndoFill');
  const label=p=>p.label&&p.label!==p.name?p.label+' · '+p.name:p.name;
  const rows=pieces.map(p=>{
   const signature=JSON.stringify([factor,p.label,p.layer,p.nodes]);
   if(saved.get(p.name)?.signature!==signature)
    saved.set(p.name,{signature,values:Array(p.nodes.length).fill(null),count:'',grain:'',notches:''});
   const {bounds,perimeter}=reviewOutline(p.nodes);
   const size=[bounds.w,bounds.h,perimeter].map(n=>number(n*(factor||1))+' '+result.unitName);
   return {p,data:saved.get(p.name),size}
  });
  const title=pattern?.shape.preset?.name||(!pattern?'Remera ajustable':'Molde del taller');
  page.replaceChildren();
  add(page,'strong','HILVÁN   /   FICHA TÉCNICA   ·   '+new Date().toLocaleDateString('es-AR'),'sampleMark');
  add(page,'h2',title);
  add(page,'p','Borrador para el modelista. No usar para corte. Verificá una medida conocida, líneas de costura, elasticidad, muestra y calce. Sin progresión de talles.','sampleNotice');
  add(page,'p',scope);
  add(page,'p',!factor?'Falta calibrar. Las unidades de dibujo (u) no son medidas reales.':(sharedAdsScale()?'Escala de lote':'Escala de la copia')+' · '+String(+factor.toPrecision(8)).replace('.',',')+' mm por unidad de dibujo.');
  add(page,'h3','Piezas y datos del taller');
  const status=add(page,'p','');
  add(page,'p','Dibujos sin escala. Márgenes informados por número de borde, desde el punto del mismo número hasta el siguiente. Confirmá si están incluidos en el contorno.');
  select.replaceChildren();
  for(const [i,row] of rows.entries()){
   const {p,size}=row;
   select.add(new Option(label(p),String(i)));
   const entry=add(page,'div','','samplePart');
   const svg=drawing(add(entry,'div',''),p.nodes);
   for(const mark of params.placements||[]){
    if(mark.target!==p.name)continue;
    const item=pieces.find(q=>q.name===mark.name);
    if(!item)continue;
    const {polygon}=accessoryProjection(mark,item,box(points(p.nodes)));
    const path=document.createElementNS('http://www.w3.org/2000/svg','polygon');
    path.setAttribute('points',polygon.map(v=>v.join(',')).join(' '));
    path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');
    path.setAttribute('stroke-dasharray','3 2');path.setAttribute('vector-effect','non-scaling-stroke');
    svg.append(path)
   }
   const content=add(entry,'div','');
   add(content,'strong',label(p)+(p.layer?' · Capa '+p.layer:''));
   add(content,'p','Ancho '+size[0]+' · Alto '+size[1]+' · Perímetro '+size[2]);
   row.notes=add(content,'p','');
   row.margin=add(content,'p','')
   const mark=params.placements?.find(m=>m.name===p.name);
   if(mark){
    const target=pieces.find(q=>q.name===mark.target);
    add(content,'p',target?'Centro en la caja de '+target.label+' · '+number(mark.x)+' % desde la izquierda y '+number(mark.y)+' % desde arriba. Giro '+number(mark.angle)+'°. Marca fuera del DXF.':'Ubicación en otra capa. Revisá el destino.')
   }
  }
  add(page,'h3','Reapertura digital de la guía');
  if(factor){
   for(const unit of ['mm','cm'])add(page,'p',checkDxf(unit));
   add(page,'p','Todas las capas del DXF, en memoria. Las curvas se aproximan con segmentos. Falta cotejar la importación en Audaces.')
  }else add(page,'p','DXF pendiente de escala. Calibrá con Medir y volvé a revisar.');
  add(page,'h3','Costuras y revisión');
  add(page,'p',$('seamSummary').textContent);
  const labels={warn:'Revisar',pending:'Pendiente',change:'Cambio',suggest:'Unión',info:'Dato'};
  for(const {level,title,body} of result.rows){
   const entry=add(page,'div','','sampleRow');
   add(entry,'strong',labels[level]+' · '+title);
   add(entry,'p',body)
  }
  if(pattern?.publication)add(page,'p',creditLines(pattern.publication).join(' · '));
  const current=()=>rows[select.selectedIndex];
  function pendingField(data){
   if(!data.count)return count;
   if(!data.grain)return grain;
   if(!data.notches)return notches;
   if(data.values.includes(null))return allowance;
  }
  function fillControls(){
   const {data,previous}=current(),value=data.values[+edge.value];
   const gaps=data.values.filter(v=>v===null).length;
   fill.hidden=value==null||!gaps;
   if(!fill.hidden)fill.textContent='Copiar '+String(value).replace('.',',')+' mm a '+gaps+(gaps===1?' borde pendiente':' bordes pendientes');
   undoFill.hidden=!previous;
  }
  function refresh(){
   let missing=0,edges=0;
   for(const {data,notes,margin} of rows){
    const gaps=data.values.filter(v=>v===null).length;
    if(pendingField(data))missing++;
    edges+=gaps;
    notes.textContent='Cantidad de corte · '+(data.count||pending)+' / Hilo · '+(data.grain||pending)+' / Piquetes · '+(data.notches||pending);
    margin.textContent='Márgenes por borde · '+margins(data.values)
   }
   status.textContent=$('sampleStatus').textContent=missing?'Piezas con datos pendientes · '+missing+' de '+rows.length+' / Bordes sin margen informado · '+edges+'.':'Datos del taller completos. Revisá la ficha antes de imprimir.';
   next.disabled=!missing;
   fillControls()
  }
  function showEdge(){
   const {p,data}=current(),i=+edge.value;
   const mixed=i<0&&data.values.some(v=>v!==data.values[0]);
   const value=data.values[Math.max(i,0)];
   allowance.value=mixed||value===null?'':String(value).replace('.',',');
   allowance.placeholder=mixed?'Varios valores':'Pendiente';
   drawing($('sampleEdgeDrawing'),p.nodes,i);
   fillControls()
  }
  function choose(){
   const {p,data}=current();
   count.value=data.count;grain.value=data.grain;notches.value=data.notches;
   edge.replaceChildren(new Option('Todos los bordes','-1'));
   const list=document.createDocumentFragment();
   p.nodes.forEach((_,i)=>list.append(new Option((i+1)+' → '+((i+1)%p.nodes.length+1),String(i))));
   edge.append(list);showEdge()
  }
  next.onclick=()=>{
   for(let offset=0;offset<rows.length;offset++){
    const index=(select.selectedIndex+offset)%rows.length,{data}=rows[index];
    const field=pendingField(data);
    if(!field)continue;
    $('sampleDetails').open=true;
    select.selectedIndex=index;choose();
    if(field===allowance&&data.values.some(v=>v!==null)){
     edge.value=String(data.values.indexOf(null));showEdge()
    }
    field.focus();field.scrollIntoView({block:'center'});
    return
   }
  };
  fill.onclick=()=>{
   const row=current(),values=row.data.values,value=values[+edge.value];
   if(value==null||!values.includes(null))return;
   row.previous=values;
   row.data.values=values.map(v=>v??value);
   refresh();undoFill.focus()
  };
  undoFill.onclick=()=>{
   const row=current();
   if(!row.previous)return;
   row.data.values=row.previous;
   delete row.previous;
   showEdge();refresh();allowance.focus()
  };
  let marginEdited=false;
  function edit(event){
   // Si la cantidad es inválida, aplicar el margen recién al corregirla.
   if(event?.target===allowance)marginEdited=true;
   const data=current().data;
   const invalid=count.value.trim()&&!/^[1-9]\d*$/.test(count.value.trim());
   let value=null,issue=invalid?'Indicá una cantidad entera mayor que cero.':'';
   try{value=reviewValue(allowance.value)}
   catch{issue='Indicá un margen en mm igual o mayor que cero.'}
   $('sampleError').textContent=issue;
   $('samplePrint').disabled=select.disabled=edge.disabled=fill.disabled=undoFill.disabled=next.disabled=!!issue;
   if(issue)return;
   data.count=count.value.trim();data.grain=grain.value.trim();data.notches=notches.value.trim();
   if(marginEdited){
    delete current().previous;
    if(+edge.value>=0)data.values[+edge.value]=value;
    else{
     data.values.fill(value);
     allowance.placeholder='Pendiente'
    }
    marginEdited=false
   }
   refresh()
  }
  select.onchange=choose;edge.onchange=showEdge;
  for(const field of [count,grain,notches,allowance])field.oninput=edit;
  select.selectedIndex=Math.max(0,pieces.findIndex(p=>p.name===piece));
  choose();edit();
  $('sampleDialog').showModal();
  $('sampleDialog').scrollTop=0
 }
 $('samplePrint').onclick=()=>window.print();
 $('sampleClose').onclick=()=>$('sampleDialog').close();
 window.addEventListener('beforeprint',()=>{
  if($('sampleDialog').open){
   if($('samplePrint').disabled)$('samplePaper').textContent=$('sampleError').textContent;
   else $('samplePaper').append($('samplePreview'))
  }
 });
 window.addEventListener('afterprint',()=>{
  if($('samplePaper').childElementCount)$('sampleDialog').querySelector('.sampleBody').append($('samplePreview'));
  $('samplePaper').replaceChildren()
 });
 return {open}
})();
