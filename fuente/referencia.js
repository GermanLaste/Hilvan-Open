// SPDX-License-Identifier: MPL-2.0
// Coordenadas relativas a la foto completa. Nunca se incorporan al molde.
const referenceMarks=(()=>{
 const layer=$('photoLayer'),tools=$('markTools'),mode=$('markMode'),image=$('picture');
 let marks=[],past=[],future=[],gesture=null,original=null,edges=null,open=false;
 const region=()=>marks.find(m=>m.kind==='region');
 let cursor=null,keyboardStart=null;
 function layout(w,h,[x,y]){
  if(!open)return;
  Object.assign(layer.style,{width:w+'px',height:h+'px',left:'calc(50% + '+(x-w/2)+'px)',top:'calc(50% + '+(y-h/2)+'px)'})
 }
 function toggle(on){
  open=on;tools.hidden=layer.hidden=!on;
  $('markPhoto').setAttribute('aria-expanded',String(on));
  if(on){renderPhoto();paint()}
  else gesture=null
 }
 function clear(){
  cursor=keyboardStart=null;
  $('markOverlay').checked=false;$('markLine').selectedIndex=0;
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
 // Una ancla por gesto. El tirador arrastrado define la tangente simétrica.
 function contours(list,w,h){
  const result=[];let nodes=[];
  for(const m of list)if(m.kind==='trace'){
   const p=[w*m.a[0],h*m.a[1]],handle=[w*m.b[0],h*m.b[1]];
   nodes.push({p,handle});
   if(m.close){result.push({nodes,closed:true});nodes=[]}
  }
  if(nodes.length)result.push({nodes,closed:false});
  for(const part of result)part.nodes.forEach((a,i,ns)=>{
   const b=next(ns,i);
   if(!part.closed&&b===ns[0])return;
   if(dist(a.handle,a.p)||dist(b.handle,b.p)){
    a.r=a.handle;b.l=mix(b.p,b.handle,-1)
   }
  });
  return result
 }
 function traceDrawing(list,ctx,w,h){
  for(const {nodes,closed} of contours(list,w,h)){
   ctx.beginPath();ctx.moveTo(...nodes[0].p);
   nodes.forEach((a,i)=>{
    if(!closed&&i===nodes.length-1)return;
    const b=next(nodes,i);
    if(a.r)ctx.bezierCurveTo(...a.r,...b.l,...b.p);
    else ctx.lineTo(...b.p)
   });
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
 function sync(){if(open&&$('markOverlay').checked)paint()}
 function paint(){
  if(!open||!image.naturalWidth)return;
  const f=1200/Math.max(image.naturalWidth,image.naturalHeight);
  const w=layer.width=Math.max(1,Math.round(image.naturalWidth*f)),h=layer.height=Math.max(1,Math.round(image.naturalHeight*f));
  const ctx=layer.getContext('2d'),show=$('markShow').checked;
  layer.style.pointerEvents=show&&mode.value!=='pan'?'auto':'none';
  if($('markEdges').checked)ctx.drawImage(edges??=contrast(),0,0,w,h);
  const list=gesture?.preview||marks;
  overlay(ctx,w,h,list);
  if(show)traceDrawing(list,ctx,w,h);
  if(show)for(const {kind,a,b,nature} of list){
   const x=a[0]*w,y=a[1]*h,u=b[0]*w,v=b[1]*h;
   ctx.strokeStyle=({scale:'#ffdc58',hidden:'#ff8768',trace:'#f98cd8',fold:'#82adff',dart:'#ff9860',seam:'#ffffff'})[kind]||'#34edd1';
   ctx.lineWidth=5;ctx.beginPath();
   if(kind==='region'||kind==='hidden'){
    ctx.fillStyle=kind==='hidden'?'#95231966':'#00988222';
    ctx.fillRect(x,y,u-x,v-y);ctx.rect(x,y,u-x,v-y)
   }else{ctx.moveTo(x,y);ctx.lineTo(u,v)}
   ctx.stroke();
   if(kind==='line'&&nature){
    ctx.font='bold 24px sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#132736';ctx.fillStyle='white';
    const tx=clamp((x+u)/2-ctx.measureText(nature).width/2,4,Math.max(4,w-ctx.measureText(nature).width-4));
    const ty=clamp((y+v)/2-10,26,h-5);
    ctx.strokeText(nature,tx,ty);ctx.fillText(nature,tx,ty);
    ctx.strokeStyle='#34edd1';ctx.lineWidth=5
   }
   for(const [px,py] of [[x,y],[u,v]]){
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
  hints.line='Elegí el indicio y arrastrá. Para corregir una línea, tocá un extremo con el nuevo indicio.';
  $('traceTools').hidden=!last&&!['trace','scale'].includes(mode.value);
  $('traceClose').disabled=!last||last.closed||last.nodes.length<3;
  $('traceSmooth').disabled=!last||last.nodes.length<3;
  $('traceMirror').disabled=!last?.closed;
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
   for(const key of ['a','b']){
    const d=Math.hypot((p[0]-m[key][0])*r.width,(p[1]-m[key][1])*r.height);
    if(d<best){best=d;hit={i,key}}
   }
  });
  return hit
 }
 function save(next){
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
  const r=layer.getBoundingClientRect(),event=p=>({clientX:r.left+p[0]*r.width,clientY:r.top+p[1]*r.height,pointerId:-1,button:0});
  if(!keyboardStart&&!['trace','point','erase'].includes(mode.value)){
   keyboardStart=cursor;$('markHint').textContent='Elegí el segundo extremo con las flechas y pulsá Enter.';return
  }
  layer.onpointerdown(event(keyboardStart||cursor));layer.onpointerup(event(cursor));keyboardStart=null
 };
 layer.onpointerdown=e=>{
  if(e.button!==0||gesture)return;
  const a=position(e),kind=mode.value,hit=nearestEnd(a);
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
    m.kind==='trace'&&hit.key==='a'?{...m,a:b,b:plus(b,minus(m.b,m.a))}:{...m,[hit.key]:b})
  }else{
   const rest=['region','scale'].includes(kind)?marks.filter(m=>m.kind!==kind):marks;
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
  if(kind==='line'&&dist(next.at(-1).a,next.at(-1).b)<.005){
   if(!hit||marks[hit.i].kind!=='line')return paint();
   return save(marks.map((m,i)=>i===hit.i?{...m,nature:$('markLine').value}:m))
  }
  if(next.some(m=>m.kind==='scale'&&dist(m.a,m.b)<.005))return paint();
  if(next.some(({kind,a,b})=>['region','hidden'].includes(kind)&&(Math.abs(a[0]-b[0])*image.naturalWidth<8||Math.abs(a[1]-b[1])*image.naturalHeight<8)))return paint();
  save(next)
 };
 layer.onlostpointercapture=layer.onpointercancel=()=>{if(gesture){gesture=null;paint()}};
 $('markUndo').onclick=()=>{if(past.length){future.push(marks);marks=past.pop();paint()}};
 $('markRedo').onclick=()=>{if(future.length){past.push(marks);marks=future.pop();paint()}};
 function editLast(action){
  const points=marks.filter(m=>m.kind==='trace');
  const piece=points.slice(points.slice(0,-1).findLastIndex(m=>m.close)+1);
  if(piece.length<3)return;
  if(action==='mirror'){
   if(marks.length+piece.length>120)return;
   const flip=([x,y])=>[1-x,y];
   save(marks.concat(piece.map(m=>({...m,a:flip(m.a),b:flip(m.b)}))));return
  }
  save(marks.map(m=>{
   const i=piece.indexOf(m);if(i<0)return m;
   if(action==='close')return i===piece.length-1?{...m,close:true}:m;
   const d=minus(next(piece,i).a,piece.at(i-1).a);
   return {...m,b:plus(m.a,d.map(v=>v/6))}
  }))
 }
 $('traceClose').onclick=()=>editLast('close');
 $('traceSmooth').onclick=()=>editLast('smooth');
 $('traceMirror').onclick=()=>editLast('mirror');
 $('traceOpen').onclick=()=>{
  try{
   const w=image.naturalWidth,h=image.naturalHeight;
   const parts=contours(marks,w,h),scale=marks.find(m=>m.kind==='scale'),length=Number($('traceLength').value);
   if(!parts.length||parts.some(p=>!p.closed||p.nodes.length<3))throw Error('Cerrá cada pieza con al menos tres puntos.');
   if(!scale||!(length>=1&&length<=10000))throw Error('Trazá una referencia de escala e ingresá su distancia conocida en mm.');
   const factor=length/Math.hypot((scale.a[0]-scale.b[0])*w,(scale.a[1]-scale.b[1])*h);
   parts.forEach(({nodes},i)=>{
    const {info,cross}=reviewGeometry(nodes,factor);
    if(info.empty>=0||info.area*factor*factor<1||cross)
     throw Error('Revisá cruces, puntos repetidos y área de la pieza '+(i+1)+'.')
   });
   // El DXF guarda anclas. Los tiradores se reconstruyen con operaciones nativas.
   const shapes=parts.map(({nodes},i)=>({label:'Calco '+(i+1),group:i+1,layer:'1',closed:true,nodes:nodes.map(({p})=>({p}))}));
   const source={name:'Calco de referencia.dxf',text:drawDxf(shapes,factor)};
   checkGuide(source.text,shapes,factor,'mm');
   const model=preparePattern(source),edits={};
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
   if(openPattern(source,'',{format:'HilvanDXF1',mm:model.scale,ops:edits,photo:currentPhoto},currentPhoto)){
    toggle(false);markEdited();message('Calco editable. Verificá la escala y los contornos antes de adaptar.')
   }
  }catch(e){$('markHint').textContent=e.message}
 };
 $('markPhoto').onclick=()=>toggle(!open);
 mode.onchange=$('markShow').onchange=$('markEdges').onchange=$('markOverlay').onchange=paint;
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
 return {layout,clear,paint,sync}
})();
// El primer aviso de tamaño puede llegar entre dos scripts de la plantilla.
if(typeof ResizeObserver!=='undefined')new ResizeObserver(renderPhoto).observe(photoBox);
