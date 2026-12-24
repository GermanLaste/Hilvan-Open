// La ficha usa únicamente la edición activa y los criterios de Revisar molde.
// El proyecto guarda márgenes en mm. La ficha los edita en la unidad de la mesa.
const sampleSheet=(()=>{
 const number=n=>String(+n.toFixed(3)).replace('.',',');
 const pending='pendiente';
 const invalid=()=>$('sampleDialog').open&&!!$('sampleError').textContent;
 // Mover la coma en decimal evita redondear dos veces al alternar cm y mm.
 function shift(value,step){
  const [digits,exponent]=String(value).split('e');
  return Number(digits+'e'+(Number(exponent||0)+step))
 }
 const displayMargin=value=>(viewUnit==='cm'?shift(value,-1):value).toLocaleString('es-AR',{useGrouping:false,maximumFractionDigits:14});
 const marginText=value=>displayMargin(value)+' '+viewUnit;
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
   p.setAttribute('stroke',selected?'var(--accent)':'currentColor');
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
   ranges.push((j===i+1?i+1:(i+1)+'–'+j)+' · '+(values[i]===null?pending:marginText(values[i])));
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
 // La vista de edición y el papel comparten datos y nunca se apilan.
 function layout(){
  if($('sampleEdit'))return;
  const dialog=$('sampleDialog'),body=dialog.querySelector('.sampleBody'),head=dialog.querySelector('.aiHead');
  const progress=body.querySelector('.sampleProgress'),details=$('sampleDetails');
  const garment=add(head,'strong','','sampleGarment');
  garment.id='sampleGarment';
  const units=add(head,'select','');
  units.id='sampleUnit';units.setAttribute('aria-label','Unidad de la mesa');
  for(const u of ['cm','mm'])units.add(new Option(u,u));
  head.prepend(garment,units);
  const tabs=add(progress,'div','','sheetTabs');
  tabs.innerHTML='<button id="sampleEdit" aria-controls="sampleWorkspace">Datos del taller</button>'+
   '<button id="sampleView" aria-controls="samplePreview">Vista previa</button>';
  progress.prepend($('sampleTitle'),tabs);
  $('sampleNext').textContent='Próximo pendiente';
  const workspace=add(body,'div','','sampleWorkspace');
  workspace.id='sampleWorkspace';
  const sidebar=add(workspace,'nav','','sheetSidebar');
  sidebar.setAttribute('aria-label','Piezas de la ficha');
  sidebar.innerHTML='<h2>Piezas <span id="sampleTotal"></span></h2><div id="sampleList"></div>';
  sidebar.append($('samplePiece').parentElement);
  const canvas=add(workspace,'section','','sheetCanvas');
  canvas.innerHTML='<div id="sampleNotice" role="status"></div>'+
   '<div class="sheetCaption"><h2 id="sampleName"></h2><span id="sampleEdgeName"></span></div>';
  canvas.append($('sampleEdgeDrawing'));
  add(canvas,'div','','sheetCaption').innerHTML='<span id="sampleSize"></span><span id="samplePerimeter"></span>';
  const fields=details.querySelector('.reviewFields');
  const hint=details.querySelector('#sampleUndoFill + p');
  hint.textContent='Vacío queda pendiente. Cero indica sin margen. Al elegir todos los bordes también reemplazás las excepciones.';
  details.querySelector('summary').textContent='Datos de la pieza';
  details.querySelector('p').remove();
  details.open=true;
  const suggestion=add(fields,'div','','sheetSuggestion');
  suggestion.id='sampleSuggestion';
  suggestion.innerHTML='<span></span><button id="sampleUseCount" type="button"></button>';
  $('sampleCutCount').parentElement.after(suggestion);
  const title=add(fields,'h3','Márgenes de costura');
  add(title,'span','').id='sampleEdgeCount';
  $('sampleEdge').parentElement.before(title);
  const marginTitle=document.createElement('span');
  marginTitle.id='sampleMarginTitle';
  $('sampleAllowance').parentElement.firstChild.replaceWith(marginTitle);
  const warning=add(details,'details','','sheetPrior');
  warning.id='samplePrior';
  warning.innerHTML='<summary>Ver datos anteriores</summary><p></p>';
  fields.before(warning);
  const revert=add(details,'button','Restablecer campos inválidos');
  revert.id='sampleDiscardInvalid';revert.hidden=true;
  for(const id of ['sampleCutCount','sampleAllowance'])$(id).setAttribute('aria-describedby','sampleError');
  workspace.append(details);
  const print=add(body,'div','','sheetPrint');
  print.id='samplePrintBox';
  const note=body.querySelector(':scope > p');
  print.append($('samplePreview'));
  const aside=add(print,'aside','');
  aside.innerHTML='<h2>Imprimir la ficha</h2><div id="samplePrintWarning" role="status"></div>'+
   '<button id="sampleReviewNext">Revisar pendientes</button><button id="sampleDraft">Imprimir borrador o guardar PDF</button>';
  aside.append(note);
  add(body,'footer','⚠  Borrador para el modelista. No usar para corte. Los márgenes no cambian el contorno.','sheetFooter');
  $('sampleView').onclick=()=>preview(true);
  $('sampleEdit').onclick=()=>preview(false);
  $('sampleReviewNext').onclick=()=>$('sampleNext').click();
  $('sampleDraft').onclick=()=>window.print()
 }
 function preview(show){
  $('sampleWorkspace').hidden=show;
  $('samplePrintBox').hidden=$('samplePreview').hidden=!show;
  $('sampleEdit').setAttribute('aria-pressed',String(!show));
  $('sampleView').setAttribute('aria-pressed',String(show));
  $('sampleDialog').scrollTop=0
 }
 function open(result,reviewRows){
  layout();
  preview(false);
  const factor=dxfScale(),pieces=currentShapes(),scope=$('reviewScope').textContent;
  const page=$('samplePreview'),select=$('samplePiece'),edge=$('sampleEdge');
  const count=$('sampleCutCount'),grain=$('sampleGrain'),notches=$('sampleNotches'),allowance=$('sampleAllowance');
  const next=$('sampleNext'),fill=$('sampleFill'),undoFill=$('sampleUndoFill');
  const label=p=>p.label&&p.label!==p.name?p.label+' · '+p.name:p.name;
  const rows=workshop.rows(pieces,factor);
  for(const row of rows){
   const {p}=row;
   const {bounds,perimeter}=reviewOutline(p.nodes);
   row.lengths=[bounds.w,bounds.h,perimeter].map(n=>n*(factor||1))
  }
  const title=pattern?.shape.preset?.name||(!pattern?'Remera ajustable':'Molde del taller');
  $('sampleGarment').textContent=title;
  $('sampleTotal').textContent=rows.length;
  $('sampleList').replaceChildren();
  $('sampleUnit').value=viewUnit;
  page.replaceChildren();
  add(page,'strong','HILVÁN   /   FICHA TÉCNICA   ·   '+new Date().toLocaleDateString('es-AR'),'sampleMark');
  add(page,'h2',title);
  add(page,'p','Borrador para el modelista. No usar para corte. Verificá una medida conocida, líneas de costura, elasticidad, muestra y calce. Sin progresión de talles.','sampleNotice');
  const sheetScope=add(page,'p',scope);
  add(page,'p',!factor?'Falta calibrar. Las unidades de dibujo (u) no son medidas reales.':(sharedAdsScale()?'Escala de lote':'Escala de la copia')+' · '+String(+factor.toPrecision(8)).replace('.',',')+' mm por unidad de dibujo.');
  add(page,'h3','Piezas y datos del taller');
  const status=add(page,'p','');
  add(page,'p','Dibujos sin escala. Márgenes informados por número de borde, desde el punto del mismo número hasta el siguiente. Confirmá si están incluidos en el contorno.');
  select.replaceChildren();
  for(const [i,row] of rows.entries()){
   const {p}=row;
   select.add(new Option(label(p),String(i)));
   const item=add($('sampleList'),'button','');
   item.title=label(p);
   drawing(add(item,'span',''),p.nodes);
   add(item,'strong',pieceLabel(p));
   row.state=add(item,'small','');
   row.button=item;
   item.onclick=()=>{select.selectedIndex=i;choose();refresh()};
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
   row.measure=add(content,'p','');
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
  const report=add(page,'div','');
  function renderReview(items){
   report.replaceChildren();
   for(const {level,title,body} of items){
    const entry=add(report,'div','','sampleRow');
    add(entry,'strong',labels[level]+' · '+title);
    add(entry,'p',body)
   }
  }
  renderReview(result.rows);
  if(pattern?.publication)add(page,'p',creditLines(pattern.publication).join(' · '));
  const current=()=>rows[select.selectedIndex];
  function pendingField(data){
   if(!data.count)return count;
   if(!data.grain)return grain;
   if(!data.notches)return notches;
   if(data.values.includes(null))return allowance;
  }
  function fillControls(){
   const {data,previous,p,prior}=current(),value=data.values[+edge.value];
   const gaps=data.values.filter(v=>v===null).length;
   fill.hidden=value==null||!gaps;
   if(!fill.hidden)fill.textContent='Copiar '+marginText(value)+' a '+gaps+(gaps===1?' borde pendiente':' bordes pendientes');
   undoFill.hidden=!previous;
   $('sampleEdgeCount').textContent=(data.values.length-gaps)+' / '+data.values.length;
   $('sampleMarginTitle').textContent='Margen ('+viewUnit+')';
   const hint=$('sampleSuggestion'),suggest=multiplier(p);
   hint.hidden=!suggest||!!count.value.trim();
   if(!hint.hidden){
    hint.firstElementChild.textContent='El nombre indica x'+suggest+'.';
    $('sampleUseCount').textContent='Usar '+suggest
   }
   const notice=$('sampleNotice');
   notice.classList.toggle('complete',!pendingField(data));
   notice.textContent=prior&&pendingField(data)?'⚠ Cambió la pieza o la escala. Revisá los datos anteriores antes de usarlos.':
    !factor?'⚠ Sin escala. Para calibrar, volvé a la mesa y elegí Medir.':
    !pendingField(data)?'✓ Datos de la pieza completos.':
    gaps?'⚠ '+gaps+(gaps===1?' borde sin margen informado':' bordes sin margen informado'):'⚠ Completá los datos de la pieza.';
   const j=+edge.value;
   $('sampleEdgeName').textContent=j<0?p.nodes.length+' bordes':'Borde '+(j+1)+'  ·  '+(j+1)+' → '+((j+1)%p.nodes.length+1)+(value==null?'':'  ·  '+marginText(value))
  }
  function multiplier(p){
   const name=pieceLabel(p),matches=name.match(/[x×]\s*\d+/gi);
   const match=name.match(/(?:^|\s)[x×]\s*([24])\s*$/i);
   return matches?.length===1&&match?match[1]:''
  }
  function measure(row){
   return row.lengths.map(v=>number(factor&&viewUnit==='cm'?v/10:v)+' '+(factor?viewUnit:'u'))
  }
  function refresh(){
   sheetScope.textContent=scope.replace(/Medidas en (?:mm|cm)/,'Medidas en '+viewUnit);
   let missing=0,edges=0;
   for(const row of rows){
    const {data,notes,margin,state,button}=row;
    const gaps=data.values.filter(v=>v===null).length;
    const field=pendingField(data);
    if(field)missing++;
    state.textContent=!field?'✓ Completa':row.prior?'⚠ Revisar':data.count||data.grain||data.notches||gaps!==data.values.length?'En edición':'Pendiente';
    button.setAttribute('aria-pressed',String(row===current()));
    if(row===current()){
     const [width,height,perimeter]=measure(row);
     $('sampleSize').textContent=width+' × '+height;
     $('samplePerimeter').textContent='Perímetro '+perimeter
    }
    edges+=gaps;
    const [w,h,d]=measure(row);
    row.measure.textContent='Ancho '+w+' · Alto '+h+' · Perímetro '+d;
    notes.textContent='Cantidad de corte · '+(data.count||pending)+' / Hilo · '+(data.grain||pending)+' / Piquetes · '+(data.notches||pending);
    margin.textContent='Márgenes por borde · '+margins(data.values)
   }
   status.textContent=missing?'Piezas con datos pendientes · '+missing+' de '+rows.length+' / Bordes sin margen informado · '+edges+'.':'Datos del taller completos. Revisá la ficha antes de imprimir.';
   $('sampleStatus').textContent=missing?missing+' de '+rows.length+' pendientes':'Datos completos';
   $('samplePrintWarning').textContent=(missing?'⚠ ':'✓ ')+status.textContent;
   $('sampleReviewNext').hidden=!missing;
   $('sampleDraft').textContent=missing?'Imprimir borrador o guardar PDF':'Imprimir o guardar PDF';
   next.disabled=!missing;
   fillControls()
  }
  function showEdge(){
   const {p,data}=current(),i=+edge.value;
   const mixed=i<0&&data.values.some(v=>v!==data.values[0]);
   const value=data.values[Math.max(i,0)];
   allowance.value=mixed||value===null?'':displayMargin(value);
   allowance.placeholder=mixed?'Varios valores':'Pendiente';
   drawing($('sampleEdgeDrawing'),p.nodes,i);
   fillControls()
  }
  function choose(){
   const {p,data,prior}=current();
   $('sampleName').textContent=pieceLabel(p);
   $('samplePrior').hidden=!prior;
   $('samplePrior').open=false;
   $('samplePrior').querySelector('p').textContent=prior?'Cantidad · '+(prior.count||pending)+' / Hilo · '+(prior.grain||pending)+' / Piquetes · '+(prior.notches||pending)+' / Márgenes · '+margins(prior.values):'';
   count.value=data.count;grain.value=data.grain;notches.value=data.notches;
   edge.replaceChildren(new Option('Todos los bordes','-1'));
   const list=document.createDocumentFragment();
   p.nodes.forEach((_,i)=>list.append(new Option((i+1)+' → '+((i+1)%p.nodes.length+1),String(i))));
   edge.append(list);showEdge()
  }
  next.onclick=()=>{
   preview(false);
   for(let offset=0;offset<rows.length;offset++){
    const index=(select.selectedIndex+offset)%rows.length,{data}=rows[index];
    const field=pendingField(data);
    if(!field)continue;
    $('sampleDetails').open=true;
    select.selectedIndex=index;choose();refresh();
    current().button.scrollIntoView({block:'nearest'});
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
   changed();undoFill.focus()
  };
  undoFill.onclick=()=>{
   const row=current();
   if(!row.previous)return;
   row.data.values=row.previous;
   delete row.previous;
   showEdge();changed();allowance.focus()
  };
  function changed(){
   refresh();
   compareProject();
   showSaveState()
  }
  let marginEdited=false;
  function edit(event){
   // Si la cantidad es inválida, aplicar el margen recién al corregirla.
   if(event?.target===allowance)marginEdited=true;
   const data=current().data;
   const invalidCount=!!count.value.trim()&&!/^[1-9]\d{0,4}$/.test(count.value.trim());
   let value=null,invalidMargin=false;
   try{
    if(marginEdited){
     value=reviewValue(allowance.value);
     if(value!==null&&viewUnit==='cm')value=shift(value,1)
     if(value!==null&&!Number.isFinite(value))invalidMargin=true
    }
   }catch{invalidMargin=true}
   const issue=invalidCount?'Indicá una cantidad entera mayor que cero.':invalidMargin?'Indicá un margen en '+viewUnit+' igual o mayor que cero.':'';
   $('sampleError').textContent=issue;
   count.setAttribute('aria-invalid',String(invalidCount));
   allowance.setAttribute('aria-invalid',String(invalidMargin));
   $('sampleDiscardInvalid').hidden=!issue;
   $('sampleUnit').disabled=$('sampleView').disabled=!!issue;
   for(const row of rows)row.button.disabled=!!issue;
   $('samplePrint').disabled=select.disabled=edge.disabled=fill.disabled=undoFill.disabled=next.disabled=!!issue;
   if(issue){showSaveState();return}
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
   if(event)changed();else refresh()
  }
  $('sampleUseCount').onclick=()=>{
   const hint=multiplier(current().p);
   if(hint&&!count.value.trim()){count.value=hint;edit({target:count});count.focus()}
  };
  $('sampleDiscardInvalid').onclick=()=>{
   if(count.getAttribute('aria-invalid')==='true')count.value=current().data.count;
   if(allowance.getAttribute('aria-invalid')==='true'){marginEdited=false;showEdge()}
   edit({target:count})
  };
  $('sampleUnit').onchange=()=>{
   $('deskUnit').value=$('sampleUnit').value;
   $('deskUnit').onchange();
   renderReview(reviewRows());
   showEdge();refresh();
   const {prior}=current();
   if(prior)$('samplePrior').querySelector('p').textContent='Cantidad · '+(prior.count||pending)+' / Hilo · '+(prior.grain||pending)+' / Piquetes · '+(prior.notches||pending)+' / Márgenes · '+margins(prior.values)
  };
  select.onchange=()=>{choose();refresh()};edge.onchange=showEdge;
  for(const field of [count,grain,notches,allowance])field.oninput=edit;
  select.selectedIndex=Math.max(0,pieces.findIndex(p=>p.name===piece));
  choose();edit();
  $('sampleDialog').showModal();
  $('sampleDialog').scrollTop=0;
  showSaveState()
 }
 $('samplePrint').onclick=()=>{
  if(invalid())return;
  if($('sampleNext').disabled)return window.print();
  preview(true);$('sampleReviewNext').focus()
 };
 function canClose(){
  if(!invalid())return true;
  $('sampleError').scrollIntoView({block:'center'});
  $('sampleDialog').querySelector('[aria-invalid=true]')?.focus();
  return false
 }
 $('sampleClose').onclick=()=>{if(canClose())$('sampleDialog').close()};
 $('sampleDialog').oncancel=e=>{if(!canClose())e.preventDefault()};
 window.addEventListener('beforeprint',()=>{
  if($('sampleDialog').open){
   if($('samplePrint').disabled)$('samplePaper').textContent=$('sampleError').textContent;
   else{$('samplePreview').hidden=false;$('samplePaper').append($('samplePreview'))}
  }
 });
 window.addEventListener('afterprint',()=>{
  if($('samplePaper').childElementCount){
   $('samplePrintBox').prepend($('samplePreview'));
   $('samplePreview').hidden=$('samplePrintBox').hidden
  }
  $('samplePaper').replaceChildren()
 });
 return {open,invalid,next:()=>$('sampleNext').click()}
})();
