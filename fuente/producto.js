// Vista de producto efímera. Solo se dibujan proporciones y rasgos generales.
// No se interpolan nombres del taller, rótulos libres ni fotos en el SVG o el prompt.
const productKinds=['Remera','Musculosa','Top','Buzo','Campera','Chaleco','Chomba','Camisa','Blusa','Short','Bermuda','Calza','Pantalón','Jogger','Falda','Vestido','Saco','Tapado','Cárdigan','Camisón','Bata','Delantal','Gorro','Bolso','Bóxer'];
const productFamily=kind=>({Top:'REMERAS',Musculosa:'REMERAS',Jogger:'PANTALONES',Falda:'POLLERAS'})[kind]||
 Object.keys(lotFamilies).find(k=>lotFamilies[k]===kind);
function productModel(shapes){
 if(!params)return {parts:[],kind:''};
 const parts=(shapes||currentShapes()).map(p=>({...p,label:p.label||p.name,closed:true}));
 const model={parts,pattern,params};
 if(!pattern)return {...model,kind:'Remera',upright:true};
 const base=pattern.shape.preset;
 if(!base){
  if(pattern.sleeve||jacketPilot.cutPairs(pattern)?.length)return {...model,kind:'Campera',upright:true,divided:true};
  return {...model,kind:pattern.shape.tee?'Remera':''}
 }
 const label=garmentGroups.find(([,rx])=>rx.test(base.name))?.[0];
 const kind=/^(Minifalda|Pollera)\b/.test(base.name)?'Falda':productKinds.find(k=>base.name===k||base.name.startsWith(k+' '))||
  (/^Crop top/.test(base.name)?'Top':lotFamilies[garmentLotFamily(label)]);
 return {...model,kind,base,upright:!base.publication}
}
// Unir únicamente las piezas reconocidas de la copia. Las marcas individuales
// se dibujan desde las piezas editadas, sin alterar la fuente ni el historial.
function productAssembly(model){
 if(!model.divided)return model.parts;
 const parts=model.parts.slice();
 for(const [zone,match] of [['frente',/^Frente (superior|inferior)/],['panel',/^Panel (superior|inferior)/],['manga',/^(Manga principal|Panel de manga)/]]){
  const joined=productJoined(model,zone);
  if(!joined)continue;
  const at=parts.findIndex(part=>match.test(part.label));
  if(at<0)continue;
  for(let i=parts.length-1;i>=at;i--)if(match.test(parts[i].label))parts.splice(i,1);
  parts.splice(at,0,{...joined,closed:true})
 }
 return parts
}
function productProfile(model,kind){
 const family=productFamily(kind);
 const generic={kind,tags:[],s:null};
 if(!family||!model.parts.length||model.kind&&kind!==model.kind)return generic;
 const {base,upright}=model,parts=productAssembly(model);
 const desc=lotDescription(family,'',parts,!!upright);
 const s=desc.silhouette;
 if(!s)return generic;
 const front=parts[desc.primary],bounds=contourMeasures(front,desc.primary);
 const tip=upright&&!s.joins.length&&model.params===params&&traceAdvice.neckTip(front);
 const tags=desc.tags.filter(tag=>traitNames(family).includes(tag)&&!(tip&&tag==='Cuello redondo'));
 const withoutSleeves=model.pattern?.parts.some(p=>model.pattern.removedParts?.has(p.name)&&/^Manga\b/i.test(p.label))&&!parts.some(p=>/^Manga\b/i.test(p.label));
 const sleeve=withoutSleeves?'':base?.design?.shirt?(base.design.shirt.long?'long':'short'):desc.sleeve;
 const labels=parts.map(p=>lotPlain(p.label));
 const v=!!tip||base?.design?.shirt?.v||base&&/en V\b/.test(base.name)||tags.includes('Escote en V');
 if(v&&!tags.includes('Escote en V'))tags.push('Escote en V');
 // El cierre de un bolsillo no indica que el cuerpo esté abierto.
 const zip=labels.some(x=>/TAPACIERRE|VISTA (DE |MEDIO )?CIERRE/.test(x)&&!/BOLSILLO/.test(x))&&
  (['Buzo','Campera','Chaleco'].includes(kind)||base?.design?.shirt?.zip);
 const pouch=labels.some(x=>x.includes('CANGURO'));
 const name=base?.name.split(' + ')[0];
 const bodyHeight=bounds?(desc.vertical?bounds.h:bounds.w):0;
 return {kind,tags,s,sleeve,withoutSleeves,v,tip,zip,pouch,name,model,front,bodyHeight,
  rearPocket:labels.some(x=>x.includes('BOLSILLO TRASERO'))&&!base?.name.includes(' + '),
  detail:tip?base?.detail?.split(' · ').filter(t=>!/(cuello|escote) redondo/i.test(t)).join(' · '):base?.detail,
  extra:base?.name.split(' + ')[1]}
}
function productPrompt(profile,source,style,fabric,color,details){
 const offset=source==='sketch'&&Math.abs(profile.tip?.offset)>1e-6;
 const marked=offset||source==='sketch'&&profile.model?.params?.placements?.length;
 const poses={flat:marked?'Frente en plano, respetando el lado, tamaño y posición de cada detalle visible.':'Frente en plano, extendida y simétrica.',
  volume:'Frente con caída natural en maniquí invisible.',
  person:'Persona adulta de pie, de frente, pose natural sin tapar detalles.'};
 const sketch=source==='sketch';
 const kind=sketch?profile.name||profile.kind:profile.kind;
 const traits=sketch?[profile.detail,...profile.tags,profile.sleeve==='long'?'manga larga':profile.sleeve==='short'?'manga corta':'',
  profile.extra?'bolsillo adicional de tipo '+profile.extra:''].filter(Boolean).join(', '):'';
 return ['Generá una única fotografía realista de catálogo de '+(kind||'la prenda adjunta')+' confeccionada. Solo imagen.',
  sketch?'Respetá proporciones y construcción del boceto. Color '+color+'.':
   'Conservá solo la prenda, color, silueta, proporciones, costuras y recortes visibles. Sin copiar identidad ni fondo.',
  traits?traits+'.':'',offset?'Conservá la punta descentrada de la V tal como se ve en el boceto.':'',
  fabric?'Tejido '+fabric+'.':'',details.trim(),poses[style],
  'Cuadrada, prenda entera centrada con margen, fondo blanco, luz suave, sombra sutil, textura real. Sin texto, marcas, etiquetas, cotas, líneas de molde, adornos inventados ni partes ocultas.'].filter(Boolean).join(' ')
}
// Las medidas se proyectan a la misma altura que la silueta, sin usar
// coordenadas de pantalla ni la posición de las piezas sobre la mesa.
function productNeck(p,scale,chest){
 if(!p.model?.upright||!p.front||!scale||p.s.joins.length)return null;
 const pts=points(p.front.nodes),b=box(pts);
 const half=/X2|DOBLEZ|MITAD/.test(lotPlain(p.front.label));
 const center=half?b.x:b.x+b.w/2;
 const first=pts.reduce((a,v)=>v[1]<a[1]?v:a);
 const neck=Math.abs(first[0]-center)*scale;
 const inner=pts.filter(([x,y])=>Math.abs(x-center)<b.w*.025&&y<b.y+.44*b.h);
 if(!inner.length&&!p.tip||neck<15||neck>chest*.73)return null;
 const depth=((p.tip?.y??Math.min(...inner.map(v=>v[1])))-b.y)*scale;
 const nodes=p.front.nodes.map(n=>[Math.abs(n.p[0]-center)*scale,(n.p[1]-b.y)*scale]);
 const shoulders=nodes.filter(([x,y])=>y>2&&y<.16*b.h*scale&&x>neck+10);
 const shoulder=shoulders.length?Math.max(...shoulders.map(([x])=>x)):0;
 return depth>4&&depth<200?{neck,depth,shoulder}:null
}
function productHemY(p){
 return p.s?.band?clamp(p.s.band*494,370,493):p.tags.includes('Banda de cintura')||p.kind==='Top'&&!p.sleeve?458:494
}
function productArt(p,color){
 const {kind,s,tags}=p,has=t=>tags.includes(t);
 const lower=lotLower(productFamily(kind)),skirt=kind==='Falda',short=/Short|Bermuda|Bóxer/.test(kind);
 const tank=p.withoutSleeves||['Musculosa','Chaleco','Delantal'].includes(kind)||kind==='Top'&&!p.sleeve;
 const longBody=['Vestido','Camisón','Tapado','Bata'].includes(kind);
 const long=['Tapado','Bata'].includes(kind)|| (p.sleeve?p.sleeve==='long':['Buzo','Campera','Camisa','Saco','Tapado','Bata','Cárdigan'].includes(kind));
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
 const {model,bodyHeight}=p;
 const tools={p,model,has,path,seam,pair,shade,panel,chest,waist,hem,bodyHeight,lower,skirt};
 const dimension=re=>{
  const part=model?.upright&&model.parts.find(v=>re.test(lotPlain(v.label)));
  return part?box(points(part.nodes)):null
 };
 let art='',extent=400,bottom=530,above=12;
 if(kind==='Gorro'){
  const band=dimension(/^BANDA$/),head=dimension(/^GAJO/);
  const w=head?clamp(305*head.w/head.h,112,350):203;
  const y=band&&head?462-clamp(200*band.h/head.h,40,205):325;
  art=path(`M${-w} ${y+15}Q${-w*1.07} 36 0 36Q${w*1.07} 36 ${w} ${y+15}Z`)+
   pair(seam(`M0 36 Q${w*.59} 116 ${w*.40} ${y+15}`))+
   path(`M${-w-11} ${y}Q0 ${y-29} ${w+11} ${y}V462Q0 430 ${-w-11} 462Z`)+seam(`M${-w-8} 451Q0 418 ${w+8} 451`)
 }else if(kind==='Bolso'){
  const bag=dimension(/^CUERPO/),handle=dimension(/^MANIJA/),base=dimension(/^BASE/);
  const scale=bag?330/bag.h:0,w=bag?clamp(bag.w*scale/2,95,355):282;
  const reach=handle?clamp(handle.w*scale*.33,72,305):170;
  const strap=handle?clamp(handle.h*scale/2,10,w*.44):43;
  const a=w*.55,out=w+(base?clamp(base.h*scale*.21,0,85):33);
  extent=out+24;above=Math.max(12,reach-140);
  art=path(`M${-a} 190C${-a} ${190-reach*1.33} ${a} ${190-reach*1.33} ${a} 190h${-strap}C${a-strap} ${190-(reach-strap)*1.33} ${-a+strap} ${190-(reach-strap)*1.33} ${-a+strap} 190Z`)+
   path(`M${-w} 165H${w}L${out} 475Q0 510 ${-out} 475Z`)+seam(`M${-w} 194H${w}`)+
   pair(panel(`M${a-strap} 165H${a}V488H${a-strap}Z`))
  art+=productPockets({...tools,scale,bagTop:165})||''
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
  const sideAt=y=>y<=120?top+(hip-top)*y/120:hip+(edge-hip)*(y-120)/374;
  const pockets=productPockets({...tools,hip,top,belt,edge,ankle,gap,rise,sideAt,scale:bodyHeight?(494-belt)/bodyHeight:0});
  if(pockets!=null)art+=pockets;
  else if(has('Bolsillo'))art+=pair(seam(`M${top*.48} ${belt+7} Q${top*.6} ${belt+47} ${hip-6} ${belt+70}`));
  if(has('Puño de tobillo'))art+=pair(panel(`M${gap} 460H${edge}V494H${gap}Z`))
 }else if(kind==='Top'&&has('Breteles')){
  const straps=dimension(/^BRETEL/),unit=bodyHeight?360/bodyHeight:0;
  const anchor=chest*.57,strap=straps?clamp(straps.h*unit*.5,8,anchor*.75):24;
  const top=straps?clamp(straps.w*unit*.28,65,230):140;
  const bandY=s?.band?480-(480-top)*(1-s.band):425;
  extent=Math.max(hem,chest)+48;
  art+=pair(path(`M${anchor-strap} ${top+31}Q${anchor-strap} 76 ${anchor-strap} 4h${strap}V${top+31}Z`));
  art+=path(`M${-anchor} ${top}Q0 ${top+106} ${anchor} ${top}Q${chest*.71} ${top+54} ${chest} ${top+107}L${hem} 480Q0 504 ${-hem} 480L${-chest} ${top+107}Q${-chest*.71} ${top+54} ${-anchor} ${top}Z`);
  art+=seam(`M${-anchor} ${top+11}Q0 ${top+117} ${anchor} ${top+11}`)+panel(`M${-hem} ${bandY}Q0 ${bandY+12} ${hem} ${bandY}V480Q0 504 ${-hem} 480Z`)
 }else{
  const hemY=productHemY(p);
  const scale=bodyHeight?hemY/bodyHeight:0,opening=productNeck(p,scale,chest);
  const neck=opening?.neck||Math.min(chest*.4,longBody?43:62),depth=opening?.depth||(tank?89:longBody?35:51);
  const shoulder=tank?neck+chest*.23:Math.max(neck+8,!has('Raglán')&&opening?.shoulder||chest*.84);
  // Detectar el final de la sisa antes de trazar el costado. No prolongar la
  // curva del ruedo como si se tratara de un estrechamiento de la cintura.
  let under=tank?184:longBody?116:151;
  if(!tank&&s&&model?.upright){
   const rows=s.outline,limit=longBody?10:16;
   let change=0;
   for(let i=6;i<limit;i++){
    const bend=rows[i]-rows[i-1]-(rows[i+1]-rows[i]);
    if(bend>change&&rows[i]>=rows[i-1]&&rows[i]>.84*rows[limit]){
     change=bend;under=(i+.5)*494/rows.length
    }
   }
  }
  const sideAt=y=>s?250*clamp(sectionAt(s.outline,clamp(y,under,hemY*.975)/494),.2,1.8):chest;
  const panelAt=y=>s?.inner?Math.min(sideAt(y),250*sectionAt(s.inner,clamp(y,under,hemY)/494)):sideAt(y)*.82;
  const ctx={...tools,neck,depth,shoulder,under,long,longBody,tank,hemY,scale,sideAt,panelAt,chest:sideAt(under)};
  const sleeves=tank?null:productSleeves(ctx);
  const armLength=clamp((s?.sleeve?.length||(long ? .92 : .34))*500-(has('Raglán')?72:0),100,570);
  const cuff=clamp((s?.sleeve?sectionAt(s.sleeve.rows,.95)*500:long?63:108),35,155);
  const dx=long ? .43 : .88,dy=Math.sqrt(1-dx*dx);
  const x=shoulder+dx*armLength,y=26+dy*armLength;
  const innerX=Math.max(chest+24,x-dy*cuff*1.18),innerY=Math.max(under+14,y+dx*cuff*1.18);
  extent=Math.max(hem,waist,chest,x*(tank?0:1))+30;
  bottom=Math.max(515,tank?0:innerY+12);
  if(has('Capucha')){
   const hood=dimension(/^(LATERAL (DE )?)?CAPUCHA/);
   const hw=hood?clamp(hood.w*scale*.61,neck+13,220):118;
   above=hood?clamp(hood.h*scale*.29,36,154):70;
   art+=path(`M${-hw} 63Q${-hw*1.22} ${-above} 0 ${-above}Q${hw*1.22} ${-above} ${hw} 63Z`)+seam(`M0 ${-above+1}V12`)
  }
  if(sleeves){
   art+=sleeves.art;
   extent=Math.max(hem,waist,chest,sleeves.extent)+30;
   bottom=Math.max(515,sleeves.bottom+12)
  }else if(!tank){
   // La manga vuelve por la misma curva de sisa que recorre el cuerpo.
   const sleeve=`M${shoulder} 26 Q${shoulder+dx*64+13} ${26+dy*51} ${x} ${y} L${innerX} ${innerY} Q${chest+23} ${under+14} ${chest} ${under} Q${shoulder} ${under*.8} ${shoulder} 26Z`;
   const cuffLine=n=>`M${x-dx*n} ${y-dy*n}L${mix([innerX,innerY],[chest,under],Math.min(.55,n/Math.hypot(innerX-chest,innerY-under))).join(' ')}`;
   art+=pair(path(sleeve)+seam(cuffLine(9)));
   if(has('Puño'))art+=pair(panel(cuffLine(22)+`L${innerX} ${innerY}L${x} ${y}Z`))
  }
  const top=`M${-neck} 0 Q0 24 ${neck} 0`;
  const armX=tank?shoulder*.74:shoulder;
  const line=fn=>Array.from({length:25},(_,i)=>{
   const y=under+(hemY-under)*i/24;
   return [fn(y),y]
  });
  const edge=line(sideAt);
  const trace=(rows,sign)=>rows.map(([x,y])=>'L'+round(x*sign)+' '+round(y)).join('');
  const armhole=`L${shoulder} 26 Q${armX} ${under*.8} ${sideAt(under)} ${under}`+trace(edge,1);
  const end=sideAt(hemY);
  const side=`M${neck} 0`+armhole;
  const body=top+armhole+`L${end} 494 Q0 506 ${-end} 494`+
   trace([...edge].reverse(),-1)+`Q${-armX} ${under*.8} ${-shoulder} 26Z`;
  extent=Math.max(extent,...edge.map(([x])=>x+20));
  const tipX=round(clamp((p.tip?.offset||0)*scale,4-neck,neck-4));
  const neckline=(r,h)=>p.v?`M${-r} 0 L${tipX} ${h} L${r} 0`:`M${-r} 0 C${-r*.92} ${h*1.3} ${r*.92} ${h*1.3} ${r} 0`;
  art+=path(body)+(has('Raglán')?'':pair(seam(side)))+panel(neckline(neck+7,depth+9))+shade(neckline(neck,depth))+
   path(neckline(neck-4,depth-4),'#13203094');
  art+=seam(`M${-end} 483Q0 495 ${end} 483`);
  if(!tank)art+=pair(shade(`M${sideAt(under)} ${under}q-32 -15 -70 16q48 -19 70 -16m0 3q-22 6 -39 51q21 -39 39 -51`));
  if(has('Raglán'))art+=pair(seam(`M${neck} 7 Q${chest*.68} 110 ${sideAt(under)} ${under}`));
  if(s?.inner||has('Panel lateral')){
   const start=panelAt(under),t=clamp((start-neck)/(sideAt(under)-neck||1),0,1);
   art+=pair(seam(`M${start} ${has('Raglán')?7+(under-7)*t:under}`+trace(line(panelAt),1)))
  }
  for(const level of s?.joins||[]){
   const y=level*494,w=sideAt(y);
   art+=seam(`M${-w} ${y}H${w}`)
  }
  if(hemY<494)art+=panel(`M${-end} ${hemY}Q0 ${hemY+5} ${end} ${hemY}V494Q0 506 ${-end} 494Z`);
  art+=productCuts(ctx,sleeves);
  const collar=dimension(/^CUELLO ALTO/),high=collar?clamp(collar.h*scale/2,12,105):31;
  if(has('Cuello alto')){
   above=Math.max(above,high);
   art+=path(`M${-neck} 4V${-high}Q0 ${11-high} ${neck} ${-high}V4Q0 28 ${-neck} 4Z`)
  }
  if(kind==='Camisa'||kind==='Chomba'||has('Cuello camisero'))art+=pair(path(`M0 43L${neck} -4L${neck+20} 61L29 44L0 76Z`));
  if(p.zip||kind==='Campera'||kind==='Camisa'){
   const placket=dimension(/^VISTA (DE |MEDIO )?CIERRE/);
   const start=has('Cuello alto')?6-high:depth;
   const stop=placket?clamp(start+Math.max(placket.w,placket.h)*scale,depth+10,490):kind==='Buzo'||kind==='Remera'?198:490;
   art+=path(`M0 ${start}V${stop}`,'none','#13172299',6)+seam('M5 '+depth+'V'+stop)
  }
  const pockets=productPockets(ctx);
  if(pockets!=null)art+=pockets;
  else if(p.pouch)art+=path('M-78 307H78Q88 352 136 380V445H-136V380Q-88 352-78 307Z');
  else if(has('Bolsillo')&&!p.rearPocket){
   if(kind==='Campera')art+=pair(seam(`M${waist*.82} 300l-46 108`));
   else art+=panel(`M${chest*.23} ${under}h${chest*.43}v77l${-chest*.21} 10l${-chest*.22} -10Z`)
  }
 }
 const size=Math.max(2*extent,bottom+above+30)*1.12;
 const y=(bottom-above-size)/2;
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
let productState=null,sketchColor='#346e84',inspectingSketch=false,sketchFrame=0;
const sketchKinds=new WeakMap();
function canSketch(){
 return !!params&&(!pattern||pattern.shape.preset||pattern.shape.tee||pattern.sleeve||
  pattern.source.name==='Campera con recorte.dxf'||sketchKinds.has(pattern))
}
function sketchUri(profile,color){
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(productArt(profile,color))
}
// La referencia comparte el dibujo y el color de Ver prenda. En un arrastre,
// usar la última escena del cuadro y no las posiciones de la cámara.
function refreshSketch(){
 if(!inspectingSketch||!params||$('sketchBox').hidden||sketchFrame)return;
 sketchFrame=requestAnimationFrame(()=>{
  sketchFrame=0;
  if(!inspectingSketch||!params||$('sketchBox').hidden)return;
  const image=$('liveSketch');
  try{
   const model=productModel(mode==='base'?null:scene);
   const profile=productProfile(model,model.kind||sketchKinds.get(pattern));
   const uri=profile.s&&sketchUri(profile,sketchColor);
   if(uri){
    if(image.getAttribute('src')!==uri)image.src=uri;
    image.hidden=false;
    $('liveCaption').textContent='Edición · Vista aproximada';
    return
   }
  }catch{
   // Un contorno transitorio puede quedar sin frente durante el arrastre.
  }
  image.removeAttribute('src');image.hidden=true;
  $('liveCaption').textContent='Sin frente reconocible'
 })
}
function pinProduct(){
 if(!params||drag)return;
 revealPane($('reference'));
 foldReference(false);setPhotoFocus(false);
 inspectingPiece=false;inspectingSketch=true;
 setPatternMode();refreshSketch()
}
$('showSketch').onclick=pinProduct;
$('enlargeSketch').onclick=()=>$('productOptions').click();
$('productPin').onclick=()=>{
 if(!productState?.profile.s||productState.source!=='sketch')return;
 if(!productState.model.kind)sketchKinds.set(pattern,productState.profile.kind);
 $('productClose').onclick();
 pinProduct();$('showSketch').focus()
};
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
 $('productPin').hidden=!sketch||!profile.s;
 if(sketch&&profile.s){sketchColor=color;refreshSketch()}
 const image=$('productImage');
 image.alt=sketch?'Boceto frontal de '+kind:source==='photo'?'Foto de referencia':'Resultado pegado';
 const ready=!sketch||!!kind;
 image.hidden=!ready;
 for(const id of ['productLaunch','productCopy','productDownload','productCopyText'])$(id).disabled=!ready;
 if(!ready)image.removeAttribute('src');
 else image.src=sketch?sketchUri(profile,color):
  source==='photo'?state.photo:state.result;
 $('productCaption').textContent=!ready?'Elegí la prenda para preparar un boceto.':
  sketch?(profile.s?'Boceto de la edición. La caída y los detalles sin ubicación son aproximados.':'Boceto genérico. No se pudo reconstruir el frente de la edición.'):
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
 $('productKind').value=model.kind||sketchKinds.get(pattern)||'';
 $('productKind').children[0].disabled=!currentPhoto;
 $('productDetails').value=$('productFabric').value='';
 $('productStyle').value='flat';
 $('productColor').value=sketchColor;
 $('productPhoto').hidden=!currentPhoto;
 $('productSketch').hidden=!params;
 $('productResult').hidden=true;
 $('productInstall').open=false;
 showProductText(false);
 if(ev?.currentTarget===$('showProduct')&&$('showProduct').dataset.bridge==='ready')$('productProvider').value='chatgpt';
 renderProduct($('productKind').value||!currentPhoto?'sketch':'photo');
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
