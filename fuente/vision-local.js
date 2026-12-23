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
 const help='Para una sola campera de frente, extendida sobre fondo parejo. La foto queda en este equipo.';
 let found=null,original=null,acceptedBands=0,mouth=[],cursor=null;
 const map=$('jacketMap');
 function stopMark(){
  cursor=null;map.tabIndex=-1;map.style.cursor='';
  $('markMouth').setAttribute('aria-pressed','false');
  $('clearMouth').hidden=!mouth.length;
  $('mouthStatus').textContent=mouth.length===2?'Boca marcada a mano. Se guarda en el análisis como referencia visual.':''
 }
 function clear(){
  found=original=null;acceptedBands=0;
  mouth=[];stopMark();
  $('jacketMap').width=1;
  $('localJacketResult').hidden=true;
  $('jacketStatus').textContent=help;
  $('scanJacket').setAttribute('aria-expanded','false');
  $('jacketFacts').replaceChildren();$('jacketZone').replaceChildren()
 }
 function refresh(){
  $('localVision').hidden=!!params||!currentPhoto||!!$('answer').value.trim()||
   ![autoTarget,'Campera'].includes($('garment').value)||!!$('garmentDetail').value.trim()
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
  else{discard();$('markMouth').focus()}
 };
 $('clearMouth').onclick=()=>{discard();$('markMouth').focus()};
 $('jacketFacts').onchange=e=>{if(e.target.value==='Bolsillo'&&!e.target.checked)discard()};
 function analyze(){
  if($('localVision').hidden)return;
  if(found){clear();return}
  const pic=$('picture'),c=$('jacketMap'),size=Math.max(pic.naturalWidth,pic.naturalHeight);
  if(pic.complete&&pic.naturalWidth&&pic.naturalHeight&&!photoScan?.worn&&!photoScan?.uncertain){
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
  if(!found){
   clear();$('jacketStatus').textContent='No distinguí una campera con cierre y mangas separadas. '+(size<384?'Probá con el original de mayor resolución.':'Probá otra toma o elegí la base a mano.');return
  }
  $('jacketStatus').textContent='Posible campera de manga larga. Las zonas y líneas son aproximadas. Revisá el frente antes de comparar.';
  $('jacketZone').add(new Option('Todas las zonas y líneas','-1'));
  found.regions.forEach((r,i)=>{
   const side=found.regions.filter(o=>o.label===r.label).length>1?(r.x+r.w/2<.5?' · izquierda de la foto':' · derecha de la foto'):'';
   $('jacketZone').add(new Option(r.label+side,String(i)))
  });
  for(const tag of options){
   const box=document.createElement('input'),label=document.createElement('label');
   box.type='checkbox';box.value=tag;box.checked=found.tags.includes(tag);
   label.append(box,tag);$('jacketFacts').append(label)
  }
  $('localJacketResult').hidden=false;$('scanJacket').setAttribute('aria-expanded','true');paint()
 }
 const checked=()=>Array.from($('jacketFacts').querySelectorAll('input:checked'),box=>box.value);
 function reading(){
  const tags=checked();
  return {version:visualVersion,prenda:'Campera',visible:true,manga:found.sleeve,toma:'plana',
   rasgos:'Análisis local · manga larga'+(tags.length?' · '+tags.join(', '):''),
   detalles:tags,espalda:null,proporcion:+found.ratio.toFixed(3),silueta:found.widths}
 }
 $('jacketReport').onclick=()=>{
  if(!found||$('localVision').hidden)return;
  const selected=reading(),tags=selected.detalles;
  const report={version:'HilvanZonas1',coordenadas:'fracciones de la foto desde arriba a la izquierda',
   deteccion:found,lecturaRevisada:selected,bocaManual:mouth.length===2?mouth:null,fashionpedia:{credito:credit,
    categorias:['Campera','Manga',...tags].filter(t=>Object.hasOwn(categories,t)).map(t=>({id:categories[t],nombre:t})),
    atributos:tags.includes('Raglán')?[{id:206,nombre:'Raglán'}]:[]}};
  download(JSON.stringify(report,null,2),'application/json','analisis-campera.json')
 };
 $('compareJacket').onclick=()=>{
  if(!found||$('localVision').hidden||$('answer').value.trim())return;
  $('answer').value=JSON.stringify(reading());
  acceptedBands=found.bands;sketchPalette.delete('Campera');
  $('answer').oninput();
  if(!$('error').textContent)$('matches').querySelector('button')?.focus()
 };
 $('scanJacket').onclick=analyze;
 $('jacketZone').onchange=()=>{if(found){if(cursor)discard();else paint()}};
 return {clear,refresh,bands:()=>acceptedBands}
})();
