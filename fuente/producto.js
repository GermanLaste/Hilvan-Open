// Vista de producto efímera. Solo se dibujan proporciones y rasgos generales.
// No se interpolan nombres del taller, rótulos libres ni fotos en el SVG o el prompt.
const productKinds=['Remera','Musculosa','Top','Buzo','Campera','Chaleco','Chomba','Camisa','Blusa','Short','Bermuda','Calza','Pantalón','Jogger','Falda','Vestido','Saco','Tapado','Cárdigan','Camisón','Bata','Delantal','Gorro','Bolso','Bóxer'];
const productFamily=kind=>({Top:'REMERAS',Musculosa:'REMERAS',Jogger:'PANTALONES',Falda:'POLLERAS'})[kind]||
 Object.keys(lotFamilies).find(k=>lotFamilies[k]===kind);
function productModel(){
 if(!params)return {parts:[],kind:''};
 const parts=currentShapes().map(p=>({...p,label:p.label||p.name,closed:true}));
 if(!pattern)return {kind:'Remera',parts,upright:true};
 const item=sourcePreset(pattern.source.name,pattern.source.text);
 const base=item&&presetSource(item).text===pattern.source.text?item:null;
 if(!base)return {parts,kind:pattern.shape.tee?'Remera':''};
 const label=garmentGroups.find(([,rx])=>rx.test(base.name))?.[0];
 const kind=productKinds.find(k=>base.name.startsWith(k+' '))||
  (/^Crop top/.test(base.name)?'Top':lotFamilies[garmentLotFamily(label)]);
 return {kind,parts,base,upright:!base.publication}
}
function productProfile(model,kind){
 const family=productFamily(kind);
 const generic={kind,tags:[],s:null};
 if(!family||!model.parts.length||model.kind&&kind!==model.kind)return generic;
 const {parts,base,upright}=model;
 const desc=lotDescription(family,'',parts,!!upright);
 const s=desc.silhouette;
 if(!s)return generic;
 const tags=desc.tags.filter(tag=>traitNames(family).includes(tag));
 const sleeve=base?.design?.shirt?(base.design.shirt.long?'long':'short'):desc.sleeve;
 const labels=parts.map(p=>lotPlain(p.label));
 const v=base?.design?.shirt?.v||base&&/en V\b/.test(base.name)||tags.includes('Escote en V');
 if(v&&!tags.includes('Escote en V'))tags.push('Escote en V');
 // El cierre de un bolsillo no indica que el cuerpo esté abierto.
 const zip=labels.some(x=>/TAPACIERRE|VISTA (DE |MEDIO )?CIERRE/.test(x)&&!/BOLSILLO/.test(x))&&
  (['Buzo','Campera','Chaleco'].includes(kind)||base?.design?.shirt?.zip);
 const pouch=labels.some(x=>x.includes('CANGURO'));
 const name=base?.name.split(' + ')[0];
 return {kind,tags,s,sleeve,v,zip,pouch,name,
  rearPocket:labels.some(x=>x.includes('BOLSILLO TRASERO'))&&!base?.name.includes(' + '),
  detail:base?.detail,extra:base?.name.split(' + ')[1]}
}
function productPrompt(profile,source,style,fabric,color,details){
 const poses={flat:'Frente en plano, extendida y simétrica.',
  volume:'Frente con caída natural en maniquí invisible.',
  person:'Persona adulta de pie, de frente, pose natural sin tapar detalles.'};
 const sketch=source==='sketch';
 const kind=sketch?profile.name||profile.kind:profile.kind;
 const traits=sketch?[profile.detail,...profile.tags,profile.sleeve==='long'?'manga larga':profile.sleeve==='short'?'manga corta':'',
  profile.extra?'bolsillo adicional de tipo '+profile.extra:''].filter(Boolean).join(', '):'';
 return ['Generá una única fotografía realista de catálogo de '+(kind||'la prenda adjunta')+' confeccionada. Solo imagen.',
  sketch?'Respetá proporciones y construcción del boceto. Color '+color+'.':
   'Conservá solo la prenda, color, silueta, proporciones, costuras y recortes visibles. Sin copiar identidad ni fondo.',
  traits?traits+'.':'',fabric?'Tejido '+fabric+'.':'',details.trim(),poses[style],
  'Cuadrada, prenda entera centrada con margen, fondo blanco, luz suave, sombra sutil, textura real. Sin texto, marcas, etiquetas, cotas, líneas de molde, adornos inventados ni partes ocultas.'].filter(Boolean).join(' ')
}
// Ilustración frontal simétrica. El perfil de 32 secciones aporta el ancho
// relativo en pecho, cintura y ruedo. La caída y los acabados son orientativos.
function productArt(p,color){
 const {kind,s,tags}=p,has=t=>tags.includes(t);
 const lower=lotLower(productFamily(kind)),skirt=kind==='Falda',short=/Short|Bermuda|Bóxer/.test(kind);
 const tank=['Musculosa','Top','Chaleco','Delantal'].includes(kind);
 const longBody=['Vestido','Camisón','Tapado','Bata'].includes(kind);
 const long=p.sleeve?p.sleeve==='long':['Buzo','Campera','Camisa','Saco','Tapado','Bata','Cárdigan'].includes(kind);
 const ratio=kind==='Top'?1.18:short?1.24:lower ? .47 : longBody ? .49 : .77;
 const width=(at,min,max)=>250*clamp(s?sectionAt(s.outline,at):ratio,min,max);
 const chest=width(.38,.35,1.4),waist=width(.63,.3,1.45),hem=width(.96,.32,1.65);
 const path=(d,fill='url(#cloth)',stroke='#141e2c66',w=1.3)=>
  (fill==='url(#cloth)'?'<path d="'+d+'" fill="'+color+'"/>':'')+
  '<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
 const seam=d=>path(d,'none','#11213655',2)+'<path d="'+d+'" fill="none" stroke="white" stroke-opacity=".5" stroke-dasharray="2 3" transform="translate(0 2)"/>';
 const pair=html=>html+'<g transform="scale(-1 1)">'+html+'</g>';
 const shade=d=>path(d,'#07132624','none');
 const panel=d=>shade(d)+seam(d);
 let art='',extent=400,bottom=530;
 if(kind==='Gorro'){
  art=path('M-203 340 Q-218 42 0 36 Q218 42 203 340Z')+pair(seam('M0 36 Q120 116 80 340'))+
   path('M-214 325Q0 296 214 325V462Q0 430-214 462Z')+seam('M-211 451Q0 418 211 451')
 }else if(kind==='Bolso'){
  art=path('M-155 190Q-155 -168 155 190H111Q0 -79 -111 190Z')+
   path('M-282 165H282L315 475Q0 510 -315 475Z')+seam('M-282 194H282')+
   pair(panel('M115 165H158V488H115Z'))
 }else if(lower||skirt){
  const hip=width(.22,.34,1.55),belt=clamp((s?.band||.09)*500,24,110);
  const top=hip*.9,ankle=skirt?hem:width(.955,.15,1.55);
  const rise=short?298:150,gap=short?16:Math.max(14,(hip-ankle)*.58);
  const inside=skirt?'':`L${gap} 494 Q${gap*.53} 351 6 ${rise+32} Q0 ${rise-5} -6 ${rise+32} Q${-gap*.53} 351 ${-gap} 494`;
  const edge=skirt?ankle:ankle+gap;
  extent=Math.max(hip,edge)+36;
  if(has('Calza interior')&&!p.name?.includes('oculta'))art+=pair(path('M18 407H'+(edge-22)+'V541H18Z','#273440'));
  art+=path(`M${-top} 0 H${top} Q${hip} 75 ${hip} 120 Q${waist} 300 ${edge} 494 ${inside} L${-edge} 494 Q${-waist} 300 ${-hip} 120 Q${-hip} 75 ${-top} 0Z`);
  const beltEdge=top+(hip-top)*Math.min(1,belt/90);
  art+=panel(`M${-top} 0H${top}L${beltEdge} ${belt}Q0 ${belt+9} ${-beltEdge} ${belt}Z`);
  if(!skirt)art+=seam('M0 '+(belt+5)+'V'+rise);
  art+=pair(seam(`M${skirt?0:gap} 481H${edge-2}`));
  if(has('Panel lateral'))art+=pair(seam(`M${top*.84} ${belt} Q${hip*.84} 132 ${edge*.84} 494`));
  if(has('Bolsillo'))art+=pair(seam(`M${top*.48} ${belt+7} Q${top*.6} ${belt+47} ${hip-6} ${belt+70}`));
  if(has('Puño de tobillo'))art+=pair(panel(`M${gap} 460H${edge}V494H${gap}Z`))
 }else if(kind==='Top'&&has('Breteles')){
  const anchor=chest*.57,strap=p.name?.includes('finos')?16:34;
  extent=Math.max(hem,chest)+48;
  art+=pair(path(`M${anchor-strap} 171Q${anchor-strap} 76 ${anchor-21} 4h${strap}Q${anchor} 93 ${anchor} 171Z`));
  art+=path(`M${-anchor} 140Q0 246 ${anchor} 140Q${chest*.71} 234 ${chest} 247L${hem} 480Q0 504 ${-hem} 480L${-chest} 247Q${-chest*.71} 234 ${-anchor} 140Z`);
  art+=seam(`M${-anchor} 151Q0 257 ${anchor} 151`)+panel(`M${-hem} 425Q0 449 ${hem} 425V480Q0 504 ${-hem} 480Z`)
 }else{
  const neck=Math.min(chest*.4,longBody?43:62),depth=tank?89:longBody?35:51;
  const shoulder=tank?neck+chest*.23:chest*.84,under=tank?184:longBody?116:151;
  const armLength=clamp((s?.sleeve?.length||(long ? .92 : .34))*500-(has('Raglán')?72:0),100,570);
  const cuff=clamp((s?.sleeve?sectionAt(s.sleeve.rows,.95)*500:long?63:108),35,155);
  const dx=long ? .43 : .88,dy=Math.sqrt(1-dx*dx);
  const x=shoulder+dx*armLength,y=26+dy*armLength;
  const innerX=Math.max(chest+24,x-dy*cuff*1.18),innerY=Math.max(under+14,y+dx*cuff*1.18);
  extent=Math.max(hem,waist,chest,x*(tank?0:1))+30;
  bottom=Math.max(515,tank?0:innerY+12);
  if(has('Capucha'))art+=path('M-118 63Q-144 -70 0 -70Q144 -70 118 63Z')+seam('M0 -69V12');
  if(!tank){
   // La manga vuelve por la misma curva de sisa que recorre el cuerpo.
   const sleeve=`M${shoulder} 26 Q${shoulder+dx*64+13} ${26+dy*51} ${x} ${y} L${innerX} ${innerY} Q${chest+23} ${under+14} ${chest} ${under} Q${shoulder} ${under*.8} ${shoulder} 26Z`;
   const cuffLine=n=>`M${x-dx*n} ${y-dy*n}L${mix([innerX,innerY],[chest,under],Math.min(.55,n/Math.hypot(innerX-chest,innerY-under))).join(' ')}`;
   art+=pair(path(sleeve)+seam(cuffLine(9)));
   if(has('Puño'))art+=pair(panel(cuffLine(22)+`L${innerX} ${innerY}L${x} ${y}Z`))
  }
  const top=`M${-neck} 0 Q0 24 ${neck} 0`;
  const side=sign=>`M${sign*neck} 0 L${sign*shoulder} 26 Q${sign*(tank?shoulder*.74:shoulder)} ${under*.8} ${sign*chest} ${under} Q${sign*(2*waist-(chest+hem)/2)} 331 ${sign*hem} 494`;
  const body=`${top} L${shoulder} 26 Q${tank?shoulder*.74:shoulder} ${under*.8} ${chest} ${under} Q${2*waist-(chest+hem)/2} 331 ${hem} 494 Q0 506 ${-hem} 494 Q${-2*waist+(chest+hem)/2} 331 ${-chest} ${under} Q${tank?-shoulder*.74:-shoulder} ${under*.8} ${-shoulder} 26Z`;
  const neckline=(r,h)=>p.v?`M${-r} 0 L0 ${h} L${r} 0`:`M${-r} 0 C${-r*.92} ${h*1.3} ${r*.92} ${h*1.3} ${r} 0`;
  art+=path(body)+(has('Raglán')?'':pair(seam(side(1))))+panel(neckline(neck+7,depth+9))+shade(neckline(neck,depth))+
   path(neckline(neck-4,depth-4),'#13203094');
  art+=seam(`M${-hem} 483Q0 495 ${hem} 483`);
  if(!tank)art+=pair(shade(`M${chest} ${under}q-32 -15 -70 16q48 -19 70 -16m0 3q-22 6 -39 51q21 -39 39 -51`));
  if(has('Raglán'))art+=pair(seam(`M${neck} 7 Q${chest*.68} 110 ${chest} ${under}`));
  if(has('Panel lateral'))art+=pair(seam(`M${chest} ${under} Q${waist*.64} 251 ${hem*.82} 493`));
  if(has('Banda de cintura')||kind==='Top')art+=panel(`M${-hem} 458Q0 470 ${hem} 458V494Q0 506 ${-hem} 494Z`);
  if(has('Cuello alto'))art+=path(`M${-neck} 4V-31Q0 -20 ${neck} -31V4Q0 28 ${-neck} 4Z`);
  if(kind==='Camisa'||kind==='Chomba'||has('Cuello camisero'))art+=pair(path(`M0 43L${neck} -4L${neck+20} 61L29 44L0 76Z`));
  if(p.zip||kind==='Campera'||kind==='Camisa'){
   const end=kind==='Buzo'||kind==='Remera'?198:490;
   art+=path(`M0 ${has('Cuello alto')?-22:depth}V${end}`,'none','#13172299',6)+seam('M5 '+depth+'V'+end)
  }
  if(p.pouch)art+=path('M-78 307H78Q88 352 136 380V445H-136V380Q-88 352-78 307Z');
  else if(has('Bolsillo')&&!p.rearPocket){
   if(kind==='Campera')art+=pair(seam(`M${waist*.82} 300l-46 108`));
   else art+=panel(`M${chest*.23} ${under}h${chest*.43}v77l${-chest*.21} 10l${-chest*.22} -10Z`)
  }
 }
 const size=Math.max(2*extent,bottom+100)*1.12;
 const y=(bottom-(has('Capucha')?70:12)-size)/2;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1440" viewBox="${-size/2} ${y} ${size} ${size}">
 <defs><linearGradient id="cloth"><stop stop-color="#111" stop-opacity=".22"/><stop offset=".14" stop-color="#fff" stop-opacity=".11"/><stop offset=".24" stop-color="#000" stop-opacity=".06"/><stop offset=".52" stop-color="#fff" stop-opacity=".09"/><stop offset=".76" stop-color="#fff" stop-opacity=".02"/><stop offset=".94" stop-color="#000" stop-opacity=".15"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>
 <filter id="shadow" x="-35%" y="-35%" width="170%" height="175%"><feDropShadow dx="2" dy="8" stdDeviation="8" flood-color="#162437" flood-opacity=".19"/></filter></defs>
 <rect x="${-size/2}" y="${y}" width="${size}" height="${size}" fill="#f4f4f2"/>
 <g filter="url(#shadow)">${art}</g></svg>`
}

const productDialog=$('product');
// La misma guía y descarga quedan disponibles aun sin abrir Ver prenda.
for(const id of ['pieceInstall','photoInstall']){
 const guide=$('productInstall').cloneNode?.(true);
 if(!guide)continue;
 guide.removeAttribute('id');
 guide.querySelector('#productFolder')?.removeAttribute('id');
 guide.hidden=false;
 $(id).append(guide)
}
for(const label of ['Prenda de la foto',...productKinds]){
 const option=document.createElement('option');
 option.textContent=label;option.value=productKinds.includes(label)?label:'';
 $('productKind').append(option)
}
let productState=null;
function productNotice(text,warn=false){
 $('productStatus').textContent=text;
 $('productStatus').classList.toggle('warn',warn)
}
function productText(){
 const state=productState;
 if(!state)return;
 $('productPrompt').value=productPrompt(state.profile,state.source,$('productStyle').value,
  $('productFabric').value,$('productColor').value,$('productDetails').value);
 productNotice('')
}
function renderProduct(source){
 const state=productState;
 if(!state)return;
 const sketch=source==='sketch',color=$('productColor').value;
 const kind=$('productKind').value;
 const profile=state.profile=productProfile(state.model,kind);
 state.source=source;
 state.version++;
 for(const [id,choice] of [['productSketch','sketch'],['productPhoto','photo'],['productResult','result']])
  $(id).setAttribute('aria-pressed',String(source===choice));
 $('productTint').hidden=!sketch;
 const image=$('productImage');
 image.alt=sketch?'Boceto frontal de '+kind:source==='photo'?'Foto de referencia':'Resultado pegado';
 const ready=!sketch||!!kind;
 image.hidden=!ready;
 for(const id of ['productLaunch','productCopy','productDownload','productCopyText'])$(id).disabled=!ready;
 if(!ready)image.removeAttribute('src');
 else image.src=sketch?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(productArt(profile,color)):
  source==='photo'?state.photo:state.result;
 $('productCaption').textContent=!ready?'Elegí la prenda para preparar un boceto.':
  sketch?(profile.s?'Proporciones de la edición. Detalles y caída ilustrativos.':'Boceto genérico. No se pudo reconstruir el frente de la edición.'):
  source==='photo'?'Se copiará la foto completa, sin los cambios del molde.':'Resultado temporal. Guardá el PNG antes de cerrar.';
 productText();
 productProvider()
}
function productAuto(){
 return $('showProduct').dataset.bridge==='ready'&&$('productProvider').value==='chatgpt'&&productState?.source==='sketch'&&!!$('productKind').value
}
function productProvider(){
 const gemini=$('productProvider').value==='gemini';
 const auto=productAuto();
 const installed=$('showProduct').dataset.bridge==='ready';
 const install=$('productInstall');
 install.hidden=installed||gemini;
 if(install.hidden)install.open=false;
 $('productAccount').textContent=gemini?'Gemini requiere una cuenta de Google con sesión iniciada.':'ChatGPT requiere una cuenta de OpenAI con sesión iniciada en este perfil.';
 $('productLaunch').textContent=auto?'Preparar borrador ↗':'Copiar imagen y abrir ↗';
 $('productHow').textContent=auto?'Extensión activa. Revisá el boceto y el prompt en el chat nuevo y tocá Enviar.':
  'Copia manual'+(installed?'':' sin instalar nada')+'. Pegá la imagen en el chat, volvé a Hilván y tocá Copiar prompt. Pegalo en el mismo mensaje y enviá.';
 const link=$('productLink');
 link.href=gemini?'https://gemini.google.com/app':'https://chatgpt.com/';
 link.textContent='Abrir '+(gemini?'Gemini':'ChatGPT')+' ↗'
}
$('showProduct').onclick=$('productOptions').onclick=ev=>{
 if(drag||(!params&&!currentPhoto))return;
 const model=productModel();
 productState={model,photo:currentPhoto,result:'',version:0};
 $('productKind').value=model.kind||'';
 $('productKind').children[0].disabled=!currentPhoto;
 $('productDetails').value=$('productFabric').value='';
 $('productStyle').value='flat';
 $('productColor').value='#346e84';
 $('productPhoto').hidden=!currentPhoto;
 $('productSketch').hidden=!params;
 $('productResult').hidden=true;
 $('productInstall').open=false;
 showProductText(false);
 if(ev?.currentTarget===$('showProduct')&&$('showProduct').dataset.bridge==='ready')$('productProvider').value='chatgpt';
 renderProduct(model.kind||!currentPhoto?'sketch':'photo');
 productDialog.showModal()
};
function clearProduct(){
 productState=null;
 $('productImage').removeAttribute('src');
 $('productDetails').value=$('productPrompt').value='';
 productNotice('')
}
$('productClose').onclick=()=>{clearProduct();productDialog.close()};
productDialog.onclose=()=>{if(!productDialog.open)clearProduct()};
$('productSketch').onclick=()=>renderProduct('sketch');
$('productPhoto').onclick=()=>renderProduct('photo');
$('productResult').onclick=()=>renderProduct('result');
$('productKind').onchange=()=>renderProduct(productState.source);
$('productColor').oninput=()=>renderProduct('sketch');
$('productStyle').onchange=$('productFabric').onchange=$('productDetails').oninput=productText;
$('productProvider').onchange=()=>{
 if(productState)productState.version++;
 productNotice('');productProvider()
};
function showProductText(visible){
 $('productPrompt').hidden=!visible;
 $('productRead').textContent=visible?'Ocultar texto':'Ver texto';
 $('productRead').setAttribute('aria-expanded',String(visible))
}
$('productRead').onclick=()=>showProductText($('productPrompt').hidden);
$('productCopyText').onclick=async()=>{
 const state=productState,text=$('productPrompt').value;
 const active=()=>state===productState&&productDialog.open&&text===$('productPrompt').value;
 try{
  await navigator.clipboard.writeText(text);
  if(active())productNotice('Prompt copiado. Pegalo junto a la imagen en el chat.')
 }catch{
  if(!active())return;
  showProductText(true);$('productPrompt').select();productNotice('Copiá el texto seleccionado con Ctrl + C.',true)
 }
};
async function productPng(action){
 const state=productState,version=++state.version,img=$('productImage');
 const active=()=>productState===state&&state.version===version&&productDialog.open;
 if(!img.complete||!img.naturalWidth||img.naturalWidth*img.naturalHeight>32000000){
  productNotice('Esperá a que se vea la imagen o usá una más chica.',true);return
 }
 try{
  const canvas=document.createElement('canvas');
  canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
  canvas.getContext('2d').drawImage(img,0,0);
  const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if(!active())return;
  if(!png)throw Error();
  if(action==='save'){
   download(png,'image/png','Hilvan-'+(state.source==='result'?'resultado':state.source==='photo'?'referencia':'boceto')+'.png');
   productNotice('Descarga solicitada.');return
  }
  await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);
  if(!active())return;
  productNotice('Imagen copiada. Pegala antes de copiar el prompt.'+(action==='open'?' Si no se abrió la pestaña, usá el enlace de abajo.':''));
  if(action==='open')$('productLink').click()
 }catch{
  if(active())productNotice(action==='save'?'No se pudo guardar la imagen.':'No se pudo copiar. Guardá el PNG y adjuntalo en el chat del enlace de abajo.',true)
 }
}
$('productDownload').onclick=()=>productPng('save');
$('productCopy').onclick=()=>productPng('copy');
$('productLaunch').onclick=()=>{if(!productAuto())return productPng('open')};
// El complemento escucha exclusivamente clics reales y prepara el borrador en otra pestaña.
$('product').addEventListener('hilvan-status',()=>{
 if(!productDialog.open)return;
 const status=$('product').dataset.draft;
 const messages={
  opening:'Preparando el boceto y el prompt en ChatGPT…',
  ready:'Borrador listo. Revisá el adjunto y el texto en ChatGPT antes de enviar.',
  login:'Iniciá sesión en ChatGPT con tu cuenta de OpenAI y volvé a preparar el borrador.',
  busy:'El chat ya tenía contenido. Se conservó el borrador anterior.',
  partial:'Revisá el chat y copiá acá lo que falte. No se envió el mensaje.',
  failed:'No se pudo preparar el borrador. Usá Copiar imagen, Copiar prompt y el enlace de abajo.'
 };
 if(messages[status])productNotice(messages[status],!['opening','ready'].includes(status))
});
// La referencia y el historial de la mesa quedan intactos al traer una imagen generada.
async function pasteProduct(ev){
 const state=productState,files=ev.clipboardData?.files;
 if(!state||!files?.length)return;
 ev.preventDefault();ev.stopPropagation();
 // Una lectura lenta no debe reemplazar la última imagen elegida.
 const version=++state.version;
 const active=()=>productState===state&&productDialog.open&&state.version===version;
 try{
  if(files.length!==1||files[0].size>8*1024*1024)throw Error('Pegá una sola imagen de hasta 8 MB.');
  const src=await verifyPhoto(await readImage(files[0]));
  if(!active())return;
  state.result=src;$('productResult').hidden=false;renderProduct('result')
 }catch(e){if(active())productNotice(e.message,true)}
}
productDialog.addEventListener('paste',pasteProduct);
