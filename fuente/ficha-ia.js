// Ficha de una sola pieza. No serializar el estado, los nombres libres ni la foto.
function aiPart(){
 if(!params||drag||mode==='base')throw Error('Volvé a Edición o Propuesta y elegí una pieza.');
 const part=currentShapes().find(p=>p.name===piece);
 if(!part)throw Error('Elegí una pieza de la capa actual.');
 return part
}
function aiRole(part){
 if(!pattern)return part.name;
 const label=part.label.toLowerCase().replace(/[_-]/g,' ');
 return label.match(/\b(delantero|espalda|manga|cuello|canesú|bolsillo|pretina|puño|vista|capucha|falda|frente|trasero|front|back|sleeve)\b/)?.[0]||'sin identificar'
}
// Control de coincidencia de la edición. No es una firma de autenticidad.
function aiReference(part){
 const raw=JSON.stringify([part.name,part.layer,mm,part.nodes]);
 let hash=2166136261;
 for(let i=0;i<raw.length;i++)hash=Math.imul(hash^raw.charCodeAt(i),16777619);
 return 'H'+(hash>>>0).toString(16).padStart(8,'0')
}
// La ficha y sus vértices mantienen las mismas unidades, sin aplicar estimaciones de pantalla.
const aiUnit=()=>mm?'mm':'u';
const aiMeasure=n=>+(n*(mm||1)).toFixed(2);
function aiMeasures(nodes){
 const b=box(points(nodes));
 return {anchoMax:aiMeasure(b.w),altoMax:aiMeasure(b.h),perimetroAprox:aiMeasure(nodes.reduce((s,_,i)=>s+lengthOf(nodes,i),0))}
}
function aiSheet(task=''){
 const part=aiPart(),ref=aiReference(part);
 const pedido=task.trim();
 if(pedido.length>500)throw Error('Resumí el pedido en 500 caracteres.');
 const xy=pair=>pair.map(n=>round(n*(mm||1)));
 const vertices=part.nodes.map(({p,l,r},i)=>({
  punto:i+1,xy:xy(p),...(l?{entrada:xy(l)}:{}),...(r?{salida:xy(r)}:{})
 }));
 return {
  format:'HilvanFicha1',ref,unidad:aiUnit(),
  ...(pedido?{pedido}:{}),
  escala:!mm?'Sin escala física':pattern&&mm===pattern.scale?'Declarada en DXF':'Escala de la edición',
  pieza:part.name,rolSegunRotulo:aiRole(part),medidas:aiMeasures(part.nodes),
  geometria:'Contorno cerrado en orden. X derecha, Y abajo. Bézier cúbica de salida a entrada siguiente. Tiradores absolutos, se mueven con su punto.',
  limites:'Solo esta pieza. No supongas marcas, capas, márgenes, talle, costuras ni calce. No autorices corte.',
  ...(pattern?.publication?{creditos:creditLines(pattern.publication)}:{}),
  consigna:mm?
   'Solo lo pedido. Si faltan datos o es inviable, preguntá. Si no, solo JSON compacto con números. Mové 1–24 puntos distintos, distancia máxima 30 mm por punto. Sin cruces ni espejo automático.':
   'Solo proporciones de dibujo. Pedí calibrar en Hilván antes de cambios físicos.',
  ...(mm?{formatoDeRespuesta:{format:'HilvanCambios1',ref,unidad:'mm',cambios:[{punto:'número',dx:'desplazamiento X',dy:'desplazamiento Y'}]}}:{}),
  vertices
 }
}
// Solo cambian los dos bordes de cada vértice movido, incluidos sus tiradores.
// Descartar por la caja de control antes de muestrear la curva como en el DXF.
function checkAIContour(nodes,moved){
 const affected=new Set();
 for(const point of moved){
  affected.add(point-1);
  affected.add((point-2+nodes.length)%nodes.length)
 }
 const edges=nodes.map((a,i)=>{
  const b=next(nodes,i);
  return box(a.r?[a.p,a.r,b.l,b.p]:[a.p,b.p])
 });
 function samples(i){
  if(!edges[i].line){
   const line=nodes[i].r?poly(nodes,i):[];
   line[0]=nodes[i].p;
   line.push(next(nodes,i).p);
   edges[i].line=line
  }
  return edges[i].line
 }
 const side=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
 const folds=(a,b,c)=>side(a,b,c)===0&&
  (a[0]-b[0])*(c[0]-b[0])+(a[1]-b[1])*(c[1]-b[1])>0;
 function intersects(a,b,c,d){
  // Dos tramos consecutivos comparten un extremo salvo que se replieguen.
  if(b===c)return folds(a,b,d);
  if(d===a)return folds(c,d,b);
  for(let k=0;k<2;k++){
   if(Math.max(a[k],b[k])<Math.min(c[k],d[k])||Math.max(c[k],d[k])<Math.min(a[k],b[k]))return false
  }
  return side(a,b,c)*side(a,b,d)<=0&&side(c,d,a)*side(c,d,b)<=0
 }
 for(const i of affected){
  const a=edges[i];
  for(let j=0;j<edges.length;j++){
   if(j<i&&affected.has(j))continue;
   const b=edges[j];
   if(a.x+a.w<b.x||b.x+b.w<a.x||a.y+a.h<b.y||b.y+b.h<a.y)continue;
   const p=samples(i),q=samples(j);
   for(let u=1;u<p.length;u++)for(let v=i===j?u+1:1;v<q.length;v++){
    if(intersects(p[u-1],p[u],q[v-1],q[v]))
     throw Error('La propuesta cruza o superpone el contorno. Revisá los tramos que empiezan en los puntos '+(i+1)+' y '+(j+1)+'.')
   }
  }
 }
}
function aiProposal(text){
 const part=aiPart();
 if(!mm)throw Error('Usá Medir para definir la escala y copiá otra ficha.');
 if(text.length>12000)throw Error('La respuesta es demasiado larga.');
 let data;
 try{data=parseResponse(text,12000).obj}catch{throw Error('Copiá la respuesta completa y volvé a pegarla sin explicaciones.')}
 const exact=(obj,keys)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k));
 if(!exact(data,['cambios','format','ref','unidad'])||data.format!=='HilvanCambios1'||data.unidad!=='mm')
  throw Error('Pedí los cambios en milímetros con el formato de la ficha.');
 if(data.ref!==aiReference(part))throw Error('La ficha no coincide. Revisá la pieza, la capa y la edición actual.');
 if(!Array.isArray(data.cambios)||!data.cambios.length||data.cambios.length>24)
  throw Error('La propuesta debe mover entre 1 y 24 puntos.');
 if((ops[piece]?.length||0)+data.cambios.length>2000)throw Error('Demasiados cambios en esta pieza.');
 const nodes=copy(part.nodes),seen=new Set(),moves=[];
 for(const item of data.cambios){
  if(!exact(item,['dx','dy','punto']))throw Error('Cada cambio debe indicar punto, dx y dy.');
  const {punto,dx,dy}=item;
  if(!Number.isInteger(punto)||punto<1||punto>nodes.length||seen.has(punto))throw Error('Punto inexistente o repetido.');
  if(!Number.isFinite(dx)||!Number.isFinite(dy)||!(dx||dy)||Math.hypot(dx,dy)>30||Math.max(Math.abs(dx),Math.abs(dy))/mm>10000)
   throw Error('Revisá el desplazamiento del punto '+punto+'. El máximo es 30 mm.');
  seen.add(punto);
  const op=['p',punto-1,dx/mm,dy/mm];
  operate(nodes,op);moves.push(op)
 }
 for(const n of seen){
  const i=n-1;
  if([next(nodes,i),nodes[(i+nodes.length-1)%nodes.length]].some(v=>dist(v.p,nodes[i].p)*mm<.001))
   throw Error('Dos puntos consecutivos quedarían juntos. Revisá la propuesta.')
 }
 checkAIContour(nodes,seen);
 return {part,nodes,moves,changes:data.cambios}
}
const aiNumber=n=>String(n).replace('.',',');
// Los recorridos del taller se comparan localmente. La ficha no necesita el resto del molde.
function aiWalkReport(part,nodes){
 if(!pattern||!walks.some(w=>w?.name===part.name))return '';
 const shapes=patternShapes(ops);
 const lengths=ns=>walks.map(w=>{
  if(!w)return null;
  const contourNodes=w.name===part.name?ns:shapes.find(p=>p.name===w.name).nodes;
  return walkLength(contourNodes,w.start,w.end)
 });
 const original=lengths(part.nodes),proposal=lengths(nodes);
 const row=(name,a,b)=>name+' · '+aiNumber(aiMeasure(a))+' → '+aiNumber(aiMeasure(b))+' mm';
 const rows=[];
 for(const i of [0,1])if(walks[i])rows.push(row('Borde '+(i?'B':'A'),original[i],proposal[i]));
 const gap=pair=>Math.abs(pair[0]-pair[1]);
 if(walks.every(Boolean))rows.push(row('Diferencia',gap(original),gap(proposal)));
 return rows.join('\n')
}
function showAIPreview({part,nodes,changes}){
 const b=box(points(part.nodes).concat(points(nodes))),pad=Math.max(b.w,b.h,1)*.07;
 const path=(ns,color,dash)=>'<path d="'+contour(ns)+'" vector-effect="non-scaling-stroke" stroke-width="2" stroke="'+color+'" stroke-dasharray="'+dash+'"/>';
 const marks=changes.map(c=>'<circle cx="'+nodes[c.punto-1].p[0]+'" cy="'+nodes[c.punto-1].p[1]+'" r="'+pad/6+'" fill="var(--proposal)"/>').join('');
 $('aiDrawing').innerHTML='<svg aria-label="Comparación de contornos" role="img" fill="none" viewBox="'+[b.x-pad,b.y-pad,b.w+2*pad,b.h+2*pad].join(' ')+'">'+path(nodes,'var(--proposal)','none')+path(part.nodes,'var(--base-stroke)','5 4')+marks+'</svg>Actual en naranja punteado · Propuesta en verde';
 const size=ns=>{const m=aiMeasures(ns);return aiNumber(m.anchoMax)+' × '+aiNumber(m.altoMax)};
 $('aiSizes').textContent='Ancho × alto en mm\n'+size(part.nodes)+' → '+size(nodes);
 $('aiWalks').textContent=aiWalkReport(part,nodes);
 $('aiList').textContent=changes.map(c=>'Punto '+c.punto+'   ·   ΔX '+aiNumber(c.dx)+' mm   ·   ΔY '+aiNumber(c.dy)+' mm').join('\n');
 $('aiCheck').hidden=false;
 $('aiReview').hidden=true;
 $('aiDrawing').scrollIntoView?.({block:'nearest'})
}
let reviewedAI='';
function resetAIReview(){
 reviewedAI='';$('aiCheck').hidden=true;$('aiError').textContent='';$('aiReview').hidden=false;
 $('aiWalks').textContent='';
 const part=aiPart(),b=box(points(part.nodes)),pad=Math.max(b.w,b.h,1)*.09;
 const m=aiMeasures(part.nodes);
 $('aiDrawing').innerHTML='<svg role="img" aria-label="Contorno de la pieza seleccionada" viewBox="'+[b.x-pad,b.y-pad,b.w+2*pad,b.h+2*pad].join(' ')+'"><path d="'+contour(part.nodes)+'" fill="var(--selected-piece)" stroke="var(--edge)" stroke-width="1.8" vector-effect="non-scaling-stroke"/></svg>Contorno actual';
 $('aiSizes').textContent='Ancho × alto · '+aiNumber(m.anchoMax)+' × '+aiNumber(m.altoMax)+' '+aiUnit()+'\nPerímetro aprox. · '+aiNumber(m.perimetroAprox)+' '+aiUnit()
}
function aiStep(reply){
 resetAIReview();
 $('pieceQuestion').hidden=$('aiRequest').hidden=reply;$('aiForm').hidden=!reply;
 for(const [id,active] of [['aiAsk',!reply],['aiReply',reply]]){
  $(id).classList.toggle('active',active);$(id).setAttribute('aria-pressed',String(active))
 }
 if(reply)$('aiText').focus()
}
function clearAICopy(){
 $('aiCopied').textContent='';$('aiManual').value='';$('aiManual').hidden=true
}
function prepareAI(){
 const part=aiPart(),ref=aiReference(part);
 pieceChatRevision++;
 if($('aiTools').dataset.ref!==ref){
  $('aiTask').value='';$('aiText').value='';$('aiTools').dataset.ref=ref
 }
 clearAICopy();aiStep(false);$('aiTools').scrollTop=0;
 $('aiReply').disabled=!mm;
 $('aiPiece').textContent=part.label||part.name;
 $('aiPartInfo').textContent=(pattern?'Capa '+part.layer+' · ':'')+part.nodes.length+' puntos · '+(mm?'Milímetros':'Sin escala');
 $('aiTask').placeholder=mm?'Ej. Alargá 10 mm desde el borde inferior y conservá el ancho.':'Ej. ¿Qué proporciones debería revisar?';
 $('aiHint').textContent=mm?'Indicá el borde, la distancia en mm y qué conservar. Si lo dejás vacío, se copia solo la ficha.':
  'Solo podés consultar proporciones. Para aplicar cambios, definí la escala con Medir y copiá una nueva ficha.'
}
$('openAI').onclick=()=>{
 if(!params||mode==='base'||drag)return;
 try{prepareAI();$('aiTools').showModal()}catch(error){message(error.message)}
};
$('closeAI').onclick=()=>$('aiTools').close();
$('aiTask').oninput=()=>{pieceChatRevision++;clearAICopy();$('aiError').textContent='';$('aiText').value=''};
// El archivo conserva los objetos originales. En el chat evitamos repetir sus claves.
function aiRow({punto,xy,entrada,salida}){
 const row=[punto,...xy];
 if(entrada||salida)row.push(entrada||null);
 if(salida)row.push(salida);
 return row
}
function aiBody(){
 const sheet=aiSheet($('aiTask').value);
 if(sheet.pedido&&sheet.unidad==='mm'){
  sheet.filas=true;
  sheet.geometria='Filas [punto,x,y,entrada?,salida?], tiradores [x,y] o null. '+sheet.geometria;
  sheet.vertices=sheet.vertices.map(aiRow)
 }
 return JSON.stringify(sheet)
}
$('aiCopy').onclick=async()=>{
 clearAICopy();$('aiError').textContent='';
 let body;
 try{body=aiBody()}catch(e){$('aiError').textContent=e.message;return}
 const valid=()=>$('aiTools').open&&aiBody()===body;
 try{
  await navigator.clipboard.writeText(body);
  if(valid())$('aiCopied').textContent='Ficha copiada. Pegala con Ctrl + V en tu asistente.'
 }catch{
  if(!valid())return;
  const field=$('aiManual');field.value=body;field.hidden=false;field.focus();field.select();
  $('aiCopied').textContent='El navegador no pudo copiar. Presioná Ctrl + C para copiar el texto seleccionado.'
 }
};
$('aiSave').onclick=()=>{
 try{
  const body=JSON.stringify(aiSheet($('aiTask').value));
  $('aiTools').close();
  return writeDesign(body,'application/json','Hilvan-ficha-IA.json','exportaciones')
 }catch(e){$('aiError').textContent=e.message}
};
$('aiAsk').onclick=()=>aiStep(false);
$('aiReply').onclick=()=>{if(mm)aiStep(true)};
$('aiText').oninput=()=>{
 if(reviewedAI)resetAIReview();
 else $('aiError').textContent=''
};
$('aiCancel').onclick=()=>{$('aiText').value='';aiStep(true)};
$('aiReview').onclick=()=>{
 resetAIReview();
 try{
  const text=$('aiText').value;
  showAIPreview(aiProposal(text));reviewedAI=text
 }catch(e){$('aiError').textContent=e.message}
};
$('aiApply').onclick=()=>{
 if(!reviewedAI||reviewedAI!==$('aiText').value)return;
 let proposal;
 try{proposal=aiProposal(reviewedAI)}catch(e){resetAIReview();$('aiError').textContent=e.message;return}
 remember(lastSnap());
 for(const op of proposal.moves)opFor(piece,op);
 idx=proposal.moves[0][1];mode='new';mark=[];handle='p';tool='point';walkStart=null;
 $('aiTools').dataset.ref='';$('aiTools').close();draw();fitAll(true)
};

