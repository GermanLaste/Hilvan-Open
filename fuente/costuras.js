// Los contornos importados no traen un mapa de costuras. Clasificar la base,
// nunca buscar de nuevo por longitud después de un retoque.
const autoStitches=(()=>{
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
 const normal=([x,y])=>[-y,x];
 const mag=v=>Math.hypot(...v);
 const unitVector=v=>v.map(t=>t/mag(v));
 const near=(x,y,t=.045)=>Math.abs(x-y)<=t*Math.max(x,y);
 const parallel=(a,b)=>Math.abs(dot(a.axis,b.axis));
 const one=list=>list.length===1?list[0]:null;
 function chains(part){
  const {nodes}=part,n=nodes.length,corners=[];
  for(let i=0;i<n;i++){
   const v=nodes[i],prev=nodes[(i+n-1)%n],after=next(nodes,i);
   const a=sub(v.p,v.l||prev.p),b=sub(v.r||after.p,v.p);
   if(mag(a)<1e-8||mag(b)<1e-8)return [];
   if(dot(a,b)<Math.cos(40*Math.PI/180)*mag(a)*mag(b))corners.push(i)
  }
  if(corners.length<4||corners.length>8)return [];
  const result=corners.map((start,j)=>{
   const end=corners[(j+1)%corners.length],a=nodes[start].p,b=nodes[end].p;
   const chord=dist(a,b),axis=unitVector(sub(b,a)),len=walkLength(nodes,start,end);
   return {part,start,end,a,b,chord,axis,len,arc:len/chord,mid:mix(a,b,.5)}
  });
  return result.every(e=>e.chord>1e-7&&Number.isFinite(e.len))?result:[]
 }
 function rotate(edges,i){return edges.slice(i).concat(edges.slice(0,i))}
 // El escote queda flanqueado por dos hombros. Los dos lados se ordenan
 // respecto del eje escote-ruedo, aunque se gire o invierta el trazado.
 function top(edges,yoke=false){
  const n=edges.length;
  if(n!==(yoke?6:8))return null;
  const fits=[];
  for(let i=0;i<n;i++){
   const e=rotate(edges,i),neck=e[0],bottom=e[n/2],width=bottom.chord;
   const h=sub(bottom.mid,neck.mid),height=mag(h);
   if(parallel(neck,bottom)<.97||Math.abs(dot(unitVector(h),neck.axis))>.14||
     neck.chord<.15*width||neck.chord>.62*width||height<width*(yoke ? .13 : .66)||
     height>width*(yoke ? .57 : 2.7))continue;
   const shoulder=[e[1],e[n-1]],arm=[e[2],e[n-2]],side=yoke?[]:[e[3],e[n-3]];
   if(shoulder.some(s=>s.arc>1.028||parallel(s,neck)<.80||s.len<.12*width||s.len>.55*width)||
      arm.some(s=>parallel(s,neck)>.53||s.chord<height*(yoke ? .29 : .13)||s.chord>height*(yoke?1.1:.62))||
      side.some(s=>parallel(s,neck)>.36||s.chord<.36*height||s.arc>1.05))continue;
   if(!near(shoulder[0].len,shoulder[1].len,.045)||!near(arm[0].len,arm[1].len,.065)||
      side.length&&!near(side[0].len,side[1].len,.05))continue;
   if(dot(normal(neck.axis),h)<0){shoulder.reverse();arm.reverse();side.reverse()}
   fits.push({shoulder,arm,side,bottom,width})
  }
  return one(fits)
 }
 // En camisas la espalda empieza en la unión plana del canesú.
 function backBelow(edges,yoke){
  if(!yoke||edges.length!==6)return null;
  const fits=[];
  for(let i=0;i<6;i++){
   const [upper,a,s,hem,t,b]=rotate(edges,i);
   if(upper.arc>1.006||!near(upper.len,yoke.bottom.len,.16)||parallel(upper,hem)<.98||
    !near(hem.chord,upper.chord,.22)||!near(a.len,b.len,.06)||!near(s.len,t.len,.06)||
    [a,b,s,t].some(e=>parallel(e,upper)>.36)||s.len<a.len*1.2||a.len<upper.len*.06)continue;
   const side=[s,t],arm=[a,b];
   if(dot(normal(upper.axis),sub(hem.mid,upper.mid))<0){side.reverse();arm.reverse()}
   fits.push({upper,side,arm,width:upper.chord})
  }
  return one(fits)
 }
 function halfFront(edges){
  if(edges.length!==6)return null;
  const fits=[];
  for(let i=0;i<6;i++)for(const step of [1,-1]){
   const [center,neck,shoulder,arm,side,hem]=edges.map((_,j)=>edges[(i+step*j+6)%6]);
   if(center.arc>1.006||shoulder.arc>1.025||center.len<1.08*hem.chord||
    center.len<1.07*side.len||neck.arc<1.015||parallel(center,shoulder)>.55||
    parallel(center,arm)<.85||parallel(center,side)<.94||parallel(shoulder,hem)<.75||
    shoulder.len<.25*hem.chord||shoulder.len>.94*hem.chord||arm.len<.14*center.len||
    arm.len>.7*center.len||side.len<.32*center.len||side.arc>1.085)continue;
   fits.push({shoulder,arm,side,width:hem.chord})
  }
  return one(fits)
 }
 function sleeve(edges){
  if(![4,6].includes(edges.length))return null;
  const fits=[];
  for(let i=0;i<edges.length;i++){
   const e=rotate(edges,i),cap=e[0],cuff=e[e.length/2];
   let a=e[1],b=e[e.length-1];
   if(e.length===6){
    // El doblez puede dejar un retorno corto en ambos extremos del ruedo.
    const left=e[2],right=e[4];
    if(!near(left.len,right.len,.06)||left.len>.14*cap.chord||left.len>.85*a.len||
       parallel(left,cuff)>.55||parallel(right,cuff)>.55)continue;
    a={...a,end:left.end,len:a.len+left.len};
    b={...b,start:right.start,len:b.len+right.len}
   }
   if(cap.arc<1.035||cuff.arc>1.012||parallel(cap,cuff)<.96||cuff.chord>1.09*cap.chord||
    cuff.chord<.26*cap.chord||parallel(a,b)<.68||!near(a.len,b.len,.04)||
    Math.max(a.arc,b.arc)>1.03||a.len<.12*cap.chord)continue;
   // La copa debe sobresalir hacia afuera, lejos del puño.
   const axis=unitVector(sub(cuff.mid,cap.mid));
   let rise=0;
   const ns=cap.part.nodes;
   for(let k=cap.start;k!==cap.end;k=(k+1)%ns.length)
    for(const p of poly(ns,k,8))rise=Math.max(rise,dot(sub(cap.mid,p),axis));
   if(rise>.09*cap.chord&&rise<.65*cap.chord)fits.push({cap,a,b})
  }
  return one(fits)
 }
 function leg(edges){
  if(edges.length!==5)return null;
  const fits=[];
  for(let i=0;i<5;i++)for(const step of [1,-1]){
   const [hem,inside,rise,waist,outside]=edges.map((_,j)=>edges[(i+step*j+5)%5]);
   if(hem.arc>1.012||parallel(waist,hem)<.89||parallel(hem,outside)>.29||
     parallel(hem,inside)>.46||parallel(rise,hem)>.72||rise.arc<1.025||
     inside.len<.32*hem.len||outside.len<inside.len*1.11||outside.len<waist.len||
     inside.arc>1.035||outside.arc>1.0855||waist.len<.63*hem.len)continue;
   fits.push({inside,outside,hem,waist})
  }
  return one(fits)
 }
 function identify(parts){
  const pairs=[];
  const roles=parts.map(p=>({p,key:lotPlain(p.label||'').replace(/[._-]+/g,' ').replace(/\s*(?:X|×)\s*\d+\s*$/,'').trim()}));
  const find=re=>roles.filter(r=>re.test(r.key));
  const edges=re=>{const item=one(find(re));return item?chains(item.p):[]};
  const add=(title,left,right,t=.045)=>{
   const A=[left].flat(),B=[right].flat();
   if(!A.every(Boolean)||!B.every(Boolean))return;
   const sum=items=>items.reduce((s,e)=>s+e.len,0);
   if(near(sum(A),sum(B),t))pairs.push({title,A,B,base:sum(A)-sum(B)})
  };
  const arms=find(/^(?:MANGA|MG|MGA|SLEEVE)(?: (?:CORTA|LARGA|CON PUNO|CON DOBLADILLO|\d+))?$/);
  const sleeves=arms.map(r=>sleeve(chains(r.p)));
  const arm=one(sleeves);
  for(const s of sleeves)if(s)add('Cierre de manga',s.a,s.b);
  const front=edges(/^(?:DELANTER[OA]|FRENTE|FRONT)$/);
  if(find(/\b(?:COSTADILLO|PANEL LATERAL|RECORTE LATERAL|RAGLAN|RANGLAN)\b/).length)return pairs;
  const rear=leg(edges(/^(?:TRASER[OA]|BACK)$/)),pants=leg(front);
  if(pants&&rear&&near(rear.hem.chord,pants.hem.chord,.27)){
   add('Entrepierna',pants.inside,rear.inside,.035);
   add('Costado de pierna',pants.outside,rear.outside,.035);
   return pairs
  }
  const back=edges(/^(?:ESPALDA|BACK)$/);
  const yoke=top(edges(/^CANESU(?: ESPALDA)?$/),true);
  const full=top(back),below=!full&&backBelow(back,yoke),rearBody=full||below;
  if(!rearBody)return pairs;
  if(below)add('Canesú y espalda',yoke.bottom,below.upper,.065);
  const body=top(front);
  const halves=[halfFront(edges(/^DELANTER[OA] IZQ(?:UIERD[OA])?$/)),halfFront(edges(/^DELANTER[OA] DER(?:ECH[OA])?$/))];
  const half=halfFront(front);
  const separate=halves.every(Boolean)&&!front.length;
  if(!body&&!half&&!separate||front.length&&halves.some(Boolean))return pairs;
  for(let j=0;j<(half?1:2);j++){
   const piece=half||halves[j];
   const width=body?body.width:2*piece.width;
   if(!near(width,rearBody.width,.24))continue;
   const label=half?'':separate?(j?' · der.':' · izq.'):' · lado '+(j+1);
   const f=k=>body?body[k][j]:piece[k];
   const shoulder=(full||yoke).shoulder[j],side=rearBody.side[j];
   add('Costado'+label,f('side'),side,.04);
   add('Hombro'+label,f('shoulder'),shoulder,.04);
   if(arm&&body&&full)add('Copa y sisas'+label,arm.cap,[f('arm'),full.arm[j]],.065)
  }
  return pairs
 }
 // Partir únicamente las referencias explícitas del catálogo. La posición
 // en la mesa y los retoques posteriores no identifican un lado de unión.
 function panelRoutes(model){
  const sources=new Map();
  for(const {source,members,plan} of verifiedColorPanels(model.parts)){
   const targets=plan.pieces.map(({ps},i)=>({name:members[i].name,nodes:ps.map(p=>({p}))}));
   sources.set(source.name,{source,targets,cache:new Map()})
  }
  const missed=new Set();
  function split(edge){
   const group=sources.get(edge.part.name);
   if(!group)return null;
   const {source,targets,cache}=group,nodes=source.nodes,runs=[];
   if(nodes.length!==edge.part.nodes.length||!(model.scale>0))return null;
   for(let k=edge.start;k!==edge.end;k=(k+1)%nodes.length){
    if(nodes[k].edge!==k)return null;
    if(!cache.has(k))cache.set(k,tramos.pieces(nodes[k],next(nodes,k),targets,1e-6/model.scale));
    const hits=cache.get(k);
    if(!hits?.length)return null;
    for(const {name,start,end} of hits){
     const last=runs.at(-1);
     if(last&&last.name===name&&last.end===start)last.end=end;
     else runs.push({name,start,end})
    }
   }
   return runs
  }
  return {split,missed,removed:model.removedParts}
 }
 // Los subtramos creados al insertar un punto heredan el índice del borde.
 function compare(original,actual,preset=null,generated=null,panels=null){
  const edited=new Map(actual.map(p=>[p.name,p]));
  function mapEdge(edge,cut){
   const part=edited.get(edge.part.name);
   if(!part)return null;
   const start=part.nodes.findIndex(v=>v.edge===edge.start),end=part.nodes.findIndex(v=>v.edge===edge.end);
   if(start<0||end<0||start===end)return null;
   const via=cut?part.nodes.findIndex(v=>v.edge===(edge.start+1)%edge.part.nodes.length):-1;
   if(cut&&via<0)return null;
   return {part,start,end,len:walkLength(part.nodes,start,end),...(cut?{via}:{})}
  }
  const results=[];
  for(const layer of new Set(original.map(p=>p.layer))){
   const parts=original.filter(p=>p.layer===layer);
   const known=generated??(preset?catalogSeams(preset,parts):null);
   for(const pair of known??identify(parts)){
    let divided=false;
    const map=edge=>{
     if(!panels||!pair.catalog||pair.cut||!panels.removed.has(edge.part.name))return mapEdge(edge,pair.cut);
     divided=true;
     const runs=panels.split(edge);
     return runs?.length?runs.map(({name,start,end})=>mapEdge({part:{name},start,end},false)):null
    };
    const A=pair.A.flatMap(map),B=pair.B.flatMap(map);
    if([...A,...B].some(e=>!e)){
     if(divided)panels.missed.add(pair.title);
     continue
    }
    const total=items=>items.reduce((s,e)=>s+e.len,0);
    const a=total(A),b=total(B);
    results.push({title:pair.title,layer,A,B,a,b,base:pair.base,change:a-b-pair.base,catalog:!!pair.catalog,equal:!!pair.equal,
     ...(divided?{divided:true}:{}),...(pair.generated?{generated:true,cut:pair.cut}:{})})
   }
  }
  return results
 }
 return {compare,panelRoutes}
})();

