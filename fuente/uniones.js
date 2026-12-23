// Los índices siguen a los vértices de cada pieza aunque se inserten puntos.
// Guardamos el sentido elegido para que un retoque no cambie de borde.
let walks=[null,null],walkSlot=0,walkStart=null;
// La selección activa es una copia de trabajo. Guardar el par fija sus
// extremos, pero la longitud se sigue midiendo sobre el contorno vigente.
let walkBook=[];
const pairLimit=40;
function checkedWalkBook(input=[],parts,changes){
 const invalid=()=>{throw Error('Revisá los nombres y los bordes de los pares guardados.')};
 if(!Array.isArray(input)||input.length>pairLimit)invalid();
 const names=new Set();
 return input.map(entry=>{
  const name=entry?.name;
  if(typeof name!=='string'||!name||name.length>60||name!==name.trim()||/[\x00-\x1f]/.test(name)||names.has(name.toLowerCase()))invalid();
  names.add(name.toLowerCase());
  const edges=checkedWalks(entry.edges,parts,changes);
  if(!edges.every(Boolean))invalid();
  return {name,edges}
 })
}
function transferJacketBook(saved,model,extended,parts,shapes){
 const origins=extended?[0,0,1,2,2,3,4,5,6,7]:[0,0,1,2,3,4,5,6,7];
 return transferWalkBook(saved,model,parts,shapes,origins)
}
// El recorte sustituye A/B por la costura nueva. Los pares nombrados
// se trasladan solo si cada borde completo queda en un mismo paño.
// origins[i] identifica la pieza original de shapes[i] antes de moverla.
// model.parts usa el mismo orden, con las posiciones y nombres definitivos.
function walkTransfer(model,parts,shapes,origins,scale){
 return function transfer(edge){
  const source=parts.findIndex(p=>p.name===edge.name);
  if(source<0)return null;
  const original=parts[source].nodes;
  const count=walkSteps(original,edge.start,edge.end);
  const matches=[];
  for(const [i,origin] of origins.entries()){
   if(origin!==source)continue;
   const nodes=shapes[i].nodes,target=model.parts[i];
   if(nodes.length!==target.nodes.length)continue;
   const indices=new Map();
   let prev=null,steps=0;
   for(let n=0;n<=count;n++){
    const k=(edge.start+n)%original.length;
    const hits=[];
    nodes.forEach(({p},j)=>{if(dist(original[k].p,p)*scale<1e-6)hits.push(j)});
    if(hits.length!==1)break;
    const j=hits[0];
    if(prev!==null){
     // Admitir marcas nuevas sobre el segmento, nunca un atajo por el corte.
     steps+=walkSteps(nodes,prev,j);
     if(steps>=nodes.length||Math.abs(walkLength(nodes,prev,j)-lengthOf(original,(k+original.length-1)%original.length))*scale>1e-6)break
    }
    indices.set(k,j);prev=j
   }
   if(indices.size!==count+1)continue;
   const start=indices.get(edge.start),end=indices.get(edge.end);
   const error=walkLength(original,edge.start,edge.end)*scale-walkLength(target.nodes,start,end)*model.scale;
   if(Math.abs(error)>.001)continue;
   matches.push({...edge,name:target.name,start,end,...(edge.via===undefined?{}:{via:indices.get(edge.via)})})
  }
  return matches.length===1?matches[0]:null
 }
}
function transferWalkBook(saved,model,parts,shapes,origins,book=walkBook,scale=mm){
 if(!book.length&&!pattern?.multiWalks?.length)return '';
 const transfer=walkTransfer(model,parts,shapes,origins,scale);
 const kept=[],omitted=[];
 for(const {name,edges} of book){
  const mapped=edges.map(transfer);
  if(mapped.every(Boolean))kept.push({name,edges:mapped});
  else omitted.push('«'+name+'»')
 }
 if(kept.length)saved.walkBook=checkedWalkBook(kept,model.parts,{});
 tramos.transfer(saved,model,parts,shapes,origins,book,scale);
 const warning=omitted.length===1?'Queda en el original':'Quedan en el original';
 return (book.length?'Pares trasladados a la copia: '+kept.length+' de '+book.length+'.':'')+
  (saved.multiWalks?.length?' Consultá Recorridos entre paños en Revisar molde.':'')+
  (omitted.length?'\n'+warning+' '+omitted.join(', ')+'. Revisá esos bordes en la copia.':'')
}
function resetWalkBook(book=[]){
 walkBook=book;
 $('pairName').value='';
 $('pairMessage').textContent='';
 $('walkLibrary').open=!!book.length;
 renderWalkBook(0)
}
function renderWalkBook(index){
 const select=$('pairChoice');
 select.replaceChildren();
 walkBook.forEach(({name},i)=>{
  const item=document.createElement('option');
  item.value=String(i);item.textContent=name;select.append(item)
 });
 select.value=String(index);
 $('pairList').hidden=!walkBook.length;
 $('bookSummary').textContent='Mis pares · '+walkBook.length;
 $('pairName').value=walkBook[index]?.name||''
}
$('pairChoice').onchange=()=>{
 $('pairName').value=walkBook[Number($('pairChoice').value)]?.name||'';
 $('pairMessage').textContent='Pulsá Cargar para ver los bordes de este par.'
};
function changeWalkBook(action){
 if(!pattern||drag)return;
 const index=Number($('pairChoice').value),entry=walkBook[index];
 const notify=text=>{$('pairMessage').textContent=text};
 if(action!=='add'&&!entry)return;
 if(action==='load'){
  remember(lastSnap());
  restoreWalks(copy(entry.edges));compareProject();redesk();
  $('pairName').value=entry.name;
  return notify('Par cargado · '+entry.name)
 }
 if(action==='remove'){
  remember(lastSnap());walkBook.splice(index,1);
  renderWalkBook(0);
  return notify('Par eliminado. Podés deshacerlo.')
 }
 const name=$('pairName').value.trim(),target=action==='add'?walkBook.length:index;
 if(!walks.every(Boolean))return notify('Marcá ambos bordes antes de guardar el par.');
 if(!name||name.length>60||/[\x00-\x1f]/.test(name))return notify('Escribí un nombre de hasta 60 caracteres.');
 if(target>=pairLimit)return notify('Llegaste al límite de '+pairLimit+' pares.');
 if(walkBook.some((e,i)=>i!==target&&e.name.toLowerCase()===name.toLowerCase()))return notify('Ese nombre ya existe. Elegí otro o actualizá el par.');
 remember(lastSnap());
 walkBook[target]={name,edges:copy(walks)};
 renderWalkBook(target);
 notify((action==='add'?'Par agregado · ':'Par actualizado · ')+name)
}
$('pairLoad').onclick=()=>changeWalkBook('load');
$('pairAdd').onclick=()=>changeWalkBook('add');
$('pairUpdate').onclick=()=>changeWalkBook('update');
$('pairRemove').onclick=()=>changeWalkBook('remove');
const walkColors=['var(--guide)','var(--mark)'];
function restoreWalks(pair){
 walks=pair;
 walkSlot=walks.indexOf(null);
 walkStart=null
}
function checkedWalks(input,parts,changes){
 if(input===undefined)return [null,null];
 const invalid=()=>{throw Error('La comparación guardada contiene extremos inválidos.')};
 if(!Array.isArray(input)||input.length!==2)invalid();
 return input.map(edge=>{
  if(edge===null)return null;
  const part=parts.find(p=>p.closed&&p.name===edge?.name);
  if(!part)invalid();
  const size=part.nodes.length+(changes[part.name]||[]).filter(op=>op[0]==='cut').length;
  const {name,start,end}=edge;
  if(start===end||![start,end].every(i=>Number.isInteger(i)&&i>=0&&i<size))invalid();
  const {via,backward}=edge;
  if(via!==undefined&&(!Number.isInteger(via)||via<0||via>=size||via===start||
    (via-start+size)%size>=(end-start+size)%size))invalid();
  if(backward!==undefined&&typeof backward!=='boolean')invalid();
  return {name,start,end,...(via!==undefined?{via}:{}),...(backward?{backward}:{})}
 })
}
function walkSteps(nodes,start,end){
 const size=nodes.length;
 if(![start,end].every(i=>Number.isInteger(i)&&i>=0&&i<size))throw Error('Extremos fuera del contorno.');
 return (end-start+size)%size
}
function walkLength(nodes,start,end){
 const count=walkSteps(nodes,start,end);
 let length=0;
 for(let j=0;j<count;j++)length+=lengthOf(nodes,(start+j)%nodes.length);
 return length
}
function chooseWalk(part,start,end){
 const nodes=part.nodes;
 if(![start,end].every(i=>Number.isInteger(i)&&i>=0&&i<nodes.length)||start===end){
  $('status').textContent='Elegí dos puntos distintos del 1 al '+nodes.length+'.';
  return
 }
 if(walkSlot<0)return;
 remember(lastSnap());
 if(walkLength(nodes,start,end)>walkLength(nodes,end,start))[start,end]=[end,start];
 walks[walkSlot]={name:part.name,start,end};
 restoreWalks(walks);
 redesk()
}
function pickWalkPoint(part,index){
 if(walkSlot<0){
  $('status').textContent='Elegí Cambiar en A o B para reemplazar un recorrido.';
  return
 }
 if(walkStart&&walkStart.name!==part.name){
  $('status').textContent='El segundo punto debe pertenecer al mismo contorno. Podés cancelar el primero.';
  return
 }
 piece=part.name;
 if(walkStart)chooseWalk(part,walkStart.index,index);
 else{
  walkStart={name:piece,index};
  redesk()
 }
}
function walkInspector(boxEl){
 if(walkSlot<0){
  boxEl.textContent='Tocá un cuadrado de cada borde o elegí los puntos intermedios en el panel. Usá Insertar si falta un vértice.';
  return
 }
 const part=selectedShape();
 const heading=document.createElement('strong');
 heading.className='walkName';
 heading.textContent=(walkSlot===0?'A':'B')+' · '+part.label;
 boxEl.append(heading);
 const inputs=['Desde','Hasta'].map(text=>{
  const label=document.createElement('label');
  label.textContent=text;
  const field=document.createElement('input');
  field.type='number';field.min=1;field.max=part.nodes.length;field.className='walkInput';
  field.placeholder='1–'+part.nodes.length;
  label.append(field);boxEl.append(label);
  return field
 });
 if(walkStart)inputs[0].value=walkStart.index+1;
 const apply=document.createElement('button');
 apply.className='main';apply.textContent='Marcar borde';
 apply.onclick=()=>chooseWalk(part,inputs[0].valueAsNumber-1,inputs[1].valueAsNumber-1);
 for(const field of inputs)field.onkeydown=e=>{if(e.key==='Enter')apply.click()};
 boxEl.append(apply);
 if(walkStart){
  const cancel=document.createElement('button');
  cancel.textContent='Cancelar punto';
  cancel.onclick=()=>{walkStart=null;redesk()};
  boxEl.append(cancel)
 }
}
function walkOverlay(parts,u){
 let svg='';
 walks.forEach((edge,slot)=>{
  if(!edge)return;
  const part=parts.find(p=>p.name===edge.name);
  if(!editablePart(part))return;
  const ns=part.nodes;
  const segments=['M '+ns[edge.start].p.join(' ')];
  const count=walkSteps(ns,edge.start,edge.end);
  for(let j=0;j<count;j++)segments.push(segment(ns,(edge.start+j)%ns.length));
  svg+='<path d="'+segments.join(' ')+'" stroke="'+walkColors[slot]+'" stroke-width="'+5/u+'" fill="none" stroke-linejoin="round"/>';
  for(const i of [edge.start,edge.end]){
   const [x,y]=ns[i].p;
   svg+='<circle cx="'+x+'" cy="'+y+'" r="'+7/u+'" stroke="'+walkColors[slot]+'" stroke-width="'+2/u+'" fill="none"/>'
  }
  if(walkSlot<0){
   for(let j=1;j<count;j++){
    const i=(edge.start+j)%ns.length;
    if(i===edge.via)continue;
    const [x,y]=ns[i].p,r=4/u;
    svg+='<rect pointer-events="all" cursor="pointer" data-walk="'+slot+'" data-index="'+i+'" x="'+(x-r)+'" y="'+(y-r)+'" width="'+2*r+'" height="'+2*r+'" fill="var(--pin)" stroke="'+walkColors[slot]+'" stroke-width="'+1.5/u+'"><title>Punto '+(i+1)+'</title></rect>';
   }
  }
  if(edge.via!==undefined){
   const [x,y]=ns[edge.via].p,r=8/u;
   svg+='<path data-via="'+slot+'" d="M '+x+' '+(y-r)+' l '+r+' '+r+' '+(-r)+' '+r+' '+(-r)+' '+(-r)+' Z" fill="'+walkColors[slot]+'" stroke="var(--pin)" stroke-width="'+2/u+'"/>';
  }
 });
 if(walkStart){
  const [x,y]=parts.find(p=>p.name===walkStart.name).nodes[walkStart.index].p;
  svg+='<circle cx="'+x+'" cy="'+y+'" r="'+8/u+'" stroke="'+walkColors[walkSlot]+'" stroke-width="'+3/u+'" fill="none"/>'
 }
 return '<g pointer-events="none">'+svg+'</g>'
}
function setWalkVia(slot,index){
 const edge=walks[slot];
 if(!edge||index===edge.via)return;
 remember(lastSnap());
 if(index===undefined)delete edge.via;else edge.via=index;
 redesk()
}
function walkViaControls(row,edge,nodes,slot){
 const count=walkSteps(nodes,edge.start,edge.end);
 const line=document.createElement('div');line.className='between walkVia';
 row.append(line);
 const label=document.createElement('label');
 label.textContent='Punto intermedio ';
 const select=document.createElement('select');
 select.setAttribute('aria-label','Punto intermedio '+(slot?'B':'A'));
 const option=(value,text)=>{
  const opt=document.createElement('option');opt.value=value;opt.textContent=text;select.append(opt)
 };
 option('',count>1?'Sin marcar':'Usá Insertar');
 for(let j=1;j<count;j++){
  const i=(edge.start+(edge.backward?count-j:j))%nodes.length;
  option(String(i),String(i+1))
 }
 select.disabled=count===1;
 select.value=String(edge.via??'');
 select.onchange=()=>setWalkVia(slot,select.value===''?undefined:Number(select.value));
 label.append(select);line.append(label);
 if(count>1){
  const flip=document.createElement('button');
  flip.textContent='Invertir sentido';
  flip.title='Leer el mismo borde desde el extremo opuesto';
  flip.onclick=()=>{
   remember(lastSnap());
   if(edge.backward)delete edge.backward;else edge.backward=true;
   redesk()
  };
  line.append(flip)
 }
}
function walkIntervals(nodes,edge){
 const chain=(start,end)=>Array.from({length:walkSteps(nodes,start,end)},(_,j)=>{
  const i=(start+j)%nodes.length,a=nodes[i],b=next(nodes,i);
  return a.r?[a.p,a.r,b.l,b.p]:[a.p,b.p]
 });
 const pair=[chain(edge.start,edge.via),chain(edge.via,edge.end)];
 return edge.backward?pair.reverse():pair
}
function measuredWalkIntervals(parts){
 const [a,b]=walks.map(w=>walkIntervals(parts.find(p=>p.name===w.name).nodes,w));
 return a.map((chain,i)=>flatJoin.drawingInterval(chain,b[i]))
}
// Reproducir solo las inserciones mantiene los índices de la mesa y la forma
// de la base. Un punto nuevo corresponde al mismo parámetro del tramo original.
function originalWalkParts(parts){
 const originals=[];
 for(const name of new Set(walks.map(w=>w.name))){
  const source=pattern.parts.find(p=>p.name===name);
  const current=parts.find(p=>p.name===name);
  if(!source?.closed||!current?.closed||source.layer!==current.layer)return null;
  const nodes=copy(source.nodes);
  for(const op of ops[name]||[])if(op[0]==='cut')operate(nodes,op);
  if(nodes.length!==current.nodes.length||nodes.some((n,i)=>
    !Number.isInteger(n.edge)||n.edge!==current.nodes[i].edge))return null;
  originals.push({name,nodes})
 }
 return originals
}
function originalWalkIntervals(parts){
 const originals=originalWalkParts(parts);
 return originals&&measuredWalkIntervals(originals)
}
function showWalkIntervals(parts){
 const box=$('walkIntervals');
 box.replaceChildren();box.hidden=!walks.every(Boolean);
 if(box.hidden)return;
 if(!walks.every(w=>w.via!==undefined)){
  box.textContent='Para comparar por tramos, marcá un punto intermedio en A y en B.';
  return
 }
 let values;
 try{values=measuredWalkIntervals(parts)}
 catch{box.textContent='No se pudo medir un tramo. Revisá si hay puntos repetidos o un borde discontinuo.';return}
 const title=document.createElement('strong');
 title.textContent='Tramos · '+unit()+(estimatedAds()?' estimados':!dxfScale()?' sin escala':'');
 box.append(title);
 const add=cells=>{
  const row=document.createElement('div');row.className='walkInterval';
  for(const text of cells){
   const span=document.createElement('span');span.textContent=text;row.append(span)
  }
  box.append(row)
 };
 const fmt=n=>String(num(n)).replace('.',',');
 add(['Tramo','A','B','B − A']);
 values.forEach(({left,right,difference},i)=>add([String(i+1),fmt(left),fmt(right),(num(difference)>0?'+':'')+fmt(difference)]));
 const note=document.createElement('div');note.className='sub';
 note.textContent='El tramo 1 llega al rombo. Un signo + indica que B es más largo. Sin tolerancia aplicada.';
 box.append(note)
}
function showWalks(parts){
 const rows=$('walkRows');
 rows.replaceChildren();
 $('clearWalk').disabled=!walkStart&&!walks.some(Boolean);
 const lengths=walks.map((edge,slot)=>{
  const row=document.createElement('div');row.className='walkRow';
  const top=document.createElement('div');top.className='between';
  const heading=document.createElement('b');
  heading.textContent=slot===0?'A':'B';
  const change=document.createElement('button');
  change.textContent=slot===walkSlot?'En selección':edge?'Cambiar':'Elegir';
  change.disabled=slot===walkSlot;
  change.onclick=()=>{walkSlot=slot;walkStart=null;redesk()};
  top.append(heading);top.append(change);row.append(top);
  rows.append(row);
  if(!edge){
   heading.textContent+=slot===walkSlot&&walkStart?' · Elegí el final':' · Sin marcar';
   return null
  }
  const part=parts.find(p=>p.name===edge.name);
  const {nodes}=part;
  const len=walkLength(nodes,edge.start,edge.end);
  heading.textContent+=' · '+unitText(len);
  const description=document.createElement('p');
  const path=[edge.start,edge.via,edge.end].filter(i=>i!==undefined);
  description.textContent=part.label+' · '+(edge.backward?path.reverse():path).map(i=>i+1).join(' → ');
  if(pattern.layers.length>1)description.textContent+=' · Capa '+part.layer;
  row.append(description);
  const bottom=document.createElement('div');bottom.className='between';
  const chord=document.createElement('span');chord.className='sub';
  chord.textContent='Recta · '+unitText(dist(nodes[edge.start].p,nodes[edge.end].p));
  const reverse=document.createElement('button');
  reverse.textContent='Otro lado';
  reverse.title='Seguir el otro recorrido entre los mismos puntos';
  reverse.onclick=()=>{
   remember(lastSnap());
   [edge.start,edge.end]=[edge.end,edge.start];
   delete edge.via;delete edge.backward;
   redesk()
  };
  bottom.append(chord);bottom.append(reverse);row.append(bottom);
  if(walkSlot<0)walkViaControls(row,edge,nodes,slot);
  return len
 });
 const [a,b]=lengths;
 showWalkIntervals(parts);
 const delta=$('walkDelta');
 delta.textContent='';
 if(a!==null&&b!==null){
  const difference=Math.abs(a-b);
  delta.textContent='Diferencia ≈ '+unitText(difference);
  if(num(difference)>0)delta.textContent+=a>b?' · A es más largo':' · B es más largo'
 }
}
$('clearWalk').onclick=()=>{
 if(walks.some(Boolean))remember(lastSnap());
 restoreWalks([null,null]);redesk()
};
