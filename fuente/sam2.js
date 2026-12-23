// SPDX-License-Identifier: MPL-2.0
// Intercambio manual. La mesa no inicia Python ni descarga pesos.
const samMask=(()=>{
 const panel=$('samPanel'),mode=$('samMode'),file=$('samFile'),status=$('samStatus');
 let marks=[],request=null,candidate=null,revision=0;
 const active=()=>panel.open;
 const hex=bytes=>Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('');
 function invalidate(){
  revision++;request=candidate=null;status.textContent='';file.value='';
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
 $('samExport').onclick=async()=>{
  invalidate();localVision.showMask();
  const ticket=revision,pic=$('picture'),width=pic.naturalWidth,height=pic.naturalHeight,box=rectangle();
  if(!box||box[0]>=box[2]||box[1]>=box[3]){
   status.textContent='Marcá dos esquinas opuestas del recuadro.';return
  }
  if(!width||!height||width*height>16000000||Math.max(width,height)>16384){
   status.textContent='Usá una foto de hasta 16 millones de píxeles y 16.384 por lado.';return
  }
  try{
   const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
   canvas.getContext('2d').drawImage(pic,0,0);
   const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
   const sha256=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',await png.arrayBuffer())));
   if(ticket!==revision)return;
   const id=hex(crypto.getRandomValues(new Uint8Array(16)));
   const points=marks.filter(m=>m[2]!=='box').map(([x,y,k])=>[x,y,Number(k)]);
   request={version:'HilvanSAM2Entrada1',id,width,height,sha256,box,points};
   download(png,'image/png','sam2-'+id+'.png');
   $('samRequest').disabled=false;status.textContent='Guardá el pedido para este PNG.'
  }catch{if(ticket===revision)status.textContent='No pude preparar el PNG. Revisá la imagen y la disponibilidad de Web Crypto.'}
 };
 $('samRequest').onclick=()=>{
  if(!request)return;
  download(JSON.stringify(request),'application/json','sam2-'+request.id+'.json');
  $('samImport').disabled=false;status.textContent='Esperando la máscara del adaptador local.'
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
   const result=JSON.parse(text);
   if(result?.version!=='HilvanSAM2Mascara1'||result.id!==request.id||result.width!==request.width||
    result.height!==request.height||Object.keys(result).length!==5)throw Error('La máscara no corresponde al pedido vigente.');
   localVision.validateOutline(result.outline);
   if(request.points.some(([x,y,k])=>localVision.contains(result.outline,[x,y])!==!!k))
    throw Error('La máscara contradice las marcas de prenda o fondo.');
   candidate=result.outline;$('samActions').hidden=false;
   status.textContent='Revisá el borde amarillo antes de reemplazar el contorno manual.';localVision.showMask()
  }catch(e){if(ticket===revision)status.textContent=e instanceof SyntaxError?'JSON de máscara ilegible.':e.message}
 };
 $('samDiscard').onclick=()=>{
  candidate=null;$('samActions').hidden=true;status.textContent='Máscara descartada.';localVision.showMask()
 };
 $('samUse').onclick=()=>{
  if(!candidate)return;
  const path=candidate;clear();localVision.showMask(path);$('confirmJacket').focus()
 };
 return {active,clear,mark,draw}
})();
