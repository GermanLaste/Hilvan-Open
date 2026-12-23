const stage=$('preview');
let ops={}, mm=0, piece='Delantero', idx=0, handle='p', tool='point', magnet=false,mirror=false,drag=null,mark=[],zoom=1,center=[440,235],before=[],after=[],lastChange=null,scene=[],frame={},dirty=false;
const copy=v=>JSON.parse(JSON.stringify(v));
const selectedShape=()=>scene.find(s=>s.name===piece)||scene[0];
let seamIndex=0,legacy=false,materialRevision=0;
let saveNotice='',exportBusy=false,cleanState=null,pendingProject=null;
// Estado de la ventana. No forma parte del JSON ni del historial de geometría.
let fileSession={};
function recordOpening(file,project){
 const {format}=project;
 fileSession.opened=format;
 if(!workshop.restore(project))fileSession.protectOriginal=file.name||true;
 const target=saveState().format;
 fileSession.conversion=format!==target;
 confirmProject(false);
 cleanState.notice=saveNotice='opened';
 showSaveState();trackProject(file)
}
// La fuente del patrón no cambia en una mesa. Evitar serializar archivo y foto en cada deshacer.
function editionKey(){
 const {source,photo,...data}=saveState();
 return {photo,body:JSON.stringify(pattern?data:{...data,source})}
}
function confirmProject(saved=true){
 if(saved&&fileSession.protectOriginal)fileSession.copySaved=true;
 cleanState={...editionKey(),notice:saved?'saved':''};
 fileSession.issue='';pendingProject=null;
 dirty=false;saveNotice=cleanState.notice
}
function compareProject(){
 fileSession.issue='';
 const current=editionKey();
 dirty=!cleanState||cleanState.photo!==current.photo||cleanState.body!==current.body;
 saveNotice=dirty?'':cleanState.notice
}
let originalCalibration=false;
function showSaveState(){
 const waiting=saveNotice==='download';
 const session=fileSession,notice=session.issue;
 $('confirmDownload').hidden=!waiting;
 $('save').disabled=!!session.busy;
 const protectedCopy=session.protectOriginal&&!session.copySaved;
 const warn=!!(dirty||waiting||notice||protectedCopy);
 $('saveStatus').classList.toggle('pending',warn);
 const brief=waiting?'Verificá la descarga del proyecto.':dirty&&params?'Cambios sin guardar':
  saveNotice==='saved'?'Edición guardada':saveNotice==='opened'?'Proyecto abierto':'';
 const scaleNote=saveNotice&&sharedAdsScale()?' El proyecto no incluye la escala del lote.':'';
 const previous=saveNotice==='saved'?'Sigue vigente el guardado anterior':brief;
 const info=session.busy?'Guardando edición…':notice?[notice,previous].filter(Boolean).join(' · '):
  protectedCopy&&!waiting?'Ficha incompatible · Guardá una copia':brief;
 $('saveStatus').textContent=info+scaleNote;
 $('sampleSaveStatus').textContent=info||'Sin cambios';
 $('sampleSaveStatus').classList.toggle('pending',warn);
 $('sampleConfirmDownload').hidden=!waiting;
 $('sampleSave').disabled=!!session.busy||($('sampleDialog').open&&sampleSheet.invalid());
 $('sampleSave').textContent=protectedCopy?'Guardar copia':'Guardar';
 $('fileProgress').textContent=(info||'Sin cambios pendientes')+scaleNote;
 $('fileProgress').classList.toggle('pending',warn);
 $('save').title='Guardar proyecto · Ctrl + S'+(currentPhoto?(pattern?.sleeve?' · Foto sólo en la sesión':' · Incluye la foto'):'')
}
function refreshFileMenu(){
 if(!deskB||!params)return;
 const {format,photo}=saveState(),source=fileSession.opened;
 $('fileFormat').textContent='Proyecto editable';
 $('fileContext').textContent='Guardá una copia editable '+(photo?'con foto.':currentPhoto?'sin la foto de sesión.':'sin foto.')+
  (pattern?' La biblioteca conserva solo el original.':'')+
  (source&&source!==format?' Guardá una copia aparte para conservar el archivo anterior.':'')+
  (sharedAdsScale()?' La escala compartida queda fuera del proyecto.':'')
}
function markEdited(){
 fileSession.issue='';
 dirty=true;pendingProject=null;saveNotice='';showSaveState()
}
$('confirmDownload').onclick=()=>{
 if(saveNotice!=='download'||drag||fileSession.busy)return;
 const file=pendingProject;
 if(file&&file.body!==JSON.stringify(saveState())){markEdited();return}
 confirmProject();if(file)trackProject(file);showSaveState();
 if(deskB)stage.focus({preventScroll:true})
};
const lastSnap=()=>({
 workshopIds:workshop.snapshot(),
 catalog,legacy,photo:currentPhoto,observation,preferred,origin,comparison,example,
 description:$('desc').textContent,cloud:$('desc').dataset.cloud,params:copy(params),
 ops:copy(ops),mm,originalCalibration,piece,idx,handle,selected,base:$('base').value,mark:copy(mark),
 layer:pattern?deskLayer():null,tool,walks:copy(walks),walkBook:copy(walkBook),dxfFit
});
function toolsState(){
 if(params&&!dirty&&!cleanState)confirmProject(false);
 showSaveState();
 $('undo').disabled=!before.length;$('redo').disabled=!after.length;
 exportControls();
 $('scale').textContent=legacy?(mm?'TRAZADO ANTERIOR':'TRAZADO ANTERIOR · SIN ESCALA'):mm?'ESCALA DE REFERENCIA':'SIN ESCALA · NO CORTAR';
 if(pattern)$('scale').textContent=mm?(mm===pattern.scale?'SEGÚN DXF':'CALIBRADO'):'SIN ESCALA · USÁ MEDIR';
 $('lotButton').hidden=!pattern?.estimatedCm;
 if(pattern?.ads){
  const shared=!!sharedAdsScale();
  const note=mm?'Escala manual':shared?'Escala del lote':pattern.estimatedCm?'Escala estimada':'Escala desconocida';
  $('importInfo').textContent='CADZ '+pattern.version+' · '+pattern.parts.length+' contornos · '+note;
  if(unit()!=='u')$('scale').textContent=mm?'CALIBRADO':shared?'ESCALA DEL LOTE':'ESTIMADOS · VERIFICAR';
  $('importNotes').textContent=(shared?'Escala compartida desde CADZ '+lotScale.version+'. Verificá la pieza. ':estimatedAds()?'Se supone 1 cm por unidad original. Calibrá con Medir o consultá Escala del lote. ':'')+
    'Revisá talle, márgenes y uniones. Sin líneas internas, piquetes ni progresión de talles.'
 }
 $('openAI').disabled=!params||!!drag||mode==='base';
 $('openAI').title=mode==='base'?'Volvé a Edición o Propuesta para modificar una copia':'Preparar y revisar un retoque de la pieza activa';
 $('snap').classList.toggle('active',magnet);
 $('snap').setAttribute('aria-pressed',String(magnet));
 document.querySelectorAll('[data-tool]').forEach(b=>{
  const active=b.dataset.tool===tool;
  b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));b.disabled=!params
 });
 $('zoom').textContent=Math.round(100*zoom)+'%';
}
function initDesk(){
 materialRevision++;
 cameraUnit=0;
 reviewCriteria=null;
 cleanState=pendingProject=null;activeTune=null;
 fileSession={};$('fileChoices').hidden=true;
 $('aiTools').dataset.ref='';$('aiTask').value='';$('aiText').value='';$('aiManual').value='';
 setPhotoFocus(false);
 pattern=null;
 originalCalibration=false;
 dxfFit=null;
 saveNotice='';
 resetWalkBook();
 restoreWalks([null,null]);
 legacy=false;
 before=[];after=[];ops={};mm=0;idx=0;handle='p';piece='Delantero';mark=[];zoom=1;center=[440,235];drag=null;tool='point';dirty=false;lastChange=null;
}
function remember(s){
 if(!s)return;
 materialRevision++;
 before.push(s);if(before.length>60)before.shift();
 after=[];markEdited();toolsState()
}
function revert(redo){
 const a=redo?after:before,b=redo?before:after;if(!a.length||drag)return;
 materialRevision++;
 const s=a.at(-1);
 if(s.sleeveTransition){
  const current=copy(saveState()),photo=currentPhoto,priorClean=cleanState;
  const next=s.sleeveTransition;
  if(!openPattern(next.source,next.layer,next,s.livePhoto||'',true))return;
  if(s.livePhoto)displayPhoto(s.livePhoto);
  a.pop();b.push({sleeveTransition:current,livePhoto:photo});
  before=redo?b:a;after=redo?a:b;
  cleanState=priorClean;compareProject();draw();
  if(deskB)stage.focus({preventScroll:true});
  return
 }
 b.push(lastSnap());a.pop();
 if(currentPhoto!==s.photo||observation!==s.observation){resetReading();displayPhoto(s.photo)}
 showExample(s.example);$('desc').dataset.cloud=s.cloud||'';$('desc').textContent=s.description;
 ({legacy,params,ops,mm,originalCalibration,piece,idx,handle,selected,mark,observation,preferred,origin,comparison}=s);useCatalog(s.catalog);$('base').value=s.base;
 workshop.resume(s.workshopIds);
 tool=mark.length?'measure':'point';mode='new';pendingProject=null;lastChange=null;
 if(pattern){
  dxfFit=s.dxfFit;
  pocketDesk.sync(pattern,params.pockets);
  pieceKit.sync(pattern,params.pieceSet);
  $('editLayer').value=s.layer;
  resetWalkBook(s.walkBook);
  restoreWalks(s.walks);
  tool=s.tool
 }else{titleUpdate();renderControls()}
 compareProject();draw();if(!$('dialog').hidden)review()
}
function setTool(t){
 if(!params||drag)return;
 if(deskB&&t!==tool)$('workSide').scrollTop=0;
 walkStart=null;
 if(t==='seam')seamIndex=0;tool=t;mark=[];handle='p';if(mode==='base'&&!['pan','measure'].includes(t))mode='new';draw()
}
function opFor(name,op){
 const list=ops[name]||[];
 if(list.length>=2000)throw Error('Demasiados cambios en esta pieza.');
 ops[name]=list.concat([op]);
 if(pattern&&op[0]==='cut')for(const edge of [...walks,...walkBook.flatMap(entry=>entry.edges)]){
  if(edge?.name!==name)continue;
  if(edge.start>op[1])edge.start++;
  if(edge.end>op[1])edge.end++;
  if(edge.via>op[1])edge.via++
 }
}
function roomForEdit(name,count=1,edits=ops){
 if((edits[name]?.length||0)+count<=2000)return true;
 $('status').textContent='Esta pieza llegó al límite de cambios. Deshacé un retoque o guardá la edición.';
 return false
}
function mirrorTarget(){
 if(!mirror||tool!=='point')return null;
 const ns=selectedShape().nodes,node=ns[idx],pts=ns.map(n=>n.p);
 const b=box(pts),axis=b.x+b.w/2;
 const opposite=handle==='p'?'p':handle==='r'?'l':'r';
 const twin=v=>[2*axis-v[0],v[1]];
 const i=ns.findIndex(n=>n[opposite]&&dist(n.p,twin(node.p))<.001&&dist(n[opposite],twin(node[handle]))<.001);
 return i<0?null:{i,k:opposite}
}
function translatePoint(name,kind,i,d,target,source=null){
 if(target&&target.i===i&&target.k===kind)d=[0,d[1]];
 if(!d.every(v=>Number.isFinite(v)&&Math.abs(v)<=10000)){
  $('status').textContent='Desplazamiento fuera de rango. Revisá la escala o usá un paso menor.';
  return false
 }
 const pair=target&&(target.i!==i||target.k!==kind);
 if(!roomForEdit(name,pair?2:1,source||ops))return false;
 if(source)ops={...source};
 else{
  if(!d[0]&&!d[1])return false;
  remember(lastSnap())
 }
 opFor(name,[kind,i,...d]);
 if(pair)opFor(name,[target.k,target.i,-d[0],d[1]]);
 return true
}
// mm conserva únicamente escalas físicas declaradas o calibradas.
const estimatedAds=()=>!mm&&!!pattern?.estimatedCm&&!sharedAdsScale();
const inCm=()=>viewUnit==='cm'&&unit()!=='u';
const dxfScale=()=>mm||sharedAdsScale();
const displayFactor=()=>unit()==='u'?1:(dxfScale()||pattern.estimatedCm*10)/(inCm()?10:1);
const unit=()=>dxfScale()||pattern?.estimatedCm?viewUnit:'u';
const num=n=>+(n*displayFactor()).toFixed(2);
const unitText=n=>num(n)+' '+unit();
// El tirador de entrada pertenece al tramo que termina en el ancla.
function activeEdge(ns){return handle==='l'?(idx+ns.length-1)%ns.length:idx}
function visibleHandles(ns){
 return [[idx,'l'],[idx,'r'],[(idx+1)%ns.length,'l'],[(idx+ns.length-1)%ns.length,'r']]
}
function precisionPanel(){
 $('precisionPanel')?.remove?.();
 if(!deskB||!params||mode==='base'||!['point','move'].includes(tool))return;
 const part=selectedShape(),ns=part.nodes,edge=activeEdge(ns),end=(edge+1)%ns.length;
 const units=measureUnits(),size=box(points(ns));
 const panel=document.createElement('div');
 panel.id='precisionPanel';
 const length=n=>decimalMeasure(n*displayFactor())+' '+units;
 const boxLabel='Caja · '+length(size.w)+' × '+length(size.h);
 const outline=ns.reduce((sum,_,i)=>sum+lengthOf(ns,i),0);
 const metrics=document.createElement('div');
 metrics.className='boxSize';
 metrics.textContent=(tool==='move'?ns.length+' puntos':boxLabel)+' · Perímetro ≈ '+length(outline);
 if(tool==='move'){
  panel.innerHTML='<details id="moveBy"><summary>Desplazar por distancia</summary><div class="deltaFields">'+
   ['X','Y'].map((axis,i)=>'<label>Δ'+axis+' <input type="number" step="any" value="0" id="moveBy'+i+'"></label>').join('')+
   '<span>'+units+'</span><button id="applyMove">Mover pieza</button></div></details>';
  panel.prepend(metrics);
  $('inspector').append(panel);
  $('applyMove').onclick=()=>{
   if(drag)return;
   const inputs=[$('moveBy0'),$('moveBy1')],bad=inputs.find(el=>!Number.isFinite(el.valueAsNumber));
   if(bad){$('status').textContent='Revisá el desplazamiento.';bad.focus();return}
   if(translatePoint(piece,'all',idx,inputs.map(el=>el.valueAsNumber/displayFactor()),null)){
    draw();stage.focus({preventScroll:true})
   }
  };
  for(const i of [0,1])$('moveBy'+i).onkeydown=e=>{if(e.key==='Enter')$('applyMove').click()};
  return
 }
 const node=ns[idx],names={p:'Ancla',l:'Entrada',r:'Salida'};
 panel.innerHTML='<div class="anchorRow"><label for="anchorIndex">Ancla</label><input id="anchorIndex" type="number" min="1" max="'+ns.length+'" step="1" value="'+(idx+1)+'"><span>de '+ns.length+'</span><button id="pickAnchor">Ir</button></div>'+
  '<div class="grips" role="group" aria-label="Ancla y tiradores"></div><div id="edgeReadout"></div>';
 const grips=panel.querySelector('.grips');
 function select(index,key,focus){
  if(drag)return;
  idx=index;handle=key;redesk();
  $(focus).focus({preventScroll:true})
 }
 for(const key of ['p','l','r']){
  const button=document.createElement('button');
  button.id='pick-'+key;
  button.disabled=!node[key];
  button.textContent=names[key];
  button.title=key==='p'?'Ancla '+(idx+1):'Tirador de '+names[key].toLowerCase()+(node[key]?'':' · tramo recto');
  button.setAttribute('aria-label',button.title);
  button.setAttribute('aria-pressed',String(handle===key));
  button.onclick=()=>select(idx,key,button.id);
  grips.append(button)
 }
 panel.querySelector('#edgeReadout').textContent='Borde '+(edge+1)+' → '+(end+1)+' · '+(ns[edge].r?'Curva':'Recta')+' ≈ '+length(lengthOf(ns,edge));
 panel.append(metrics);
 $('inspector').querySelector('strong').after(panel);
 const input=$('anchorIndex');
 $('pickAnchor').onclick=()=>{
  if(!input.value||!input.validity.valid){
   $('status').textContent='Elegí un ancla de 1 a '+ns.length+'.';input.focus();return
  }
  select(input.valueAsNumber-1,'p','anchorIndex')
 };
 input.onkeydown=e=>{
  if(e.key==='Enter')$('pickAnchor').click();
  if(e.key==='Escape'){input.value=String(idx+1);stage.focus({preventScroll:true})}
 };
 $('kind').textContent=(ns[edge].r?'Hacer recta':'Hacer curva')+' · '+(edge+1)+' → '+(end+1);
 $('kind').title='Borde activo · '+(edge+1)+' → '+(end+1)
}
function inspector(){
 const boxEl=$('inspector');boxEl.replaceChildren();
 if(!params)return;
 const ns=selectedShape().nodes;
 const label=pattern?pieceLabel(selectedShape()).replace(/&/g,'&amp;').replace(/</g,'&lt;'):piece;
 if(pattern&&mode==='base'&&tool!=='measure'){boxEl.textContent='Original de consulta. Elegí Edición para seguir trabajando.';return}
 if(mode==='base'&&tool!=='measure'){boxEl.textContent='Base original en modo de consulta. Volvé a Propuesta para editar.';return}
 if(tool==='seam'){
  if(pattern)return walkInspector(boxEl);
  const list=seams(scene),[,a,b]=list[seamIndex];
  boxEl.innerHTML='<select id="joinPair" aria-label="Unión a comparar">'+list.map(([label],i)=>'<option value="'+i+'">'+label+' · Δ '+unitText(Math.abs(list[i][1].len-list[i][2].len))+'</option>').join('')+'</select>'+
   '<span class="edgeA">'+a.name+' · '+unitText(a.len)+'</span><span class="edgeB">'+b.name+' · '+unitText(b.len)+'</span>'+
   '<strong class="diff">Diferencia ≈ '+unitText(Math.abs(a.len-b.len))+'</strong>';
  $('joinPair').value=String(seamIndex);$('joinPair').onchange=()=>{seamIndex=Number($('joinPair').value);redesk()};return
 }
 if(tool==='measure'){
  if(mark.length<2){boxEl.textContent=mark.length?'Marcá el segundo extremo.':'Marcá dos extremos. Si conocés la distancia real, podés usarla para definir la escala.';return}
  const d=dist(mark[0],mark[1]);
  const cm=viewUnit==='cm',inputUnit=cm?'cm':'mm',step=cm?0.01:0.1;
  boxEl.innerHTML='<strong>Distancia '+(estimatedAds()?'estimada ':'')+'· '+unitText(d)+'</strong><label>Medida real <input type="number" id="real" min="'+step+'" max="'+(cm?500:5000)+'" step="'+step+'" placeholder="'+inputUnit+'"> '+inputUnit+'</label><button id="cal">Definir escala</button><button id="again">Otra medida</button>';
  $('again').onclick=()=>setTool('measure');
  if(mm&&pattern?.estimatedCm){
   const share=document.createElement('button');
   share.textContent='Escala del lote';share.onclick=openLotScale;boxEl.append(share)
  }
  if(pattern?.sleeve){$('cal').disabled=true;$('cal').title='La copia conserva la escala original. Cambiá la escala antes de crear el recorte.'}
  $('cal').onclick=()=>{
   if(pattern?.sleeve)return;
   const real=$('real').valueAsNumber*(cm?10:1);
   if(!Number.isFinite(real)||real<.1||real>5000||d<.1||real/d>1000||real/d<.0001){$('status').textContent='Usá dos puntos distintos y una medida conocida de '+(cm?'0,01 a 500 cm.':'0,1 a 5000 mm.');return}
   remember(lastSnap());mm=real/d;originalCalibration=originalAdsShape();draw();
   if(pattern?.estimatedCm&&!originalCalibration)$('status').textContent='Escala solo para esta copia. Para compartir, calibrá sobre el original sin retoques.'
  };return
 }
 if(tool==='add'||tool==='pan'||tool==='move'){
  if(deskB&&tool==='move'){
   boxEl.innerHTML='<strong>'+label+'</strong>';
   return
  }
  boxEl.innerHTML='<strong>'+label+'</strong><span>'+({add:'Elegí un tramo para agregar un punto sin deformar la curva.',pan:'Arrastrá el fondo para desplazarte. La rueda acerca y aleja.',move:'Arrastrá una pieza para moverla. Elegí Puntos para modificar el borde.'})[tool]+'</span>';return
 }
 const v=ns[idx][handle],isPoint=handle==='p';
 boxEl.innerHTML='<strong>'+label+' · '+(isPoint?'Punto '+(idx+1):'Tirador')+'</strong>'+['X','Y'].map((l,i)=>'<label>'+l+' <input type="number" id="xy'+i+'" step="any" value="'+num(v[i])+'"></label>').join('')+' '+unit()+'<button id="goXY">Aplicar</button><button id="kind">'+(ns[idx].r?'Hacer recta':'Hacer curva')+'</button><span class="hint">Tramo siguiente · '+unitText(lengthOf(ns,idx))+'</span>';
 const mirrorBox=document.createElement('label');
 mirrorBox.innerHTML='<input type="checkbox" id="mirror" '+(mirror?'checked':'')+'> Espejo'+(mirror&&!mirrorTarget()?' (sin par)':'');
 mirrorBox.title='Mueve también el punto simétrico si existe en la misma pieza. En el eje solo permite movimiento vertical.';
 boxEl.append(mirrorBox);
 $('mirror').onchange=()=>{mirror=$('mirror').checked;inspector();if(deskB){precisionPanel();$('mirror').focus()}};
 $('goXY').onclick=()=>{
  const pos=[0,1].map(i=>$('xy'+i).valueAsNumber);
  const bad=pos.findIndex(x=>!Number.isFinite(x));
  if(bad!==-1){$('status').textContent='Revisá las coordenadas.';$('xy'+bad).focus();return}
  const d=pos.map((x,i)=>x===num(v[i])?0:x/displayFactor()-v[i]);
  if(translatePoint(piece,handle,idx,d,mirrorTarget())){draw();if(deskB)stage.focus({preventScroll:true})}
 };
 for(const i of [0,1])$('xy'+i).onkeydown=e=>{if(e.key==='Enter')$('goXY').click()};
 $('kind').onclick=()=>{
  if(drag||!roomForEdit(piece))return;
  remember(lastSnap());
  if(deskB)idx=activeEdge(ns);
  opFor(piece,[ns[idx].r?'line':'bend',idx,0,0]);handle='p';draw();
  if(deskB)stage.focus({preventScroll:true})
 }
}
// Las cotas son máximos del dibujo. La misma conversión sirve para las dos versiones.
const measureFactor=displayFactor;
const measureUnits=()=>estimatedAds()?unit()+' est.':unit();
const decimalMeasure=value=>value.toFixed(2).replace('.',',');
function dimensionChange(value,base){
 const diff=Number(((value-base)*measureFactor()).toFixed(2));
 return diff?(diff>0?'+':'')+decimalMeasure(diff):''
}
function originalBounds(sel){
 const source=mode==='base'?null:pattern?pattern.parts.find(p=>p.name===sel.name&&!p.localPocket&&!p.kitId):
  currentShapes(true).find(p=>p.name===sel.name);
 return source&&box(points(source.nodes))
}
function showPieceMetrics(sel,bounds,base){
 const factor=measureFactor(),units=measureUnits();
 $('metricView').textContent=mode==='base'?'Original':base?'Edición vs. original':'Pieza nueva';
 $('metricPiece').textContent=pieceLabel(sel);
 $('metricPiece').title=$('metricPiece').textContent;
 for(const [key,id,change] of [['w','metricWidth','widthChange'],['h','metricHeight','heightChange']]){
  const value=bounds[key]*factor;
  $(id).textContent=decimalMeasure(value)+' '+units;
  $(change).textContent=base?dimensionChange(bounds[key],base[key]):'';
  $(id).title=base?'Original · '+decimalMeasure(base[key]*factor)+' '+units:'';
 }
 const scale=$('scaleAction');
 scale.textContent=estimatedAds()?'Estimación · Calibrar':!dxfScale()?'Falta indicar una medida real':
  sharedAdsScale()?'Escala de lote':pattern?.ads?'Escala individual':pattern&&mm===pattern.scale?'Escala del DXF':'Escala de referencia';
 scale.classList.toggle('uncertain',!dxfScale());
 scale.title='Medir una distancia conocida y comprobar la escala';
 $('scaleGroup').hidden=!pattern?.estimatedCm;
 $('scaleGroup').textContent=canShareScale()?'Compartir escala…':'Revisar lote…';
 if(!pattern&&!$('emptyPhoto').hidden)pieceDiagram(sel,bounds)
}
$('scaleAction').onclick=()=>setTool('measure');
$('closeMeasures').onclick=()=>$('measurements').close();
$('compareMeasures').onclick=()=>{
 if(!params||drag)return;
 renderMeasurements();
 $('measurements').showModal();
 $('measureScroll').scrollTop=$('measureScroll').scrollLeft=0
};
function renderMeasurements(){
 const original=new Map(currentShapes(true).map(p=>[p.name,p]));
 const edited=new Map(currentShapes().map(p=>[p.name,p]));
 const factor=measureFactor();
 const units=estimatedAds()?unit()+' estimados, sin calibrar':!dxfScale()?'u · falta calibrar':
  unit()+(sharedAdsScale()?' con escala del lote':pattern?.ads?' con escala individual':'');
 const size=b=>b?decimalMeasure(b.w*factor)+' × '+decimalMeasure(b.h*factor):'—';
 $('measureContext').textContent='Ancho × alto máximos en '+units+(pattern&&deskLayer()?' · Capa '+deskLayer():'');
 const rows=$('measureRows');
 rows.replaceChildren();
 // Un recorte nuevo, como un canesú, no se compara con la espalda entera.
 for(const name of new Set([...edited.keys(),...original.keys()])){
  const start=original.get(name),end=edited.get(name),part=end||start;
  const a=start&&box(points(start.nodes)),b=end&&box(points(end.nodes));
  const row=document.createElement('tr'),heading=document.createElement('th');
  heading.scope='row';
  const label=pieceLabel(part)+(pattern&&!deskLayer()&&pattern.layers.length>1?' · '+part.layer:'');
  if(end){
   const button=document.createElement('button');
   button.textContent=label;
   button.onclick=()=>{$('measurements').close();selectPart(name);stage.focus({preventScroll:true})};
   heading.append(button)
  }else heading.textContent=label;
  row.append(heading);
  for(const value of [size(a),size(b)]){
   const cell=document.createElement('td');cell.textContent=value;row.append(cell)
  }
  for(const key of ['w','h']){
   const cell=document.createElement('td');
   const diff=a&&b?dimensionChange(b[key],a[key]):'';
   cell.textContent=!a||!b?'—':diff||'0,00';
   if(diff)cell.className='changed';
   row.append(cell)
  }
  rows.append(row)
 }
}
const moreActions=$('deskMore');
moreActions.ontoggle=()=>{if(moreActions.open)refreshFileMenu()};
moreActions.onclick=e=>{if(e.target.closest('button'))moreActions.open=false};
window.addEventListener('pointerdown',e=>{
 if(moreActions.open&&!moreActions.contains(e.target))moreActions.open=false
});
moreActions.onfocusout=e=>{if(e.relatedTarget&&!moreActions.contains(e.relatedTarget))moreActions.open=false};
// Cotas de pantalla. La referencia es el máximo del contorno actual, no el borde original.
// Omitimos la cota si tapa otra pieza o sale del área visible. La barra conserva los valores.
function draftDimensions(bounds,base,others){
 const {w,h,u,sx,sy}=frame;
 const project=b=>({l:sx+b.x*u,t:sy+b.y*u,r:sx+(b.x+b.w)*u,b:sy+(b.y+b.h)*u});
 const {l,t,r,b}=project(bounds),occupied=others.map(project);
 const clear=(x,y,right,bottom)=>x>34&&right<w-3&&y>25&&bottom<h-48&&
  !occupied.some(p=>x<p.r+5&&right>p.l-5&&y<p.b+5&&bottom>p.t-5);
 function dimension(key,start,end,sides){
  const vertical=key==='h',length=end-start;
  const size=decimalMeasure(bounds[key]*measureFactor())+' '+measureUnits();
  const delta=base&&dimensionChange(bounds[key],base[key]);
  const label=delta&&length>8*(size.length+delta.length)+58?size+' ('+delta+')':size;
  if(length<8*size.length+30)return '';
  const axis=sides.find(v=>vertical?clear(v-10,start,v+10,end):clear(start,v-10,end,v+10));
  if(axis===undefined)return '';
  const transform=vertical?'translate('+axis+' '+end+') rotate(-90)':'translate('+start+' '+axis+')';
  return '<g data-dimension="'+key+'" pointer-events="none" transform="'+transform+'">'+
   '<path d="M0 -7V7 M0 0H'+length+' M6 -3L0 0l6 3 M'+length+' -7v14 M'+(length-6)+' -3l6 3 -6 3" fill="none" stroke="var(--measure)" stroke-width="1.15"/>'+
   '<text x="'+length/2+'" y="4" text-anchor="middle" font-size="13" font-weight="600" paint-order="stroke" stroke="var(--deep)" stroke-width="5" stroke-linejoin="round" fill="var(--measure)">'+label+'</text></g>'
 }
 return dimension('w',l,r,[t-21,b+21])+dimension('h',t,b,[l-21,r+21])
}
function redesk(live=false){
 const walking=!!pattern&&tool==='seam'&&mode!=='base';
 if(walking&&photoFocus)setPhotoFocus(false);
 $('walkPanel').hidden=!walking;
 $('editor').classList.toggle('walking',walking);
 $('pieceMetrics').hidden=!params;
 if(!params){referenceMarks.sync();traceAdvice.hide();$('inspector').replaceChildren();toolsState();organizeDesk();return}
 const all=pattern?patternShapes(mode==='base'?{}:ops,mode==='base'):null;
 scene=pattern?all.filter(editablePart):currentShapes(mode==='base');
 if(!live)organizeDesk();
 const sel=selectedShape();piece=sel.name;
 if(!live)pieceStyleControls(sel);
 if(!sel.nodes[idx])idx=0;if(!sel.nodes[idx][handle])handle='p';
 referenceMarks.sync();
 const rect=deskB&&stage.getBoundingClientRect();
 const w=rect.width||stage.clientWidth||900,h=rect.height||stage.clientHeight||500;
 const baseUnit=Math.max(.01,Math.min((w-44)/892,(h-100)/446));
 if(deskB&&!cameraUnit)cameraUnit=baseUnit;
 const u=(cameraUnit||baseUnit)*zoom;
 const sx=(w+25)/2-center[0]*u,sy=(h-34)/2-center[1]*u;
 const desired=63*displayFactor()/u,mag=10**Math.floor(Math.log10(desired));
 const step=[1,2,5,10].find(n=>n*mag>=desired)*mag/displayFactor();
 const small=step*u/5,major=step*u;
 frame={w,h,u,sx,sy,small:step/5};
 let out='<svg class="cad" xmlns="http://www.w3.org/2000/svg" style="cursor:'+({point:'default',move:'move',pan:'grab',seam:'grab',add:'crosshair',measure:'crosshair'})[tool]+'" viewBox="0 0 '+w+' '+h+'"><defs><pattern id="grid" width="'+major+'" height="'+major+'" x="'+sx+'" y="'+sy+'" patternUnits="userSpaceOnUse">';
 for(let j=0;j<5;j++)out+='<path d="M 0 '+(small*j)+' H '+major+' M '+(small*j)+' 0 V '+major+'" stroke="'+(j?'var(--grid)':'var(--grid-major)')+'" stroke-width="'+(j?.8:1.6)+'"/>';
 out+='</pattern></defs><rect width="100%" height="100%" fill="url(#grid)"/><g transform="translate('+sx+' '+sy+') scale('+u+')">';
 const line=(a,b,color,dash='')=>'<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+color+'" stroke-width="'+1.25/u+'" stroke-dasharray="'+dash+'" pointer-events="none"/>';
 const text=(x,y,t,c,size=12)=>'<text pointer-events="none" x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size/u+'" fill="'+c+'" font-weight="600">'+String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</text>';
 const handles=mode!=='base'&&['point','add'].includes(tool);
 const bounds=box(points(sel.nodes)),base=originalBounds(sel),otherBoxes=[];
 for(const s of scene){
  const p=s.nodes,b=s===sel?bounds:box(points(p)),x=b.x+b.w/2,y=b.y+b.h*(pattern ? .5 : .6);
  if(s!==sel)otherBoxes.push(b);
  const act=s===sel&&mode!=='base',color=act?'var(--selection)':'var(--edge)';
  const n=pattern?scene.indexOf(s):pieceNames.indexOf(s.name);
  out+='<path data-piece="'+n+'" d="'+contour(p)+'" stroke="'+color+'" stroke-width="'+(act?2:1.6)/u+'" fill="'+(act?'var(--selected-piece)':'var(--piece)')+'" fill-opacity=".56"/>';
  const dh=b.h*.23;
  if(!pattern&&b.h*u>76){
   const xg=x-b.w*.32;
   out+=line([xg,y-dh],[xg,y+dh],color);
   for(let sign of [-1,1])for(let f of [-1,1])out+=line([xg,y+sign*dh],[xg+f*3/u,y+sign*(dh-6/u)],color);
  }
  const label=pieceLabel(s);
  if(b.w*u>Math.max(56,label.length*7)&&b.h*u>21){
   const size=clamp(Math.min(b.w*u/Math.max(10,label.length*.7),b.h*u*.44),13,16);
   out+=text(x,pattern?y+size*.33/u:y,label,act?'var(--ink)':'var(--ink)',size)
  }
  if(!pattern&&b.h*u>98&&b.w*u>111)out+=text(x,y+19/u,'P'+String(n+1).padStart(2,'0')+'   /   '+p.length+' pts','var(--ink)',10);
  if(tool==='add')out+='<path d="'+contour(p)+'" data-piece="'+n+'" fill="none" data-hit="1" stroke="transparent" stroke-width="'+14/u+'"/>';
 }
 let placementWarning='';
 if(pattern&&mode!=='base')for(const [index,placement] of pieceMeasures.locations().entries()){
  const outline=accessoryOutline(placement,scene);
  if(!outline)continue;
  const suggested=index>=(params.placements?.length||0);
  const {x,y,cx,cy,nodes,label,warning}=outline,color=warning?'var(--error)':suggested?'var(--guide)':'var(--mark)';
  if(!suggested&&warning&&!placementWarning)placementWarning=warning;
  out+='<g class="'+(suggested?'suggestedMark':'accessoryMark')+'" pointer-events="none" transform="translate('+x+' '+y+') rotate('+placement.angle+')">'+
   '<path class="accessoryOutline" '+(tool==='move'?'data-placement="'+index+'" pointer-events="all" ':'')+'transform="translate('+(-cx)+' '+(-cy)+')" d="'+contour(nodes)+'" fill="'+color+
   '" fill-opacity=".15" stroke="'+color+'" stroke-width="'+2/u+'" stroke-dasharray="'+6/u+' '+3/u+'"/>'+
   '<g transform="scale('+1/u+')" stroke="'+color+'" stroke-width="2" fill="none">'+
   '<circle r="4"/><path d="M4 0H23M16 -5L23 0L16 5"/></g></g>'+
   text(x,y+19/u,suggested?'Sugerencia · Arrastrá':(warning?'Revisar · ':'')+label+' · '+placement.angle+'°',color,11)
 }
 if(pattern)for(const s of all){
  if(editablePart(s))continue;
  const d=s.closed?contour(s.nodes):'M '+s.nodes.map(v=>v.p.join(' ')).join(' L ');
  out+='<path d="'+d+'" stroke="var(--guide)" opacity=".68" fill="none" stroke-width="'+1.1/u+'" stroke-dasharray="'+4/u+' '+4/u+'" pointer-events="none"/>';
 }
 if(mode==='both')for(const s of currentShapes(true))out+='<path d="'+contour(layoutPart(s,pattern?.layout).nodes)+'" stroke="var(--base-stroke)" fill="none" stroke-width="'+1.5/u+'" stroke-dasharray="'+6/u+' '+5/u+'" pointer-events="none"/>';
 if(tool==='seam'&&mode!=='base'&&!pattern){
  const list=seams(scene);if(!list[seamIndex])seamIndex=0;
  const [,a,b]=list[seamIndex];
  for(const edge of [a,b])out+='<path d="'+edge.path+'" stroke="'+(edge===a?'var(--guide)':'var(--mark)')+'" stroke-width="'+4/u+'" stroke-linecap="round" fill="none" pointer-events="none"/>';
 }
 if(handles||tool==='measure'||(walking&&walkSlot>=0)){
  for(const s of scene){
   const ns=s.nodes,n=pattern?scene.indexOf(s):pieceNames.indexOf(s.name);
   if(pattern&&s!==sel&&tool==='point')continue;
   const active=s===sel&&tool==='point';
   const edge=deskB?activeEdge(ns):idx;
   if(active)out+='<path data-active-edge="'+edge+'" d="M '+ns[edge].p.join(' ')+' '+segment(ns,edge)+'" stroke="var(--mark)" fill="none" stroke-width="'+2.5/u+'" pointer-events="none"/>';
   ns.forEach((node,i)=>{
    const r=(active?4.1:2.85)/u;
    out+='<rect class="node" data-piece="'+n+'" data-index="'+i+'" data-type="p" x="'+(node.p[0]-r)+'" y="'+(node.p[1]-r)+'" width="'+2*r+'" height="'+2*r+'" rx="'+1/u+'" fill="'+(active&&idx===i?'var(--mark)':'var(--pin)')+'" stroke="'+(active?'var(--selection)':'var(--edge)')+'" stroke-width="'+1.45/u+'"/>'
   });
   if(active){
    const entries=visibleHandles(ns);
    for(const [j,k] of entries){const a=ns[j],v=a[k];if(!v)continue;
     out+=line(a.p,v,'var(--mark)',3/u+' '+3/u)+'<circle class="node" data-piece="'+n+'" data-index="'+j+'" data-type="'+k+'" cx="'+v[0]+'" cy="'+v[1]+'" r="'+4.7/u+'" fill="var(--mark)" stroke="var(--pin)" stroke-width="'+1/u+'"/>'
    }
    if(deskB){
     const v=ns[idx][handle];
     out+='<circle data-active-grip="'+handle+'" cx="'+v[0]+'" cy="'+v[1]+'" r="'+8/u+'" stroke="var(--selection)" stroke-width="'+2/u+'" stroke-dasharray="'+(handle==='p'?'none':4/u+' '+2/u)+'" fill="none" pointer-events="none"/>'
    }
   }
  }
 }
 out+=traceAdvice.drawNotice(sel,live);
 if(walking)out+=walkOverlay(all,u);
 if(deskB&&$('reviewDialog').open)out+=seamFit.overlay(u)+cutGuide.overlay(u);
 for(const a of mark)out+='<circle cx="'+a[0]+'" cy="'+a[1]+'" r="'+4/u+'" fill="var(--mark)" pointer-events="none"/>';
 if(mark.length===2){
  const [a,b]=mark,m=mix(a,b,.5);out+=line(a,b,'var(--mark)')+text(m[0],m[1]-9/u,unitText(dist(a,b)),'var(--mark)',13)
 }
 out+='</g>';
 if(['point','move','pan'].includes(tool))out+=draftDimensions(bounds,base,otherBoxes);
 out+='<rect width="100%" height="23" fill="var(--ruler)"/><rect width="32" height="100%" fill="var(--ruler)"/>'+
  '<path d="M32 '+h+'V23H'+w+'" fill="none" stroke="var(--measure)"/>'+
  '<text class="rtext" x="16" y="14" text-anchor="middle">'+(estimatedAds()?'≈':'')+unit()+'</text>';
 for(let i=Math.ceil((32-sx)/small);i*small+sx<w;i++){
  const x=sx+i*small;out+='<path d="M '+x+' 23v-'+(i%5?4:8)+'" stroke="var(--measure)"/>';
  if(i%5===0&&x>48&&x<w-15)out+='<text class="rtext" x="'+x+'" y="12" text-anchor="middle">'+num(i*step/5)+'</text>';
 }
 for(let i=Math.ceil((23-sy)/small);i*small+sy<h;i++){
  const y=sy+i*small;out+='<path d="M 32 '+y+'h-'+(i%5?4:8)+'" stroke="var(--measure)"/>';
  if(i%5===0&&y>32&&y<h-6){
   const value=num(i*step/5);
   const pos=String(value).length<=3?'x="12" y="'+(y+4)+'"':'transform="translate(16 '+y+') rotate(-90)"';
   out+='<text class="rtext" '+pos+' text-anchor="middle">'+value+'</text>'
  }
 }
 stage.innerHTML=out+'</svg>';
 const help={seam:'Comparación de recorridos sin tolerancias ni embebido. '+(mm?'Escala de referencia.':'u = unidades de dibujo. Medí para calibrar.'),point:'Arrastrá un cuadrado o un tirador naranja. Rueda para acercar.',add:'Tocá el borde para dividir el tramo.',pan:'Arrastrá para desplazar la mesa.',move:'Arrastrá el interior de la pieza.',measure:'Elegí dos puntos para medir en línea recta.'};
 $('status').textContent=mode==='base'?'Original · Solo lectura':(mode==='both'?'Naranja punteado = original. ':'')+help[tool];
 if(pattern&&mode==='new'&&tool==='move')$('status').textContent=placementWarning?'⚠ '+placementWarning:
  deskB?'':'Usá Ver pieza para acercar o Todas para volver al conjunto.';
 if(walking){
  $('status').textContent=(walkSlot<0?'Bordes sin ajuste por embebido.':walkStart?'Tocá el final del mismo borde.':'Tocá dos cuadrados o ingresá los números de punto.')+(dxfScale()?'':estimatedAds()?' Recorridos estimados en '+unit()+'.':' Sin escala. Usá Medir para calibrar.');
  if(!live)showWalks(all)
 }
 if(!live){pieceMeasures.update(sel,bounds);inspector();if(deskB)precisionPanel()}toolsState();
 if(!live||drag?.delta)showPieceMetrics(sel,bounds,base);
 if((pattern||deskB)&&!live)patternPanel();
 if(pattern&&!live)syncTuning(sel);
 if(!live||drag?.delta)refreshSketch();
 if(!live)showTuneInfo()
}
function world(e){
 const r=stage.getBoundingClientRect();
 return [(e.clientX-r.left-frame.sx)/frame.u,(e.clientY-r.top-frame.sy)/frame.u]
}
// Un único radio en píxeles CSS. En los solapes gana el centro más cercano,
// sin áreas transparentes que intercepten el tirador vecino.
function gripTarget(p,target){
 if(!deskB||tool!=='point'||mode==='base')return target;
 const sel=selectedShape(),ns=sel.nodes,id=pattern?scene.indexOf(sel):pieceNames.indexOf(sel.name);
 if(target.piece!==undefined&&Number(target.piece)!==id)return target;
 let best=12,hit=target;
 const consider=(i,k)=>{
  const a=ns[i][k];
  if(!a)return;
  const d=dist(p,a)*frame.u;
  if(d<best||d===best&&i===idx&&k===handle){
   best=d;hit={piece:id,index:i,type:k}
  }
 };
 for(let i=0;i<ns.length;i++)consider(i,'p');
 for(const [i,k] of visibleHandles(ns))consider(i,k);
 return hit
}
function snapAt(p){return magnet?p.map(x=>Math.round(x/frame.small)*frame.small):p}
function zoomAt(scale,p=center){
 const prev=zoom;zoom=clamp(scale,Math.min(zoom,.15),12);
 center=mix(p,center,prev/zoom);redesk(true)
}
function fitAll(single=false,extra=[]){
 if(!params||!scene.length||drag)return;
 const b=box((single===true?[selectedShape()]:single?.nodes?[single]:scene.concat(extra)).flatMap(s=>points(s.nodes)));
 const w=Math.max(10,frame.w-44),h=Math.max(10,frame.h-100),base=cameraUnit||Math.min(w/892,h/446);
 center=[b.x+b.w/2,b.y+b.h/2];zoom=clamp(.91*Math.min(w/(b.w||1),h/(b.h||1))/base,.00001,12);redesk(true)
}
stage.addEventListener('wheel',e=>{if(!params||drag)return;e.preventDefault();zoomAt(zoom*(e.deltaY>0?.86:1/.86),world(e))},{passive:false});
stage.onpointerdown=e=>{
 if(!params||drag||e.button===2)return;
 e.preventDefault();stage.focus({preventScroll:true});
 const p=world(e),d=e.button===0?gripTarget(p,e.target.dataset):e.target.dataset,n=Number(d.index);
 if(pattern&&mode!=='base'&&tool==='move'&&e.button===0&&d.placement!==undefined){
  const location=pieceMeasures.locations()[Number(d.placement)];
  if(location)pieceMeasures.begin(e,location);
  return
 }
 if(tool==='seam'&&e.button===0&&d.walk!==undefined){
  setWalkVia(Number(d.walk),n);return
 }
 const hit=pattern?scene[Number(d.piece)]:scene.find(s=>s.name===pieceNames[Number(d.piece)]);
 if(pattern&&tool==='seam'&&mode!=='base'&&e.button===0&&hit&&d.type==='p'){
  pickWalkPoint(hit,n);return
 }
 const pan=e.button===1||tool==='pan'||tool==='seam';
 if(tool==='measure'&&!pan){
  const a=hit&&d.type?hit.nodes[n].p:snapAt(p);
  mark=mark.length===1?[mark[0],a]:[a];redesk();return
 }
 if(!pan&&mode==='base')return;
 if(!pan&&hit){
  piece=hit.name;idx=d.type?n:0;handle=d.type||'p';
  if(tool==='add'){
   const nearestPt=nearest(hit.nodes,p);
   if(nearestPt.d*frame.u>13||hit.nodes.length>=(pattern?10000:120)){$('status').textContent='Elegí un borde que admita otro punto.';return}
   if(nearestPt.t<=.005||nearestPt.t>=.995){$('status').textContent='Ahí ya hay un punto.';return}
   if(!roomForEdit(piece))return;
   remember(lastSnap());opFor(piece,['cut',nearestPt.i,nearestPt.t,0]);idx=nearestPt.i+1;handle='p';setTool('point');return
  }
  if(tool==='point'&&!d.type){
   const np=nearest(hit.nodes,p);
   idx=np.d*frame.u<=12?np.i:0;redesk();return
  }
 }
 const kind=pan||!hit?'pan':tool==='move'?'all':handle;
 drag={id:e.pointerId,kind,x:e.clientX,y:e.clientY,center:center.slice(),start:lastSnap(),ref:hit&&hit.nodes[idx]?.[handle],delta:false};
 drag.twin=kind==='pan'?null:mirrorTarget();
 stage.setPointerCapture(e.pointerId);redesk()
};
stage.onpointermove=e=>{
 if(!params)return;
 const p=world(e);$('coords').textContent='X '+num(p[0])+'   Y '+num(p[1])+' '+unit();
 if(!drag||drag.id!==e.pointerId)return;
 let delta=[(e.clientX-drag.x)/frame.u,(e.clientY-drag.y)/frame.u];
 if(drag.kind==='pan'){center=minus(drag.center,delta);redesk(true);return}
 if(!drag.delta&&Math.hypot(...delta)*frame.u<1.5)return;
 if(drag.kind==='p')delta=minus(snapAt(plus(drag.ref,delta)),drag.ref);
 if(e.shiftKey)delta[Math.abs(delta[0])>Math.abs(delta[1])?1:0]=0;
 if(drag.kind==='placement')return pieceMeasures.move(delta);
 if(!translatePoint(piece,drag.kind,idx,delta,drag.twin,drag.start.ops))return;
 drag.delta=true;redesk(true);
 const v=selectedShape().nodes[idx][handle];
 if($('xy0')&&drag.kind!=='all'){ $('xy0').value=num(v[0]);$('xy1').value=num(v[1]) }
};
function release(cancel){
 if(!drag)return;const old=drag;drag=null;
 if(stage.hasPointerCapture(old.id))stage.releasePointerCapture(old.id);
 if(old.kind==='placement')return pieceMeasures.finish(old,cancel);
 if(cancel){ops=old.start.ops;center=old.center}
 else if(old.delta)remember(old.start);
 redesk()
}
function finishPointer(e,cancel){
 if(drag&&(!e||e.pointerId===drag.id))release(cancel)
}
stage.onpointerup=stage.onlostpointercapture=e=>finishPointer(e,false);
stage.onpointercancel=e=>finishPointer(e,true);
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>setTool(b.dataset.tool));
$('undo').onclick=()=>revert(false);$('redo').onclick=()=>revert(true);
$('snap').onclick=()=>{magnet=!magnet;toolsState()};
$('more').onclick=()=>zoomAt(zoom*1.25);$('less').onclick=()=>zoomAt(zoom/1.25);$('fit').onclick=()=>fitAll();$('focusPiece').onclick=()=>fitAll(true);
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.target.closest?.('dialog[open]'))return;
 if(e.key==='Escape'&&moreActions.open){moreActions.open=false;moreActions.querySelector('summary').focus();return}
 if($('largeReference').open||$('measurements').open||$('examplesDialog').open||$('lotDialog').open||$('lotPhotoDialog').open||$('linkLot').open)return;
 if($('editor').hidden||$('libraryPanel').open||$('cadPanel').open||$('patterns').open||$('exports').open||$('aiTools').open||$('catalogPanel').open)return;
 if(e.key==='Escape'&&!$('dialog').hidden&&!$('tips').open){toggleReading(false);return}
 if(e.key==='Escape'&&photoFocus&&!$('tips').open&&!drag){setPhotoFocus(false);return}
 const deskShortcut=(e.ctrlKey||e.metaKey)&&!e.altKey;
 if(params&&deskShortcut&&e.key.toLowerCase()==='s'&&!$('tips').open){
  e.preventDefault();if(!drag)$('save').click();return
 }
 const undoRange=e.target.type==='range'&&deskShortcut&&['z','y'].includes(e.key.toLowerCase());
 if(!params||$('tips').open||!undoRange&&['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;
 if(e.altKey)return;
 if(e.key==='Escape'){if(drag)release(true);else setTool('point');return}
 if(drag)return;
 const k=e.key.toLowerCase();
 if(e.ctrlKey||e.metaKey){
  if(k==='z'||k==='y'){e.preventDefault();revert(k==='y'||e.shiftKey)}
  return
 }
 if(k==='f'){fitAll(true);return}
 if(toolKeys[k])setTool(toolKeys[k]);
 const dir={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]}[k];
 if(dir&&mode!=='base'&&['point','move'].includes(tool)){
  const unitStep=(inCm()?0.1:1)/displayFactor();
  e.preventDefault();
  if(translatePoint(piece,tool==='move'?'all':handle,idx,dir.map(n=>n*(e.shiftKey?5:1)*unitStep),mirrorTarget()))draw()
 }
});
window.addEventListener('resize',()=>{if(params)redesk(true)});
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(params&&!drag)redesk(true)}).observe(stage);
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
function safeSwitch(){return !dirty||confirm(saveNotice==='download'?'Verificá que el proyecto esté en Descargas antes de salir. ¿Continuar?':'Hay cambios sin guardar. ¿Descartarlos y continuar?')}
function exportControls(){
 $('reviewOpen').disabled=!params||!!drag;
 $('fileExport').disabled=$('openExports').disabled=$('export').disabled=exportBusy||!params||!!drag;
 $('dxfCm').disabled=$('dxf').disabled=!dxfScale()||$('export').disabled
}
async function saveExport(unit){
 const svg=unit==='svg';
 if(exportBusy||!params||drag||(!svg&&!dxfScale()))return;
 const result=$('exportResult');
 const report=(text,issue=true)=>{result.textContent=text;result.classList.toggle('issue',issue)};
 exportBusy=true;exportControls();
 report('Preparando la exportación…',false);
 let failed=false;
 try{
  const raw=svg?vectorExport(currentShapes(),pattern?.publication,mm):exportGuide(unit);
  const name=designName().replace(/-(audaces-cm|guia-mm)$/i,'')+(!svg&&sharedAdsScale()?'-lote':'');
  const suffix=svg?'-borrador.svg':unit==='cm'?'-audaces-cm.dxf':'-guia-mm.dxf';
  const original=pattern?.source.name.toLowerCase()===(name+suffix).toLowerCase();
  const kind=svg?'SVG':unit==='cm'?'DXF en centímetros':'DXF en milímetros';
  const note=dirty?'\nPara conservar la edición'+(currentPhoto&&!pattern?.sleeve?' y la foto':'')+' en Hilván, usá Guardar proyecto.':'';
  const saved=await writeDesign(raw,svg?'image/svg+xml':'application/dxf',name+(original?'-copia':'')+suffix,'exportaciones',
   text=>{failed=true;report(text)});
  if(saved)report(kind+(saved==='saved'?' guardado.':' enviado a Descargas. Verificá el archivo.')+note,false);
  else if(!failed)report('Exportación cancelada. La edición sigue abierta.');
  return saved
 }catch(error){report('No se pudo exportar. '+error.message)}
 finally{exportBusy=false;exportControls()}
}
$('dxfCm').onclick=()=>saveExport('cm');
$('dxf').onclick=()=>saveExport('mm');
$('export').onclick=()=>saveExport('svg');
function saveState(){
 if(pattern)return workshop.attach(patternState());
 const b=catalog[selected];
 const data={format:'Hilvan3',legacy,observation,selected,params,ops,mm,comparison,photo:currentPhoto};
 if(!observation)data.manual=true;
 if(b.ops)return workshop.attach({...data,format:'Hilvan4',selected:0,source:baseFile(b.name,b,b.ops,b.mm)});
 return workshop.attach(data)
}
function readState(d){
 if(!d||!['Hilvan1','Hilvan2','Hilvan3','Hilvan4'].includes(d.format)||![0,1,2].includes(d.selected))throw Error();
 const manual=d.manual===true&&d.observation===null&&['Hilvan3','Hilvan4'].includes(d.format);
 const obs=manual?null:check(d.observation),p=check({...d.params,view:'ambas'});
 // La vista auxiliar valida los siete índices. La vista real pertenece a la lectura.
 delete p.view;
 if(fields.some(k=>p[k]==null))throw Error();
 const edits=d.format==='Hilvan1'?{}:checkedOps(d.ops);
 const factor=d.format==='Hilvan1'?0:d.mm;
 if(!validScale(factor))throw Error();
 if(d.format==='Hilvan3'&&typeof d.legacy!=='boolean')throw Error();
 if(d.format==='Hilvan4'){
  if(d.selected!==0||d.legacy!==false||d.source?.format!=='HilvanBase1')throw Error();
  return {obs,p,edits,factor,classic:false,source:nativeBase(d.source)}
 }
 return {obs,p,edits,factor,classic:d.format!=='Hilvan3'||d.legacy}
}
