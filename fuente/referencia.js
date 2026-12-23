// SPDX-License-Identifier: MPL-2.0
// Coordenadas relativas a la foto completa. Nunca se incorporan al molde.
const referenceMarks=(()=>{
 const layer=$('photoLayer'),tools=$('markTools'),mode=$('markMode'),image=$('picture');
 let marks=[],past=[],future=[],gesture=null,original=null,edges=null,open=false;
 const region=()=>marks.find(m=>m.kind==='region');
 const shortcuts=document.querySelectorAll('#traceShortcuts button[data-mark]');
 for(const button of shortcuts)button.onclick=()=>{
  if(gesture)return;
  $('markShow').checked=true;mode.value=button.dataset.mark;mode.onchange();
  if(mode.value!=='pan')layer.focus({preventScroll:true})
 };
 function simpleTrace(on){
  if(on){
   $('markShow').checked=true;
   if(!['trace','move','erase'].includes(mode.value))mode.value='trace'
  }
  tools.classList.toggle('quickTrace',on);
  $('traceOptions').setAttribute('aria-expanded',String(!on));
  $('traceOptions').textContent=on?'Más opciones':'Ver menos'
 }
 $('traceOptions').onclick=()=>{simpleTrace(!tools.classList.contains('quickTrace'));paint()};
 $('startTrace').onclick=()=>{
  if(!currentPhoto||drag)return;
  toggleReading(false);setPhotoFocus(true);
  $('markShow').checked=true;mode.value='trace';simpleTrace(true);toggle(true);
  layer.focus();$('photoBox').scrollIntoView({block:'nearest'})
 };
 function backToPhoto(){
  toggle(false);setPhotoFocus(false);
  if(!$('garment').value)$('garment').value=autoTarget;
  toggleReading(true);photoOptionsOpen(false)
 }
 $('traceBack').onclick=()=>{
  if(drag||gesture||proposal||practice||params)return;
  backToPhoto();$('identifyPhoto').click()
 };
 $('draftJacket').onclick=()=>{
  if(drag||gesture||practice||!samMask.direct||!localVision.available())return;
  backToPhoto();
  const scan=$('scanJacket');
  scan.focus();
  if(scan.getAttribute('aria-expanded')==='false'&&scan.getAttribute('aria-busy')!=='true')scan.click()
 };
 const distances=new WeakMap();
 const guideLayers={fold:'DOBLEZ',dart:'PINZA',seam:'COSTURA_INTERNA'};
 let cursor=null,keyboardStart=null,proposal=null,cutTrial=null,practice=false;
 function layout(w,h,[x,y]){
  if(!open)return;
  Object.assign(layer.style,{width:w+'px',height:h+'px',left:'calc(50% + '+(x-w/2)+'px)',top:'calc(50% + '+(y-h/2)+'px)'})
 }
 function toggle(on){
  open=on;tools.hidden=layer.hidden=!on;
  $('markPhoto').setAttribute('aria-expanded',String(on));
  if(on){renderPhoto();paint()}
  else{
   // Ocultar las herramientas no equivale a descartar la silueta de práctica.
   if(!practice||params||proposal?.[0].kind!=='trace')proposal=null;
   gesture=cutTrial=null;$('traceDraft').hidden=true;
   practiceHint()
  }
 }
 function practiceHint(){
  if(!practice||params||$('pickGarment')?.value!=='')return;
  $('pickHint').textContent=!open?'Volvé a Marcar para seguir con el dibujo de ejemplo o elegí otra base.':
   !$('markShow').checked?'Activá Ver marcas para ver el dibujo.':
   !$('detectOutline').hidden&&!marks.some(m=>m.kind==='trace')?'Elegí Detectar contorno para volver a probar o trazá el borde a mano.':
   'Usá las herramientas de Marcar para seguir con el dibujo de ejemplo.'
 }
 function clear(){
  simpleTrace(false);
  practice=false;
  cursor=keyboardStart=null;
  $('markOverlay').checked=false;$('markLine').selectedIndex=0;
  $('cutBend').value='0';
  $('traceGuides').checked=false;
  marks=[];past=[];future=[];edges=original=null;
  mode.value='region';$('traceLength').value='';$('markEdges').checked=false;$('markShow').checked=true;
  toggle(false)
 }
 // El contraste de color también puede corresponder a estampas y sombras.
 function contrast(){
  const c=document.createElement('canvas'),scale=Math.min(1,600/Math.max(image.naturalWidth,image.naturalHeight));
  const w=c.width=Math.max(1,Math.round(image.naturalWidth*scale)),h=c.height=Math.max(1,Math.round(image.naturalHeight*scale));
  const ctx=c.getContext('2d');ctx.drawImage(image,0,0,w,h);
  const {data}=ctx.getImageData(0,0,w,h),out=ctx.createImageData(w,h);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
   const i=4*(x+w*y);
   for(let j=i;j<i+4;j++){
    if(Math.max(Math.abs(data[j-4]-data[j+4]),Math.abs(data[j-w*4]-data[j+w*4]))<55)continue;
    out.data.set([255,205,20,220],i);break
   }
  }
  ctx.putImageData(out,0,0);return c
 }
 function detect(lines){
  proposal=null;paint();
  const hint=$('markHint');
  if(!lines&&contours(marks,1,1).at(-1)?.closed===false){
   hint.textContent='Cerrá el calco actual antes de buscar otra silueta.';return
  }
  const {a,b}=region()||{a:[0,0],b:[1,1]},w=image.naturalWidth,h=image.naturalHeight;
  const x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]),u=Math.abs(a[0]-b[0]),v=Math.abs(a[1]-b[1]);
  const overlaps=m=>[x,y].every((n,i)=>Math.max(m.a[i],m.b[i])>n&&Math.min(m.a[i],m.b[i])<n+[u,v][i]);
  if(marks.some(m=>m.kind==='hidden'&&overlaps(m))){
   hint.textContent='Hay una zona oculta. Revisá el encuadre o trazá a mano.';return
  }
  const c=document.createElement('canvas'),f=Math.min(1,384/Math.max(u*w,v*h));
  c.width=Math.max(1,Math.round(u*w*f));c.height=Math.max(1,Math.round(v*h*f));
  const ctx=c.getContext('2d');
  ctx.drawImage(image,x*w,y*h,u*w,v*h,0,0,c.width,c.height);
  const shape=isolatedOutline(ctx.getImageData(0,0,c.width,c.height).data,c.width,c.height,lines);
  if(!shape){hint.textContent='No se aisló una silueta. Encuadrá una sola prenda con fondo uniforme y espacio alrededor.';return}
  if(!shape.length){hint.textContent='Sin líneas interiores claras. Podés marcarlas a mano.';return}
  if(shape.length+marks.length>120){hint.textContent='La propuesta supera el límite de 120 marcas.';return}
  const point=([px,py])=>[x+u*px,y+v*py];
  proposal=lines?shape.map(([a,b])=>({kind:'line',a:point(a),b:point(b),nature:'Por revisar'})):shape.map((pos,i)=>{
   const p=point(pos);
   return {kind:'trace',a:p,b:p,close:i===shape.length-1}
  });
  paint();$('acceptOutline').focus()
 }
 $('detectOutline').onclick=()=>detect(false);
 // La regla pertenece sólo al dibujo sintético. La silueta se calcula
 // a partir de los píxeles con el mismo detector que usa una foto.
 $('traceExample').onclick=async()=>{
  if(params||currentPhoto||$('welcome').hidden||drag)return;
  const id=++requestId;
  try{
   const canvas=document.createElement('canvas');
   canvas.width=900;canvas.height=660;
   const ctx=canvas.getContext('2d');
   ctx.fillStyle='#f4f2ea';ctx.fillRect(0,0,900,660);
   ctx.fillStyle='#206878';ctx.beginPath();
   for(const {x,y} of $('practiceOutline').points)ctx.lineTo(3*x,3*y);
   ctx.closePath();ctx.fill();
   const src=canvas.toDataURL();
   reference(src);
   $('title').textContent='Calco de práctica';
   $('origin').textContent='Dibujo de ejemplo';
   $('desc').textContent='La distancia de 480 mm sólo corresponde al dibujo de práctica.';
   await image.decode();
   if(id!==requestId||params||src!==currentPhoto)return;
   marks=[{kind:'scale',a:[78/300,203/220],b:[222/300,203/220]}];
   distances.set(marks[0],{traceLength:'480'});mode.value='trace';
   $('pickTitle').textContent='Calco de práctica';
   practice=true;
   setPhotoFocus(true);toggle(true);detect(false)
  }catch(error){if(id===requestId)message(error.message)}
 };
 $('detectLines').onclick=()=>detect(true);
 $('rejectOutline').onclick=()=>{
  proposal=cutTrial=null;paint();$(mode.value==='line'?'detectLines':'detectOutline').focus()
 };
 $('acceptOutline').onclick=()=>{
  if(!proposal||gesture)return;
  $('markShow').checked=true;mode.value=proposal[0].kind==='line'?'line':'move';
  save(proposal[0].result||marks.concat(proposal));mode.focus()
 };
 // Una ancla por gesto. El tirador arrastrado define la tangente simétrica.
 function contours(list,w,h,finish=false){
  const result=[];let nodes=[];
  for(const m of list)if(m.kind==='trace'){
   const p=[w*m.a[0],h*m.a[1]],handle=[w*m.b[0],h*m.b[1]];
   const incoming=m.incoming?[w*m.incoming[0],h*m.incoming[1]]:mix(p,handle,-1);
   nodes.push({p,handle,incoming,mark:m});
   if(m.close){result.push({nodes,closed:true});nodes=[]}
  }
  // Cerrar al abrir la copia conserva intactos los puntos si falla la validación.
  if(nodes.length)result.push({nodes,closed:finish&&nodes.length>=3});
  for(const part of result)part.nodes.forEach((a,i,ns)=>{
   const b=next(ns,i);
   if(!part.closed&&b===ns[0])return;
   if(dist(a.handle,a.p)||dist(b.incoming,b.p)){
    a.r=a.handle;b.l=b.incoming
   }
  });
  return result
 }
 // Una unión nueva pertenece a dos paños. Sólo esos dos bordes reciben
 // la misma identidad, aunque otras piezas tengan la misma longitud.
 function tracePairs(parts,model){
  const pairs=new Map();
  for(const [i,{nodes}] of parts.entries())nodes.forEach(({mark},j)=>{
   if(!mark.join)return;
   const list=pairs.get(mark.join)||[];
   if(list[mark.side])throw Error('Se duplicó un borde del recorte. Deshacé el cambio.');
   list[mark.side]={name:model.parts[i].name,start:j,end:(j+1)%nodes.length};pairs.set(mark.join,list)
  });
  // El orden espacial cambia al subdividir el primer paño. Conservar
  // el orden de creación y el lado A/B incluso al cambiar de pieza.
  return [...pairs].sort(([a],[b])=>a.order-b.order).map(([,edges],i)=>{
   if(!edges[0]||!edges[1])throw Error('Se perdió un lado del recorte. Deshacé el cambio.');
   return {name:'Recorte de calco '+(i+1),edges}
  })
 }
 function divideTrace(a,b,focus){
  const {width:w,height:h}=layer.getBoundingClientRect();
  const hits=[];
  for(const part of contours(marks,image.naturalWidth,image.naturalHeight)){
   if(!part.closed)continue;
   const ends=[a,b].map(p=>part.nodes.map(({mark})=>Math.hypot((p[0]-mark.a[0])*w,(p[1]-mark.a[1])*h)));
   const [i,j]=ends.map(ds=>ds.indexOf(Math.min(...ds)));
   if(ends[0][i]<=15&&ends[1][j]<=15)hits.push({part,i,j})
  }
  if(hits.length!==1)throw Error('Uní dos anclas de una misma pieza cerrada. Podés insertar puntos primero.');
  const {part:{nodes},i,j}=hits[0],n=nodes.length;
  if(Math.min(Math.abs(i-j),n-Math.abs(i-j))<2)throw Error('Elegí puntos que no sean vecinos.');
  if(marks.length+2>120||marks.filter(m=>m.join).length>=pairLimit*2)throw Error('Sin espacio para otro recorte.');
  const source=reviewGeometry(nodes,0);
  if(source.cross||source.info.empty>=0||!source.info.direction)throw Error('Revisá el contorno antes de dividir.');
  // La desviación al medio se expresa como fracción de la cuerda.
  // Usar píxeles naturales para que la normal no dependa del encuadre.
  const amount=Number($('cutBend').value),startPoint=nodes[i].p,endPoint=nodes[j].p;
  const [dx,dy]=minus(endPoint,startPoint);
  function control(t){
   const [x,y]=mix(startPoint,endPoint,t),f=amount/75;
   const point=[(x-dy*f)/image.naturalWidth,(y+dx*f)/image.naturalHeight];
   if(point.some(n=>!Number.isFinite(n)||n<0||n>1))throw Error('La curva sale de la foto. Reducí su desvío.');
   return point
  }
  const left=amount?control(1/3):nodes[i].mark.a,right=amount?control(2/3):nodes[j].mark.a;
  const join={order:marks.filter(m=>m.join).length/2};
  function panel(start,end){
   const path=nodes.concat(nodes).slice(start,(end>start?end:end+n)+1).map(({mark})=>({...mark,close:false}));
   const first=path[0],last=path.at(-1);
   first.incoming=start===i?left:right;
   last.incoming=last.incoming||mix(last.a,last.b,-1);
   last.b=end===i?left:right;last.join=join;last.side=start===i?0:1;last.close=true;
   const [shape]=contours(path,image.naturalWidth,image.naturalHeight);
   const {info,cross}=reviewGeometry(shape.nodes,0);
   if(cross||info.empty>=0||info.direction!==source.info.direction)
    throw Error('El recorte cruza un borde o sale de la pieza. Elegí otros puntos.');
   return path
  }
  const originals=new Set(nodes.map(p=>p.mark)),result=marks.filter(m=>!originals.has(m));
  result.splice(marks.indexOf(nodes[0].mark),0,...panel(i,j),...panel(j,i));
  proposal=[{kind:'divide',a:nodes[i].mark.a,b:nodes[j].mark.a,result,left,right,amount}];
  paint();if(focus)$('acceptOutline').focus()
 }
 function previewDivision(focus){
  proposal=null;paint();
  if(!cutTrial)return;
  try{divideTrace(...cutTrial,focus)}catch(error){$('markHint').textContent=error.message}
 }
 $('cutBend').oninput=()=>previewDivision(false);
 function insertPoint(p){
  const {width:w,height:h}=layer.getBoundingClientRect();
  const target=[w*p[0],h*p[1]],relative=([x,y])=>[x/w,y/h];
  let best=null;
  for(const {nodes,closed} of contours(marks,w,h)){
   if(nodes.length<2)continue;
   const hit=nearest(nodes,target);
   if(!closed&&hit.i===nodes.length-1)continue;
   if(hit.d<18&&(!best||hit.d<best.d))best={...hit,nodes}
  }
  if(!best||marks.length>=120){$('markHint').textContent=marks.length>=120?'Límite de 120 marcas.':'Tocá sobre un borde del calco.';return}
  const {nodes,i,t}=best,a=nodes[i],b=next(nodes,i);
  if(a.mark.join){$('markHint').textContent='Insertá en la unión después de abrir el calco editable.';return}
  const q=curve(nodes,i,t);
  if(Math.min(dist(q,a.p),dist(q,b.p))<3){$('markHint').textContent='Elegí un punto más alejado del extremo.';return}
  // El motor subdivide la curva. Cada mitad conserva su propia tangente.
  split(nodes,i,t);
  const mid=nodes[i+1],added={kind:'trace',a:relative(mid.p),b:relative(mid.r||mid.p),close:a.mark.close};
  const updated=marks.slice(),start=marks.indexOf(a.mark);
  updated[start]={...a.mark,close:false};
  if(mid.r){
   added.incoming=relative(mid.l);
   Object.assign(updated[start],{b:relative(a.r),incoming:relative(a.incoming)});
   updated[marks.indexOf(b.mark)]={...b.mark,incoming:relative(b.l)}
  }
  updated.splice(start+1,0,added);save(updated)
 }
 function tracePath(ctx,{nodes,closed}){
   ctx.beginPath();ctx.moveTo(...nodes[0].p);
   nodes.forEach((a,i)=>{
    if(!closed&&i===nodes.length-1)return;
    const b=next(nodes,i);
    if(a.r)ctx.bezierCurveTo(...a.r,...b.l,...b.p);
    else ctx.lineTo(...b.p)
   });
 }
 function traceDrawing(list,ctx,w,h){
  for(const part of contours(list,w,h)){
   const {closed}=part;
   tracePath(ctx,part);
   ctx.strokeStyle='#102633';ctx.lineWidth=9;ctx.stroke();
   ctx.strokeStyle=closed?'#4affb8':'#fff';ctx.lineWidth=5;ctx.stroke()
  }
 }
 // Ajuste uniforme en coordenadas de la imagen. Nunca se usa para medir.
 function overlay(ctx,w,h,list){
  const note=$('markPiece'),sel=params&&selectedShape();
  note.hidden=!$('markOverlay').checked;
  if(note.hidden)return;
  if(!sel){note.textContent='Abrí una pieza para comparar su silueta.';return}
  const {a,b}=list.find(m=>m.kind==='region')||{a:[0,0],b:[1,1]};
  const ns=sel.nodes,bounds=box(points(ns));
  const ratio=Math.min(w*Math.abs(b[0]-a[0])/bounds.w,h*Math.abs(b[1]-a[1])/bounds.h);
  if(!Number.isFinite(ratio)||ratio<=0){note.textContent='Ampliá la región de comparación.';return}
  const xy=([x,y])=>[w*(a[0]+b[0])/2+(x-bounds.x-bounds.w/2)*ratio,
   h*(a[1]+b[1])/2+(y-bounds.y-bounds.h/2)*ratio];
  ctx.save();ctx.beginPath();ctx.moveTo(...xy(ns[0].p));
  ns.forEach((node,i)=>{
   const end=next(ns,i);
   if(node.r)ctx.bezierCurveTo(...xy(node.r),...xy(end.l),...xy(end.p));
   else ctx.lineTo(...xy(end.p))
  });
  ctx.setLineDash([18,10]);ctx.strokeStyle='#17212b';ctx.lineWidth=9;ctx.stroke();
  ctx.strokeStyle='#f6a4ff';ctx.lineWidth=5;ctx.stroke();ctx.restore();
  const label=sel.name+' · silueta rosa sin escala. Usá Elegir prenda para encuadrarla.';
  if(note.textContent!==label)note.textContent=label
 }
 // Compartir el trazado exacto del lienzo de la foto. El encuadre y la
 // resolución del dibujo de control no intervienen en la escala del DXF.
 function draft(list,w,h){
  const panel=$('traceDraft'),kind=proposal?.[0].kind;
  const candidate=kind==='divide'?proposal[0].result:kind==='trace'?list.concat(proposal):list;
  const empty=!candidate.some(m=>m.kind==='trace');
  panel.hidden=!!params||empty&&(practice||!tools.classList.contains('quickTrace'))||!$('markShow').checked;
  const actions=$('draftActions'),button=$('traceOpen');
  const target=panel.hidden?$('traceTools'):actions;
  if(button.parentElement!==target)target.append(button);
  $('traceWarning').hidden=!panel.hidden;
  if(panel.hidden)return practiceHint();
  const canvas=$('draftCanvas');
  $('draftIntro').hidden=!empty;
  canvas.hidden=$('draftSummary').hidden=empty;
  if(empty){
   $('draftTitle').textContent='Dibujá una pieza';
   $('draftNext').textContent='';
   return
  }
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d'),parts=contours(candidate,w,h);
  for(const [i,part] of parts.entries()){
   tracePath(ctx,part);
   if(part.closed){
    ctx.fillStyle=i%2?'#109c9950':'#488dea47';ctx.fill()
   }
   ctx.strokeStyle=i%2?'#158b89':'#477dde';ctx.lineWidth=4;
   if(kind==='trace')ctx.setLineDash([14,7]);
   ctx.stroke();
   for(const {p} of part.nodes){
    ctx.beginPath();ctx.arc(...p,6,0,2*Math.PI);
    ctx.fillStyle='#15374d';ctx.fill();ctx.strokeStyle='#abebda';ctx.lineWidth=2;ctx.stroke()
   }
  }
  const count=parts.reduce((s,p)=>s+p.nodes.length,0);
  $('draftTitle').textContent=kind==='trace'?'Silueta propuesta':kind==='divide'?'Propuesta de recorte':'Vista previa del calco';
  $('draftSummary').textContent=parts.length+(parts.length===1?' contorno':' contornos')+' · '+count+(count===1?' punto':' puntos');
  const remaining=3-parts.at(-1).nodes.length;
  $('draftNext').textContent=kind==='trace'?'Revisá la línea sobre la imagen. Si coincide, elegí Usar como calco.':
   kind==='divide'?'Revisá los dos lados de la nueva unión antes de separar los paños.':
   remaining>0?'Agregá '+(remaining===1?'un punto más':'dos puntos más')+' para poder cerrar la pieza.':
   !hasMeasure()?'Podés editar y guardar sin escala. Para exportar, marcá una distancia conocida con Medir.':
   calibration().error||'Abrir calco editable conserva tu medida. Revisá la escala y los márgenes antes de cortar.'
 }
 function sync(){if(open&&$('markOverlay').checked)paint()}
 function paint(){
  if(!open||!image.naturalWidth)return;
  const f=1200/Math.max(image.naturalWidth,image.naturalHeight);
  const w=layer.width=Math.max(1,Math.round(image.naturalWidth*f)),h=layer.height=Math.max(1,Math.round(image.naturalHeight*f));
  const ctx=layer.getContext('2d'),show=$('markShow').checked;
  for(const button of shortcuts)button.setAttribute('aria-pressed',String(mode.value===button.dataset.mark));
  layer.style.pointerEvents=show&&mode.value!=='pan'?'auto':'none';
  if($('markEdges').checked)ctx.drawImage(edges??=contrast(),0,0,w,h);
  const list=gesture?.preview||marks;
  overlay(ctx,w,h,list);
  $('acceptOutline').hidden=$('rejectOutline').hidden=!proposal;
  const lines=proposal?.[0].kind==='line',divide=proposal?.[0].kind==='divide';
  $('detectOutline').hidden=!!proposal||!['region','trace','hidden'].includes(mode.value);
  $('detectLines').hidden=!!proposal||mode.value!=='line';
  if(proposal){
   $('acceptOutline').textContent=divide?'Separar paños':lines?'Agregar líneas':'Usar como calco';
   $('rejectOutline').textContent=divide?'Cancelar recorte':lines?'Descartar líneas':'Descartar silueta';
   ctx.save();ctx.setLineDash([14,7]);
   if(lines||divide){
    ctx.beginPath();
    for(const {a,b,left,right,amount} of proposal){
     ctx.moveTo(a[0]*w,a[1]*h);
     if(amount)ctx.bezierCurveTo(left[0]*w,left[1]*h,right[0]*w,right[1]*h,b[0]*w,b[1]*h);
     else ctx.lineTo(b[0]*w,b[1]*h)
    }
    ctx.lineWidth=9;ctx.strokeStyle='#102633';ctx.stroke();
    ctx.lineWidth=5;ctx.strokeStyle='#fff';ctx.stroke()
   }else traceDrawing(proposal,ctx,w,h);
   ctx.restore()
  }
  if(show)traceDrawing(list,ctx,w,h);
  if(show)for(const {kind,a,b,nature,incoming} of list){
   const x=a[0]*w,y=a[1]*h,u=b[0]*w,v=b[1]*h;
   ctx.strokeStyle=({scale:'#ffdc58',hidden:'#ff8768',trace:'#f98cd8',fold:'#82adff',dart:'#ff9860',seam:'#ffffff'})[kind]||'#34edd1';
   ctx.lineWidth=5;ctx.beginPath();
   if(kind==='region'||kind==='hidden'){
    ctx.fillStyle=kind==='hidden'?'#95231966':'#00988222';
    ctx.fillRect(x,y,u-x,v-y);ctx.rect(x,y,u-x,v-y)
   }else{ctx.moveTo(x,y);ctx.lineTo(u,v)}
   if(incoming){ctx.moveTo(x,y);ctx.lineTo(incoming[0]*w,incoming[1]*h)}
   ctx.stroke();
   if(kind==='line'&&nature){
    ctx.font='bold 24px sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#132736';ctx.fillStyle='white';
    const tx=clamp((x+u)/2-ctx.measureText(nature).width/2,4,Math.max(4,w-ctx.measureText(nature).width-4));
    const ty=clamp((y+v)/2-10,26,h-5);
    ctx.strokeText(nature,tx,ty);ctx.fillText(nature,tx,ty);
    ctx.strokeStyle='#34edd1';ctx.lineWidth=5
   }
   const ends=[[x,y],[u,v]];
   if(incoming)ends.push([incoming[0]*w,incoming[1]*h]);
   for(const [px,py] of ends){
    ctx.beginPath();ctx.arc(px,py,10,0,2*Math.PI);ctx.fillStyle='#122833';ctx.fill();ctx.stroke()
   }
  }
  if(cursor&&show){
   const x=cursor[0]*w,y=cursor[1]*h;
   ctx.beginPath();ctx.moveTo(x-26,y);ctx.lineTo(x+26,y);ctx.moveTo(x,y-26);ctx.lineTo(x,y+26);
   ctx.strokeStyle='#142335';ctx.lineWidth=10;ctx.stroke();ctx.strokeStyle='white';ctx.lineWidth=4;ctx.stroke()
  }
  $('markUndo').disabled=!past.length;$('markRedo').disabled=!future.length;
  $('markCrop').hidden=!region();$('markRestore').hidden=!original;
  const hints={region:'Arrastrá un recuadro sobre una prenda.',point:'Tocá un detalle visible.',hidden:'Encuadrá lo que está oculto.',line:'Uní dos puntos arrastrando.',move:'Arrastrá un extremo.',erase:'Tocá un extremo para quitar la marca.',pan:'Arrastrá la foto ampliada.'};
  Object.assign(hints,{trace:'Tocá para una recta o arrastrá para una curva. Cerrá antes de iniciar otra pieza.',scale:'Arrastrá entre los extremos de una distancia conocida.',fold:'Trazá el doblez.',dart:'Marcá los lados de la pinza.',seam:'Marcá la costura interna.'});
  const last=contours(marks,w,h).at(-1);
  $('markNature').hidden=mode.value!=='line';
  $('cutBendRow').hidden=mode.value!=='divide';
  $('cutBendValue').textContent=$('cutBend').value+' %';
  hints.line='Elegí el indicio y arrastrá. Para corregir una línea, tocá un extremo con el nuevo indicio.';
  hints.insert='Tocá un borde para dividirlo sin cambiar su forma.';
  hints.divide='Arrastrá entre dos anclas no vecinas de la misma pieza cerrada.';
  hints.checkScale='Trazá otra distancia conocida en el mismo plano e indicá la tolerancia.';
  $('traceTools').hidden=!!proposal||!last&&!['trace','scale','insert','checkScale'].includes(mode.value);
  $('traceJacket').hidden=practice||!samMask.direct||!localVision.available();
  $('traceBack').hidden=!!proposal||practice||!!params;
  $('traceOpen').hidden=!!proposal||!last||last.nodes.length<3;
  $('traceOpen').textContent=last&&!last.closed?'Cerrar y editar':hasMeasure()?'Abrir calco editable':'Editar sin escala';
  showDistances();
  draft(list,w,h);
  $('traceGuideRow').hidden=!marks.some(m=>Object.hasOwn(guideLayers,m.kind));
  if($('traceGuideRow').hidden)$('traceGuides').checked=false;
  const quick=tools.classList.contains('quickTrace');
  $('traceClose').disabled=!last||last.closed||last.nodes.length<3;
  $('traceClose').textContent=quick?'Dibujar otra pieza':'Cerrar pieza';
  $('traceSmooth').disabled=!last||last.nodes.length<3||last.nodes.some(n=>n.mark.join);
  $('traceMirror').disabled=!last?.closed;
  $('traceOpen').disabled=!!proposal;
  if(divide){
   $('markHint').textContent='Dos paños con una unión '+(proposal[0].amount?'curva':'recta')+'. Al abrir se guardan los recorridos A y B. Sin márgenes.';
   return
  }
  if(proposal){
   $('markHint').textContent=lines?'Líneas por revisar · '+proposal.length+'. Pueden ser sombras, pliegues o estampas. No se asumen costuras.':
    'Silueta estimada · '+proposal.length+' puntos. Revisá el borde punteado antes de usarlo. '+
     (calibration().factor?'Con referencia de escala. Sin márgenes.':'Sin escala ni márgenes.');
   return
  }
  if(quick){
   $('markHint').textContent=mode.value==='trace'?'Hacé clic para marcar un punto. Arrastrá para dibujar una curva.':
    mode.value==='move'?'Arrastrá el punto que quieras mover.':'Hacé clic en el punto que quieras borrar.';
   return
  }
  $('markHint').textContent=(show?hints[mode.value]:'Activá Ver marcas para editar.')+' '+marks.length+(marks.length===1?' marca':' marcas')+' de sesión.'+
   ($('markEdges').checked?' El amarillo indica contraste. Puede ser sombra, arruga o estampa.':'')
 }
 function position(e){
  const r=layer.getBoundingClientRect();
  return [clamp((e.clientX-r.left)/r.width,0,1),clamp((e.clientY-r.top)/r.height,0,1)]
 }
 function nearestEnd(p){
  const r=layer.getBoundingClientRect();
  let best=18,hit=null;
  marks.forEach((m,i)=>{
   for(const key of m.incoming?['a','b','incoming']:['a','b']){
    const d=Math.hypot((p[0]-m[key][0])*r.width,(p[1]-m[key][1])*r.height);
    if(d<best){best=d;hit={i,key}}
   }
  });
  return hit
 }
 function save(next){
  proposal=cutTrial=null;
  past.push(marks);if(past.length>60)past.shift();
  future=[];marks=next;paint()
 }
 layer.onfocus=()=>{if(!gesture)cursor=[.5,.5];paint()};
 layer.onblur=()=>{cursor=keyboardStart=null;paint()};
 layer.onkeydown=e=>{
  if(!open||!cursor||gesture||e.altKey)return;
  if(e.ctrlKey||e.metaKey){
   if(['z','y'].includes(e.key.toLowerCase())){
    e.preventDefault();e.stopPropagation();$(e.shiftKey||e.key.toLowerCase()==='y'?'markRedo':'markUndo').click()
   }
   return
  }
  const arrow={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  if(!arrow&&!['Enter','Escape'].includes(e.key))return;
  e.preventDefault();e.stopPropagation();
  if(e.key==='Escape'){keyboardStart=null;$('markMode').focus();return}
  if(arrow){
   cursor=cursor.map((x,i)=>clamp(x+arrow[i]*(e.shiftKey ? .05 : .005),0,1));paint();return
  }
  if(!$('markShow').checked||mode.value==='pan')return;
  if(!keyboardStart&&mode.value==='trace'&&e.shiftKey){
   keyboardStart=cursor;
   $('markHint').textContent='Punto fijado. Mové el tirador con las flechas y pulsá Enter para crear la curva.';
   return
  }
  const r=layer.getBoundingClientRect(),event=p=>({clientX:r.left+p[0]*r.width,clientY:r.top+p[1]*r.height,pointerId:-1,button:0});
  if(!keyboardStart&&!['trace','insert','point','erase'].includes(mode.value)){
   keyboardStart=cursor;$('markHint').textContent='Elegí el segundo extremo con las flechas y pulsá Enter.';return
  }
  layer.onpointerdown(event(keyboardStart||cursor));layer.onpointerup(event(cursor));keyboardStart=null
 };
 layer.onpointerdown=e=>{
  if(e.button!==0||gesture)return;
  const a=position(e),kind=mode.value,hit=nearestEnd(a);
  if(kind==='insert')return insertPoint(a);
  if(hit&&['erase','move'].includes(kind)&&marks[hit.i].kind==='trace'){
   const anchor=marks[hit.i];
   const linked=contours(marks,1,1).some(({nodes})=>nodes.some((node,i)=>
    node.mark.join&&(node.mark===anchor||next(nodes,i).mark===anchor)));
   if(linked){$('markHint').textContent='Extremo compartido. Deshacé el recorte o abrí el calco para editar la unión.';return}
  }
  if(kind==='erase'){
   if(!hit)return;
   const m=marks[hit.i],rest=marks.filter((_,i)=>i!==hit.i);
   if(m.kind==='trace'){
    const anchors=marks.filter(t=>t.kind==='trace'),index=anchors.indexOf(m);
    const start=anchors.slice(0,index).findLastIndex(t=>t.close)+1,end=anchors.findIndex((t,i)=>i>=index&&t.close);
    if(end>=0&&end-start<3){$('markHint').textContent='Una pieza cerrada requiere tres puntos. Deshacé el cierre para quitar otro.';return}
    if(m.close){
     const previous=rest.indexOf(anchors[index-1]);
     rest[previous]={...rest[previous],close:true}
    }
   }
   save(rest);return
  }
  if(kind==='move'&&!hit||marks.length>=120&&!['move','region'].includes(kind))return;
  gesture={a,kind,hit,id:e.pointerId};
  if(e.pointerId!==-1){cursor=keyboardStart=null;layer.setPointerCapture(e.pointerId)}
 };
 function update(e){
  if(e.pointerId!==gesture?.id)return;
  const {kind,a,hit}=gesture,b=position(e);
  if(kind==='move'){
   gesture.preview=marks.map((m,i)=>i!==hit.i?m:m.kind==='point'?{kind:m.kind,a:b,b}:
    m.kind==='trace'&&hit.key==='a'?{...m,a:b,b:plus(b,minus(m.b,m.a)),
     incoming:m.incoming&&plus(b,minus(m.incoming,m.a))}:{...m,[hit.key]:b})
  }else{
   const rest=['region','scale','checkScale'].includes(kind)?marks.filter(m=>m.kind!==kind):marks;
   const nature=kind==='line'?$('markLine').value:undefined;
   gesture.preview=[...rest,{kind,a,b:kind==='point'?a:b,nature}]
  }
  paint()
 }
 layer.onpointermove=update;
 layer.onpointerup=e=>{
  if(e.pointerId!==gesture?.id)return;
  update(e);
  const {preview:next,kind,hit}=gesture;gesture=null;
  if(kind==='trace'&&hit&&hit.key==='a'){
   const last=contours(marks,1,1).at(-1),{a,b}=next.at(-1);
   const r=layer.getBoundingClientRect(),p=marks[hit.i].a;
   const near=q=>Math.hypot((p[0]-q[0])*r.width,(p[1]-q[1])*r.height)<=8;
   if(last&&!last.closed&&last.nodes.length>=3&&marks[hit.i]===last.nodes[0].mark&&near(a)&&near(b)){
    editLast('close');return
   }
  }
  if(kind==='divide'){
   cutTrial=[next.at(-1).a,next.at(-1).b];previewDivision(true);
   return
  }
  if(kind==='line'&&dist(next.at(-1).a,next.at(-1).b)<.005){
   if(!hit||marks[hit.i].kind!=='line')return paint();
   return save(marks.map((m,i)=>i===hit.i?{...m,nature:$('markLine').value}:m))
  }
  if(next.some(m=>['scale','checkScale'].includes(m.kind)&&dist(m.a,m.b)<.005))return paint();
  if(next.some(({kind,a,b})=>['region','hidden'].includes(kind)&&(Math.abs(a[0]-b[0])*image.naturalWidth<8||Math.abs(a[1]-b[1])*image.naturalHeight<8)))return paint();
  save(next)
 };
 layer.onlostpointercapture=layer.onpointercancel=()=>{if(gesture){gesture=null;paint()}};
 $('markUndo').onclick=()=>{if(past.length){proposal=cutTrial=null;future.push(marks);marks=past.pop();paint()}};
 $('markRedo').onclick=()=>{if(future.length){proposal=cutTrial=null;past.push(marks);marks=future.pop();paint()}};
 function editLast(action){
  const points=marks.filter(m=>m.kind==='trace');
  const piece=points.slice(points.slice(0,-1).findLastIndex(m=>m.close)+1);
  if(piece.length<3)return;
  if(action==='mirror'){
   if(marks.length+piece.length>120)return;
   const flip=([x,y])=>[1-x,y];
   save(marks.concat(piece.map(m=>({...m,join:undefined,a:flip(m.a),b:flip(m.b),incoming:m.incoming&&flip(m.incoming)}))));return
  }
  save(marks.map(m=>{
   const i=piece.indexOf(m);if(i<0)return m;
   if(action==='close')return i===piece.length-1?{...m,close:true}:m;
   const d=minus(next(piece,i).a,piece.at(i-1).a);
   return {...m,b:plus(m.a,d.map(v=>v/6)),incoming:undefined}
  }))
 }
 $('traceClose').onclick=()=>{
  if(tools.classList.contains('quickTrace'))mode.value='trace';
  editLast('close')
 };
 $('traceSmooth').onclick=()=>editLast('smooth');
 $('traceMirror').onclick=()=>editLast('mirror');
 const measureFields={scale:['traceLength'],checkScale:['traceCheck','traceTolerance']};
 function hasMeasure(){return marks.some(m=>Object.hasOwn(measureFields,m.kind))}
 function calibration(){
  const w=image.naturalWidth,h=image.naturalHeight;
  const scale=marks.find(m=>m.kind==='scale'),check=marks.find(m=>m.kind==='checkScale');
  const pixels=m=>Math.hypot((m.a[0]-m.b[0])*w,(m.a[1]-m.b[1])*h);
  const length=Number($('traceLength').value);
  if(!scale||!(length>=1&&length<=10000))return {error:'Usá la herramienta de escala. Arrastrá entre dos puntos e ingresá la distancia conocida en mm.'};
  const factor=length/pixels(scale);
  if(!check)return {factor};
  const control=Number($('traceCheck').value),raw=$('traceTolerance').value,tolerance=Number(raw);
  if(!(control>=1&&control<=10000)||!raw||!Number.isFinite(tolerance)||tolerance<0)
   return {error:'Ingresá la segunda distancia en mm y la tolerancia admitida.'};
  const projected=factor*pixels(check),delta=Math.abs(projected-control);
  const report='Control calculado '+projected.toFixed(2)+' mm · diferencia '+delta.toFixed(2)+' mm.';
  if(delta>tolerance+1e-9)return {error:report+' Supera la tolerancia. Revisá ambas referencias y la perspectiva.'};
  return {factor,report:report+' Dentro de tu tolerancia.'}
 }
 function reportDistance(){
  const result=$('traceResult');
  if(result.hidden)return;
  const {report,error}=calibration();result.textContent=error||report
 }
 function showDistances(){
  for(const [kind,fields] of Object.entries(measureFields)){
   const mark=marks.find(m=>m.kind===kind);
   for(const id of fields){
    const input=$(id),value=distances.get(mark)?.[id]||'';
    if(input.value!==value)input.value=value;
    input.disabled=!mark
   }
   if(kind==='checkScale')$('traceCheckRow').hidden=$('traceToleranceRow').hidden=$('traceResult').hidden=!mark
  }
  reportDistance()
 }
 for(const [kind,fields] of Object.entries(measureFields))for(const id of fields){
  $(id).oninput=()=>{
   const mark=marks.find(m=>m.kind===kind);
   if(mark)distances.set(mark,{...distances.get(mark),[id]:$(id).value});
   reportDistance();
   if(open)draft(marks,layer.width,layer.height)
  }
 }
 // Las líneas abiertas comparten grupo con una sola pieza. No forman
 // parte de su perímetro ni participan del par de unión.
 function addGuides(shapes,parts,w,h,factor){
  if(!$('traceGuides').checked)return;
  const borders=parts.map(({nodes})=>nodes.flatMap((_,i)=>poly(nodes,i,128)));
  const point=([x,y])=>[x*w,y*h];
  for(const mark of marks){
   if(!Object.hasOwn(guideLayers,mark.kind))continue;
   const a=point(mark.a),b=point(mark.b),layer=guideLayers[mark.kind];
   if(dist(a,b)*factor<.001)throw Error('Una guía interior tiene sus extremos juntos.');
   const owners=[];
   for(const [i,border] of borders.entries()){
    const result=guideContainment(parts[i].nodes,border,a,b,factor);
    if(result==='pending')throw Error('El contorno es demasiado complejo para comprobar la guía.');
    if(result==='uncertain')
     throw Error('La guía puede tocar una curva. Separala del contorno antes de abrir.');
    if(result==='inside')owners.push(i)
   }
   if(owners.length!==1)throw Error('La guía de '+layer.toLowerCase().replace('_',' ')+' debe quedar dentro de una sola pieza sin tocar el borde.');
   shapes.push({group:owners[0]+1,layer,closed:false,nodes:[{p:a},{p:b}]})
  }
 }
 // El lector normaliza las coordenadas del DXF. Comparar en mm o píxeles, con un
 // origen común para todas las piezas, antes de reemplazar la mesa.
 function verifyTrace(parts,factor,model,edits){
  const origin=parts[0].nodes[0].p,target=model.parts[0].nodes[0].p;
  const delta=(a,b,scale)=>minus(a,b).map(v=>v*scale);
  const same=(p,q)=>!p&&!q||p&&q&&dist(delta(p,origin,factor),delta(q,target,model.scale))<.0002;
  for(const [i,{nodes}] of parts.entries()){
   const base=model.parts[i],restored=copy(base.nodes);
   for(const op of edits[base.name]||[])operate(restored,op);
   const {info,cross}=reviewGeometry(restored,model.scale);
   if(!base.closed||info.empty>=0||cross||info.area*model.scale**2<1||
      info.direction!==reviewOutline(nodes).direction||restored.length!==nodes.length||
      nodes.some((node,j)=>['p','l','r'].some(key=>!same(node[key],restored[j][key]))))
    throw Error('La pieza '+(i+1)+' pierde geometría al convertir el calco. Revisá sus puntos y la escala.')
  }
 }
 $('traceOpen').onclick=()=>{
  try{
   const w=image.naturalWidth,h=image.naturalHeight;
   const parts=contours(marks,w,h,true);
   if(!parts.length||parts.some(p=>p.nodes.length<3))throw Error('Marcá al menos tres puntos en cada pieza antes de cerrarla.');
   const measured=hasMeasure(),unit=measured?'mm':'unitless';
   const {factor,error}=measured?calibration():{factor:1};
   if(error)throw Error(error);
   parts.forEach(({nodes},i)=>{
    const {info,cross}=reviewGeometry(nodes,factor);
    if(info.empty>=0||info.area*factor*factor<1||cross)
     throw Error('Revisá cruces, puntos repetidos y área de la pieza '+(i+1)+'.')
   });
   // El DXF guarda anclas. Los tiradores se reconstruyen con operaciones nativas.
   const shapes=parts.map(({nodes},i)=>({label:'Calco '+(i+1),group:i+1,layer:'1',closed:true,nodes:nodes.map(({p})=>({p}))}));
   addGuides(shapes,parts,w,h,factor);
   const source={name:'Calco de referencia.dxf',text:drawDxf(shapes,factor,unit)};
   checkGuide(source.text,shapes,factor,unit);
   const parsed=preparePattern(source),edits={};
   // El lector intercala las guías después del contorno de su grupo.
   const model={scale:measured?parsed.scale:parsed.sourcePerUnit,parts:parsed.parts.filter(p=>p.closed)};
   if(model.parts.length!==parts.length||parsed.parts.length!==shapes.length)
    throw Error('Al leer el calco cambió la cantidad de piezas o guías.');
   parts.forEach(({nodes},i)=>{
    const ops=[];
    nodes.forEach((a,j)=>{
     if(!a.r)return;
     const b=next(nodes,j),k=factor/model.scale;
     const delta=(p,q)=>minus(p,q).map(v=>v*k);
     ops.push(['bend',j,0,0],['r',j,...delta(a.r,mix(a.p,b.p,1/3))],['l',(j+1)%nodes.length,...delta(b.l,mix(a.p,b.p,2/3))])
    });
    if(ops.length)edits[model.parts[i].name]=ops
   });
   verifyTrace(parts,factor,model,edits);
   const book=tracePairs(parts,model);
   const saved={format:'HilvanDXF1',mm:parsed.scale,ops:edits,photo:currentPhoto,walkBook:book,walks:book.at(-1)?.edges};
   if(openPattern(source,'',saved,currentPhoto)){
    toggle(false);setPhotoFocus(false);markEdited();
    if(!book.length)setTool('point');
    message(measured?'Calco editable. Verificá la escala y los contornos antes de adaptar.':
     'Arrastrá los puntos para cambiar la forma. Para exportar, indicá una medida real con Medir.')
   }
  }catch(e){
   $('markHint').textContent=e.message;
   if(!$('traceDraft').hidden)$('draftNext').textContent=e.message
  }
 };
 $('markPhoto').onclick=()=>{if(!open)simpleTrace(false);toggle(!open)};
 mode.onchange=()=>{keyboardStart=proposal=cutTrial=null;paint()};
 $('markShow').onchange=$('markEdges').onchange=$('markOverlay').onchange=paint;
 async function replace(src,restore){
  if(drag||!src)return;
  const id=++requestId;let scan;
  try{
   await verifyPhoto(src,img=>{if(id===requestId)scan=scanPhoto(img)});
   if(id!==requestId||drag)return;
   reference(src);original=restore;photoScan=scan;
   if(!params){$('garment').value=autoTarget;toggleReading(true)}
   toggle(true)
  }catch{message('No se pudo abrir la zona. Revisá la foto.')}
 }
 $('markRestore').onclick=()=>replace(original,null);
 $('markCrop').onclick=()=>{
  if(!region()||!image.naturalWidth)return;
  const {a,b}=region(),w=image.naturalWidth,h=image.naturalHeight;
  const x=Math.round(Math.min(a[0],b[0])*w),y=Math.round(Math.min(a[1],b[1])*h);
  const width=Math.round(Math.abs(a[0]-b[0])*w),height=Math.round(Math.abs(a[1]-b[1])*h);
  const c=document.createElement('canvas'),f=Math.min(1,2400/Math.max(width,height));
  c.width=Math.max(1,Math.round(width*f));c.height=Math.max(1,Math.round(height*f));
  c.getContext('2d').drawImage(image,x,y,width,height,0,0,c.width,c.height);
  const src=c.toDataURL('image/png');
  if(src.length>11000000)return message('La zona supera 8 MB. Elegí un recuadro más chico.');
  return replace(src,original||currentPhoto)
 };
 function frameCopy(){
  const selected=region();
  return selected?{kind:'region',a:selected.a.slice(),b:selected.b.slice()}:null
 }
 function restoreFrame(frame){
  if(!frame||gesture)return;
  const old=region();
  if(old&&!dist(old.a,frame.a)&&!dist(old.b,frame.b))return;
  if(!old&&marks.length>=120)return;
  save([...marks.filter(m=>m.kind!=='region'),{kind:'region',a:frame.a.slice(),b:frame.b.slice()}])
 }
 function comparePiece(){
  if(!params||!currentPhoto||!selectedShape())return;
  switchReference(false);revealPane($('reference'));
  $('markOverlay').checked=true;mode.value='pan';toggle(true);
  $('markOverlay').focus()
 }
 return {layout,clear,paint,sync,comparePiece,frameCopy,restoreFrame}
})();
// El primer aviso de tamaño puede llegar entre dos scripts de la plantilla.
if(typeof ResizeObserver!=='undefined')new ResizeObserver(renderPhoto).observe(photoBox);