// La extensión solo pide el texto de la operación elegida. La mesa conserva
// la búsqueda, la validación geométrica, la vista previa y la confirmación.
function chatRequest(kind){
 if(kind==='photo'){
  if(!currentPhoto||$('dialog').hidden||!$('prompt').value)throw Error('Elegí una foto y la prenda que querés analizar.');
  return $('prompt').value.replace(/\r?\n/g,' ')
 }
 if(kind!=='piece'||!$('aiTools').open)throw Error('Abrí Modificar con IA en la pieza que vas a ajustar.');
 if(!mm)throw Error('Calibrá la pieza con Medir antes de pedir cambios en mm.');
 if(!$('aiTask').value.trim())throw Error('Escribí qué querés cambiar y cuánto, en mm.');
 return aiBody()
}
function reviewChatJSON(kind,raw){
 const photo=kind==='photo',field=$(photo?'answer':'aiText');
 if(field.value.trim())throw Error('Ya hay una respuesta. Revisala o borrala antes de traer otra.');
 if(photo){
  const {obj}=parsePhotoResponse(raw);
  if(!obj||typeof obj!=='object'||!Object.hasOwn(obj,$('garment').value===teeTarget?'supported':'prenda'))
   throw Error('Se esperaba una lectura de la prenda.');
  field.value=raw;
  field.oninput();
  $('summary').scrollIntoView?.({block:'nearest'})
 }else{
  const proposal=aiProposal(raw);
  aiStep(true);
  field.value=raw;
  showAIPreview(proposal);
  reviewedAI=raw
 }
}
let photoChatUsed='',pieceChatRevision=0,pieceChatUsed='';
function pieceChatTicket(){
 return [pieceChatRevision,materialRevision,aiReference(aiPart())].join('.')
}
for(const id of ['garment','garmentDetail','visualOperation','readingType','visualBase'])
 $(id).addEventListener('input',()=>{photoChatRevision++});
