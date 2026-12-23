// SPDX-License-Identifier: MPL-2.0
// Coordenadas relativas a la foto completa. Nunca se incorporan al molde.
const referenceMarks=(()=>{
 const layer=$('photoLayer'),tools=$('markTools'),mode=$('markMode'),image=$('picture');
 let marks=[],past=[],future=[],gesture=null,original=null,edges=null,open=false;
 const region=()=>marks.find(m=>m.kind==='region');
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
  marks=[];past=[];future=[];edges=original=null;
  mode.value='region';$('markEdges').checked=false;$('markShow').checked=true;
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
 function paint(){
  if(!open||!image.naturalWidth)return;
  const f=1200/Math.max(image.naturalWidth,image.naturalHeight);
  const w=layer.width=Math.max(1,Math.round(image.naturalWidth*f)),h=layer.height=Math.max(1,Math.round(image.naturalHeight*f));
  const ctx=layer.getContext('2d'),show=$('markShow').checked;
  layer.style.pointerEvents=show&&mode.value!=='pan'?'auto':'none';
  if($('markEdges').checked)ctx.drawImage(edges??=contrast(),0,0,w,h);
  if(show)for(const {kind,a,b} of gesture?.preview||marks){
   const x=a[0]*w,y=a[1]*h,u=b[0]*w,v=b[1]*h;
   ctx.strokeStyle=kind==='hidden'?'#ff8768':'#34edd1';
   ctx.lineWidth=5;ctx.beginPath();
   if(kind==='region'||kind==='hidden'){
    ctx.fillStyle=kind==='hidden'?'#95231966':'#00988222';
    ctx.fillRect(x,y,u-x,v-y);ctx.rect(x,y,u-x,v-y)
   }else{ctx.moveTo(x,y);ctx.lineTo(u,v)}
   ctx.stroke();
   for(const [px,py] of [[x,y],[u,v]]){
    ctx.beginPath();ctx.arc(px,py,10,0,2*Math.PI);ctx.fillStyle='#122833';ctx.fill();ctx.stroke()
   }
  }
  $('markUndo').disabled=!past.length;$('markRedo').disabled=!future.length;
  $('markCrop').hidden=!region();$('markRestore').hidden=!original;
  const hints={region:'Arrastrá un recuadro sobre una prenda.',point:'Tocá un detalle visible.',hidden:'Encuadrá lo que está oculto.',line:'Uní dos puntos arrastrando.',move:'Arrastrá un extremo.',erase:'Tocá un extremo para quitar la marca.',pan:'Arrastrá la foto ampliada.'};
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
 layer.onpointerdown=e=>{
  if(e.button!==0||gesture)return;
  const a=position(e),kind=mode.value,hit=nearestEnd(a);
  if(kind==='erase'){if(hit)save(marks.filter((_,i)=>i!==hit.i));return}
  if(kind==='move'&&!hit||marks.length>=120&&!['move','region'].includes(kind))return;
  gesture={a,kind,hit,id:e.pointerId};layer.setPointerCapture(e.pointerId)
 };
 function update(e){
  if(e.pointerId!==gesture?.id)return;
  const {kind,a,hit}=gesture,b=position(e);
  if(kind==='move'){
   gesture.preview=marks.map((m,i)=>i!==hit.i?m:m.kind==='point'?{kind:m.kind,a:b,b}:{...m,[hit.key]:b})
  }else{
   const rest=kind==='region'?marks.filter(m=>m.kind!=='region'):marks;
   gesture.preview=[...rest,{kind,a,b:kind==='point'?a:b}]
  }
  paint()
 }
 layer.onpointermove=update;
 layer.onpointerup=e=>{
  if(e.pointerId!==gesture?.id)return;
  update(e);
  const next=gesture.preview;gesture=null;
  if(next.some(({kind,a,b})=>['region','hidden'].includes(kind)&&(Math.abs(a[0]-b[0])*image.naturalWidth<8||Math.abs(a[1]-b[1])*image.naturalHeight<8)))return paint();
  save(next)
 };
 layer.onlostpointercapture=layer.onpointercancel=()=>{if(gesture){gesture=null;paint()}};
 $('markUndo').onclick=()=>{if(past.length){future.push(marks);marks=past.pop();paint()}};
 $('markRedo').onclick=()=>{if(future.length){past.push(marks);marks=future.pop();paint()}};
 $('markPhoto').onclick=()=>toggle(!open);
 mode.onchange=$('markShow').onchange=$('markEdges').onchange=paint;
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
 return {layout,clear,paint}
})();
// El primer aviso de tamaño puede llegar entre dos scripts de la plantilla.
if(typeof ResizeObserver!=='undefined')new ResizeObserver(renderPhoto).observe(photoBox);
