// Vista frontal efímera. Se proyectan piezas de la edición y se estiman las uniones.
// No se interpolan nombres del taller, rótulos libres ni fotos en el SVG o el prompt.
const productKinds=['Remera','Musculosa','Top','Buzo','Campera','Chaleco','Chomba','Camisa','Blusa','Short','Bermuda','Calza','Pantalón','Jogger','Falda','Vestido','Saco','Tapado','Cárdigan','Camisón','Bata','Delantal','Gorro','Bolso','Bóxer'];
const productFamily=kind=>({Top:'REMERAS',Musculosa:'REMERAS',Jogger:'PANTALONES',Falda:'POLLERAS'})[kind]||
 Object.keys(lotFamilies).find(k=>lotFamilies[k]===kind);
function productModel(shapes){
 if(!params)return {parts:[],kind:''};
 const visible=(shapes||currentShapes()).map(p=>({...p,label:p.label||p.name,closed:true}));
 const parts=assembledDesignFront(assembledColorParts(visible));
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
// Transformar según foto guarda los paños por separado en HilvanDXF9.
// Recuperar la forma terminada solo si el mismo cálculo reproduce cada
// vértice, incluido el largo extra de la franja antes de recogerla.
function assembledDesignFront(parts){
 if(!pattern?.removedParts||!mm)return parts;
 const upper=parts.filter(p=>p.kitId&&p.label==='Canesú delantero x2');
 if(upper.length!==1)return parts;
 const originals=patternShapes(ops,false,params.tuning,{...pattern,removedParts:null});
 const sources=originals.filter(p=>!p.kitId&&pattern.removedParts.has(p.name)&&/^Delantero\b/i.test(p.label));
 if(sources.length!==1)return parts;
 const source=sources[0],bounds=p=>box(points(p.nodes)),b=bounds(source),top=bounds(upper[0]);
 const member=i=>parts.find(p=>p.kitId===upper[0].kitId+i);
 const front=member(1)?.label==='Centro delantero x2';
 const percent=n=>Math.round(n*100*1e9)/1e9;
 const spec={cut:true,front,level:percent(top.h/b.h)};
 const edge=upper[0].nodes.filter(n=>Math.abs(n.p[1]-top.y-top.h)<1e-6);
 if(edge.length!==2)return parts;
 const joins=[{seam:edge.map(({p})=>[b.x+p[0]-top.x,b.y+top.h])}];
 if(front){
  if(!member(2)||!member(3))return parts;
  const center=bounds(member(1)),strip=bounds(member(2));
  spec.axis=percent((center.w+strip.w/2)/b.w);
  spec.width=percent(strip.w/b.w);
  spec.gain=percent(strip.h/(b.h-top.h)-1);
  for(const x of [b.x+center.w,b.x+center.w+strip.w])joins.push({seam:[[x,b.y+top.h],[x,b.y+b.h]]})
 }
 let plan;
 try{plan=photoDesign.build([source],spec,mm)}catch{return parts}
 const members=plan.items.map((_,i)=>member(i));
 if(!members.every((part,i)=>{
  const item=plan.items[i];
  if(!part||part.label!==item.label||part.nodes.length!==item.nodes.length)return false;
  const shift=minus(part.nodes[0].p,item.nodes[0].p);
  return part.nodes.every((n,k)=>!n.l&&!n.r&&dist(n.p,plus(item.nodes[k].p,shift))<1e-6)
 }))return parts;
 return parts.filter(p=>!members.includes(p)).concat({...source,designPanel:{pieces:[],joins}})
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
// El nombre guardado identifica la pieza de la base. Para mostrar el cuello
// usamos el mismo criterio del boceto, incluso después de reabrir una copia.
function loweredCollar(part,source){
 if(part?.label!=='Cuello alto'||!source?.shape.preset||source.shape.preset.publication)return false;
 const original=source.parts.find(p=>p.name===part.name);
 return !!original&&box(points(part.nodes)).h<box(points(original.nodes)).h*.6
}
function pieceLabel(part){
 return loweredCollar(part,pattern)?'Cuello bajo':part.label||part.name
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
 const neckPiece=upright&&parts.find(p=>p.label==='Cuello alto');
 const low=loweredCollar(neckPiece,model.pattern);
 if(low&&tags.includes('Cuello alto'))tags[tags.indexOf('Cuello alto')]='Cuello bajo';
 const pouch=labels.some(x=>x.includes('CANGURO'));
 const name=base?.name.split(' + ')[0];
 const bodyHeight=bounds?(desc.vertical?bounds.h:bounds.w):0;
 return {kind,tags,s,sleeve,withoutSleeves,v,tip,zip,pouch,name,model,front,bodyHeight,
  rearPocket:labels.some(x=>x.includes('BOLSILLO TRASERO'))&&!base?.name.includes(' + '),
  detail:tip?base?.detail?.split(' · ').filter(t=>!/(cuello|escote) redondo/i.test(t)).join(' · '):low?base?.detail?.replace(/cuello alto/i,'Cuello bajo'):base?.detail,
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
function trackDraft(p,scale){
 // La campera de paneles comparte los cinco primeros tramos de raglán
 // con el delantero y los tres siguientes con el panel. Si cambia la
 // topología, queda disponible la proyección por secciones.
 if(p.name!==trackName||!p.model?.upright||p.model.divided||!scale)return null;
 const front=p.front.nodes,panel=p.model.parts.find(x=>/^Panel lateral delant/i.test(x.label))?.nodes;
 if(front.length!==31||panel?.length!==28)return null;
 const pt=(nodes,i)=>nodes[i].p;
 const origin=[pt(front,0)[0],pt(front,8)[1]];
 const segment=(nodes,a,b,origin,offset=[0,0])=>{
  const raw=nodes.slice(a,b).flatMap((_,i)=>poly(nodes,i+a,12)).concat([pt(nodes,b)]);
  return raw.map(([x,y])=>[(x-origin[0])*scale+offset[0],(y-origin[1])*scale+offset[1]])
 };
 const neck=segment(front,0,8,origin),seam=segment(front,8,13,origin),junction=seam.at(-1);
 const side=segment(panel,0,11,pt(panel,0),junction);
 const inset=segment(front,13,29,origin);
 const hem=side.at(-1),under=segment(panel,0,3,pt(panel,0),junction).at(-1);
 const shoulder=neck.at(-1);
 if(!(shoulder[0]>0&&junction[0]>shoulder[0]&&under[0]>junction[0]&&hem[1]>under[1]))return null;
 const arm=seam.concat(segment(panel,0,3,pt(panel,0),junction).slice(1));
 const right={arm,neck:shoulder,shoulder,under,hem};
 const mirror=pts=>pts.map(([x,y])=>[-x,y]).reverse();
 const line=pts=>pts.map(q=>q.map(round).join(' ')).join('L');
 const border=seam.concat(side.slice(1)),outer='M'+line(border.concat(mirror(border)));
 return {right,outer,opening:'M'+line(mirror(neck).concat(neck.slice(1))),hem:'M'+line([hem,[-hem[0],hem[1]]]),
  width:Math.max(under[0],hem[0]),back:outer+'Q0 20 '+line([shoulder])+'Z',inset:'M'+line(inset),
  depth:neck[0][1],neck:shoulder[0],under:under[1],shoulder:shoulder[0],shoulderY:shoulder[1]}
}

function productDraft(p,scale){
 if(p.kind==='Campera'&&p.tags.includes('Raglán'))return trackDraft(p,scale);
 // Delanteros nativos con escote, hombro, sisa y bajo en el mismo paño.
 // En un medio delantero el eje es el centro de apertura, nunca el de la caja.
 if(!p.model?.upright||!scale||!p.front||p.s.joins.length||p.s.inner||p.tags.includes('Raglán')||
    !/^Delantero(?: x2| al doblez)?$/i.test(p.front.label))return null;
 const ns=p.front.nodes,b=box(points(ns)),half=/x2|doblez/i.test(p.front.label);
 const cx=b.x+(half?0:b.w/2),width=(b.x+b.w-cx)*scale,height=b.h*scale;
 const at=([x,y])=>[(x-cx)*scale,(y-b.y)*scale];
 const vertices=ns.map(n=>at(n.p)),n=vertices.length;
 if(n<6||Math.abs(vertices[0][0])>width*.28||vertices[0][1]>.44*height)return null;
 // Ubicar los quiebres en los vértices. Muestrear las curvas sólo al dibujar.
 function side(sign){
  const step=half?1:sign;
  const idx=i=>(n+step*i)%n;
  const q=Array.from({length:n},(_,i)=>vertices[idx(i)]);
  const neck=q.findIndex(([x,y])=>sign*x>width*.09&&sign*x<width*.74&&y<1);
  if(neck<1)return;
  const corner=(start,allowed,score)=>{
   let best=0,index=-1;
   for(let i=start;i<n-1;i++){
    const [x,y]=q[i];if(!allowed(sign*x,y))continue;
    const delta=(a,b)=>Math.atan2(b[1]-a[1],sign*(b[0]-a[0]));
    const angle=delta(q[i],q[i+1])-delta(q[i-1],q[i]);
    const value=score(sign*x,y,Math.sin(angle));
    if(value>best){best=value;index=i}
   }
   return index
  };
  const shoulder=corner(neck+1,(x,y)=>x>width*.42&&y<=height*.18,(x,y,a)=>a);
  if(shoulder<0)return;
  const under=corner(shoulder+1,(x,y)=>x>width*.45&&y>height*.13&&y<height*.58,(x,y,a)=>a);
  if(under<0)return;
  const hem=corner(under+1,(x,y)=>x>width*.26&&y>height*.73,(x,y,a)=>a);
  if(hem<0)return;
  const segment=(a,z)=>{
   const list=[];
   for(let i=a;i<z;i++){
    const k=idx(step===1?i:i+1),samples=poly(ns,k,16).map(at);
    if(step===1)list.push(...samples);
    else list.push(q[i],...samples.slice(1).reverse())
   }
   return list.concat([q[z]])
  };
  return {neck:q[neck],shoulder:q[shoulder],under:q[under],hem:q[hem],arm:segment(shoulder,under),
   outer:segment(neck,hem),opening:segment(0,neck),index:idx(hem)}
 }
 const right=side(1),left=half?null:side(-1);
 if(!right||!half&&(!left||left.index<=right.index))return null;
 const reverse=pts=>pts.map(([x,y])=>[-x,y]).reverse();
 const join=(a,z)=>a.concat(z.slice(1));
 const bottom=ns.slice(right.index,half?n:left.index).flatMap((_,i)=>poly(ns,right.index+i,16).map(at));
 if(!half)bottom.push(left.hem);
 const hem=half?join(bottom,reverse(bottom)):bottom;
 const outer=join(join(right.outer,hem),half?reverse(right.outer):left.outer.slice().reverse());
 const opening=join(half?reverse(right.opening):left.opening.slice().reverse(),right.opening);
 const line=pts=>pts.map(([x,y])=>round(x)+' '+round(y)).join('L');
 return {right,left,outer:'M'+line(outer),opening:'M'+line(opening),hem:'M'+line(hem),width,
  back:'M'+line(outer)+'Q0 '+round(vertices[0][1]*.38)+' '+line([right.neck])+'Z',
  depth:vertices[0][1],neck:right.neck[0],under:right.under[1],shoulder:right.shoulder[0],shoulderY:right.shoulder[1]}
}

function productDrawing(art,guides,color,size,y,view,split,rib,clips){
 const x=-size/2,divide=x+size*clamp(split,0,100)/100;
 const cloth=/^#[a-f0-9]{6}$/i.test(color)?color:'#a54e2c';
 const rect=`x="${x}" y="${y}" width="${size}" height="${size}"`;
 const clothView=view!=='technical',drawing=view!=='cloth';
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1440" viewBox="${x} ${y} ${size} ${size}">
 <defs>
 <pattern id="paper" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="1.05" fill="#8aaea7" opacity=".58"/></pattern>
 <linearGradient id="cloth">
 <stop stop-color="#1d0f10" stop-opacity=".34"/><stop offset=".09" stop-color="#fff4db" stop-opacity=".06"/>
 <stop offset=".16" stop-color="#241722" stop-opacity=".07"/><stop offset=".33" stop-color="#fff5e7" stop-opacity=".1"/>
 <stop offset=".55" stop-color="#120822" stop-opacity=".06"/><stop offset=".79" stop-color="#ffead2" stop-opacity=".09"/>
 <stop offset=".91" stop-color="#2c1715" stop-opacity=".07"/><stop offset="1" stop-color="#180e0f" stop-opacity=".34"/></linearGradient>
 <pattern id="weave" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">
 <path d="M0 0H2.6M0 0V2.6" stroke="white" opacity=".19" stroke-width=".55"/>
 <path d="M0 1.3H2.6" stroke="#301f1e" opacity=".24" stroke-width=".65"/></pattern>
 <pattern id="ribbing" width="3.2" height="8" patternUnits="userSpaceOnUse"><path d="M0 0V8" opacity=".28" stroke="#100f16" stroke-width="1.6"/></pattern>
 <linearGradient id="drape" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".01"/><stop offset=".45" stop-color="#fff" stop-opacity=".15"/><stop offset=".55" stop-color="#0e0813" stop-opacity=".21"/><stop offset="1" stop-color="#16090a" stop-opacity=".01"/></linearGradient>
 <filter id="shadow" x="-25%" y="-25%" width="150%" height="160%"><feDropShadow dx="1" dy="6" stdDeviation="6" flood-color="#31261e" flood-opacity=".22"/></filter>
 <style>
 .draft .colors{display:none}
 .draft{--rib:#d2e5dd;--ribbon:#4b8980;--base:#edf3ed;--surface:url(#paper);--edge:#11675e;--detail:#17695f;--stitch:#297970;--panel:#dceae3;--deep:#c6dfd6;--fold:none;--grain:none}
 .trim{--base:var(--rib)}.fabric .trim{--grain:url(#ribbing)}
 .drape{fill:var(--light,none)}
 .fabric{--light:url(#drape);--rib:${/^#[a-f0-9]{6}$/i.test(rib)?rib:cloth};--ribbon:#dddcd3;--base:${cloth};--surface:url(#cloth);--edge:#2519157a;--detail:#1c100f85;--stitch:#fff2dc99;--panel:#1b100f1f;--deep:#22141477;--fold:#1f130e29;--grain:url(#weave)}
 .shape{fill:var(--base)}.surface{fill:var(--surface);stroke:var(--edge);stroke-width:2.5}
 .weave{fill:var(--grain)}.detail{stroke:var(--detail);stroke-width:1.55;fill:none}
 .stitch{stroke:var(--stitch);stroke-width:1.3;stroke-dasharray:4 3;fill:none}
 .shade{fill:var(--panel)}.deep{fill:var(--deep)}.fold{fill:var(--fold)}
 </style>
 ${clips}
 <g id="garment" stroke-linejoin="round" stroke-linecap="round">${art}</g>
 ${view==='compare'?`<clipPath id="left"><rect x="${x}" y="${y}" width="${divide-x}" height="${size}"/></clipPath>
 <clipPath id="right"><rect x="${divide}" y="${y}" width="${x+size-divide}" height="${size}"/></clipPath>`:''}
 </defs>
 <rect ${rect} fill="#fbfaf5"/>
 ${drawing?`<g ${clothView?'clip-path="url(#right)"':''}><rect ${rect} fill="url(#paper)"/><use href="#garment" class="draft"/>${guides}</g>`:''}
 ${clothView?`<g ${drawing?'clip-path="url(#left)"':''}><use href="#garment" class="fabric" filter="url(#shadow)"/></g>`:''}
 ${view==='compare'?`<path d="M${divide} ${y}v${size}" stroke="#106d62" stroke-width="2.4"/>`:''}</svg>`
}

function lowerDraft(tools,dimension,node,guide){
 const {p,model,skirt,has,path,stitch,pair,panel,seam,bodyHeight}=tools;
 if(!model?.upright||!model.base||!bodyHeight||!p.front||!p.s||p.s.joins.length)return null;
 const ns=p.front.nodes,n=ns.length;
 // Trazados nativos. Las piezas importadas o con tramos insertados
 // conservan el frente por secciones si no hay referencias inequívocas.
 if(skirt?n!==50||p.front.label!=='Delantero':![31,37,41].includes(n)||p.front.label!=='Delantero x2')return null;
 const bounds=box(points(ns)),belt=494*(p.s.band||0),scale=(494-belt)/bodyHeight;
 const at=([x,y])=>[(x-bounds.x)*scale,belt+(y-bounds.y)*scale];
 const pts=ns.map(k=>at(k.p)),width=bounds.w*scale;
 const line=rows=>'M'+rows.map(q=>q.map(round).join(' ')).join('L');
 const segment=(a,b)=>ns.slice(a,b).flatMap((_,i)=>poly(ns,i+a,12).map(at)).concat([pts[b%n]]);
 const cut=skirt?17:n===37?32:25;
 const rise=skirt?0:pts[16][1];
 if(!(scale>0&&width>0&&pts[8][1]<belt+75&&pts[8][0]>pts[0][0]&&pts[cut][1]>380))return null;
 if(!skirt&&!(rise>belt+50&&rise<460&&pts[16][0]>width*.7&&pts[24][1]>Math.max(450,rise+12)&&pts[24][0]>pts[cut][0]))return null;
 const inter=(rows,y)=>{
  for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i];
   if(y>=Math.min(a[1],b[1])&&y<=Math.max(a[1],b[1]))
    return a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]||1)
  }
  return (Math.abs(y-rows[0][1])<Math.abs(y-rows.at(-1)[1])?rows[0]:rows.at(-1))[0]
 };
 let art='',guides='',extent;
 if(skirt){
  const center=([x,y])=>[x-width/2,y];
  const waist=segment(42,n).concat(segment(0,8).slice(1)).map(center);
  const outline=segment(8,42).map(center).concat(waist);
  art=path(line(outline)+'Z',null,{sideAt:()=>width/2,cut:p.front.appliedPanel,map:q=>center(at(q))})+stitch(line(segment(17,33).map(center)),0,-10);
  if(belt)art+=path(line(waist)+'L'+waist.slice().reverse().map(([x,y])=>[x,y-belt].map(round).join(' ')).join('L')+'Z');
  guides=[8,16,17,33,34,42].map(i=>node(center(pts[i]))).join('')+guide('M0 0V494');
  extent=width/2
 }else{
  // El tiro curvo se cose en el centro. Proyectar el contorno de la
  // entrepierna, incluida la abertura redondeada de los shorts.
  const inner=segment(16,24),axis=pts[8][0],outer=segment(cut,n);
  const gap=clamp((width-(pts[24][0]-pts[25][0]))*.24,8,32);
  const inside=y=>y<=rise?0:Math.max(0,pts[16][0]-inter(inner,y)+(gap-pts[16][0]+pts[24][0])*(y-rise)/(pts[24][1]-rise));
  const side=y=>axis-inter(outer,y)+(pts[24][0]+gap-axis)*clamp((y-belt)/(pts[24][1]-belt),0,1);
  const extra=y=>p.s.inner?Math.max(0,247*(sectionAt(p.s.outline,y/494)-sectionAt(p.s.inner,y/494))):0;
  const sideAt=y=>side(y)+extra(y);
  const a=outer.map(([x,y])=>[sideAt(y),y]);
  const end=segment(24,cut).map(([x,y])=>[gap+pts[24][0]-x+
   (sideAt(pts[cut][1])-gap-pts[24][0]+pts[cut][0])*(pts[24][0]-x)/(pts[24][0]-pts[cut][0]),y]);
  const seamLine=inner.map(([,y])=>[inside(y),y]);
  const waist=segment(0,8).map(([x,y])=>[(axis-x)*sideAt(belt)/(axis-pts[0][0]),y]);
  const outline=[...waist,[0,rise],...seamLine,...end,...a];
  if(!outline.every(([x,y])=>Number.isFinite(x+y)&&x>=-.1))return null;
  extent=Math.max(...outline.map(([x])=>x));
  const top=waist[0][0];
  const projectLeg=q=>{
   const [x,y]=at(q),l=inter(outer,y),r=y>rise?inter(inner,y):axis;
   return [side(y)-(side(y)-inside(y))*clamp((x-l)/(r-l||1),0,1),y]
  };
  let half=path(line(outline)+'Z',null,{leg:true,sideAt,hasCuff:has('Puño de tobillo'),cut:p.front.appliedPanel,map:projectLeg})+stitch(line(end),0,-9)+stitch(line(seamLine),5,0);
  if(p.s.inner)half+=seam(line(outer.map(([,y])=>[side(y),y])));
  if(belt)half+=path(line(waist)+`V0H${top}Z`)+stitch(`M0 6H${top}`);
  if(has('Calza interior')&&!p.name?.includes('oculta'))art+=pair(path(`M${gap} 470H${side(475)}V541H${gap}Z`,'deep'));
  if(has('Puño de tobillo')){
   const y=pts[24][1],length=dimension(/^PU[NÑ]O.*(TOBILLO|PIERNA|BOTAMANGA)/);
   const h=length?clamp(length.h*scale/2,9,49):22;
   half+=path(`M${gap} ${y}H${sideAt(y)}l-3 ${h}H${gap+3}Z`,null,{waist:true})
  }
  art+=pair(half);
  const pockets=productPockets({...tools,belt,top,gap,rise,sideAt,inside,scale});
  if(pockets!=null)art+=pockets;
  else if(has('Bolsillo'))art+=pair(seam(`M${top*.6} ${belt+12}L${sideAt(belt+64)-4} ${belt+64}`));
  guides=pair([a[0],a.at(-1),seamLine.at(-1),end.at(-1)].map(node).join('')+
   guide(`M${top*.55} 0V494M0 ${rise}H${sideAt(rise)+14}`))+node([0,rise])
 }
 return {art:'<g data-product-front="lower">'+art+'</g>',guides,extent:extent+30}
}

function productArt(p,color,view='technical',split=50,accents={}){
 const {kind,s,tags}=p,has=t=>tags.includes(t);
 const lower=lotLower(productFamily(kind)),skirt=kind==='Falda',short=/Short|Bermuda|Bóxer/.test(kind);
 const tank=p.withoutSleeves||['Musculosa','Chaleco','Delantal'].includes(kind)||kind==='Top'&&!p.sleeve;
 const longBody=['Vestido','Camisón','Tapado','Bata'].includes(kind);
 const long=['Tapado','Bata'].includes(kind)|| (p.sleeve?p.sleeve==='long':['Buzo','Campera','Camisa','Saco','Tapado','Bata','Cárdigan'].includes(kind));
 const ratio=kind==='Top'?1.18:short?1.24:lower ? .47 : longBody ? .49 : .77;
 const width=(at,min,max)=>250*clamp(s?sectionAt(s.outline,at):ratio,min,max);
 const chest=width(.38,.35,1.4),waist=width(.63,.3,1.45),hem=width(.96,.32,1.65);
 const tracePath=(d,style,extra='')=>'<path class="'+style+'" d="'+d+'" '+extra+'/>';
 const path=(d,fill,frame)=>fill?tracePath(d,'deep'):tracePath(d,'shape')+ink.paint(d,frame)+tracePath(d,'surface')+tracePath(d,'weave');
 const stitch=(d,x=0,y=0)=>tracePath(d,'stitch','transform="translate('+x+' '+y+')"');
 const seam=d=>tracePath(d,'detail')+stitch(d,-3,3);
 const pair=html=>html+'<g transform="scale(-1 1)">'+html+'</g>';
 const ink=colorPanels(view==='technical'?[]:accents.zones,pair);
 const shade=d=>tracePath(d,'shade');
 const panel=d=>shade(d)+seam(d);
 const node=([x,y])=>'<circle cx="'+round(x)+'" cy="'+round(y)+'" r="4" fill="#fbfaf5" stroke="#12675e" stroke-width="2"/>';
 const guide=d=>'<path d="'+d+'" fill="none" stroke="#32867b" stroke-width="1.1" stroke-dasharray="10 6" opacity=".62"/>';
 let guides='';
 const {model,bodyHeight}=p;
 const tools={p,model,has,path,seam,stitch,pair,shade,panel,bands:accents.bands,chest,waist,hem,bodyHeight,lower,skirt};
 const dimension=re=>{
  const part=model?.upright&&model.parts.find(v=>re.test(lotPlain(v.label)));
  return part?box(points(part.nodes)):null
 };
 let art='',extent=400,bottom=530,above=12;
 if(kind==='Gorro'){
  const band=dimension(/^BANDA$/),head=dimension(/^GAJO/);
  const w=head?clamp(305*head.w/head.h,112,350):203;
  const y=band&&head?462-clamp(200*band.h/head.h,40,205):325;
  art=path(`M${-w} ${y+15}Q${-w*1.07} 36 0 36Q${w*1.07} 36 ${w} ${y+15}Z`,null,{sideAt:()=>w})+
   pair(seam(`M0 36 Q${w*.59} 116 ${w*.40} ${y+15}`))+
   path(`M${-w-11} ${y}Q0 ${y-29} ${w+11} ${y}V462Q0 430 ${-w-11} 462Z`,null,{sideAt:()=>w})+seam(`M${-w-8} 451Q0 418 ${w+8} 451`)
 }else if(kind==='Bolso'){
  const bag=dimension(/^CUERPO/),handle=dimension(/^MANIJA/),base=dimension(/^BASE/);
  const scale=bag?330/bag.h:0,w=bag?clamp(bag.w*scale/2,95,355):282;
  const reach=handle?clamp(handle.w*scale*.33,72,305):170;
  const strap=handle?clamp(handle.h*scale/2,10,w*.44):43;
  const a=w*.55,out=w+(base?clamp(base.h*scale*.21,0,85):33);
  extent=out+24;above=Math.max(12,reach-140);
  art=path(`M${-a} 190C${-a} ${190-reach*1.33} ${a} ${190-reach*1.33} ${a} 190h${-strap}C${a-strap} ${190-(reach-strap)*1.33} ${-a+strap} ${190-(reach-strap)*1.33} ${-a+strap} 190Z`)+
   path(`M${-w} 165H${w}L${out} 475Q0 510 ${-out} 475Z`,null,{top:165,sideAt:()=>out})+seam(`M${-w} 194H${w}`)+
   pair(panel(`M${a-strap} 165H${a}V488H${a-strap}Z`))
  art+=productPockets({...tools,scale,bagTop:165})||''
 }else if(lower||skirt){
  const projected=lowerDraft(tools,dimension,node,guide);
  if(projected){art=projected.art;guides=projected.guides;extent=projected.extent;bottom=552}
  else{
  const hip=width(.22,.34,1.55),belt=clamp((s?.band||.09)*500,24,110);
  const top=hip*.9,ankle=skirt?hem:width(.955,.15,1.55);
  const rise=short?298:150,gap=short?16:Math.max(14,(hip-ankle)*.58);
  const inside=skirt?'':`L${gap} 494 Q${gap*.53} 351 6 ${rise+32} Q0 ${rise-5} -6 ${rise+32} Q${-gap*.53} 351 ${-gap} 494`;
  const edge=skirt?ankle:ankle+gap;
  extent=Math.max(hip,edge)+36;
  if(has('Calza interior')&&!p.name?.includes('oculta'))art+=pair(path('M18 407H'+(edge-22)+'V541H18Z','#273440'));
  art+=path(`M${-top} 0 H${top} Q${hip} 75 ${hip} 120 Q${waist} 300 ${edge} 494 ${inside} L${-edge} 494 Q${-waist} 300 ${-hip} 120 Q${-hip} 75 ${-top} 0Z`,null,{sideAt:()=>hip});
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
  }
 }else if(kind==='Top'&&has('Breteles')){
  const straps=dimension(/^BRETEL/),unit=bodyHeight?360/bodyHeight:0;
  const anchor=chest*.57,strap=straps?clamp(straps.h*unit*.5,8,anchor*.75):24;
  const top=straps?clamp(straps.w*unit*.28,65,230):140;
  const bandY=s?.band?480-(480-top)*(1-s.band):425;
  extent=Math.max(hem,chest)+48;
  art+=pair(path(`M${anchor-strap} ${top+31}Q${anchor-strap} 76 ${anchor-strap} 4h${strap}V${top+31}Z`));
  art+=path(`M${-anchor} ${top}Q0 ${top+106} ${anchor} ${top}Q${chest*.71} ${top+54} ${chest} ${top+107}L${hem} 480Q0 504 ${-hem} 480L${-chest} ${top+107}Q${-chest*.71} ${top+54} ${-anchor} ${top}Z`,null,{top,sideAt:()=>chest});
  art+=seam(`M${-anchor} ${top+11}Q0 ${top+117} ${anchor} ${top+11}`)+panel(`M${-hem} ${bandY}Q0 ${bandY+12} ${hem} ${bandY}V480Q0 504 ${-hem} 480Z`)
 }else{
  const hemY=productHemY(p);
  const scale=bodyHeight?hemY/bodyHeight:0,opening=productNeck(p,scale,chest);
  const draft=productDraft(p,scale);
  const neck=draft?.neck||opening?.neck||Math.min(chest*.4,longBody?43:62),depth=draft?.depth||opening?.depth||(tank?89:longBody?35:51);
  const shoulder=draft?.shoulder||(tank?neck+chest*.23:Math.max(neck+8,!has('Raglán')&&opening?.shoulder||chest*.84));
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
  if(draft)under=draft.under;
  const sideAt=y=>s?250*clamp(sectionAt(s.outline,clamp(y,under,hemY*.975)/494),.2,1.8):chest;
  const panelAt=y=>s?.inner?Math.min(sideAt(y),250*sectionAt(s.inner,clamp(y,under,hemY)/494)):sideAt(y)*.82;
  const ctx={...tools,neck,depth,shoulder,under,long,longBody,tank,hemY,scale,sideAt,panelAt,draft,stitch,chest:draft?draft.right.under[0]:sideAt(under)};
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
   guides+=pair(guide(sleeves.axis)+sleeves.ends.map(node).join(''));
   extent=Math.max(hem,waist,chest,sleeves.extent)+30;
   bottom=Math.max(515,sleeves.bottom+12)
  }else if(!tank){
   // La manga vuelve por la misma curva de sisa que recorre el cuerpo.
   const sleeve=`M${shoulder} 26 Q${shoulder+dx*64+13} ${26+dy*51} ${x} ${y} L${innerX} ${innerY} Q${chest+23} ${under+14} ${chest} ${under} Q${shoulder} ${under*.8} ${shoulder} 26Z`;
   const cuffLine=n=>`M${x-dx*n} ${y-dy*n}L${mix([innerX,innerY],[chest,under],Math.min(.55,n/Math.hypot(innerX-chest,innerY-under))).join(' ')}`;
   art+=pair(path(sleeve,null,{arm:{}})+seam(cuffLine(9)));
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
  const face={neck,shoulder,under,sideAt,bottom:hemY};
  const frontCut=p.front?.appliedPanel||p.front?.designPanel;
  if(frontCut&&scale){
   const b=box(points(p.front.nodes)),mirror=/x2|doblez/i.test(p.front.label);
   const cx=b.x+(mirror?0:b.w/2);
   Object.assign(face,{cut:frontCut,mirror,map:([x,y])=>[(x-cx)*scale,(y-b.y)*scale]})
  }
  if(draft){
   const {right,left,opening,back,hem:bottomEdge}=draft;
   // La espalda asoma por el escote. Conservar el contorno real, incluso si la V se desplazó.
   art+='<g data-product-front="contour">'+path(back,null,face)+shade(opening+'Z')+tracePath(opening,'detail')+
    stitch(opening,0,6)+stitch(bottomEdge,0,-10)+'</g>';
   const landmark=r=>[r.neck,r.shoulder,r.under,r.hem].map(node).join('');
   guides+=left?landmark(left)+landmark(right):pair(landmark(right));
   guides+=pair(guide('M'+right.neck.join(' ')+'L'+right.hem.join(' ')+'M'+right.shoulder.join(' ')+'V'+round(under+34)));
   guides+=guide('M'+round(-draft.width-36)+' '+round(under)+'H'+round(draft.width+36));
   if(!draft.inset)art+=pair(stitch('M'+right.neck.join(' ')+'L'+right.shoulder.join(' '),0,6));
   if(!has('Cuello alto')&&!has('Cuello bajo')&&!has('Cuello camisero')&&kind!=='Camisa')
    art+=tracePath('M'+(left?left.neck.join(' '):[-neck,0].join(' '))+'Q0 '+round(depth*.38)+' '+right.neck.join(' '),'detail');
   extent=Math.max(extent,draft.width+18)
  }else{
   art+=path(body,null,face)+(has('Raglán')?'':pair(seam(side)))+panel(neckline(neck+7,depth+9))+shade(neckline(neck,depth))+
    path(neckline(neck-4,depth-4),'#13203094');
   art+=seam(`M${-end} 483Q0 495 ${end} 483`);
   guides+=pair([[neck,0],[shoulder,26],[sideAt(under),under],[end,hemY]].map(node).join(''))
  }
  if(!tank)art+=pair(tracePath(`M${ctx.chest} ${under}q-32 -15 -70 16q48 -19 70 -16m0 3q-22 6 -39 51q21 -39 39 -51`,'fold'));
  if(has('Raglán')&&!draft)art+=pair(seam(`M${neck} 7 Q${chest*.68} 110 ${sideAt(under)} ${under}`));
  if(draft?.inset){
   art+=pair(seam(draft.inset));
   // La luz sugiere el volumen junto al elástico sin alterar la proyección.
   const w=draft.right.hem[0],h=draft.right.hem[1];
   art+=pair(tracePath(`M${w*.96} ${h-72} Q${w*.82} ${h-40} ${w*.38} ${h-50} Q${w*.81} ${h-23} ${w*.96} ${h-72} M${w*.17} ${h-13} Q${w*.74} ${h-34} ${w*.85} ${h-60} Q${w*.68} ${h-20} ${w*.17} ${h-13}`,'drape'))
  }
  else if(s?.inner||has('Panel lateral')){
   const start=panelAt(under),t=clamp((start-neck)/(sideAt(under)-neck||1),0,1);
   art+=pair(seam(`M${start} ${has('Raglán')?7+(under-7)*t:under}`+trace(line(panelAt),1)))
  }
  for(const level of s?.joins||[]){
   const y=level*494,w=sideAt(y);
   art+=seam(`M${-w} ${y}H${w}`)
  }
  if(hemY<494){
   const rib=dimension(/^(BANDA DE CINTURA|CINTURA)\b/);
   const top=draft?.right.hem[0]||end;
   const base=rib?clamp(Math.max(rib.w,rib.h)*scale/4,top*.8,top):top;
   const band=`M${-top} ${hemY}H${top}L${base} 494Q0 502 ${-base} 494Z`;
   art+='<g class="trim">'+path(band,null,{waist:true})+stitch(`M${-base} 488Q0 496 ${base} 488`)+'</g>';
   guides+=pair(node([base,494]))
  }
  art+=productCuts(ctx,sleeves);
  const collar=dimension(/^CUELLO ALTO/),high=collar?clamp(collar.h*scale/2,12,105):31;
  const standing=has('Cuello alto')||has('Cuello bajo');
  const zipTop=depth-high;
  if(standing){
   // La altura terminada se mide desde la costura, también en el centro.
   above=Math.max(above,high);
   const rim=`M${-neck} ${-high}Q0 ${11-high} ${neck} ${-high}`;
   const front=`M${-neck} ${-high}Q0 ${2*depth-high} ${neck} ${-high}`;
   art+='<g class="trim" data-collar="'+(has('Cuello bajo')?'low':'high')+'">'+
    path(rim+`Q0 ${2*depth-high} ${-neck} ${-high}Z`)+shade(rim+`Q0 ${2*depth-high} ${-neck} ${-high}Z`)+
    path(front+`V0Q0 ${2*depth} ${-neck} 0Z`)+stitch(front,0,4)+'</g>';
   guides+=pair(node([neck,-high]))
  }
  const shirt=kind==='Camisa'||kind==='Chomba'||has('Cuello camisero');
  if(shirt){
   const collar=dimension(/^CUELLO( CAMISERO)?$/),stand=dimension(/^PIE (DE )?CUELLO/),strip=dimension(/^(CARTERA|BOTONERA)/);
   const fall=collar?clamp(collar.h*scale*.86,24,78):46;
   const height=stand?clamp(stand.h*scale*.84,12,42):18;
   const band=strip?clamp(Math.min(strip.h,strip.w)*scale/3,7,19):11;
   const stop=kind==='Chomba'?Math.min(195,depth+105):hemY;
   above=Math.max(above,height+7);
   const placket=`M${-band} ${depth-4}H${band}V${stop}H${-band}Z`;
   art+=path(placket)+pair(stitch(`M${band-4} ${depth}V${stop}`));
   const count=kind==='Chomba'?2:Math.max(4,Math.round((stop-depth)/76));
   for(let i=0;i<count;i++){
    const cy=round(depth+12+i*(stop-depth-54)/Math.max(1,count-1));
    art+='<g data-button="suggested" transform="translate(0 '+cy+')"><path d="M0 0H'+(band+4)+'" class="detail"/><circle r="6.2" fill="var(--base)" stroke="var(--edge)" stroke-width="1.8"/><path d="M-2 -1L2 1M-2 1L2 -1" class="detail"/></g>'
   }
   const span=neck*.83;
   art+=path(`M${-neck} 0L${-span} ${-height}H${span}L${neck} 0L0 ${depth}Z`)+
    stitch(`M${-span} ${7-height}H${span}`)+pair(path(`M${span} ${-height}L${neck} 0L${neck+fall*.5} ${fall*.78}L${neck*.6} ${depth+fall*.47}L0 ${depth}Q${span*.84} ${depth*.38} ${span} ${-height}Z`)+
    stitch(`M${neck+fall*.5-6} ${fall*.78-2}L${neck*.6} ${depth+fall*.47-7}L5 ${depth-3}`));
   guides+=pair(node([span,-height])+node([neck+fall*.5,fall*.78]))
  }else if(p.zip||kind==='Campera'){
   const start=standing?zipTop:depth;
   const stop=kind==='Buzo'||kind==='Remera'?198:490;
   const zip=`M-5 ${start}H5V${stop}H-5Z`;
   art+=shade(zip)+tracePath(zip,'detail')+pair(stitch(`M9 ${start}V${stop}`))+
    tracePath(`M0 ${start}V${stop}`,'detail','stroke-dasharray="2 2" style="stroke-width:4"')+
    path(`M-4 ${start+3}h8l1 22h-10Z`)
  }
  const pockets=productPockets(ctx);
  if(pockets!=null)art+=pockets;
  else if(p.pouch)art+=path('M-78 307H78Q88 352 136 380V445H-136V380Q-88 352-78 307Z');
  else if(has('Bolsillo')&&!p.rearPocket){
   if(kind==='Campera')art+=pair(seam(`M${waist*.82} 300l-46 108`));
   else art+=panel(`M${chest*.23} ${under}h${chest*.43}v77l${-chest*.21} 10l${-chest*.22} -10Z`)
  }
 }
 const size=Math.max(2*extent,bottom+above+30)*1.025;
 const y=(bottom-above-size)/2;
 return productDrawing(art,guides,color,size,y,view,split,accents.rib,ink.defs())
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
let sketchMode=null,sketchSplit=50,sketchPhoto='',sketchPalette=new Map(),sketchStripes=null,sketchTint=null;
function sleevePalette(data,w,h){
 // Contrastar las líneas claras con la tela central en ambos lados.
 const tone=(x,y)=>{
  const i=4*(y*w+x);
  return data[i+3]<192?255:(data[i]+2*data[i+1]+data[i+2])/4
 };
 const sample=(x,y,a,b)=>{
  const channels=[[],[],[]];
  for(let j=Math.floor(y*h);j<b*h;j++)for(let i=Math.floor(x*w);i<a*w;i++){
   const k=4*(j*w+i);
   if(data[k+3]>210)channels.forEach((c,n)=>c.push(data[k+n]))
  }
  return channels.map(c=>c.sort((a,b)=>a-b)[c.length>>1])
 };
 const base=sample(.4,.33,.6,.59),rib=sample(.44,.1,.56,.19);
 if(!base.every(Number.isFinite)||!rib.every(Number.isFinite))return null;
 const brightness=base.reduce((a,b)=>a+b)/3;
 const hex=c=>'#'+c.map(n=>n.toString(16).padStart(2,'0')).join('');
 const score=(sign,strong=false)=>{
  let best=0,tracks=[];
  for(let y=Math.round(h*.23);y<h*.81;y++){
   const line=Array.from({length:Math.floor(.37*w)},(_,x)=>tone(sign>0?x:w-1-x,y));
   const i=line.findIndex((n,j)=>j>w*.045&&n<brightness+20);
   if(i<0||i>w*.3)continue;
   const peaks=[];
   for(let k=i+1;k<Math.min(i+.16*w,line.length-2);k++){
    if(line[k]<brightness-8||line[k]<line[k-1]||line[k]<=line[k+1])continue;
    const r=Math.max(2,Math.round(w*.012));
    if(line[k]-Math.max(Math.min(...line.slice(Math.max(i,k-r-1),k)),Math.min(...line.slice(k+1,k+r+2)))<14)continue;
    peaks.push(k)
   }
   // Seguir el mismo grupo de tres líneas en filas consecutivas. Un
   // estampado disperso también puede dar tres máximos en una fila suelta.
   tracks=tracks.filter(t=>y-t.y<=2);
   for(let k=0;k+2<peaks.length;k++){
    const p=peaks[k],q=peaks[k+1],r=peaks[k+2],a=q-p,b=r-q;
    if(peaks.length>5||Math.min(a,b)<w*.008||a+b>=w*.093||Math.abs(a-b)>.47*Math.max(a,b))continue;
    if(strong&&(Math.min(line[p],line[q],line[r])<brightness+48||
       Math.min(line[p],line[q],line[r])-Math.max(line[Math.round((p+q)/2)],line[Math.round((q+r)/2)])<38))continue;
    if(Math.max(line[p],line[q],line[r])-Math.min(line[p],line[q],line[r])>58)continue;
    let n=1;
    for(const t of tracks)if(t.y<y&&Math.abs(t.gap-r+p)<=3&&Math.abs(t.x-p)<=2*(y-t.y)+1)n=Math.max(n,t.n+1);
    tracks.push({x:p,y,gap:r-p,n});
    best=Math.max(best,n)
   }
  }
  return best
 };
 const a=score(1),b=score(-1);
 const confirmed=Math.min(a,b)>=Math.max(4,h*.012)&&Math.max(score(1,true),score(-1,true))>=Math.max(6,h*.022);
 return {rib:hex(rib),stripes:confirmed?3:0}
}
const hasColorSleeves=k=>['Campera','Buzo','Remera','Chomba','Camisa','Blusa','Saco','Cárdigan','Bata','Vestido','Camisón','Tapado','Top'].includes(k);
function sketchReference(kind){
 if(sketchPhoto!==currentPhoto){
  sketchPhoto=currentPhoto;sketchPalette=new Map();sketchStripes=null;sketchTint=null
 }
 if(!currentPhoto||!kind)return;
 const pic=$('picture');
 if(!sketchPalette.has(kind)&&pic.complete&&pic.naturalWidth>0){
  try{
   const canvas=document.createElement('canvas'),f=288/Math.max(pic.naturalWidth,pic.naturalHeight);
   const w=canvas.width=Math.round(pic.naturalWidth*f),h=canvas.height=Math.round(pic.naturalHeight*f);
   const context=canvas.getContext('2d');
   context.drawImage(pic,0,0,w,h);
   const colors=garmentColors(context.getImageData(0,0,w,h).data,w,h,kind);
   if(colors&&hasColorSleeves(kind)&&w>=130){
    // Conservar resolución suficiente para separar las franjas finas.
    const height=Math.min(850,Math.round(384*h/w));
    canvas.width=384;canvas.height=height;
    context.drawImage(pic,0,0,384,height);
    const trim=sleevePalette(context.getImageData(0,0,384,height).data,384,height);
    if(trim){
     colors.stripes=trim.stripes;
     if(kind==='Campera'&&trim.stripes)colors.rib=trim.rib
    }
   }
   if(colors&&kind==='Campera'&&localVision.bands())colors.stripes=localVision.bands();
   sketchPalette.set(kind,colors)
  }catch{return}
 }
 return sketchPalette.get(kind)
}
function sleeveColorsVisible(profile){
 return hasColorSleeves(profile.kind)&&!profile.withoutSleeves&&(profile.kind!=='Top'||!!profile.sleeve)
}
function visibleColorZones(profile,ref){
 return ref?.zones.filter(z=>sleeveColorsVisible(profile)||!['arm','shoulder'].includes(z.key))||[]
}
function colorControls(profile,ref,sketch){
 const box=$('productZones'),holder=$('zoneChoices');
 const zones=visibleColorZones(profile,ref);
 box.hidden=!sketch||!zones.length;
 if(box.hidden||holder.palette===ref&&holder.children.length===zones.length)return;
 holder.palette=ref;holder.replaceChildren();
 for(const zone of zones){
  const row=document.createElement('label'),toggle=document.createElement('input'),color=document.createElement('input');
  const label=colorZoneNames[zone.key];
  toggle.type='checkbox';toggle.checked=!zone.off;
  color.type='color';color.value=zone.color;color.disabled=!!zone.off;
  color.setAttribute('aria-label','Color · '+label);
  toggle.onchange=()=>{
   zone.off=!toggle.checked;color.disabled=zone.off;
   setSketchMode(sketchMode==='compare'?'compare':'cloth')
  };
  color.oninput=()=>{
   zone.color=color.value;
   setSketchMode(sketchMode==='compare'?'compare':'cloth')
  };
  const choice=document.createElement('div');
  row.append(toggle,label);choice.append(row,color);holder.append(choice)
 }
}

const sketchModes={technical:'Técnico',cloth:'Tela',compare:'Comparar'};
let productState=null,sketchColor='#a45232',inspectingSketch=false,sketchFrame=0;
const sketchKinds=new WeakMap();
function canSketch(){
 return !!params&&(!pattern||pattern.shape.preset||pattern.shape.tee||pattern.sleeve||
  pattern.source.name==='Campera con recorte.dxf'||sketchKinds.has(pattern))
}
function sketchUri(profile,color){
 const ref=sketchReference(profile.kind);
 const bands=sleeveColorsVisible(profile)&&sketchMode!=='technical'?(sketchStripes??ref?.stripes??0):0;
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(productArt(profile,sketchTint||ref?.body||color,
  sketchMode||(ref?'cloth':'technical'),sketchSplit,{bands,rib:sketchTint?null:ref?.rib,zones:visibleColorZones(profile,ref).filter(z=>!z.off)}))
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
    $('liveCaption').textContent=sketchModes[sketchMode||(sketchReference(profile.kind)?'cloth':'technical')]+' · Vista aproximada';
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
// Solo tiras rectangulares de bases nativas con cierre. Los extremos del
// escote quedan fijos. La vista pierde la mitad de lo que pierde la tira doble.
function shortCollarPlan(model,checkOnly=false){
 if(!model?.upright||!model.base||model.pattern!==pattern||!['Campera','Buzo'].includes(model.kind)||
    params.collarGoals||params.pieceSet?.removed.length||drag)return null;
 const band=model.parts.find(p=>p.label==='Cuello alto');
 const fly=model.parts.find(p=>/^(Tapacierre|Vista de cierre x2)$/.test(p.label));
 if(!band||!fly||model.parts.some(p=>p.kitId&&/cuello|cierre|capucha/i.test(p.label))||
    params.placements?.some(m=>[band.name,fly.name].includes(m.target)||[band.name,fly.name].includes(m.name)))return null;
 const edits={...ops,[band.name]:[...(ops[band.name]||[])],[fly.name]:[...(ops[fly.name]||[])]};
 function shorten(part,axis,amount){
  const ns=part.nodes,b=box(points(ns)),list=edits[part.name]??=[];
  if(ns.length!==4||ns.some(n=>n.l||n.r)||list.some(op=>op[0]!=='all')||list.length>1998||
     !(b.w>b.h&&amount>0&&amount<(axis?b.h:b.w)))return false;
  const corners=new Set();
  for(const [i,{p:[x,y]}] of ns.entries()){
   const right=Math.abs(x-b.x-b.w)<.0001,bottom=Math.abs(y-b.y-b.h)<.0001;
   if(!right&&Math.abs(x-b.x)>.0001||!bottom&&Math.abs(y-b.y)>.0001)return false;
   corners.add(+right+2*bottom);
   if(axis?bottom:right)list.push(['p',i,axis?0:-amount,axis?-amount:0])
  }
  return corners.size===4
 }
 const delta=box(points(band.nodes)).h*.65;
 if(!shorten(band,1,delta)||!shorten(fly,0,delta/2))return null;
 if(checkOnly)return true;
 const preview=productModel(patternShapes(edits).filter(editablePart));
 return {preview,edits,revision:materialRevision,fly:fly.label==='Tapacierre'?'el tapacierre':'la vista de cierre'}
}
let collarDraft=null,stripedPattern=null;
function pieceStyleControls(part){
 if(stripedPattern!==pattern){stripedPattern=pattern;sketchStripes=null}
 const label=pattern&&mode!=='base'&&part.label;
 const collar=label==='Cuello alto',sleeve=/^Manga(?:s| |$)/i.test(label);
 const controls=$('pieceStyle');
 controls.hidden=true;
 if(!collar&&!sleeve)return;
 const model=productModel(scene);
 if(!model.kind)return;
 if(collar&&!shortCollarPlan(model,true))return;
 if(sleeve){
  const profile=productProfile(model,model.kind);
  if(!profile.s||!sleeveColorsVisible(profile))return;
  const ref=sketchReference(profile.kind);
  $('bandCount').value=String(sketchStripes??ref?.stripes??0)
 }
 controls.hidden=false;
 $('tryCollar').hidden=!collar;
 $('productBands').hidden=!sleeve;
 $('pieceStyleHint').textContent=collar?'Compará los dos cuellos antes de modificar el molde.':
  'Solo cambia el boceto de ambas mangas.'
}
$('tryCollar').onclick=()=>{
 if(!params||drag||mode==='base'||selectedShape().label!=='Cuello alto')return;
 const model=productModel(),plan=shortCollarPlan(model);
 if(!plan)return;
 collarDraft=plan;
 $('collarBefore').src=sketchUri(productProfile(model,model.kind),sketchColor);
 $('collarAfter').src=sketchUri(productProfile(plan.preview,model.kind),sketchColor);
 const height=m=>panelNumber(box(points(m.parts.find(p=>p.label==='Cuello alto').nodes)).h);
 $('collarEffect').textContent='La tira del cuello pasa de '+height(model)+' a '+height(plan.preview)+' '+unit()+'. También se acorta '+plan.fly+' para que coincidan. Podés deshacer ambos cambios juntos.';
 $('applyCollarDraft').disabled=false;
 $('collarDraft').showModal()
};
$('cancelCollar').onclick=()=>$('collarDraft').close();
$('collarDraft').onclose=()=>{if(!$('collarDraft').open)collarDraft=null};
$('applyCollarDraft').onclick=()=>{
 const plan=collarDraft;
 if(!plan||!$('collarDraft').open)return;
 const next=shortCollarPlan(productModel());
 if(!next||plan.preview.pattern!==pattern||plan.revision!==materialRevision||JSON.stringify(plan.edits)!==JSON.stringify(next.edits)){
  $('collarEffect').textContent='El molde cambió. Cancelá y volvé a elegir el cuello.';
  $('applyCollarDraft').disabled=true;return
 }
 const previous=lastSnap();
 ops=next.edits;mode='new';lastChange=null;
 $('collarDraft').close();collarDraft=null;
 remember(previous);draw();pinProduct();
 message('Cuello y cierre actualizados. Revisá la unión antes de usar el molde.')
};
function renderProduct(source){
 const state=productState;
 if(!state)return;
 const sketch=source==='sketch',kind=$('productKind').value;
 const ref=sketchReference(kind),view=sketchMode||(ref?'cloth':'technical');
 const color=$('productColor').value=sketchTint||ref?.body||sketchColor;
 const profile=state.profile=productProfile(state.model,kind);
 colorControls(profile,ref,sketch);
 state.source=source;
 state.version++;
 for(const [id,choice] of [['productSketch','sketch'],['productPhoto','photo'],['productResult','result']])
  $(id).setAttribute('aria-pressed',String(source===choice));
 $('productTint').hidden=!sketch;
 $('sketchModes').hidden=!sketch||!kind;
 $('sketchSplit').hidden=!sketch||!kind||view!=='compare';
 for(const [id,value] of [['sketchTechnical','technical'],['sketchCloth','cloth'],['sketchCompare','compare']])
  $(id).setAttribute('aria-pressed',String(view===value));
 $('productPin').hidden=!sketch||!profile.s;
 if(sketch&&profile.s)refreshSketch();
 const image=$('productImage');
 image.alt=sketch?'Boceto frontal de '+kind:source==='photo'?'Foto de referencia':'Resultado pegado';
 const ready=!sketch||!!kind;
 image.hidden=!ready;
 for(const id of ['productLaunch','productCopy','productDownload','productCopyText'])$(id).disabled=!ready;
 if(!ready)image.removeAttribute('src');
 else image.src=sketch?sketchUri(profile,color):
  source==='photo'?state.photo:state.result;
 $('productCaption').textContent=!ready?'Elegí la prenda para preparar un boceto.':
  sketch&&profile.s&&ref?'Colores estimados de la foto. Las zonas de color no confirman costuras.':
  sketch&&profile.s&&currentPhoto&&!sketchTint?'No se pudo aislar la tela. Elegí el color para el boceto.':
  sketch?(profile.s?'Vista de la edición. Caída, guías y detalles sin marcar son aproximados.':'Boceto genérico. No se pudo reconstruir el frente de la edición.'):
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
function setSketchMode(mode){
 sketchMode=mode;renderProduct('sketch')
}
$('sketchTechnical').onclick=()=>setSketchMode('technical');
$('sketchCloth').onclick=()=>setSketchMode('cloth');
$('sketchCompare').onclick=()=>setSketchMode('compare');
$('sketchSplit').oninput=()=>{
 sketchSplit=$('sketchSplit').valueAsNumber;renderProduct('sketch')
};
$('productColor').oninput=()=>{
 sketchTint=$('productColor').value;
 setSketchMode(sketchMode==='compare'?'compare':'cloth')
};
$('bandCount').onchange=()=>{
 if($('pieceStyle').hidden||$('productBands').hidden||drag)return;
 sketchStripes=Number($('bandCount').value);
 sketchMode='cloth';pinProduct()
};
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
