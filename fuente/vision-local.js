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
 let found=null,original=null,acceptedBands=0;
 function clear(){
  found=original=null;acceptedBands=0;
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
 function paint(){
  const c=$('jacketMap'),ctx=c.getContext('2d'),w=c.width,h=c.height;
  const selected=found.regions[Number($('jacketZone').value)];
  const pixels=ctx.createImageData(w,h);
  pixels.data.set(original);
  // Recortar cada zona por el perímetro para excluir el fondo entre mangas y cuerpo.
  const zones=selected?[selected]:found.regions;
  for(let i=0;i<w*h;i++){
   const x=(i%w+.5)/w,y=(Math.floor(i/w)+.5)/h;
   const k=zones.findLastIndex(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h);
   const inside=k>=0&&contains(found.outline,[x,y]);
   if(!inside&&!selected)continue;
   const color=!inside?[248,248,248]:[[20,211,190],[255,176,63],[98,166,255],[184,141,255]][k%4];
   const opacity=inside?.43:.8;
   for(let j=0;j<3;j++)pixels.data[i*4+j]=original[i*4+j]*(1-opacity)+color[j]*opacity
  }
  ctx.putImageData(pixels,0,0);
  if(!selected)for(const {a,b} of found.lines){
   ctx.beginPath();ctx.moveTo(a[0]*w,a[1]*h);ctx.lineTo(b[0]*w,b[1]*h);
   ctx.strokeStyle='#172432';ctx.lineWidth=3;ctx.stroke();
   ctx.strokeStyle='#ffed72';ctx.lineWidth=1.5;ctx.stroke()
  }
  $('jacketMeasure').textContent='Ancho de torso / largo ≈ '+found.ratio.toFixed(2).replace('.',',')+
   (found.widths?' · Perfil relativo '+found.widths.join(' / '):' · Perfil incompleto')+
   (found.bands?' · '+found.bands+' franja(s) por manga en el boceto':'')+'. Sin escala.'
 }
 function analyze(){
  if($('localVision').hidden)return;
  if(found){clear();return}
  const pic=$('picture'),c=$('jacketMap'),f=Math.min(1,384/Math.max(pic.naturalWidth,pic.naturalHeight));
  if(pic.complete&&pic.naturalWidth&&pic.naturalHeight&&!photoScan?.worn&&!photoScan?.uncertain){
   c.width=Math.round(f*pic.naturalWidth);c.height=Math.round(f*pic.naturalHeight);
   if(c.width>=96&&c.height>=96){
    const ctx=c.getContext('2d');
    ctx.drawImage(pic,0,0,c.width,c.height);
    original=ctx.getImageData(0,0,c.width,c.height).data;
    found=jacketEvidence(original,c.width,c.height)
   }
  }
  if(!found){
   clear();$('jacketStatus').textContent='No distinguí una campera con cierre y mangas separadas. Probá otra toma o elegí la base a mano.';return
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
   detalles:tags,espalda:null,proporcion:found.ratio,silueta:found.widths}
 }
 $('jacketReport').onclick=()=>{
  if(!found||$('localVision').hidden)return;
  const selected=reading(),tags=selected.detalles;
  const report={version:'HilvanZonas1',coordenadas:'fracciones de la foto desde arriba a la izquierda',
   deteccion:found,lecturaRevisada:selected,fashionpedia:{credito:credit,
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
 $('jacketZone').onchange=()=>{if(found)paint()};
 return {clear,refresh,bands:()=>acceptedBands}
})();