function photoChatTicket(){
 return [requestId,photoChatRevision,$('dialog').hidden?0:1].join('.')
}
for(const kind of ['piece','photo']){
 const draft=$(kind+'Draft'),fetchButton=$(kind+'Fetch'),status=$(kind+'ChatStatus');
 draft.addEventListener('hilvan-start',()=>{if(kind==='photo')photoChatRevision++;else pieceChatRevision++});
 draft.addEventListener('hilvan-request',()=>{
  try{
   draft.dataset.prompt=chatRequest(kind);
   draft.dataset.ticket=kind==='photo'?photoChatTicket():pieceChatTicket()
  }
  catch(error){status.textContent=error.message}
 });
 fetchButton.addEventListener('hilvan-json',()=>{
  try{
   const ticket=fetchButton.dataset.ticket;
   if(kind==='photo'&&(!ticket||ticket!==photoChatTicket()||ticket===photoChatUsed||!currentPhoto||$('dialog').hidden))
    throw Error('La respuesta pertenece a una consulta anterior. Revisá la referencia o pegá la lectura a mano.');
   if(kind==='piece'&&(!ticket||!$('aiTools').open||ticket===pieceChatUsed||ticket!==pieceChatTicket()))
    throw Error('La respuesta pertenece a otra consulta. Revisá la pieza y el pedido o pegá los cambios a mano.');
   reviewChatJSON(kind,fetchButton.dataset.answer);
   if(kind==='photo')photoChatUsed=ticket;else pieceChatUsed=ticket;
   fetchButton.hidden=true;
   status.textContent='Respuesta recibida. Revisá la propuesta antes de aplicar.'
  }catch(error){status.textContent=error instanceof SyntaxError?'Revisá la respuesta en ChatGPT.':error.message}
 })
}
