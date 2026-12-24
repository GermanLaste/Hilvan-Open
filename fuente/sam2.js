// SPDX-License-Identifier: MPL-2.0
// Canal de la ventana local de Windows. En el HTML común sigue disponible el intercambio manual.
const samMask=(()=>{
 const panel=$('samPanel'),mode=$('samMode'),file=$('samFile'),status=$('samStatus');
 const bridge=window.location?.protocol==='file:'&&window.location.hash==='#hilvan-sam2'&&window.chrome?.webview;
 const direct=typeof bridge?.postMessage==='function';
 let marks=[],request=null,candidate=null,revision=0,cancel=null;
 const active=()=>panel.open;
 const hex=bytes=>Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('');
 function invalidate(){
  cancel?.();
  revision++;request=candidate=null;status.textContent='';file.value='';
  $('samRefine').disabled=false;
  $('samActions').hidden=true;
  $('samRequest').disabled=$('samImport').disabled=true;
  $('samUndo').disabled=$('samReset').disabled=!marks.length
 }
 function clear(){
  panel.open=false;marks=[];mode.value='box';invalidate()
 }
 function boxPoints(){
  return marks.filter(m=>m[2]==='box')
 }
 function rectangle(){
  const corners=boxPoints();
  if(!corners.length){
   const frame=referenceMarks.frameCopy();
   if(!frame)return [0,0,1,1];
   corners.push(frame.a,frame.b)
  }
  if(corners.length%2)return null;
  const [[x,y],[u,v]]=corners.slice(-2);
  return [Math.min(x,u),Math.min(y,v),Math.max(x,u),Math.max(y,v)]
 }
 function mark(p){
  if(marks.length>=128){status.textContent='Hasta 128 marcas. Quitá una para seguir.';return}
  marks.push([...p,mode.value]);invalidate();
  if(!rectangle())status.textContent='Marcá la esquina opuesta.';
  else if(mode.value==='box'){mode.value='1';status.textContent='Recuadro listo. Ahora podés indicar la prenda.'}
 }
 function draw(ctx,w,h){
  for(const id of ['undoJacket','resetJacket','confirmJacket'])$(id).hidden=active();
  if(!active())return;
  const rect=rectangle();
  ctx.strokeStyle='#ffcf4e';ctx.lineWidth=2;
  if(rect){
   const [x,y,u,v]=rect;ctx.setLineDash([6,4]);
   ctx.strokeRect(x*w,y*h,(u-x)*w,(v-y)*h);ctx.setLineDash([])
  }
  for(const [x,y,k] of marks){
   if(k==='box')continue;
   ctx.beginPath();ctx.arc(x*w,y*h,9,0,Math.PI*2);
   ctx.fillStyle=k==='1'?'#00654e':'#a62727';ctx.fill();
   ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 17px sans-serif';ctx.fillText(k==='1'?'+':'−',x*w,y*h+5)
  }
  if(!rect){
   const [x,y]=boxPoints().at(-1);
   ctx.strokeRect(x*w-4,y*h-4,8,8)
  }
  if(candidate){
   ctx.beginPath();for(const [x,y] of candidate)ctx.lineTo(x*w,y*h);
   ctx.closePath();ctx.fillStyle='#ffcf4e44';ctx.fill();ctx.stroke()
  }
 }
 panel.ontoggle=()=>localVision.showMask();
 $('samUndo').onclick=()=>{marks.pop();invalidate();localVision.showMask()};
 $('samReset').onclick=()=>{marks=[];mode.value='box';invalidate();localVision.showMask()};
 function hints(scan){
  const frame=referenceMarks.frameCopy();
  if(frame)return {box:rectangle(),points:[]};
  if(!scan?.rect)return {box:[.1,.05,.9,.95],points:[[.5,.5,1]]};
  // El rectángulo del torso no incluye las mangas. Reservar lugar para ambas
  // y evitar que el modelo incorpore la cabeza y el pantalón en una toma puesta.
  const [x,y,w,h]=scan.rect,center=x+w/2;
  const box=[x-.45*w,y-(scan.worn ? .35 : .04)*h,x+1.45*w,y+1.1*h].map(v=>clamp(v,0,1));
  const points=[[center,y+.45*h,1]];
  if(scan.worn)for(const v of [y-.45*h,y+1.2*h])if(v>=0&&v<=1)points.push([center,v,0]);
  return {box,points}
 }
 async function prepare({box,points}){
  const pic=$('picture'),width=pic.naturalWidth,height=pic.naturalHeight;
  if(!box||box[0]>=box[2]||box[1]>=box[3])throw Error('Marcá dos esquinas opuestas del recuadro.');
  if(!width||!height||width*height>16000000||Math.max(width,height)>16384){
   throw Error('Usá una foto de hasta 16 millones de píxeles y 16.384 por lado.')
  }
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  canvas.getContext('2d').drawImage(pic,0,0);
  const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  const sha256=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',await png.arrayBuffer())));
  const id=hex(crypto.getRandomValues(new Uint8Array(16)));
  return {png,data:{version:'HilvanSAM2Entrada1',id,width,height,sha256,box,points}}
 }
 function checked(result,data){
  if(result?.version!=='HilvanSAM2Mascara1'||result.id!==data.id||result.width!==data.width||
   result.height!==data.height||Object.keys(result).length!==5)throw Error('La máscara no corresponde al pedido vigente.');
  localVision.validateOutline(result.outline);
  if(data.points.some(([x,y,k])=>localVision.contains(result.outline,[x,y])!==!!k))
   throw Error('La máscara contradice las marcas de prenda o fondo.');
  return result.outline
 }
 async function infer(input){
  const ticket=revision,{png,data}=await prepare(input);
  if(ticket!==revision)return null;
  const encoded=await readImage(png);
  if(ticket!==revision)return null;
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>finish(null,Error('SAM 2 tardó demasiado.')),90000);
   function finish(path,error){
    clearTimeout(timer);bridge.removeEventListener('message',receive);cancel=null;
    if(error)reject(error);else resolve(path)
   }
   function receive({data:result}){
    if(result?.id!==data.id)return;
    if(result.error)return finish(null,Error('SAM 2 no pudo separar la campera. Revisá las marcas.'));
    try{finish(checked(result,data))}catch(e){finish(null,e)}
   }
   cancel=()=>finish(null);
   bridge.addEventListener('message',receive);
   try{bridge.postMessage({request:data,png:encoded.split(',')[1]})}catch(e){finish(null,e)}
  })
 }
 const marked=()=>({box:rectangle(),points:marks.filter(m=>m[2]!=='box').map(([x,y,k])=>[x,y,Number(k)])});
 $('samRefine').hidden=!direct;$('samFiles').hidden=direct;
 $('samRefine').onclick=async()=>{
  if(!direct)return;
  invalidate();localVision.showMask();
  const ticket=revision;
  $('samRefine').disabled=true;status.textContent='SAM 2 está revisando las marcas…';
  try{
   const path=await infer(marked());
   if(ticket!==revision||!path)return;
   candidate=path;$('samActions').hidden=false;
   status.textContent='Revisá el borde amarillo antes de usarlo.';localVision.showMask()
  }catch(e){if(ticket===revision)status.textContent=e.message}
  finally{if(ticket===revision)$('samRefine').disabled=false}
 };
 $('samExport').onclick=async()=>{
  invalidate();localVision.showMask();
  const ticket=revision;
  try{
   const {png,data}=await prepare(marked());
   if(ticket!==revision)return;
   request=data;
   download(png,'image/png','sam2-'+data.id+'.png');
   $('samRequest').disabled=false;status.textContent='Guardá el pedido de esta imagen.'
  }catch(e){if(ticket===revision)status.textContent=e.message}
 };
 $('samRequest').onclick=()=>{
  if(!request)return;
  download(JSON.stringify(request),'application/json','sam2-'+request.id+'.json');
  $('samImport').disabled=false;status.textContent='Abrí la máscara que generaste en tu equipo.'
 };
 $('samImport').onclick=()=>file.click();
 file.onchange=async()=>{
  const input=file.files[0];file.value='';
  if(!request||!input)return;
  const ticket=++revision;
  candidate=null;$('samActions').hidden=true;localVision.showMask();
  try{
   if(input.size>65536)throw Error('La máscara supera 64 KiB.');
   const text=await input.text();
   if(ticket!==revision)return;
   candidate=checked(JSON.parse(text),request);$('samActions').hidden=false;
   status.textContent='Revisá el borde amarillo antes de reemplazar el contorno manual.';localVision.showMask()
  }catch(e){if(ticket===revision)status.textContent=e instanceof SyntaxError?'No se pudo leer la máscara. Abrí el resultado de este pedido.':e.message}
 };
 $('samDiscard').onclick=()=>{
  candidate=null;$('samActions').hidden=true;status.textContent='Máscara descartada.';localVision.showMask()
 };
 $('samUse').onclick=()=>{
  if(!candidate)return;
  const path=candidate;clear();localVision.showMask(path);$('confirmJacket').focus()
 };
 return {active,clear,mark,draw,direct,automatic:scan=>infer(hints(scan))}
})();
