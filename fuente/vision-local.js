// SPDX-License-Identifier: MPL-2.0 AND ISC
// Fragmento de D3 y vocabulario de Fashionpedia con atribuciones abajo.
// La vista previa se calcula sobre una copia reducida. No toca la escala.
const localVision=(()=>{
 /*
  d3-polygon 3.0.1, src/contains.js. ISC. Se adaptó el nombre y el ámbito.
  https://github.com/d3/d3-polygon/blob/be52ab24e723b5b0078e13f51003981839ad8134/src/contains.js
  Copyright 2010-2021 Mike Bostock

  Permission to use, copy, modify, and/or distribute this software for any purpose
  with or without fee is hereby granted, provided that the above copyright notice
  and this permission notice appear in all copies.

  THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
  REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
  FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
  INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
  OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
  TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
  THIS SOFTWARE.
 */
 function contains(polygon,point){
  var n=polygon.length,p=polygon[n-1],x=point[0],y=point[1],x0=p[0],y0=p[1],x1,y1,inside=false;
  for(var i=0;i<n;++i){
   p=polygon[i];x1=p[0];y1=p[1];
   if(((y1>y)!==(y0>y))&&(x<(x0-x1)*(y-y1)/(y0-y1)+x1))inside=!inside;
   x0=x1;y0=y1
  }
  return inside
 }
 const credit='Fashionpedia Consortium © 2020 · selección y traducción de categorías y atributos · https://creativecommons.org/licenses/by/4.0/ · https://github.com/KMnP/fashionpedia-api/blob/1ef732050e15d446c38d58ef945ccadc28c59328/data/demo/category_attributes_descriptions.json';
 const categories={'Campera':4,'Capucha':27,'Cuello bajo':28,'Manga':31,'Bolsillo':32,'Cierre':35};
 const options=['Cierre','Raglán','Cuello bajo','Bolsillo','Puño','Banda de cintura','Capucha'];
 const help=samMask.direct?'SAM 2 está disponible en esta PC. Revisá el borde antes de comparar.':
  'Para comparar bases de campera, marcá el borde visible y elegí los detalles que ves.';
 let editing=false,pending=null;
 const scanButton=$('scanJacket');
 if(samMask.direct){
  scanButton.hidden=false;
  $('manualJacket').textContent='Delimitar o corregir a mano';
  $('samPanel').querySelector('summary').textContent='Corregir con SAM 2'
 }
 function scanning(ticket){
  pending=ticket;
  scanButton.setAttribute('aria-busy',String(!!ticket));
  if(samMask.direct)scanButton.textContent=ticket?'Cancelar análisis':'Analizar campera con SAM 2'
 }
 let found=null,original=null,acceptedBands=0,mouth=[],cursor=null;
 const map=$('jacketMap');
 function stopMark(){
  cursor=null;map.tabIndex=-1;map.style.cursor='';
  $('markMouth').setAttribute('aria-pressed','false');
  $('clearMouth').hidden=!mouth.length;
  $('mouthStatus').textContent=mouth.length===2?'Boca marcada a mano. Se guarda en el análisis como referencia visual.':''
 }
 function clear(){
  scanning(null);
  samMask.clear();
  editing=false;
  $('manualJacket').hidden=false;$('jacketSleeve').value='';
  found=original=null;acceptedBands=0;
  mouth=[];stopMark();
  $('jacketMap').width=1;
  $('localJacketResult').hidden=true;
  $('jacketStatus').textContent=help;
  $('scanJacket').setAttribute('aria-expanded','false');
  $('jacketFacts').replaceChildren();$('jacketZone').replaceChildren()
 }
 function available(){
  return !params&&!!currentPhoto&&!$('answer').value.trim()&&!$('garmentDetail').value.trim()&&
   [autoTarget,'Campera'].includes($('garment').value||autoTarget)
 }
 function refresh(){
  $('localVision').hidden=!available()||!$('garment').value;
  if(pending&&($('localVision').hidden||$('dialog').hidden))clear()
 }
 function zoneTest(){
  const seams=found.lines.filter(l=>l.label==='Raglán').sort((l,r)=>l.a[0]-r.a[0]);
  const torso=found.regions.find(r=>r.label==='Torso');
  const side=(line,y,x)=>line.a[0]+(x-line.a[0])*clamp((y-line.a[1])/(line.b[1]-line.a[1]),0,1);
  return (r,x,y)=>{
   if(seams.length===2&&y>=torso.y&&y<seams[0].b[1]){
    const a=side(seams[0],y,torso.x),b=side(seams[1],y,torso.x+torso.w);
    if(r===torso)return x>=a&&x<b;
    if(r.label.startsWith('Manga'))return r.x<torso.x?x<a:x>=b
   }
   return x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h
  }
 }
 function paint(){
  const c=$('jacketMap'),ctx=c.getContext('2d'),w=c.width,h=c.height;
  if(found.manual){
   const path=found.outline;
   ctx.drawImage($('picture'),0,0,w,h);
   ctx.beginPath();
   for(const [x,y] of path)ctx.lineTo(x*w,y*h);
   if(path.length>=3){
    ctx.closePath();ctx.fillStyle='#00b79c44';ctx.fill()
   }
   ctx.lineWidth=4;ctx.strokeStyle='#082838';ctx.stroke();
   ctx.lineWidth=2;ctx.strokeStyle='#72fff0';ctx.stroke();
   if(editing){
    for(const [x,y] of found.source&&path.length>40?[cursor]:[...path,cursor]){
     ctx.beginPath();ctx.arc(x*w,y*h,4,0,2*Math.PI);
     ctx.fillStyle='#102a3a';ctx.fill();ctx.strokeStyle='white';ctx.stroke()
    }
    $('undoJacket').disabled=$('resetJacket').disabled=!path.length;
    $('confirmJacket').disabled=path.length<3;
    $('selectionStatus').textContent=samMask.active()?'Modo SAM 2. Cerrá el desplegable para seguir el trazado manual.':
     found.source?'Confirmá el borde o corregilo con las herramientas de abajo.':
     path.length+' puntos. Tocá el borde en orden o usá flechas y Enter. Escape cancela.';
    samMask.draw(ctx,w,h)
   }
   $('jacketMeasure').textContent='Sin escala. Se conservan las proporciones de la base.';
   return
  }
  const selected=found.regions[Number($('jacketZone').value)];
  const pixels=ctx.createImageData(w,h);
  pixels.data.set(original);
  // Recortar cada zona por el perímetro para excluir el fondo entre mangas y cuerpo.
  const zones=selected?[selected]:found.regions,within=zoneTest();
  for(let i=0;i<w*h;i++){
   const x=(i%w+.5)/w,y=(Math.floor(i/w)+.5)/h;
   const k=zones.findLastIndex(r=>within(r,x,y));
   const inside=k>=0&&contains(found.outline,[x,y]);
   if(!inside&&!selected)continue;
   const color=!inside?[248,248,248]:[[20,211,190],[255,176,63],[98,166,255],[184,141,255]][k%4];
   const opacity=inside?(cursor ? .08 : .43):.8;
   for(let j=0;j<3;j++)pixels.data[i*4+j]=original[i*4+j]*(1-opacity)+color[j]*opacity
  }
  ctx.putImageData(pixels,0,0);
  if(!selected)for(const {a,b} of found.lines){
   ctx.beginPath();ctx.moveTo(a[0]*w,a[1]*h);ctx.lineTo(b[0]*w,b[1]*h);
   ctx.strokeStyle='#172432';ctx.lineWidth=3;ctx.stroke();
   ctx.strokeStyle='#ffed72';ctx.lineWidth=1.5;ctx.stroke()
  }
  if(mouth.length===2){
   ctx.beginPath();ctx.moveTo(mouth[0][0]*w,mouth[0][1]*h);ctx.lineTo(mouth[1][0]*w,mouth[1][1]*h);
   ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();ctx.strokeStyle='#ae1569';ctx.lineWidth=1.5;ctx.stroke()
  }
  for(const [x,y] of cursor?[...mouth,cursor]:mouth){
   ctx.fillStyle='#ae1569';ctx.strokeStyle='white';ctx.lineWidth=1.5;
   ctx.beginPath();ctx.arc(x*w,y*h,3.5,0,Math.PI*2);ctx.fill();ctx.stroke()
  }
  $('jacketMeasure').textContent='Ancho de torso / largo ≈ '+found.ratio.toFixed(2).replace('.',',')+
   (found.widths?' · Perfil relativo '+found.widths.join(' / '):' · Perfil incompleto')+
   (found.bands?' · '+found.bands+(found.bands===1?' franja':' franjas')+' por manga en el boceto':'')+'. Sin escala.'
 }
 function discard(){mouth=[];stopMark();paint()}
 $('markMouth').onclick=()=>{
  if(!found)return;
  if(cursor)return discard();
  const r=found.regions.find(r=>r.label==='Torso');
  mouth=[];cursor=[r.x+r.w*.15,r.y+r.h*.6];
  $('jacketZone').value='-1';$('markMouth').setAttribute('aria-pressed','true');
  $('clearMouth').hidden=true;
  $('mouthStatus').textContent='Marcá los dos extremos de una boca en el torso. También podés usar flechas y Enter. Escape cancela.';
  map.tabIndex=0;map.style.cursor='crosshair';map.focus();paint()
 };
 function mark(p){
  if(editing){
   if(samMask.active()){cursor=p.slice();samMask.mark(p);paint();return}
   if(found.outline.length>=512){$('selectionStatus').textContent='Llegaste a 512 puntos.';return}
   if(found.source)found.source='SAM 2 con corrección manual';
   found.outline.push(p);cursor=p.slice();paint();return
  }
  const torso=found.regions.find(r=>r.label==='Torso');
  if(!contains(found.outline,p)||!zoneTest()(torso,...p)){
   $('mouthStatus').textContent='Elegí un punto dentro del torso.';return
  }
  if(mouth.length&&dist(mouth[0],p)<.02){
   $('mouthStatus').textContent='Los extremos están demasiado juntos.';return
  }
  mouth.push(p);
  if(mouth.length===1){
   cursor=p.slice();$('mouthStatus').textContent='Ahora marcá el otro extremo de la misma boca.'
  }else{
   $('jacketFacts').querySelector('input[value="Bolsillo"]').checked=true;
   stopMark();$('clearMouth').focus({preventScroll:true})
  }
  paint()
 }
 map.onclick=e=>{
  if(!cursor)return;
  const b=map.getBoundingClientRect();
  mark([(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height])
 };
 map.onkeydown=e=>{
  if(!cursor)return;
  const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  if(!d&&!['Escape','Enter'].includes(e.key))return;
  e.preventDefault();e.stopPropagation();
  if(d){cursor=cursor.map((n,i)=>clamp(n+d[i]*(e.shiftKey ? .03 : .005),0,1));paint()}
  else if(e.key==='Enter')mark(cursor);
  else if(editing)$('cancelJacket').click();
  else{discard();$('markMouth').focus()}
 };
 $('clearMouth').onclick=()=>{discard();$('markMouth').focus()};
 $('jacketFacts').onchange=e=>{if(e.target.value==='Bolsillo'&&!e.target.checked)discard()};
 function selection(on){
  editing=on;
  $('jacketSelection').hidden=!on;$('zoneReview').hidden=on;
  if(on){
   cursor=[.5,.5];map.tabIndex=0;map.style.cursor='crosshair';
   $('jacketStatus').textContent=(found.view==='puesta'?'Campera puesta. ':'Vista parcial. ')+
    'Rodeá solo la campera. Dejá afuera manos, cara y pantalón. No marques franjas ni escudos como costuras.';
   map.focus()
  }else{
   stopMark();
   $('jacketStatus').textContent='Elegí la manga y los detalles visibles. Después tocá Comparar bases para abrir un molde editable.'
  }
  paint()
 }
 function manual(path){
  const pic=$('picture'),w=pic.naturalWidth,h=pic.naturalHeight;
  if(!w||!h||!pic.complete||$('localVision').hidden)return;
  clear();
  const scale=512/Math.max(w,h);
  map.width=Math.max(1,Math.round(w*scale));map.height=Math.max(1,Math.round(h*scale));
  found={manual:true,view:photoScan?.worn?'puesta':'parcial',outline:[],tags:[],lines:[],regions:[],bands:0};
  if(path){found.outline=path;found.source='SAM 2'}
  showResult();selection(true);
  if(path)$('jacketStatus').textContent='SAM 2 · '+(found.view==='puesta'?'Campera puesta. ':'Vista parcial. ')+'Revisá el contorno propuesto. No se ajustan proporciones.'
 }
 function validateOutline(path){
  const pair=p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&n>=0&&n<=1);
  if(!Array.isArray(path)||path.length<3||path.length>512||!path.every(pair)||
   path.some((p,i)=>dist(p,next(path,i))<1e-6))throw Error('Revisá los puntos del contorno. No repitas el primero.');
  const twice=path.reduce((a,[x,y],i)=>a+x*next(path,i)[1]-y*next(path,i)[0],0);
  if(Math.abs(twice)<.001)throw Error('Delimitá una zona visible sin cruces.');
  checkAIContour(path.map(p=>({p})),path.map((_,i)=>i+1))
 }
 $('manualJacket').onclick=()=>manual();
 $('undoJacket').onclick=()=>{
  found.outline.pop();if(found.source)found.source='SAM 2 con corrección manual';paint()
 };
 $('resetJacket').onclick=()=>{found.outline=[];delete found.source;paint()};
 $('cancelJacket').onclick=()=>{clear();$('scanJacket').focus()};
 $('correctJacket').onclick=()=>selection(true);
 $('confirmJacket').onclick=()=>{
  try{validateOutline(found.outline)}catch(e){$('selectionStatus').textContent=e.message;return}
  samMask.clear();selection(false);$('jacketSleeve').focus()
 };
 async function analyze(){
  if(!samMask.direct||$('localVision').hidden)return;
  if(found||pending){clear();return}
  const ticket={},photo=currentPhoto;
  scanning(ticket);
  $('jacketStatus').textContent='SAM 2 está separando la campera en esta PC. La primera vez puede tardar unos segundos…';
  let path;
  try{
   await $('picture').decode();
   if(pending!==ticket)return;
   path=await samMask.automatic(photoScan)
  }catch{path=null}
  if(pending!==ticket)return;
  scanning(null);
  if(currentPhoto!==photo||$('localVision').hidden||$('dialog').hidden)return;
  if(!path){
   manual();
   $('jacketStatus').textContent='SAM 2 no pudo separar la prenda. Marcá el borde a mano o abrí Corregir con SAM 2.';
   return
  }
  reviewMask(path)
 }
 function reviewMask(path){
  const pic=$('picture'),c=$('jacketMap'),size=Math.max(pic.naturalWidth,pic.naturalHeight);
  if(photoScan?.worn||photoScan?.uncertain)return manual(path);
  if(pic.complete&&pic.naturalWidth&&pic.naturalHeight){
   // Un borde diagonal puede tocar la manga en una sola grilla de píxeles.
   // Reintentar una vez desde el original sin relajar los umbrales ni mezclar lecturas.
   const first=Math.min(size,384),second=first<352||first===384?Math.round(first*.95):384;
   for(const side of first>=320?[first,second]:[first]){
    c.width=Math.round(side*pic.naturalWidth/size);c.height=Math.round(side*pic.naturalHeight/size);
    if(c.width<96||c.height<96)break;
    const ctx=c.getContext('2d');
    ctx.drawImage(pic,0,0,c.width,c.height);
    original=ctx.getImageData(0,0,c.width,c.height).data;
    found=jacketEvidence(original,c.width,c.height);
    if(found){
     found.muestreo=[c.width,c.height];break
    }
   }
  }
  if(!found)return manual(path);
  // Agregar zonas de la toma plana solo si coinciden con la silueta de SAM 2.
  let both=0,either=0;
  for(let j=0;j<32;j++)for(let i=0;i<32;i++){
   const p=[(i+.5)/32,(j+.5)/32],a=contains(path,p),b=contains(found.outline,p);
   if(a||b)either++;
   if(a&&b)both++
  }
  if(!either||both<.75*either)return manual(path);
  found.outline=path;found.source='SAM 2';
  $('jacketStatus').textContent='Contorno de SAM 2. Posible campera de manga larga. Las zonas y líneas son aproximadas. Revisá el frente antes de comparar.';
  $('jacketZone').add(new Option('Todas las zonas y líneas','-1'));
  found.regions.forEach((r,i)=>{
   const side=found.regions.filter(o=>o.label===r.label).length>1?(r.x+r.w/2<.5?' · izquierda de la foto':' · derecha de la foto'):'';
   $('jacketZone').add(new Option(r.label+side,String(i)))
  });
  showResult();paint()
 }
 function showResult(){
  if(samMask.direct)scanButton.textContent='Cerrar análisis';
  $('zoneManual').hidden=!found.manual;$('jacketAutomatic').hidden=!!found.manual;
  $('zoneReview').hidden=!!found.manual;$('jacketSelection').hidden=!found.manual;
  $('manualJacket').hidden=!!found.manual;
  for(const tag of options){
   const box=document.createElement('input'),label=document.createElement('label');
   box.type='checkbox';box.value=tag;box.checked=found.tags.includes(tag);
   label.append(box,tag);$('jacketFacts').append(label)
  }
  $('localJacketResult').hidden=false;$('scanJacket').setAttribute('aria-expanded','true')
 }
 const checked=()=>Array.from($('jacketFacts').querySelectorAll('input:checked'),box=>box.value);
 function reading(){
  const tags=checked();
  if(found.manual)return {version:visualVersion,prenda:'Campera',visible:true,manga:$('jacketSleeve').value||null,toma:found.view,
   rasgos:'Revisión manual de campera'+(tags.length?' · '+tags.join(', '):''),
   detalles:tags,espalda:null,proporcion:null,silueta:null,ajustes:null};
  return {version:visualVersion,prenda:'Campera',visible:true,manga:found.sleeve,toma:'plana',
   rasgos:'Análisis local · manga larga'+(tags.length?' · '+tags.join(', '):''),
   detalles:tags,espalda:null,proporcion:+found.ratio.toFixed(3),silueta:found.widths}
 }
 $('jacketReport').onclick=()=>{
  if(!found||editing||$('localVision').hidden)return;
  const selected=reading(),tags=selected.detalles;
  const report={version:'HilvanZonas1',coordenadas:'fracciones de la foto desde arriba a la izquierda',
   deteccion:found,lecturaRevisada:selected,bocaManual:mouth.length===2?mouth:null,fashionpedia:{credito:credit,
    categorias:['Campera',...(['larga','corta'].includes(selected.manga)?['Manga']:[]),...tags].filter(t=>Object.hasOwn(categories,t)).map(t=>({id:categories[t],nombre:t})),
    atributos:tags.includes('Raglán')?[{id:206,nombre:'Raglán'}]:[]}};
  download(JSON.stringify(report,null,2),'application/json','analisis-campera.json')
 };
 $('compareJacket').onclick=()=>{
  if(!found||editing||$('localVision').hidden||$('answer').value.trim())return;
  $('answer').value=JSON.stringify(reading());
  acceptedBands=found.bands;sketchPalette.delete('Campera');
  $('answer').oninput();
  if(!$('error').textContent)$('matches').querySelector('button')?.focus()
 };
 $('scanJacket').onclick=analyze;
 $('jacketZone').onchange=()=>{if(found){if(cursor)discard();else paint()}};
 function showMask(path){
  if(!editing)return;
  if(path){found.outline=path;found.source='SAM 2'}
  paint()
 }
 return {clear,refresh,available,bands:()=>acceptedBands,validateOutline,showMask,contains}
})();
