// Las copias de delantero y manga nacen sin foto. Sólo la edición de
// origen, si su formato lo permite, conserva la referencia al guardar.
function splitPhotoNotice(format){
 const notice=format+' · La copia se abre y se guarda sin foto.';
 if(!currentPhoto)return notice;
 return notice+(pattern.sleeve?' La foto actual es de esta sesión.':' Guardá la edición actual aparte para conservar la foto.')
}
// Piloto exclusivo del trazado reconocido de trackJacket. No modificar el original.
const jacketPilot=(()=>{
 const readings=new WeakMap();
 const eligible=()=>!!pattern?.shape.garment?.collarParts&&pattern.shape.preset?.name===trackName;
 function rememberReading(query){
  if(query?.family==='CAMPERAS'&&query.visual&&query.ratio&&query.widths&&query.observedSleeve==='long'&&!query.worn&&!query.uncertain)
   readings.set(pattern,{query:copy(query),photo:currentPhoto});
  else readings.delete(pattern)
 }
 const sample=()=>visualQuery('Campera',{proporcion:.87,silueta:[89,100,94],manga:'larga',rasgos:'Campera de ensayo.',detalles:[]});
 const requireDrawing=(ok,message)=>{if(!ok)throw Error(message)};
 // Frente plano centrado. Ajustar una recta en cada mitad y exigir evidencia
 // a ambos lados del cierre. La transición de color solo propone una ubicación.
 function detectLine(data,w,h,scan,outer=false){
  if(!scan?.rect||scan.uncertain||scan.worn||scan.family!=='REMERAS'||scan.sleeve!=='long'||
    !scan.widths||!scan.ratio||data.length!==4*w*h)return null;
  const [x,y,width,height]=scan.rect,span=width*w,rise=height*h,cx=(x+width/2)*w,top=y*h;
  if(!(span>=84&&rise>=110&&x>=0&&y>=0&&x+width<=1&&y+height<=1))return null;
  function side(sign){
   const samples=[];
   for(let i=0;i<24;i++){
    const u=outer?.35+.09*i/23:.045+.26*i/23,col=Math.round(cx+sign*u*span),scores=[];
    for(let j=Math.ceil(top+.29*rise);j<=top+.91*rise;j++){
     const p=4*((j-2)*w+col),q=p+16*w;
     if(data[p+3]<220||data[q+3]<220)continue;
     const score=Math.hypot(data[p]-data[q],data[p+1]-data[q+1],data[p+2]-data[q+2]);
     scores.push({j,score})
    }
    if(!scores.length)continue;
    const best=scores.reduce((a,b)=>a.score>b.score?a:b);
    if(best.score<65||scores.some(p=>Math.abs(p.j-best.j)>5&&p.score>best.score*.55))continue;
    const band=scores.filter(p=>Math.abs(p.j-best.j)<=4&&p.score>=best.score*.8);
    const center=band.reduce((s,p)=>s+p.j,0)/band.length;
    samples.push([Math.abs(col-cx)/span,(center-top)/rise])
   }
   if(samples.length<20)return null;
   const avg=k=>samples.reduce((s,p)=>s+p[k],0)/samples.length;
   const a=avg(0),b=avg(1),m=samples.reduce((s,[x,y])=>s+(x-a)*(y-b),0)/samples.reduce((s,[x])=>s+(x-a)**2,0);
   const start=b-m*a;
   if(samples.some(([u,v])=>Math.abs(start+m*u-v)>.018))return null;
   return outer?[start+m*.35,start+m*.44]:[start,start+m*.35]
  }
  const l=side(-1),r=side(1);
  if(!l||!r||l.some((v,i)=>Math.abs(v-r[i])>.025))return null;
  const levels=l.map((v,i)=>Math.round(50*(v+r[i])));
  return levels.every(n=>n>=32&&n<=88)?levels:null
 }
 function jacketShape(data,w,h){
  const first=lotPhotoShape(data,w,h);
  if(first||w<84||h<110||w*h>160000||data.length!==4*w*h)return first;
  // Un cierre claro del ancho de unos píxeles puede interrumpir la silueta.
  // Segunda lectura solo en la franja central, sin tocar la foto ni sus bordes.
  const smooth=data.slice(),radius=Math.max(2,Math.round(w*.01));
  for(let y=1;y<h-1;y++)for(let x=Math.floor(.42*w);x<.58*w;x++){
   const i=(y*w+x)*4,l=i-4*radius,r=i+4*radius;
   if(data[i+3]<250||data[l+3]<250||data[r+3]<250)continue;
   for(let c=0;c<3;c++){
    const a=data[l+c],b=data[r+c];
    if(Math.abs(a-b)<32&&data[i+c]>Math.max(a,b)+40)smooth[i+c]=(a+b)/2
   }
  }
  return lotPhotoShape(smooth,w,h)
 }
 function scanReference(){
  const img=$('picture'),w=img.naturalWidth,h=img.naturalHeight;
  requireDrawing(currentPhoto&&img.complete&&w&&h,'Esperá a que se cargue la referencia.');
  const canvas=document.createElement('canvas'),ratio=Math.min(1,320/Math.max(w,h));
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  const ctx=canvas.getContext('2d');
  ctx.drawImage(img,0,0,canvas.width,canvas.height);
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
  const shape=jacketShape(pixels,canvas.width,canvas.height);
  const levels=detectLine(pixels,canvas.width,canvas.height,shape);
  requireDrawing(levels,'No se distingue una única línea simétrica. Probá con una vista frontal plana, fondo liso y mangas separadas, o indicá las alturas.');
  const query=visualQuery('Campera',{proporcion:shape.ratio,silueta:shape.widths,manga:'larga',detalles:[],rasgos:''});
  const outer=detectLine(pixels,canvas.width,canvas.height,shape,true);
  const extend=!!outer&&Math.abs(outer[0]-levels[1])<=2&&
   Math.abs(outer[1]-levels[1]-(levels[1]-levels[0])*.09/.35)<=2;
  return {levels,query,extend,canvas,rect:shape.rect}
 }
 function showReference(scan,levels){
  const {canvas,rect:[x,y,w,h]}=scan,[a,b,extend]=levels;
  const u=extend?.44:.35,c=a+(b-a)*u/.35;
  const point=(dx,t)=>[(x+w*(.5+dx))*canvas.width,(y+h*t/100)*canvas.height].join(',');
  const points=[point(-u,c),point(0,a),point(u,c)].join(' ');
  const image=$('jacketImage'),toggle=$('jacketToggle');
  image.innerHTML='<svg aria-hidden="true" viewBox="0 0 '+canvas.width+' '+canvas.height+'">'+
   '<polyline fill="none" stroke="#101827" stroke-width="4" points="'+points+'"/>'+
   '<polyline fill="none" stroke="#ffdf72" stroke-width="2.5" stroke-dasharray="6 3" points="'+points+'"/></svg>';
  image.append(canvas);
  const overlay=image.querySelector('svg');
  function show(visible){
   overlay.style.display=visible?'':'none';
   toggle.textContent=visible?'Ocultar línea':'Mostrar línea';
   toggle.setAttribute('aria-pressed',String(visible))
  }
  show(true);toggle.onclick=()=>show(overlay.style.display==='none');
  $('jacketReference').hidden=false
 }
 const validPart=part=>{
  const info=reviewOutline(part.nodes);
  requireDrawing(info.area>1e-8&&info.empty<0&&!reviewCrossing(info.lines),'Hay un cruce o un tramo vacío en '+part.label+'.');
  return info
 };
 // Los vértices 13..29 del delantero recorren la unión del panel al revés.
 // Transferir solo desplazamientos interiores unilaterales, sin mover los extremos.
 function reconcile(tuning){
  const edits=copy(ops),initial=patternShapes(edits,false,tuning),clean=patternShapes({},false,tuning);
  let fixes=0,max=0,byLength=false;
  for(const [i,p] of initial.entries()){
   const anchors=i===0?[0,13,29,30]:i===2?[0,12]:[];
   for(const [kind,j] of edits[p.name]||[]){
    // Los ajustes de costura desplazan vértices sin cambiar sus índices.
    // Se conserva el desplazamiento y se vuelven a comprobar todas las uniones.
    if(kind==='p'&&anchors.includes(j))byLength=true;
    requireDrawing(kind==='all'||kind==='p',
     'Los retoques de '+p.label+' cambian una referencia del recorte. Deshacé ese cambio o conservá la pieza entera.')
   }
  }
  const movement=(p,j)=>minus(minus(initial[p].nodes[j].p,initial[p].nodes[0].p),
   minus(clean[p].nodes[j].p,clean[p].nodes[0].p));
  // Los ajustes conjuntos igualan recorridos, no las coordenadas de cada
  // vértice. Copiar desplazamientos en este caso alteraría la forma ajustada.
  if(byLength){
   const pairs=catalogSeams(pattern.shape.preset,initial).filter(p=>p.equal);
   requireDrawing(pairs.length>0&&pairs.every(p=>Math.abs(p.base)*mm<.001),
    'Hay referencias desplazadas con largos diferentes. Revisá las costuras antes de recortar.')
  }
  for(let i=14;!byLength&&i<29;i++){
   const j=41-i,a=movement(0,i),b=movement(2,j),gap=dist(a,b)*mm;
   if(gap<1e-6)continue;
   const frontMoved=Math.hypot(...a)*mm>1e-6,panelMoved=Math.hypot(...b)*mm>1e-6;
   requireDrawing(!(frontMoved&&panelMoved),'Los dos lados se retocaron de forma distinta. Elegí a mano qué dibujo conservar.');
   requireDrawing(gap<=12+1e-7,'El retoque supera los 12 mm del ensayo. Revisá la unión a mano.');
   const name=initial[frontMoved?2:0].name;
   const list=edits[name]??=[];
   requireDrawing(list.length<2000,'No queda espacio para más retoques.');
   list.push(['p',frontMoved?j:i,...(frontMoved?minus(a,b):minus(b,a))]);
   max=Math.max(max,gap);fixes++
  }
  const parts=patternShapes(edits,false,tuning);
  const issue=reachableJacketIssue(pattern,pattern.parts,parts);
  requireDrawing(!issue,'No se pudo asegurar el trazado. '+issue);
  return {parts,edits,fixes,max,byLength}
 }
 // Explorar cambios combinados cercanos a la propuesta de catálogo. No mover
 // barras ya fijadas ni alterar el largo si hay un objetivo de tapacierre.
 function refine(profile,query,current,seed,initial){
  const keys=['bodyLength','chest','flare'].filter(k=>!current[k]&&!(k==='bodyLength'&&params.collarGoals));
  let best=seed,minimum=initial.error;
  const seen=new Set();
  for(let step=0;step<4;step++){
   const start=best;
   function visit(i,values){
    if(i<keys.length){
     const key=keys[i],v=start[key]||0;
     for(const n of [v,v-1,v+1]){
      if(Math.abs(n)>Math.max(3,Math.abs(seed[key]||0)))continue;
      const next={...values};
      if(n)next[key]=n;else delete next[key];
      visit(i+1,next)
     }
     return
    }
    const key=keys.map(k=>values[k]||0).join(',');
    if(seen.has(key))return;
    seen.add(key);
    const shape=projectedCatalog(profile,values);
    if(!shape||Math.abs(shape.ratio-query.ratio)>Math.abs(initial.ratio-query.ratio)+1e-6)return;
    const error=shapeError(shape,query);
    if(error<minimum-1e-6){best=values;minimum=error}
   }
   visit(0,start);
   if(best===start)break
  }
  return best
 }
 function proposal(query,levels,{allowFrontOnly=false,allowNearby=false}={}){
  if(pattern?.sleeve?.whole){
   requireDrawing(levels,'Marcá Dividir el delantero e indicá las dos alturas.');
   const parts=frontParts(pattern);
   const split=divide(parts,levels,allowFrontOnly,allowNearby);
   return {parts,split,changed:false,message:split.note}
  }
  requireDrawing(eligible()&&mm>0&&mm===pattern.scale&&!dxfFit&&pattern.parts.every(editablePart),
   'Hace falta la campera del catálogo con su escala original y todas sus piezas.');
  requireDrawing(!Object.keys(params.tuning).some(k=>/^[wh]\d+$/.test(k)),'Hay ajustes individuales de pieza. Se conserva la edición.');
  const tuning={...params.tuning},result=reconcile(tuning);
  let selected=result,shapeNote='';
  if(query){
   const entry=pattern.shape.preset,profile=catalogProfile(entry,'CAMPERAS');
   const score=parts=>{
    const front=reachableFront(profile,parts,true);
    requireDrawing(front&&Number.isFinite(shapeError(front,query)),'Falta un frente comparable.');
    return {error:shapeError(front,query),ratio:front.ratio,widths:front.widths}
   };
   const before=score(result.parts),candidate={...tuning};
   const plan=catalogProposal(entry,query,tuning);
   for(const [key,n] of Object.entries(plan.changes)){
    if(!['chest','bodyLength','flare','arm'].includes(key)||tuning[key]||key==='bodyLength'&&params.collarGoals)continue;
    candidate[key]=n
   }
   let best=before;
   // Volver a medir la copia real con sus retoques. Una proyección aislada
   // no basta para decidir si el ajuste se puede usar.
   if(Object.keys(plan.changes).length){
    for(const values of [candidate,refine(profile,query,tuning,candidate,before)]){
     let trial;
     try{trial=reconcile(values)}catch{continue}
     const after=score(trial.parts);
     if(after.error>=best.error-1e-6||Math.abs(after.ratio-query.ratio)>Math.abs(before.ratio-query.ratio)+1e-6)continue;
     selected=trial;best=after;
     for(const k of Object.keys(tuning))if(!params.tuning[k])delete tuning[k];
     Object.assign(tuning,values)
    }
   }
   if(selected!==result){
    const widths=arr=>arr.map(n=>Math.round(n*100)).join(' / ');
    shapeNote='Proporción del frente '+reachableRatio(before.ratio)+' → '+reachableRatio(best.ratio)+' · referencia '+reachableRatio(query.ratio)+'.\n'+
     'Anchos relativos '+widths(before.widths)+' → '+widths(best.widths)+' · referencia '+widths(query.widths)+'.\n'+
     Object.keys(tuning).filter(k=>tuning[k]!==params.tuning[k]).map(k=>pattern.shape.garment.controls[k]+' '+tuning[k]+' %').join(' · ')
   }else shapeNote='No se encontró una mejora de forma compatible con los ajustes actuales.'
  }
  const changed=!!selected.fixes||JSON.stringify(tuning)!==JSON.stringify(params.tuning);
  const split=levels?divide(selected.parts,levels,allowFrontOnly,allowNearby):null;
  if(split&&selected.byLength){
   const pairs=cutPairs(preparePattern(split.saved.source));
   requireDrawing(pairs?.length===(split.extra?12:9),'No se recuperaron todas las uniones. Probá otra altura del recorte.')
  }
  const note=selected.fixes?'Unión del panel · '+selected.fixes+(selected.fixes===1?' punto a emparejar.':' puntos a emparejar.')+' Desplazamiento máximo '+collarNumber(selected.max)+' mm.':'La curva del delantero y el panel ya coinciden.';
  const seamNote=selected.byLength?'Se conservan los ajustes. Las marcas se transfieren por largo recorrido.':note;
  return {...selected,tuning,changed,split,message:[shapeNote,seamNote,split?.note].filter(Boolean).join('\n')}
 }
 function frontParts(model){
  const parts=model.sleeve.whole.slice();
  parts[3]={...parts[3],nodes:parts[3].nodes.filter((n,i,ns)=>!i||n.edge!==ns[i-1].edge)};
  requireDrawing(parts.every(p=>p.nodes.every((n,i)=>n.edge===i)),
   'Hay puntos insertados en la base de manga. Conservá el proyecto y revisá las marcas antes de dividir.');
  return parts
 }
 // Insertar una marca sobre un borde poligonal desde el extremo indicado.
 // Un vértice cercano se reutiliza para no crear tramos casi nulos.
 function markDistance(nodes,start,count,step,distance,scale){
  const n=nodes.length;
  for(let k=0;k<count;k++){
   const a=(start+k*step+n)%n,b=(a+step+n)%n;
   const len=dist(nodes[a].p,nodes[b].p);
   if(Math.abs(distance)*scale<.001)return a;
   if(Math.abs(distance-len)*scale<.001)return b;
   if(distance>0&&distance<len){
    const i=step===1?a:b;
    split(nodes,i,step===1?distance/len:1-distance/len);
    return i+1
   }
   distance-=len
  }
  throw Error('La marca queda fuera del recorrido de la pieza vecina.')
 }
 // Continuar en el panel en las coordenadas del delantero y marcar ambos
 // costados de la espalda. Nunca inferir una división de la espalda.
 function dividePanel(panel,back,pinIndex,slope,scale){
  const nodes=panel.nodes,pin=nodes[pinIndex].p;
  const side=p=>p[1]-pin[1]-slope*(p[0]-pin[0]);
  const top=side(nodes[3].p),bottom=side(nodes[11].p);
  requireDrawing(Number.isFinite(top)&&Number.isFinite(bottom)&&top<bottom,'No se pudo calcular el cruce del costado.');
  // Solo la falta de intersección admite conservar el panel entero.
  if(top>=0||bottom<=0)return null;
  let i=3;
  while(i<10&&side(nodes[i+1].p)<0)i++;
  const l=nodes[i].p,r=nodes[i+1].p;
  const t=-side(l)/(side(r)-side(l));
  const pos=mix(l,r,t),atStart=dist(pos,l)*scale<.001,atEnd=dist(pos,r)*scale<.001;
  const edge=atStart?l:atEnd?r:pos;
  const mid=mix(edge,pin,.5),make=(label,group,pts)=>({...panel,label,group,nodes:pts.map(p=>({p}))});
  const pts=nodes.map(n=>n.p);
  const upper=make('Panel superior x2',panel.group,[...pts.slice(0,i+(atStart?0:1)),edge,mid,...pts.slice(pinIndex)]);
  const lower=make('Panel inferior x2','panel-inferior',[pin,mid,edge,...pts.slice(i+(atEnd?2:1),pinIndex)]);
  const before=validPart(panel),a=validPart(upper),b=validPart(lower);
  requireDrawing(Math.abs(a.area+b.area-before.area)*scale*scale<.001&&
   Math.abs(a.perimeter+b.perimeter-before.perimeter-2*dist(pin,edge))*scale<.001,
   'La continuación altera el contorno del panel.');
  const rear=copy(back),along=walkLength(nodes,3,i)+dist(l,edge);
  // Primero el índice mayor para que la inserción no desplace el otro inicio.
  markDistance(rear.nodes,33,8,-1,along,scale);
  markDistance(rear.nodes,16,8,1,along,scale);
  validPart(rear);
  return {upper,lower,rear,length:dist(pin,edge)*scale}
 }
 function frontGeometry(parts,[left,right,extend=false],scale,allowFrontOnly,allowNearby=false){
  requireDrawing([left,right].every(x=>Number.isFinite(x)&&x>=32&&x<=88),'Indicá dos alturas entre 32 y 88 % para este delantero.');
  const [front,,panel]=parts,ns=front.nodes;
  requireDrawing(ns.length===31&&panel.nodes.length===28&&!ns.some(n=>n.r),'No se reconoce el borde del delantero.');
  const old=validPart(front),y=p=>old.bounds.y+old.bounds.h*p/100;
  const zipper=ns[30].p,neck=ns[0].p;
  const fraction=(y(left)-neck[1])/(zipper[1]-neck[1]);
  requireDrawing(fraction>0&&fraction<1,'La altura elegida queda fuera del cierre.');
  const a=mix(neck,zipper,fraction),level=y(right);
  let k=13;
  while(k<29&&ns[k+1].p[1]<level)k++;
  requireDrawing(k<29&&ns.slice(14,30).every((n,i)=>n.p[1]>ns[i+13].p[1]),'La unión no admite un cruce único a esa altura.');
  const t=(level-ns[k].p[1])/(ns[k+1].p[1]-ns[k].p[1]);
  requireDrawing(t>=0&&t<=1,'El cruce queda fuera del panel.');
  // Si el extremo coincide con un vértice, compartirlo en lugar de duplicarlo.
  const b=mix(ns[k].p,ns[k+1].p,t);
  const atStart=dist(b,ns[k].p)*scale<.001,atEnd=dist(b,ns[k+1].p)*scale<.001;
  const end=atStart?ns[k].p:atEnd?ns[k+1].p:b;
  const mid=mix(a,end,.5),coords=ns.map(n=>n.p);
  const make=(label,group,pts)=>({...front,label,group,nodes:pts.map(p=>({p}))});
  const upper=make('Frente superior x2',front.group,[a,...coords.slice(0,k+(atStart?0:1)),end,mid]);
  const lower=make('Frente inferior x2','inferior',[a,mid,end,...coords.slice(k+(atEnd?2:1))]);
  // Con el cierre fijo, si A queda del lado exterior de esta arista, ningún
  // punto de su interior admite la diagonal. El vértice más próximo es la
  // mínima distancia posible por el borde, siempre que pase todas las pruebas.
  if(allowNearby&&!atStart&&!atEnd){
   const p=coords[k],q=coords[k+1];
   const side=(q[0]-p[0])*(a[1]-p[1])-(q[1]-p[1])*(a[0]-p[0]);
   const vertex=t<=.5?p:q,levelAtVertex=100*(vertex[1]-old.bounds.y)/old.bounds.h;
   if(side<0&&levelAtVertex>=32&&levelAtVertex<=88&&Math.abs(levelAtVertex-right)<=1&&
      [upper,lower].some(part=>reviewCrossing(reviewOutline(part.nodes).lines))){
    const trial=frontGeometry(parts,[left,levelAtVertex,extend],scale,allowFrontOnly);
    requireDrawing(dist(trial.end,vertex)*scale<.001,'No se recuperó la marca del panel.');
    trial.nearby={left,right,level:levelAtVertex,requested:b,along:dist(b,vertex)*scale,dy:(vertex[1]-b[1])*scale};
    return trial
   }
  }
  const top=validPart(upper),bottom=validPart(lower),length=dist(a,end);
  requireDrawing(Math.abs(top.area+bottom.area-old.area)*scale*scale<.001&&
   Math.abs(top.perimeter+bottom.perimeter-old.perimeter-2*length)*scale<.001,
   'El recorte altera el contorno original.');
  const neighbor=copy(panel);
  const along=walkLength(upper.nodes,14,upper.nodes.length-2);
  const pinIndex=markDistance(neighbor.nodes,0,16,-1,along,scale);
  validPart(neighbor);
  const pin=neighbor.nodes[pinIndex].p,offset=minus(pin,end);
  requireDrawing(pinIndex>12&&Math.abs(walkLength(neighbor.nodes,pinIndex,0)-along)*scale<.001,
   'No coincide la marca transferida al panel.');
  const baseline=Math.max(...parts.map(p=>{const bounds=box(points(p.nodes));return bounds.y+bounds.h}))+35/scale;
  const shift=baseline-bottom.bounds.y;
  const moved={...lower,nodes:lower.nodes.map(n=>({p:plus(n.p,[0,shift])}))};
  let extra=null,shapes=[upper,moved,parts[1],neighbor,...parts.slice(3)];
  if(extend)extra=dividePanel(neighbor,parts[1],pinIndex,(end[1]-a[1])/(end[0]-a[0]),scale);
  const alternative=extend&&!extra;
  requireDrawing(!alternative||allowFrontOnly,'La recta no llega al costado. Desactivá la continuación.');
  if(extra){
   const bounds=box(points(extra.lower.nodes)),dx=bottom.bounds.x+bottom.bounds.w+35/scale-bounds.x;
   const lateral={...extra.lower,nodes:extra.lower.nodes.map(n=>({p:plus(n.p,[dx,baseline-bounds.y])}))};
   shapes=[upper,moved,extra.rear,extra.upper,lateral,...parts.slice(3)]
  }
  const source={name:'Campera con recorte.dxf',text:drawDxf(shapes,scale)};
  checkAdsGuide(source.text,shapes,scale,'mm');
  const first=preparePattern(source),n=upper.nodes.length;
  // El puño agrandado puede quedar a la izquierda del origen. Guardar en
  // las coordenadas normalizadas del lector para reconocer los pares al abrir.
  source.text=drawDxf(first.parts,first.scale);
  const model=preparePattern(source);
  checkAdsGuide(source.text,model.parts,model.scale,'mm');
  requireDrawing(model.parts.length===shapes.length&&model.scale>0,'No se recuperaron todas las piezas.');
  model.parts.forEach(validPart);
  const walks=[{name:model.parts[0].name,start:n-2,via:n-1,end:0,backward:true},
   {name:model.parts[1].name,start:0,via:1,end:2}];
  const lengths=walks.map((w,i)=>walkLength(model.parts[i].nodes,w.start,w.end)*model.scale);
  requireDrawing(lengths.every(l=>Math.abs(l-length*scale)<.001),'La copia no conserva el borde compartido.');
  const raw=shapes.map((p,i)=>i===1?lower:extra&&i===4?extra.lower:p);
  return {model,walks,raw,upper,lower,a,end,extra,alternative,offset,length,count:shapes.length,levels:[left,right,!!extra]}
 }
 function divide(parts,levels,allowFrontOnly,allowNearby=false){
  const geometry=frontGeometry(parts,levels,mm,allowFrontOnly,allowNearby);
  const {model,walks,raw,upper,lower,a,end,extra,alternative,offset,length,nearby}=geometry;
  const source=model.source;
  let saved,transfer;
  if(pattern.sleeve?.whole){
   ({saved,transfer}=sleeveCut.combine(model,pattern.sleeve.data.request,geometry))
  }else{
   saved={format:'HilvanDXF1',source,layer:parts[0].layer,mm:model.scale,ops:{},photo:'',walks};
   transfer=transferJacketBook(saved,model,!!extra,parts,raw)
  }
  const count=geometry.count+(pattern.sleeve?.whole?1:0);
  const continuation=extra?' · panel '+collarNumber(extra.length)+' mm. Se marcaron los dos costados de la espalda.':' · cruce marcado en el panel.';
  return {saved,upper,lower,a,end,extra,alternative,offset,count,...(nearby?{nearby}:{}),note:pattern.parts.length+' → '+count+' piezas · delantero '+collarNumber(length*mm)+' mm'+continuation+'\nAbrí o descargá la copia editable. Conservá el original con su foto y sus barras. Sin márgenes. No usar para corte.'+(transfer?'\n'+transfer:'')}
 }
 // Ampliar la zona del panel. A escala de la prenda ambas marcas se superponen.
 function cornerDetail(plan){
  const {nearby:{requested},end,a}=plan.split,span=dist(requested,end);
  const center=mix(requested,end,.5);
  const point=p=>[64+(p[0]-center[0])*52/span,50+(p[1]-center[1])*52/span].join(',');
  const edge=plan.parts[0].nodes.slice(13,30).map(n=>point(n.p)).join(' ');
  return '<svg viewBox="0 0 128 100" role="img" aria-label="Detalle ampliado de la marca pedida y la propuesta">'+
   '<polyline points="'+edge+'" stroke="var(--edge)" stroke-width="2" fill="none"/>'+
   [[requested,'var(--previous)','5 4'],[end,'var(--proposal)','none']].map(([p,color,dash])=>
    '<polyline points="'+point(a)+' '+point(p)+'" stroke="'+color+'" stroke-dasharray="'+dash+'" stroke-width="2.5"/>'+
    '<circle transform="translate('+point(p)+')" r="5" fill="'+color+'" stroke="var(--pin)"/>').join('')+'</svg>'
 }
 function diagram(plan){
  const f=plan.parts[0],old=patternShapes(ops)[0],cut=plan.split;
  const bounds=p=>box(p.nodes.map(n=>n.p)),h=Math.max(bounds(f).h,bounds(old).h);
  function shape(p,ref,x,y,color,offset=[0,0]){
   const b=bounds(ref),s=196/h;
   const vertices=p.nodes.map(n=>[x+(n.p[0]-offset[0]-b.x-b.w/2)*s,12+y+(n.p[1]-offset[1]-b.y)*s].join(',')).join(' ');
   return '<polygon points="'+vertices+'" fill="'+color+'" stroke="var(--edge)" stroke-width="1.4"/>'
  }
  const oldPanel=patternShapes(ops)[2],oldOffset=minus(oldPanel.nodes[0].p,old.nodes[13].p);
  const panel=cut?.extra?shape(cut.extra.upper,f,330,0,'var(--selected-piece)',cut.offset)+shape(cut.extra.lower,f,330,10,'var(--ok-bg)',cut.offset):
   shape(plan.parts[2],f,330,0,'var(--piece)',minus(plan.parts[2].nodes[0].p,f.nodes[13].p));
  let route='';
  if(deskB&&cut){
   const b=bounds(f),s=196/h;
   const stops=[cut.a,cut.end];
   if(cut.extra)stops.push(minus(cut.extra.lower.nodes[2].p,cut.offset));
   const line=stops.map(([x,y])=>[330+(x-b.x-b.w/2)*s,12+(y-b.y)*s]);
   route='<polyline class="cutLine" fill="none" stroke="var(--accent)" stroke-width="2.5" points="'+line.map(p=>p.join(',')).join(' ')+'"/>'+
    line.map(([x,y],i)=>{
     const dx=i===0?-11:i===2?12:0,dy=i===1?-15:13;
     return '<circle cx="'+x+'" cy="'+y+'" r="3" fill="var(--accent)"/>'+
      '<text x="'+(x+dx)+'" y="'+(y+dy+5)+'" fill="var(--ink)" stroke="var(--paper)" stroke-width="3" paint-order="stroke" text-anchor="middle" font-weight="700" font-size="16">'+(i+1)+'</text>'
    }).join('')
  }
  return '<svg viewBox="0 0 440 248" role="img" aria-label="Delantero actual y propuesta">'+
   shape(old,old,110,0,'var(--piece)')+shape(oldPanel,old,110,0,'var(--piece)',oldOffset)+panel+
   (cut?shape(cut.upper,f,330,0,'var(--selected-piece)')+shape(cut.lower,f,330,10,'var(--ok-bg)'):shape(f,f,330,0,'var(--selected-piece)'))+
   route+'<g fill="var(--ink)" font-size="14" text-anchor="middle"><text x="110" y="240">Delantero actual</text><text x="330" y="240">'+
   (cut?'Recorte propuesto':'Delantero propuesto')+'</text></g></svg>'
 }
 function open(){
  const panel=$('jacketReview'),apply=$('jacketApply'),save=$('jacketSave'),result=$('jacketResult'),create=$('jacketOpen');
  const second=!!pattern?.sleeve?.whole;
  panel.hidden=!eligible()&&!second;panel.open=false;
  const source=pattern,photo=currentPhoto,entry=readings.get(pattern);
  const cut=$('jacketCut'),left=$('jacketLeft'),right=$('jacketRight'),extend=$('jacketExtend');
  const choice=$('jacketChoice'),accept=$('jacketConfirm'),skip=$('jacketSkip');
  const route=$('jacketPath'),manual=$('jacketManual');
  let generation=0;
  const clearPreview=(message='')=>{
   cutGuide.clear('jacketReview');
   generation++;
   route.hidden=true;route.textContent='';$('jacketStudy').scrollTop=0;
   $('jacketAlternative').hidden=true;
   $('jacketDetail').hidden=true;$('jacketZoom').innerHTML='';
   $('jacketPhotoHint').hidden=true;
   $('jacketConsent').textContent='Sí, quiero este recorte en la copia';
   choice.hidden=$('jacketReference').hidden=true;
   $('jacketImage').replaceChildren();$('jacketToggle').onclick=skip.onclick=accept.onchange=null;
   accept.checked=save.disabled=false;
   create.disabled=false;create.hidden=apply.hidden=save.hidden=true;create.onclick=apply.onclick=save.onclick=null;
   result.textContent=message;$('jacketDrawing').innerHTML='';
   $('jacketLevels').hidden=!cut.checked
  };
  save.textContent=deskB?'Descargar sin foto':'Descargar copia con recorte';
  extend.checked=cut.checked=false;left.value=right.value='';clearPreview();
  if(panel.hidden)return;
  const query=entry&&entry.photo===photo?entry.query:null;
  let detected=null,byHand=false;
  $('jacketDetect').hidden=!photo||deskB&&second;
  manual.hidden=$('jacketPrint').hidden=$('jacketUnsure').hidden=!deskB;
  $('jacketSource').textContent=(query?'Se usará la lectura de la foto para ajustar la forma. ':
   photo?'Buscá una línea sobre la foto frontal para estimar la forma y el recorte. ':'Sin foto se puede comprobar la unión curva del panel. ')+
   'La corrección empareja puntos interiores retocados de un solo lado.';
  if(second)$('jacketSource').textContent='La manga ya está dividida. Elegí las alturas del delantero para conservar ambos recortes en la copia.';
  const signature=()=>JSON.stringify([materialRevision,mm,pattern?.scale,deskLayer(),ops,walks,walkBook,pattern?.multiWalks,
   params.tuning,params.collarGoals,cut.checked,left.value,right.value,extend.checked]);
  manual.onclick=()=>{
   detected=null;byHand=true;cut.checked=true;
   clearPreview('Entrada manual · comprobá las dos alturas y la continuación. Sin ajuste por foto.');
   $('jacketSource').textContent='Alturas desde arriba del delantero, sin la banda. El panel sólo se divide si elegís continuar y la recta llega al costado.';
   left.focus()
  };
  $('jacketPrint').onclick=()=>clearPreview('Delantero entero · posible estampa. La copia sigue intacta.');
  $('jacketUnsure').onclick=()=>clearPreview('Decisión pendiente · no se divide el delantero. Verificá la construcción en la prenda.');
  function preview(demo){
   clearPreview();
   showCutStudy('jacketReview');
   try{
    const selected=demo?sample():byHand?null:detected?.query||query;
    const levels=cut.checked?[left.value,right.value].map(v=>Number(v.trim().replace(',','.'))):null;
    if(levels)levels.push(extend.checked);
    const plan=proposal(selected,levels,{allowFrontOnly:true,allowNearby:true}),state=signature(),version=generation;
    const valid=()=>{
     if(version!==generation||$('reviewDialog').open===false||$('jacketPreview').onclick!==calculate)return false;
     if(source===pattern&&photo===currentPhoto&&state===signature())return true;
     clearPreview('Cambió la copia. Calculá de nuevo la propuesta.');return false
    };
    $('jacketDrawing').innerHTML=diagram(plan);
    result.textContent=(demo?'Ejemplo ficticio · sin usar tu foto.\n':detected?
     (plan.split?'Compará la línea amarilla con la foto antes de descargar.':'Solo forma · se conservan las ocho piezas.')+'\n':'')+plan.message;
    if(plan.changed){
     apply.hidden=false;
     apply.onclick=()=>{
      if(!valid())return;
      remember(lastSnap());ops=plan.edits;params.tuning=plan.tuning;
      pattern.pieceMode=false;mode='both';mark=[];walkStart=null;lastChange=null;
      $('reviewDialog').close();compareProject();draw();fitAll();
      $('status').textContent='Corrección aplicada. Deshacé con Ctrl + Z. El recorte se descarga por separado.'
     }
    }
    if(plan.split){
     const {alternative,nearby,extra,count}=plan.split,needsChoice=deskB||alternative||nearby||!!detected;
     if(!deskB)result.textContent+='\n'+splitPhotoNotice(plan.split.saved.format);
     if(deskB){
      const {a,end,offset}=plan.split;
      const runs=[{part:plan.parts[0],coords:[a,end],start:1}];
      if(extra)runs.push({part:plan.parts[2],coords:[plus(end,offset),extra.lower.nodes[2].p],start:2});
      cutGuide.show('jacketReview',runs);
      const origin=demo?'Ejemplo ficticio':detected?'Guía visual':byHand?'Entrada manual':query?'Alturas con lectura de forma':'Alturas del molde';
      route.textContent='Vista previa · '+origin+'\n1 Cierre '+collarNumber(levels[0])+' % → 2 Panel '+collarNumber(nearby?.level??levels[1])+' %'+
       (extra?' → 3 Costado. Continúa por el panel.':' · Termina en la unión. El panel queda entero.')+
       '\nLa espalda queda entera. '+count+' dibujos en la copia.'+
       '\n'+splitPhotoNotice(plan.split.saved.format);
      route.hidden=false;
      $('jacketConsent').textContent='Quiero dos paños en el delantero'+(extra?' y dividir el panel.':'.')
     }
     if(nearby){
      $('jacketZoom').innerHTML=cornerDetail(plan);
      $('jacketDetail').hidden=false
     }
     if(alternative||nearby){
      $('jacketAlternative').hidden=false;
      $('jacketAltTitle').textContent=nearby?'Diagonal cercana · '+count+' piezas':'Alternativa de '+count+' piezas · Solo el delantero';
      $('jacketAltText').textContent=nearby?
       'La línea pedida cruza el borde del delantero. El cierre queda en '+collarNumber(nearby.left)+' %. Panel de '+
       collarNumber(nearby.right)+' % a '+collarNumber(nearby.level)+' % · '+collarNumber(nearby.along)+' mm por el borde ('+
       collarNumber(Math.abs(nearby.dy))+' mm hacia '+(nearby.dy>0?'abajo':'arriba')+'). '+
       (extra?'La línea continúa por el panel.':'El panel y la espalda quedan enteros.'):
       'La recta no llega al costado. La propuesta mantiene las dos alturas y termina en la unión con el panel. El panel y la espalda quedan enteros.';
      $('jacketConsent').textContent=nearby?'Sí, usar la diagonal ajustada en la copia':'Sí, dividir solo el delantero en la copia de '+count+' piezas'
     }
     if(detected)showReference(detected,[levels[0],nearby?.level??levels[1],!!extra]);
     if(needsChoice){
      $('jacketPhotoHint').hidden=!detected&&!deskB;
      choice.hidden=false;create.disabled=save.disabled=true;
      accept.onchange=()=>{create.disabled=save.disabled=!accept.checked};
      skip.onclick=()=>{
       if(!valid())return;
       cut.checked=extend.checked=false;
       preview(false)
      }
     }
     create.hidden=save.hidden=false;
     create.textContent=deskB?'Abrir sin foto · '+count+' dibujos':'Abrir copia de '+count+' piezas';
     create.onclick=()=>{
      if(!valid()||needsChoice&&!accept.checked)return;
      const next=plan.split.saved,prior=before.slice(-59),previous=copy(saveState()),priorClean=cleanState,livePhoto=currentPhoto;
      try{
       if(!openPattern(next.source,next.layer,next,'',true))return;
       before=[...prior,{sleeveTransition:previous,livePhoto}];
       cleanState=priorClean;markEdited();draw();fitAll();$('reviewDialog').close();
       $('status').textContent=deskB?'Copia sin foto · '+scene.length+' dibujos. Deshacer vuelve a la edición anterior.':
        'Copia abierta con '+scene.length+' piezas. Guardá el proyecto o usá Deshacer para volver al original.'
      }catch(e){clearPreview(e.message)}
     };
     if(!deskB)create.scrollIntoView?.({block:'nearest'});
     save.onclick=()=>{
      if(!valid()||needsChoice&&!accept.checked)return;
      download(JSON.stringify(plan.split.saved),'application/json','Campera-recorte.json');
      result.textContent='Abrí Campera-recorte.json desde Archivo → Abrir molde o edición. La mesa actual se conserva.'
     }
    }
   }catch(e){clearPreview(e.message);result.scrollIntoView?.({block:'nearest'})}
  }
  for(const field of [left,right,cut,extend])field.oninput=()=>clearPreview();
  const calculate=()=>preview(false);
  $('jacketPreview').onclick=calculate;
  $('jacketDetect').onclick=()=>{
   detected=null;byHand=false;clearPreview();
   if(deskB)$('jacketSource').textContent='La detección busca una transición de color en la foto frontal. No identifica costuras ni zonas ocultas.';
   try{
    requireDrawing(!deskB||!(photoScan?.worn||photoScan?.uncertain),'Vista incierta. No se propone una línea. Usá las alturas manuales si conocés el recorrido.');
    const scan=scanReference();
    detected=scan;cut.checked=true;extend.checked=scan.extend;
    left.value=String(scan.levels[0]);right.value=String(scan.levels[1]);preview(false)
   }catch(e){clearPreview(e.message)}
  };
  $('jacketDemo').onclick=()=>{
   detected=null;byHand=deskB;cut.checked=extend.checked=true;left.value='45';right.value='57';preview(true)
  }
 }
 // Reconstruir los pares sobre la fuente inalterada de la copia dividida.
 // Los índices de la espalda cambian si se insertaron cruces en los costados.
 function cutPairs(model){
  if(model?.source.name!=='Campera con recorte.dxf'||model.ads)return null;
  const parts=model.parts,extended=parts.length===10;
  const labels=['Frente superior x2','Frente inferior x2','Espalda',
   ...(extended?['Panel superior x2','Panel inferior x2']:['Panel lateral delant']),
   'Manga raglán x2','Cuello alto','Banda de cintura','Puño x2','Tapacierre'];
  if(!model.scale||model.units!=='mm'||parts.length!==labels.length||
     parts.some((p,i)=>p.label!==labels[i]||!p.closed||p.layer!=='1')||
     parts.reduce((n,p)=>n+p.nodes.length,0)>190)return [];
  const [f,g,back,panel,side]=parts,sleeve=parts[extended?5:4];
  const n=f.nodes.length,m=g.nodes.length,r=back.nodes.length;
  const upper=n-16,lower=m-4;
  if(![16,17].includes(upper+lower)||upper<1||lower<1||![49,50,51].includes(r)||
    sleeve.nodes.length!==20||parts.slice(-4).some(p=>p.nodes.length!==4)||
    model.source.text!==drawDxf(parts,model.scale))return [];
  const pairs=[];
  function span(part,start,end){
   if(!part.nodes[start]||!part.nodes[end]||start===end)throw Error('Extremo sin correspondencia');
   return {part,start,end}
  }
  function add(title,a,b,reverse=true,cut=false){
   const A=[a].flat(),B=[b].flat();
   const lengths=list=>list.flatMap(({part,start,end})=>Array.from({length:walkSteps(part.nodes,start,end)},
    (_,j)=>lengthOf(part.nodes,(start+j)%part.nodes.length)));
   const left=lengths(A),right=lengths(B);
   if(reverse)right.reverse();
   if(cut&&(left.length!==right.length||left.some((v,i)=>!v||Math.abs(v-right[i])*model.scale>.001)))
    throw Error('No coinciden los segmentos de la copia');
   const sum=values=>values.reduce((s,x)=>s+x,0),base=sum(left)-sum(right);
   if(!Number.isFinite(base)||Math.abs(base)*model.scale>(cut ? .001 : .003))throw Error('No coincide el largo compartido');
   pairs.push({title,A,B,base,equal:true,generated:true,cut})
  }
  // Las piezas ajustadas pueden tener una cantidad distinta de vértices
  // hasta la marca. Recuperar únicamente extremos con largo inequívoco.
  function locate(part,start,step,target,limit){
   const ns=part.nodes;
   let sum=0;
   for(let k=1;k<=limit;k++){
    const index=(start+step*k+ns.length)%ns.length;
    sum+=lengthOf(ns,step===1?(index-1+ns.length)%ns.length:index);
    if(Math.abs(sum-target)*model.scale<.003)return k
   }
   throw Error('No se pudo reconocer el extremo de la unión.')
  }
  try{
   const pin=panel.nodes.length-locate(panel,0,-1,walkLength(f.nodes,14,n-2),16);
   const hem=extended?side.nodes.length-locate(side,0,-1,walkLength(g.nodes,2,m-2),16):12;
   const split=pin-2;
   if(extended){
    if(split<=3||split>11||hem<4||hem>11)return [];
   }else if(pin<=12||![28,29].includes(panel.nodes.length)||r!==49)return [];
   add('Recorte nuevo · delantero',span(f,n-2,0),span(g,0,2),true,true);
   add('Panel y delantero · arriba',span(f,14,n-2),span(panel,pin,0));
   add('Panel y delantero · abajo',span(g,2,m-2),extended?span(side,hem,0):span(panel,12,pin));
   if(extended)add('Recorte nuevo · panel',span(panel,split,pin),span(side,0,2),true,true);
   let total=0;
   for(const flip of [false,true]){
    const tag=flip?' · lado 2':' · lado 1';
    const rear=(i,j)=>flip?span(back,r-j,r-i):span(back,i,j);
    if(extended){
     const start=flip?r-16:16,step=flip?-1:1;
     const topLength=walkLength(panel.nodes,3,split);
     const corner=16+locate(back,start,step,topLength,8);
     const bottom=16+locate(back,start,step,topLength+walkLength(side.nodes,2,hem-1),9);
     if(bottom<24||corner>=bottom)return [];
     total+=bottom;
     add('Costado superior'+tag,span(panel,3,split),rear(16,corner),flip);
     add('Costado inferior'+tag,span(side,2,hem-1),rear(corner,bottom),flip)
    }else add('Costado con panel'+tag,span(panel,3,11),rear(16,24),flip);
    add('Raglán trasero'+tag,span(sleeve,11,19),rear(8,16),!flip)
   }
   if(extended&&total!==r-1)return [];
   add('Raglán delantero',span(sleeve,0,8),[span(f,9,14),span(panel,0,3)],false);
   add('Cierre de manga',span(sleeve,8,9),span(sleeve,10,11));
   return pairs
  }catch{return []}
 }
 return {eligible,rememberReading,sample,proposal,detectLine,open,cutPairs,jacketShape,frontGeometry,frontParts}
})();