// Vista de consulta. Los nombres del archivo se escriben solo como texto.
function seamDiagram(edge,color){
 const {part,start,end}=edge,ns=part.nodes;
 const b=box(points(ns)),size=Math.max(b.w,b.h,1e-6),pad=size*.08;
 const path=['M '+ns[start].p.join(' ')];
 for(let i=start;i!==end;i=(i+1)%ns.length)path.push(segment(ns,i));
 const endpoints=[start,end].map(i=>'<circle cx="'+ns[i].p[0]+'" cy="'+ns[i].p[1]+'" r="'+size*.024+'" fill="'+color+'"/>').join('');
 return '<svg aria-hidden="true" viewBox="'+[b.x-pad,b.y-pad,b.w+2*pad,b.h+2*pad].join(' ')+'">'+
  '<path d="'+contour(ns)+'" stroke="var(--edge)" stroke-width="'+size*.009+'" fill="var(--piece)"/>'+
  '<path d="'+path.join(' ')+'" stroke="'+color+'" stroke-width="'+size*.025+'" stroke-linecap="round" fill="none"/>'+endpoints+'</svg>'
}
function showSeamPreview(row,button,pair){
 const existing=row.querySelector('.seamPreview');
 if(existing){existing.remove();button.textContent='Ver bordes';button.setAttribute('aria-expanded','false');return}
 const boxEl=document.createElement('div');boxEl.className='seamPreview';
 for(const [slot,edges] of [pair.A,pair.B].entries())for(const edge of edges){
  const card=document.createElement('div'),caption=document.createElement('div');
  card.innerHTML=seamDiagram(edge,walkColors[slot]);
  caption.textContent=(slot?'B':'A')+' · '+edge.part.label+' · '+(edge.start+1)+' → '+(edge.end+1);
  caption.style.color=walkColors[slot];card.append(caption);boxEl.append(card)
 }
 const controls=document.createElement('div');controls.className='seamNote';
 controls.textContent=(pair.generated?'Recorridos de la copia recortada. ':pair.catalog?'Recorridos del catálogo. ':'Sugerencia por forma y rótulos. ')+'Confirmá los extremos, márgenes y embebido.';
 if(pair.A.length===1&&pair.B.length===1){
  const use=document.createElement('button');
  use.textContent=walks.some(Boolean)?'Reemplazar par en Uniones':'Usar en Uniones';
  use.onclick=()=>{
   if(drag||!pattern)return;
   const selected=[pair.A[0],pair.B[0]].map(({part,start,end,via},i)=>({name:part.name,start,end,
    ...(pair.cut?{via,...(i===0?{backward:true}:{})}:{})}));
   if(JSON.stringify(selected)!==JSON.stringify(walks)){
    remember(lastSnap());restoreWalks(selected)
   }
   followReview({tool:'seam'})
  };
  controls.append(use)
 }
 boxEl.append(controls);row.append(boxEl);button.textContent='Ocultar';button.setAttribute('aria-expanded','true');
 row.scrollIntoView?.({block:'nearest'})
}
