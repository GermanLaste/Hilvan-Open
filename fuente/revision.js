// Revisión local de la edición. Los objetivos de cuello requieren confirmación.
let reviewCriteria=null;
function reviewDefaults(){
 return {base:'',expected:'',margin:'',details:'',pair:'',photo:'',part:'',axis:'w',goal:'',limit:''}
}
function referenceDetails(query){
 if(!currentPhoto)return;
 photoPieceControls();
 if(pattern?.shape.garment?.collarParts)jacketPilot.rememberReading(query);
 reviewCriteria=reviewDefaults();
 reviewCriteria.photo=currentPhoto;
 reviewCriteria.panels=query?.panels||null;
 reviewCriteria.evidence=(query?.evidence||[]).map(({name,origin})=>({name,origin}));
 reviewCriteria.details=(query?.tags||[]).join(', ')
}
// La presencia de una pieza en la base no demuestra que se vea en la foto.
function reviewAssembly(criteria,parts){
 const section=$('assemblyReview'),list=$('assemblyList');
 list.replaceChildren();section.open=false;
 section.hidden=!currentPhoto||!pattern||parts.length>80;
 if(section.hidden)return;
 const pairs=seamFit.options().filter(p=>!p.A[0].manual);
 const decisions=(criteria.decisions??={});
 const source=pattern,photo=currentPhoto;
 const draw=(id,text,origin,links,part=null)=>{
  const row=document.createElement('div'),label=document.createElement('label');
  const note=document.createElement('small'),input=document.createElement('input'),choice=document.createElement('select');
  const state=(decisions[id]??={name:text,status:'Pendiente'});
  label.textContent=origin;input.value=state.name;input.maxLength=80;
  input.oninput=()=>{state.name=input.value};
  label.append(input);choice.setAttribute('aria-label','Estado de '+text);
  for(const status of ['Pendiente','Confirmar','Descartar']){
   const option=document.createElement('option');option.value=option.textContent=status;choice.append(option)
  }
  choice.value=state.status;choice.onchange=()=>{state.status=choice.value};
  note.textContent=links.length?'Uniones de la base · '+links.join(', '):'';
  row.append(label,choice);
  if(part){
   const compare=document.createElement('button'),link=document.createElement('button');
   compare.type=link.type='button';
   const valid=()=>!drag&&pattern===source&&currentPhoto===photo&&currentShapes().some(p=>p.name===part.name);
   const refresh=()=>{
    compare.textContent=state.frame?'Ver zona vinculada':'Ver sobre foto';
    link.hidden=!state.frame&&!referenceMarks.frameCopy();
    link.textContent=state.frame?'Desvincular zona':'Vincular zona actual';
    link.setAttribute('aria-label',link.textContent+' · '+text)
   };
   refresh();
   link.onclick=()=>{
    if(!valid()){note.textContent='La referencia cambió. Volvé a abrir la revisión.';return}
    state.frame=state.frame?null:referenceMarks.frameCopy();refresh()
   };
   compare.setAttribute('aria-label','Ver '+text+' sobre la foto');
   compare.onclick=()=>{
    if(!valid()){
     note.textContent='La referencia cambió. Volvé a abrir la revisión.';return
    }
    $('reviewDialog').close();seamFit.dismiss();
    selectPart(part.name);referenceMarks.restoreFrame(state.frame);referenceMarks.comparePiece()
   };
   row.append(compare);row.append(link)
  }
  row.append(note);list.append(row)
 };
 for(const {name,origin} of criteria.evidence||[]){
  draw('tag/'+name,name,origin==='descripción'?'Probable por descripción':origin==='corrección local'?'Corregido por vos':'Según la lectura',[])
 }
 for(const part of parts){
  const links=pairs.filter(p=>[...p.A,...p.B].some(e=>e.part.name===part.name)).map(p=>p.title);
  draw('piece/'+part.name+'/'+part.label,part.label||part.name,'Hipótesis de la base',links,part)
 }
}
function reviewOutline(nodes){
 // Mantener la identidad de los tramos para ubicar el primer problema en la mesa.
 const lines=[],samples=[];
 let empty=-1,perimeter=0,twiceArea=0;
 for(let i=0;i<nodes.length;i++){
  const path=poly(nodes,i);
  samples.push(...path);
  path.push(next(nodes,i).p);
  const len=lengthOf(nodes,i);
  perimeter+=len;
  if(len<1e-8&&empty<0)empty=i;
  for(let j=1;j<path.length;j++){
   const a=path[j-1],b=path[j];
   if(dist(a,b)<1e-10)continue;
   twiceArea+=a[0]*b[1]-b[0]*a[1];
   lines.push({a,b,i,k:lines.length,x:Math.min(a[0],b[0]),end:Math.max(a[0],b[0]),y:Math.min(a[1],b[1]),top:Math.max(a[1],b[1])})
  }
 }
 const bounds=box(samples);
 return {lines,bounds,perimeter,empty,area:Math.abs(twiceArea)/2,direction:Math.sign(twiceArea)}
}
// La identidad de una arista se interpreta dentro de la misma pieza y fuente.
// Una inserción divide su intervalo sin renumerar las aristas posteriores.
function edgeIntervals(count,operations){
 const edges=Array.from({length:count},(_,edge)=>({edge,from:0,to:1}));
 for(const [kind,i,t] of operations){
  if(kind!=='cut')continue;
  const e=edges[i];
  if(!e||!(t>0&&t<1))return null;
  const mid=e.from+t*(e.to-e.from);
  if(!(mid>e.from&&mid<e.to))return null;
  edges.splice(i,1,{...e,to:mid},{...e,from:mid})
 }
 return edges
}
function reviewGeometry(nodes,scale){
 const info=reviewOutline(nodes);
 const cross=reviewCrossing(info.lines)||reviewCurveContact(nodes,scale);
 return {info,cross}
}
function reviewCrossing(lines){
 const side=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
 const ordered=lines.slice().sort((a,b)=>a.x-b.x);
 let remaining=500000;
 for(let i=0;i<ordered.length;i++){
  const s=ordered[i],{a,b}=s;
  for(let j=i+1;j<ordered.length&&ordered[j].x<=s.end;j++){
   if(--remaining<0)return {partial:true};
   const t=ordered[j],{a:c,b:d}=t;
   if(s.top<t.y||s.y>t.top)continue;
   const gap=Math.abs(s.k-t.k);
   if(gap===1||gap===lines.length-1){
    // El extremo común es válido, salvo que el borde vuelva sobre sí mismo.
    if(side(a,b,c)!==0||side(a,b,d)!==0||(b[0]-a[0])*(d[0]-c[0])+(b[1]-a[1])*(d[1]-c[1])>=0)continue
   }else if(side(a,b,c)*side(a,b,d)>0||side(c,d,a)*side(c,d,b)>0)continue;
   return {i:s.i,j:t.i}
  }
 }
 return null
}
// La envolvente de los controles contiene todo el arco. Si dos envolventes
// siguen tocándose al subdividir, el muestreo visible no alcanza para certificar.
function reviewCurveContact(nodes,scale,guide=null){
 if(!nodes.some(n=>n.r))return null;
 const tolerance=.001/(scale||1);
 const segment=(p,i)=>({path:p,bounds:box(p),i});
 const edges=nodes.map((a,i)=>{
  const b=next(nodes,i);
  return segment(a.r?[a.p,a.r,b.l,b.p]:[a.p,b.p],i)
 }).sort((a,b)=>a.bounds.x-b.bounds.x);
 const overlap=(a,b)=>a.x<=b.x+b.w&&b.x<=a.x+a.w&&a.y<=b.y+b.h&&b.y<=a.y+a.h;
 const size=p=>Math.max(p.bounds.w,p.bounds.h);
 let budget=30000;
 function possible(a,b,depth=0){
  if(!overlap(a.bounds,b.bounds))return false;
  if(--budget<0||depth===42||Math.max(size(a),size(b))<=tolerance)return true;
  if(size(b)>size(a))return possible(b,a,depth);
  const halves=a.path.length===4?flatJoin.halve(a.path,.5):[[a.path[0],mix(...a.path,.5)],[mix(...a.path,.5),a.path[1]]];
  return halves.some(path=>possible(segment(path,a.i),b,depth+1))
 }
 if(guide){
  const line=segment(guide,-1);
  for(const edge of edges)if(edge.path.length===4&&possible(edge,line))return {i:edge.i,j:-1,uncertain:true};
  return null
 }
 for(const [i,a] of edges.entries())for(let j=i+1;j<edges.length&&edges[j].bounds.x<=a.bounds.x+a.bounds.w;j++){
  const b=edges[j],gap=Math.abs(a.i-b.i);
  if(gap===1||gap===nodes.length-1||a.path.length===2&&b.path.length===2)continue;
  if(possible(a,b))return {i:a.i,j:b.i,uncertain:true};
 }
 return null
}
// Exigir correspondencia de vértices y tiradores en la base. Un molde de media
// prenda o una manga asimétrica no impone una simetría por el nombre.
function reviewMirror(nodes,axis){return mirrorStart(nodes,axis)>=0}
function mirrorStart(nodes,axis){
 const coords=nodes.map(n=>n.p[axis]),sum=Math.min(...coords)+Math.max(...coords);
 // El DXF de catálogo se escribe con cuatro decimales.
 const b=box(nodes.map(n=>n.p)),epsilon=Math.max(1e-6,Math.max(b.w,b.h)*1e-6);
 const matches=(a,b)=>!a||!b?!a&&!b:
  Math.abs(a[axis]+b[axis]-sum)<epsilon&&Math.abs(a[1-axis]-b[1-axis])<epsilon;
 const n=nodes.length;
 let candidates=0;
 for(let start=0;start<n;start++){
  if(!matches(nodes[0].p,nodes[start].p))continue;
  if(++candidates>8)return -1;
  if(nodes.every((u,i)=>{
   const v=nodes[(start-i+n)%n];
   return matches(u.p,v.p)&&matches(u.r,v.l)&&matches(u.l,v.r)
  }))return start
 }
 return -1
}
function reviewChanged(a,b){
 if(a.length!==b.length)return true;
 const dx=a[0].p[0]-b[0].p[0],dy=a[0].p[1]-b[0].p[1];
 return a.some((n,i)=>['p','l','r'].some(key=>{
  const p=n[key],q=b[i][key];
  return p&&q?Math.abs(p[0]-q[0]-dx)>1e-7||Math.abs(p[1]-q[1]-dy)>1e-7:!!p!==!!q
 }))
}
function reviewValue(text,signed=false){
 if(!text.trim())return null;
 const value=Number(text.trim().replace(',','.'));
 if(!/^-?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(text.trim())||!Number.isFinite(value)||(!signed&&value<0))
  throw Error('Indicá un número válido. Las tolerancias deben ser cero o positivas.');
 return value
}
function guideContainment(nodes,border,a,b,factor){
 const segment=[a,mix(a,b,.5),b];
 const inside=accessoryFits(segment,border);
 if(inside===null)return 'pending';
 if(!inside||accessoryDistance(segment,border)*factor<=.001)return 'outside';
 return reviewCurveContact(nodes,factor,[a,b])?'uncertain':'inside'
}
function reviewGuides(shapes,factor,push){
 const owners=new Map(),borders=new Map();
 for(const part of shapes)if(part.closed)owners.set(part.group,owners.has(part.group)?null:part);
 let pending=0,budget=2000000;
 for(const line of shapes){
  if(line.closed)continue;
  const owner=owners.get(line.group);
  if(!owner||!factor||line.nodes.length<2||!['DOBLEZ','PINZA','COSTURA_INTERNA'].includes(line.layer)){
   pending++;continue
  }
  const {nodes,name}=owner;
  const size=nodes.reduce((n,p)=>n+(p.r?128:1),0);
  const count=line.nodes.length-1;
  if(size>160000||size*count>budget){pending++;continue}
  budget-=size*count;
  if(!borders.has(owner))borders.set(owner,nodes.flatMap((_,i)=>poly(nodes,i,128)));
  // La guía es una polilínea abierta. No cerrar una pinza uniendo sus patas.
  let result='inside',i=0;
  for(;i<count;i++){
   const a=line.nodes[i].p,b=line.nodes[i+1].p;
   result=dist(a,b)*factor<.001?'empty':guideContainment(nodes,borders.get(owner),a,b,factor);
   if(result!=='inside')break
  }
  if(result==='pending'){pending++;continue}
  const fits=result==='inside';
  const detail=fits?(count>1?' · '+count+' tramos':''):' · Tramo '+(i+1)+' de '+count;
  push(fits?'info':'warn','Guía interior · '+line.layer.replace('_',' ')+' · '+name+detail,
   fits?'La línea queda dentro de la pieza. Revisá su función y posición.':
   result==='empty'?'Dos puntos consecutivos están juntos. Revisá la longitud del tramo.':
   result==='uncertain'?'La guía puede tocar una curva. Revisá el contorno.':
   'Revisá los extremos y el recorrido de la guía. Puede quedar fuera de la pieza o tocar el borde.',{name})
 }
 if(pending)push('pending','Trazos abiertos',pending+' fuera del control de contornos cerrados. Pueden ser guías internas.')
}
// Las comparaciones y los criterios de sesión siguen expresados en milímetros.
// Desplazar la coma como texto evita redondear una tolerancia al reabrirla.
function reviewDecimal(text,toCm){
 const match=/^(-?)(\d*)(?:[.,](\d*))?$/.exec(text.trim());
 if(!match||!match[2]&&!match[3])return text;
 const [,sign,whole,fraction='']=match;
 const digits=whole+fraction,point=whole.length+(toCm?-1:1);
 const left=digits.padEnd(point,'0').slice(0,Math.max(0,point)).replace(/^0+/,'')||'0';
 const right=('0'.repeat(Math.max(0,-point))+digits.slice(Math.max(0,point))).replace(/0+$/,'');
 return sign+left+(right?','+right:'')
}
function reviewPattern(criteria,displayUnit='mm'){
 const physical=!!dxfScale(),factor=dxfScale()||1,unitName=physical?displayUnit:'u';
 const allowed=physical?reviewValue(criteria.base):null;
 const target=physical?reviewValue(criteria.expected,true):null,margin=physical?reviewValue(criteria.margin):null;
 const goal=physical?reviewValue(criteria.goal):null,limit=physical?reviewValue(criteria.limit):null;
 if(goal===0||goal===null&&limit!==null)throw Error('Indicá una medida de ficha mayor que cero en '+unitName+'.');
 const rows=[],push=(level,title,body,action)=>rows.push({level,title,body,action});
 const fmt=n=>String(+n.toFixed(3)).replace('.',',');
 const length=n=>unitName==='cm'?reviewDecimal(fmt(n),true):fmt(n);
 const labeled=n=>length(n)+' '+unitName;
 const measure=n=>labeled(n*factor);
 const delta=n=>(n*factor>=.0005?'+':'')+measure(n);
 const actual=currentShapes(),original=currentShapes(true);
 const references=traceAdvice.sources(actual);
 for(const placement of params.placements||[]){
  const result=accessoryOutline(placement,actual);
  if(result?.warning)push('warn','Ubicación · '+result.label,result.warning,{name:placement.target})
 }
 const byName=new Map(original.map(p=>[p.name,p]));
 const linked=pattern?.shape.linked;
 if(linked&&params.tuning[linked.rule.key]){
  for(const {a,b,difference,ratio,title} of linked.inspect(actual).checks){
  const visible=Number.isFinite(difference);
  const warn=visible&&Math.abs(difference*factor)>.01;
  push(!visible?'pending':warn?'warn':'info','Ajuste conjunto · '+title,
   visible?(linked.rule.proportional?'Referencia proporcional de pechera ':'Recorrido de referencia ')+measure(a)+' · Pieza que se une '+measure(b)+
    '\nProporción de la base '+fmt(ratio*100)+' % · Diferencia respecto de esa proporción '+delta(difference)+
    '. Revisá los márgenes y la confección.':'Faltan bordes de la base para comprobar la unión.');
  }
 }
 const label=p=>p.label&&p.label!==p.name?p.label+' · '+p.name:p.name;
 let complete=0,changed=0,symmetric=0,symmetryLost=0;
 if(!physical)push('pending','Falta confirmar la escala','Las diferencias se muestran en unidades de dibujo (u). En Medir, usá una distancia conocida y comprobá otra.',{tool:'measure'});
 else if(sharedAdsScale())push('pending','Escala compartida del lote','Comprobá una distancia de esta copia antes de usar las medidas.',{tool:'measure'});
 for(const part of actual){
  const {name,nodes}=part,base=byName.get(name),title=label(part),action={name};
  const {info,cross}=reviewGeometry(nodes,physical?factor:0);
  if(goal!==null&&name===criteria.part){
   const axis=criteria.axis,caption={w:'Ancho máximo',h:'Alto máximo',p:'Perímetro'}[axis];
   const value=(axis==='p'?info.perimeter:info.bounds[axis])*factor;
   const level=limit===null?'pending':Math.abs(value-goal)>limit+1e-7?'warn':'info';
   const tolerance=limit===null?' · falta tolerancia':' ± '+labeled(limit);
   push(level,'Ficha · '+title,caption+' '+labeled(value)+' · pedido '+labeled(goal)+tolerance+
    ' · desvío '+labeled(value-goal),action)
  }
  const altered=base&&reviewChanged(nodes,base.nodes);
  const origin=base&&!altered?' Ya aparece en la base.':'';
  if(info.empty>=0||info.area<1e-8){
   push('warn',title, (info.empty>=0?'Tramo sin longitud en el punto '+(info.empty+1)+'.':'Área nula en el trazado.')+origin,{name,index:Math.max(info.empty,0)})
  }
  if(cross?.partial)push('pending',title,'Contorno complejo. Quedó incompleta la búsqueda de cruces.',action);
  else if(cross)push('warn',title,(cross.uncertain?'Falta descartar un contacto fino en ':'Posible cruce, contacto o repliegue en ')+
   (cross.i===cross.j?'el tramo '+(cross.i+1):'los tramos '+(cross.i+1)+' y '+(cross.j+1))+'.'+origin,{name,index:cross.i});
  else if(info.empty<0&&info.area>=1e-8)complete++;
  const advice=traceAdvice.check(part,references.get(name));
  for(const issue of advice?.items||[]){
   push(!physical&&issue.kind==='mirror'?'change':'warn',title+' · '+issue.title,issue.body,
    {name,index:issue.index,grip:issue.handle})
  }
  if(!base){push('change',title,'Pieza agregada respecto de la base.',{...action,newPart:true});continue}
  for(const axis of [0,1]){
   if(!reviewMirror(base.nodes,axis))continue;
   symmetric++;
   if(advice?.axes.has(axis)){
    if(advice.axes.get(axis))symmetryLost++;
    continue
   }
   if(altered&&!reviewMirror(nodes,axis)&&ops[name]?.some(op=>op[0]!=='cut'&&op[0]!=='all')){
    symmetryLost++;
    push('change',title,'Cambió la simetría '+(axis?'arriba/abajo':'izquierda/derecha')+' de los puntos o tiradores. Verificá si fue intencional.',action)
   }
  }
  if(!altered)continue;
  changed++;
  const prev=reviewOutline(base.nodes),diffs=[];
  if(info.direction*prev.direction<0)
   push('warn',title,'Se invirtió el sentido del contorno. Revisá la orientación de las uniones.',action);
  if(base.nodes.every(n=>Number.isInteger(n.edge))&&ops[name]?.some(op=>op[0]==='cut')){
   const refs=edgeIntervals(base.nodes.length,ops[name]);
   if(!refs||refs.length!==nodes.length||refs.some((e,i)=>nodes[i].edge!==base.nodes[e.edge].edge))
    push('pending',title,'No se pudo reconstruir el origen de cada tramo. Revisá los puntos insertados.',action)
  }
  for(const [key,description] of [['w','Ancho'],['h','Alto'],['p','Perímetro']]){
   const old=key==='p'?prev.perimeter:prev.bounds[key],now=key==='p'?info.perimeter:info.bounds[key];
   if(Math.abs(now-old)<1e-7)continue;
   const over=allowed!==null&&Math.abs(now-old)*factor>allowed+1e-7;
   diffs.push({over,text:description+' '+length(old*factor)+' → '+measure(now)+' ('+delta(now-old)+')'+(over?' · excede ±'+labeled(allowed):'')})
  }
  push(diffs.some(d=>d.over)?'warn':'change',title,diffs.map(d=>d.text).join('\n')||'Cambió el trazado o la cantidad de puntos sin cambiar las medidas globales.',action)
 }
 if(goal!==null&&!actual.some(p=>p.name===criteria.part))push('pending','Medida de ficha','La pieza elegida no está en esta capa. Revisá los criterios.');
 for(const part of original)if(!actual.some(p=>p.name===part.name))
  push('change',label(part),'Este contorno de la base ya no está en la edición. Comprobá si se reemplazó o dividió.');
 if(complete)push('info','Contornos sin incidencias visibles',complete+' de '+actual.length+' sin cruces, repliegues, tramos nulos ni área nula en el muestreo.');
 if(symmetric)push('info','Simetría de la base', (symmetric-symmetryLost)+' de '+symmetric+' ejes conservan los puntos y tiradores en espejo.');
 if(!changed&&actual.length===original.length&&actual.every(p=>byName.has(p.name)))push('info','Sin cambios de forma','Los traslados de piezas completas no afectan esta comparación.');
 if(pattern){
  const generated=pattern.sleeve?.pairs??jacketPilot.cutPairs(pattern);
  const panels=pattern.shape.preset&&pattern.removedParts&&params.pieceSet?.added.some(p=>p.photoPanel)?
   autoStitches.panelRoutes(pattern):null;
  const found=autoStitches.compare(original,actual,pattern.shape.preset,generated,panels);
  if(panels?.missed.size)push('pending','Recorridos sin verificar',
   'Faltan tramos de la base en la copia. Revisá a mano '+[...panels.missed].join(', ')+'.');
  if(generated&&(!generated.length||found.length!==generated.length))
   push('pending','Uniones del recorte','No se pudo confirmar la correspondencia de todos los bordes. Revisá las piezas a mano.',{tool:'seam'});
  for(const pair of found){
   const {title,A,B,a,b,change,base,layer}=pair;
   // 0,01 mm solo descarta el redondeo del trazado digital. No es una
   // tolerancia de confección. Incluye las copias recortadas verificadas.
   const reference=!!pattern.shape.preset;
   const initialGap=reference&&Math.abs(base)*pattern.scale>.01;
   const mismatch=pair.equal&&Math.abs(a-b)*pattern.scale>.01;
   const over=allowed!==null&&Math.abs(change)*factor>allowed+1e-7;
   const describe=(items,len)=>items.map(e=>e.part.label).join(' + ')+' · '+measure(len);
   const heading=title+(pattern.layers.length>1?' · Capa '+layer:'');
   const details=['A · '+describe(A,a),'B · '+describe(B,b),
    'A − B '+delta(a-b)+' · Base '+delta(base)+' · Variación '+delta(change)+(over?' · excede ±'+labeled(allowed):'')];
   if(pair.divided)details.push('Recorrido del catálogo trasladado a los paños del recorte. Verificá el orden y los márgenes.');
   if(mismatch)details.push('Estos bordes se trazaron con el mismo largo. Revisá el ajuste.');
   else if(initialGap)details.push(baseSeamNote(pattern.shape.preset,pair));
   let sectionGap=false;
   if(pair.cut){
    const halves=({part,start,via,end})=>[walkLength(part.nodes,start,via),walkLength(part.nodes,via,end)];
    const first=halves(A[0]).reverse(),second=halves(B[0]);
    const gaps=first.map((v,i)=>v-second[i]);
    sectionGap=gaps.some(v=>fmt(v*factor)!=='0');
    if(sectionGap)details.push('Diferencia por tramo A − B · 1 '+delta(gaps[0])+' · 2 '+delta(gaps[1])+'. Revisá las marcas en Uniones.')
   }
   const level=sectionGap||over||mismatch&&allowed===null?'warn':initialGap?'pending':Math.abs(change)>1e-7?'change':'suggest';
   push(level,heading,details.join('\n'),{pair,initialGap,mismatch})
  }
  if(walks.every(Boolean)){
   const parts=patternShapes(ops);
   const pair=walks.map(w=>parts.find(p=>p.name===w.name));
   const marks=walks.filter(w=>w.via!==undefined).length;
   const intervalAction={tool:'seam',intervals:true};
   let intervals;
   if(marks===1){
    push('pending','Comparación por tramos','Falta marcar el punto intermedio de '+(walks[0].via===undefined?'A':'B')+' en Uniones.',intervalAction)
   }else if(marks===2){
    try{intervals=measuredWalkIntervals(parts)}
    catch{push('pending','Tramos sin medir','Revisá si hay puntos repetidos o un borde discontinuo en Uniones.',intervalAction)}
   }
   const [a,b]=intervals?['left','right'].map(k=>intervals[0][k]+intervals[1][k]):
    pair.map((p,i)=>walkLength(p.nodes,walks[i].start,walks[i].end));
   if(intervals){
    // Comparar a la precisión del informe. La tolerancia del total no rige por tramo.
    const differs=intervals.some(t=>fmt(-t.difference*factor)!=='0');
    const sameTotal=fmt((a-b)*factor)==='0';
    const heading=differs?(sameTotal?'Las diferencias entre tramos se compensan':'Diferencias entre tramos'):'Tramos sin diferencias visibles';
    const details=intervals.map(({left,right,difference},i)=>
     'Tramo '+(i+1)+' · A '+measure(left)+' · B '+measure(right)+' · A − B = '+delta(-difference));
    details.push('Total A − B = '+delta(a-b)+'. Sin tolerancia por tramo.');
    let base;
    try{base=originalWalkIntervals(parts)}catch{base=null}
    if(base){
     const changes=base.map((t,i)=>t.difference-intervals[i].difference);
     const changed=changes.some(n=>fmt(n*factor)!=='0');
     const prior=base.some(t=>fmt(t.difference*factor)!=='0');
     details.push(changed?(prior?'La edición cambió las diferencias de la base.':'Las diferencias aparecieron al editar.'):
      prior?'Las diferencias ya estaban en la base.':'Sin cambios frente a la base.');
     base.forEach((t,i)=>details.push('Tramo '+(i+1)+' · Base A − B = '+delta(-t.difference)+' · Cambio = '+delta(changes[i])));
    }else{
     push('pending','Referencia de los tramos','No se pudo identificar el mismo recorrido en la base. Revisá las marcas antes de atribuir diferencias a la edición.',intervalAction)
    }
    if(differs)details.push('Revisá el sentido y los puntos intermedios en Uniones.');
    push(differs?'warn':'info',heading,details.join('\n'),intervalAction)
   }
   const value=(a-b)*factor,ready=target!==null&&margin!==null;
   const over=ready&&Math.abs(value-target)>margin+1e-7;
   const lines=pair.map((p,i)=>(i?'B':'A')+' · '+label(p)+' · '+measure(i?b:a));
   lines.push('A − B = '+delta(a-b)+(ready?' · esperado '+length(target)+' ± '+labeled(margin)+' · desvío '+labeled(value-target):'. Falta definir diferencia esperada y tolerancia con escala.'));
   push(!ready?'pending':over?'warn':'info',!ready?'Total de la unión marcada':over?'Total fuera de tolerancia':'Total dentro de tolerancia',lines.join('\n'),{tool:'seam'})
  }else if(walks.some(Boolean)||!found.length)push('pending','Comparar costuras',walks.some(Boolean)?'Falta elegir el segundo recorrido manual.':'No se reconoció un par claro. Podés comparar dos bordes en Uniones.',{tool:'seam'});
  if(pattern.ads)push('pending','Lectura ADS parcial','Solo se recuperan contornos. Revisá piquetes, líneas internas, márgenes y progresión de talles en el original.');
  else if(pattern.omitted.length)push('pending','Elementos omitidos del DXF',pattern.omitted.join(', ')+'. Comprobá el original.');
  if(pattern.parts.some(p=>!p.closed))reviewGuides(patternShapes(ops),physical?factor:0,push);
 }else{
  const prior=seams(original);
  seams(actual).forEach(([title,a,b],index)=>{
   const old=prior.find(s=>s[0]===title),diff=a.len-b.len;
   const change=old?diff-(old[1].len-old[2].len):null;
   const over=change!==null&&Math.abs(change)*factor>(allowed??.01)+1e-7;
   push(over?'warn':change===null?'pending':Math.abs(change)>1e-7?'change':'info',title,
    a.name+' '+measure(a.len)+' · '+b.name+' '+measure(b.len)+' · diferencia '+delta(diff)+'\n'+
    (change===null?'Sin unión equivalente en la base.':'Variación respecto de la base '+delta(change)),{tool:'seam',index})
  })
 }
 const parts=actual.map(p=>({p,label:lotPlain(p.label||p.name)}));
 const editable=pieceKit.available()&&mm>0;
 const expected=new Map();
 for(const raw of criteria.details.split(',')){
  const item=raw.trim();
  if(item)expected.set(pieceKit.key(item),item)
 }
 const sleeveCuff=label=>/\b(PUNOS?|CUFFS?)\b/.test(label)&&!/\b(TOBILLOS?|PIERNAS?|BOTAMANGAS?|CINTURA|RUEDO)\b/.test(label);
 for(const [key,item] of expected){
  const tag=Object.keys(pieceRules).find(k=>pieceKit.key(k)===key);
  const hit=parts.find(x=>key==='PUNO'?sleeveCuff(x.label):
   pieceKit.key(x.label)===key||(tag?pieceRules[tag].test(x.label):x.label.includes(lotPlain(item))));
  if(hit){
   push('info',item,'Rótulo compatible · '+label(hit.p)+'. Verificá la forma y ubicación.',{name:hit.p.name});
   continue
  }
  const templates=editable?pieceKit.templates(item):[];
  if(templates.length){
   const hint=key==='CAPUCHA'?'Elegí el lateral o el gajo central según el diseño.':
    templates.length>1?'Hay '+templates.length+' plantillas para elegir.':
    'Revisá si forma parte de otra pieza o tiene otro nombre.';
   push('pending',item,'No figura por separado. '+hint,{add:item});
  }
  else push('pending',item,'Sin coincidencia en los nombres de esta capa. Puede estar integrado en otra pieza o tener otro nombre.')
 }
 // Una manga larga permite ofrecer la terminación, sin dar por hecho que la prenda la necesita.
 if(editable&&currentPhoto&&!expected.has('PUNO')&&!parts.some(x=>sleeveCuff(x.label))&&pieceKit.suggestCuff(actual))
  push('info','Puño de manga','No figura por separado. Agregalo si el diseño lleva puño.',{add:'Puño'});
 return {rows,count:actual.length,physical,unitName}
}
function followReview(action){
 $('reviewDialog').close();
 if(!params||drag)return;
 if(photoFocus)setPhotoFocus(false);
 if(mode==='base')mode='new';
 if(action.tool){
  setTool(action.tool);
  if(action.tool==='seam'&&!pattern){seamIndex=action.index;redesk()}
  fitAll();return
 }
 if(action.grip)return traceAdvice.locate(action.name,action.index,action.grip);
 tool=action.index===undefined?'move':'point';
 selectPart(action.name);
 if(action.index!==undefined){idx=action.index;redesk()}
}
function showReviewResult(result,added){
 const counts={warn:'Avisos',change:'Cambios',suggest:'Costuras',pending:'Pendientes',info:'Comprobaciones'};
 const labels={warn:'Revisar',change:'Cambio',suggest:'Sugerida',pending:'Pendiente',info:'Dato'};
 const matches=(r,k)=>k==='suggest'?!!r.action?.pair||r.action?.tool==='seam'&&r.action.index!==undefined:!k||r.level===k;
 const totalAuto=result.rows.filter(r=>matches(r,'suggest')).length;
 const gaps=result.rows.filter(r=>r.action?.initialGap).length;
 const known=!pattern||result.rows.some(r=>r.action?.pair?.catalog);
 const recut=result.rows.some(r=>r.action?.pair?.generated);
 $('seamSummary').hidden=false;
 $('seamSummary').textContent=totalAuto?
  (totalAuto===1?'1 comparación':totalAuto+' comparaciones')+(recut?' del recorte':known?' de la base':' sugeridas')+
  (gaps?' · Diferencias en la base original ('+gaps+'). Revisá si son intencionales.':' · Confirmá los bordes y el embebido.'):
  (pattern?.shape.linked?'Revisá las relaciones disponibles en Ajustar costuras en conjunto.':'Sin pares automáticos. Revisá las costuras a mano.');
 const filters=$('reviewFilters'),list=$('reviewRows');
 filters.replaceChildren();
 const order=Object.keys(counts);
 const rows=result.rows.slice().sort((a,b)=>Number(!!b.action?.add)-Number(!!a.action?.add)||order.indexOf(a.level)-order.indexOf(b.level));
 const notice=$('reviewAdded');
 const render=(filter,confirmation)=>{
  notice.hidden=!confirmation;
  if(confirmation){
   notice.querySelector('strong').textContent='Se agregó '+confirmation.label+' a la copia. Revisá la unión.';
   notice.querySelector('button').onclick=()=>followReview({name:confirmation.name})
  }
  for(const b of filters.children)b.setAttribute('aria-pressed',String(b.value===filter));
  list.replaceChildren();
  for(const {level,title,body,action} of rows){
   if(!matches({level,action},filter))continue;
   if(confirmation&&action?.newPart&&action.name===confirmation.name)continue;
   const row=document.createElement('div'),tag=document.createElement('span'),content=document.createElement('div');
   row.className='reviewRow '+level;
   tag.textContent=action?.add&&level==='info'?'Opcional':level==='suggest'&&action?.pair?.generated?'Recorte':level==='suggest'&&action?.pair?.catalog?'De la base':labels[level];
   const heading=document.createElement('strong'),detail=document.createElement('p');
   heading.textContent=title;detail.textContent=body;
   content.append(heading,detail);row.append(tag,content);
   if(action){
    const btn=document.createElement('button');
    btn.textContent=action.tool==='measure'?'Medir':action.tool?'Uniones':action.index===undefined?'Ver pieza':action.grip?'Ver punto':'Ver tramo';
    if(action.add){
     btn.textContent='Agregar';btn.setAttribute('aria-haspopup','dialog');
     btn.onclick=()=>pieceKit.open(action.add,(name,label)=>openReview(undefined,{name,label,filter}))
    }else if(action.pair){
     btn.textContent='Ver bordes';btn.setAttribute('aria-expanded','false');
     btn.onclick=()=>showSeamPreview(row,btn,action.pair)
    }else btn.onclick=()=>followReview(action);
    btn.setAttribute('aria-label',btn.textContent+' · '+title);
    row.append(btn)
   }
   list.append(row)
  }
  list.scrollTop=0
 };
 for(const [key,text] of Object.entries({'':'Todo',...counts})){
  const total=rows.filter(r=>matches(r,key)).length;
  if(!total)continue;
  const b=document.createElement('button');
  b.value=key;b.textContent=text+' · '+total;b.onclick=()=>render(key);filters.append(b)
 }
 render(added?.filter&&rows.some(r=>matches(r,added.filter))?added.filter:'',added);
 const layer=pattern&&deskLayer()?' · Capa '+deskLayer():'';
 $('reviewScope').textContent='Edición frente a la base · '+result.count+' contorno'+(result.count===1?'':'s')+layer+' · '+
  (result.physical?'Medidas en '+result.unitName:'Sin calibrar · unidades de dibujo');
}
function accessoryParts(model){
 return model?.parts.filter(p=>(model.shape.preset||p.kitId)&&pieceKit.active(model,p)&&/bolsillo|refuerzo|canguro/i.test(p.label))||[]
}
function checkedPlacements(list=[],model){
 const items=accessoryParts(model);
 const invalid=()=>{throw Error('Revisá la ubicación y el ángulo de los accesorios.')};
 if(!Array.isArray(list)||list.length>items.length)invalid();
 const seen=new Set();
 return list.map(v=>{
  if(!v||seen.has(v.name)||!items.some(p=>p.name===v.name)||
   !model.parts.some(p=>pieceKit.active(model,p)&&p.closed&&p.name===v.target&&p.name!==v.name)||
   ![v.x,v.y].every(n=>Number.isFinite(n)&&n>=0&&n<=100)||
   !Number.isFinite(v.angle)||Math.abs(v.angle)>180)invalid();
  seen.add(v.name);
  if(v.gapMm!==undefined&&(!Number.isFinite(v.gapMm)||v.gapMm<0))
   throw Error('La distancia mínima debe ser un valor en mm igual o mayor que cero.');
  return {name:v.name,target:v.target,x:v.x,y:v.y,angle:v.angle,...(v.gapMm===undefined?{}:{gapMm:v.gapMm})}
 })
}
// Una esquina entrante del destino puede cortar un lado del accesorio
// aunque todos los vértices estén adentro. También advertir sobre el contacto.
// Para comparar dos accesorios se exige separación en ambos sentidos.
function accessoryFits(polygon,border,outside=false){
 if(polygon.length<3||border.length<3||polygon.length*border.length>500000)return null;
 const [x,y]=polygon[0];
 let inside=false;
 const cross=([ax,ay],[bx,by],[px,py])=>(bx-ax)*(py-ay)-(by-ay)*(px-ax);
 for(let i=0;i<border.length;i++){
  const a=border[i],b=border[(i+1)%border.length];
  if((a[1]>y)!==(b[1]>y)&&x<a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))inside=!inside;
  for(let j=0;j<polygon.length;j++){
   const c=polygon[j],d=polygon[(j+1)%polygon.length];
   if(Math.max(c[0],d[0])<Math.min(a[0],b[0])||Math.min(c[0],d[0])>Math.max(a[0],b[0])||
      Math.max(c[1],d[1])<Math.min(a[1],b[1])||Math.min(c[1],d[1])>Math.max(a[1],b[1]))continue;
   if(cross(a,b,c)*cross(a,b,d)<=0&&cross(c,d,a)*cross(c,d,b)<=0)return false
  }
 }
 return outside ? !inside : inside
}
// Para polígonos sin intersecciones, el mínimo se alcanza en un vértice
// de uno de ellos y su proyección sobre un segmento del otro.
function accessoryDistance(polygon,border){
 let best=Infinity;
 function check([x,y],[ax,ay],[bx,by]){
  const dx=bx-ax,dy=by-ay,len=dx*dx+dy*dy;
  const t=len?Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/len)):0;
  best=Math.min(best,(x-ax-t*dx)**2+(y-ay-t*dy)**2)
 }
 for(let i=0;i<polygon.length;i++){
  const a=polygon[i],b=polygon[(i+1)%polygon.length];
  for(let j=0;j<border.length;j++){
   const c=border[j],d=border[(j+1)%border.length];
   check(a,c,d);check(c,a,b)
  }
 }
 return Math.sqrt(best)
}
function accessoryProjection(placement,item,b){
 const shape=points(item.nodes),s=box(shape);
 const x=b.x+b.w*placement.x/100,y=b.y+b.h*placement.y/100,cx=s.x+s.w/2,cy=s.y+s.h/2;
 const angle=placement.angle*Math.PI/180,cos=Math.cos(angle),sin=Math.sin(angle);
 const polygon=shape.map(([a,b])=>[x+(a-cx)*cos-(b-cy)*sin,y+(a-cx)*sin+(b-cy)*cos]);
 return {x,y,cx,cy,polygon}
}
function accessoryOutline(placement,parts,marks=params?.placements||[]){
 const target=parts.find(p=>p.name===placement.target),item=parts.find(p=>p.name===placement.name);
 if(!target||!item)return null;
 const border=points(target.nodes),b=box(border);
 const {x,y,cx,cy,polygon}=accessoryProjection(placement,item,b);
 const fits=accessoryFits(polygon,border);
 let warning=fits===null?'Revisá el contorno a mano. No se pudo comprobar la ubicación.':
  fits?'':'El accesorio toca o sale del borde de '+target.label+'. Revisá el centro y el ángulo.';
 let clearance='';
 if(fits&&placement.gapMm!==undefined){
  if(!(mm>0))warning='Definí la escala para comprobar la distancia mínima.';
  else{
   const measured=accessoryDistance(polygon,border)*mm;
   clearance='Distancia al borde ≈ '+String(+measured.toFixed(3)).replace('.',',')+' mm.';
   if(measured+1e-8<placement.gapMm)
    warning=clearance+' No alcanza el mínimo de '+String(placement.gapMm).replace('.',',')+' mm.'
  }
 }
 // Tras un cambio de ancho del delantero, dos marcas pueden quedar dentro y tocarse.
 if(!warning)for(const m of marks){
  if(m.target!==placement.target||m.name===placement.name)continue;
  const other=parts.find(p=>p.name===m.name);
  if(!other||!item.localPocket&&!other.localPocket&&!item.kitId&&!other.kitId)continue;
  const peer=accessoryProjection(m,other,b).polygon;
  if(!accessoryFits(polygon,peer,true)||!accessoryFits(peer,polygon,true)){
   warning='Revisá el contacto con otra marca en '+target.label+'. Separá los accesorios.';break
  }
 }
 return {x,y,cx,cy,polygon,warning,clearance,label:item.label,nodes:item.nodes}
}
function openAccessories(){
 const items=accessoryParts(pattern),panel=$('accessoryReview');
 panel.hidden=!items.length;panel.open=false;
 if(!items.length)return;
 const part=$('accessoryPart'),target=$('accessoryTarget'),status=$('accessoryStatus');
 function fill(select,parts){
  select.replaceChildren();
  for(const p of parts){
   const opt=document.createElement('option');
   opt.value=p.name;opt.textContent=p.label;select.append(opt)
  }
  select.value=parts[0]?.name||''
 }
 fill(part,items);
 const fields=['accessoryX','accessoryY','accessoryAngle'].map(id=>$(id));
 const gap=$('accessoryGap');
 gap.disabled=!(mm>0);
 gap.placeholder=gap.disabled?'Definí la escala':'Opcional';
 function refresh(){
  const list=params.placements||[],saved=list.find(p=>p.name===part.value);
  const pending=items.filter(p=>!list.some(v=>v.name===p.name));
  $('accessoryTitle').textContent='Ubicación de accesorios · '+pending.length+' pendientes';
  fill(target,pattern.parts.filter(p=>pieceKit.active(pattern,p)&&p.closed&&p.name!==part.value));
  if(saved)target.value=saved.target;
  gap.value=saved?.gapMm??'';
  fields.forEach((field,i)=>field.value=String(saved?[saved.x,saved.y,saved.angle][i]:[50,50,0][i]));
  $('accessoryRemove').disabled=!saved;
  const result=saved&&accessoryOutline(saved,currentShapes());
  status.textContent=[result?.warning||result?.clearance,pending.length?'Falta ubicar '+pending.map(p=>p.label).join(', ')+'.':'Todas las marcas requieren revisión visual.'].filter(Boolean).join(' ')
 }
 function update(add){
  const list=(params.placements||[]).filter(v=>v.name!==part.value);
  const [x,y,angle]=fields.map(f=>f.value===''?NaN:Number(f.value));
  if(add&&gap.validity?.badInput){status.textContent='Revisá la distancia en mm.';return}
  if(add)list.push({name:part.value,target:target.value,x,y,angle,...(gap.value===''?{}:{gapMm:Number(gap.value)})});
  try{checkedPlacements(list,pattern)}catch(e){status.textContent=e.message;return}
  remember(lastSnap());params.placements=list;mode='new';draw();
  $('reviewDialog').close();
  const result=add&&accessoryOutline(list.at(-1),scene);
  $('status').textContent=add?(result?.warning||result?.clearance||'Marca agregada. Revisá el contorno y los márgenes sobre el molde.'):'Marca eliminada.'
 }
 part.onchange=refresh;
 $('accessoryRemove').onclick=()=>update(false);
 $('accessoryApply').onclick=()=>update(true);
 refresh()
}
// Es el mismo informe en las dos vistas. El diálogo nativo bloquea la edición
// de fondo sin recrear los campos, los avisos ni la propuesta al cambiar de vista.
function placeReview(){
 const dialog=$('reviewDialog'),layout=$('reviewLayout');
 if(layout.hidden)return;
 const side=$('workSide').getBoundingClientRect(),tree=$('patternDetails').getBoundingClientRect();
 const available=innerWidth>960&&side.width>0&&tree.width>0&&side.height>=110;
 const dock=available&&dialog.dataset.view==='side';
 dialog.classList.toggle('inSide',dock);
 layout.disabled=!available;
 layout.textContent=dock?'Informe':'Inspector';
 layout.title=dock?'Abrir el informe completo':'Volver al inspector';
 if(!dock)return;
 for(const [name,r] of [['side',side],['tree',tree]]){
  for(const key of ['left','top','width','height'])dialog.style.setProperty('--'+name+'-'+key,r[key]+'px')
 }
 // Redondeo de la foto al píxel entero con escalas de texto fraccionarias.
 dialog.style.setProperty('--side-top',Math.ceil(side.top)+1+'px');
 dialog.style.setProperty('--side-height',Math.floor(side.height-2)+'px')
}
function showCutStudy(id){
 const dialog=$('reviewDialog');
 if(!deskB||!dialog.open||!dialog.classList.contains('inSide'))return;
 dialog.dataset.task=id;$('reviewAll').hidden=false;
 $('reviewTitle').textContent=id==='jacketReview'?'Delantero':'Manga';
 $(id==='jacketReview'?'jacketStudy':'sleeveStudy').scrollTop=0
}
function reviewLayout(side){
 const dialog=$('reviewDialog');
 dialog.dataset.view=side?'side':'full';
 if(!side){
  if(['jacketReview','sleeveReview'].includes(dialog.dataset.task))dialog.dataset.cutTask=dialog.dataset.task;
  delete dialog.dataset.task;$('reviewAll').hidden=true;
  $('reviewTitle').textContent='Revisar molde'
 }else if(dialog.dataset.cutTask&&!$('seamFit').open&&$(dialog.dataset.cutTask).open){
  placeReview();showCutStudy(dialog.dataset.cutTask);return
 }
 placeReview()
}
$('reviewLayout').onclick=()=>{
 const dialog=$('reviewDialog');
 reviewLayout(dialog.dataset.view!=='side');
 if($('seamFit').open)$('seamChoice').scrollIntoView({block:'nearest'});
 else if(dialog.dataset.cutTask&&$(dialog.dataset.cutTask).open){
  const target=dialog.dataset.cutTask==='jacketReview'?'jacketStudy':'sleeveStudy';
  $(target).scrollIntoView({block:'nearest'})
 }
 else dialog.scrollTop=0
};
window.addEventListener('resize',()=>{
 if($('reviewDialog').open){placeReview();seamFit.resize()}
});
$('reviewDialog').addEventListener('wheel',e=>{
 if(e.ctrlKey||!$('reviewDialog').classList.contains('inSide'))return;
 const r=stage.getBoundingClientRect();
 if(e.clientX>=r.left&&e.clientX<r.right&&e.clientY>=r.top&&e.clientY<r.bottom){
  e.preventDefault();zoomAt(zoom*(e.deltaY>0?.86:1/.86),world(e))
 }
},{passive:false});
$('reviewDialog').addEventListener('close',()=>{
 if(!$('reviewDialog').open){seamFit.dismiss();cutGuide.clear()}
});
function openReview(task,added){
 if(!params||drag)return;
 cutGuide.clear();
 $('reviewTitle').textContent='Revisar molde';
 delete $('reviewDialog').dataset.task;delete $('reviewDialog').dataset.cutTask;$('reviewAll').hidden=true;
 const contextual=deskB&&['jacketReview','sleeveReview'].includes(task);
 $('reviewDialog').classList.toggle('reviewB',deskB);
 $('reviewDialog').classList.toggle('inSide',false);
 $('reviewLayout').hidden=!contextual;
 if(contextual){
  revealPane($('workSide'));revealPane($('patternDetails'));foldReference(false);redesk(true)
  $('reviewDialog').querySelector('.reviewContent').scrollTop=0
 }
 reviewLayout(contextual);
 const settings=$('reviewSettings'),pair=pattern?JSON.stringify(walks.map(w=>w&&[w.name,w.start,w.end])):'';
 const criteria=reviewCriteria||reviewDefaults();
 if(criteria.pair!==pair){criteria.expected='';criteria.margin='';criteria.pair=pair}
 if(criteria.photo!==currentPhoto){criteria.details='';criteria.panels=null;criteria.evidence=[];criteria.decisions={};criteria.photo=currentPhoto}
 const fields={base:'reviewBase',details:'reviewDetails',expected:'reviewExpected',margin:'reviewMargin',
  part:'reviewPart',axis:'reviewAxis',goal:'reviewGoal',limit:'reviewLimit'};
 const choices=currentShapes(),select=$('reviewPart');
 reviewAssembly(criteria,choices);
 select.replaceChildren();
 if(!criteria.part||!criteria.goal)criteria.part=choices.find(p=>p.name===piece)?.name||choices[0].name;
 if(!choices.some(p=>p.name===criteria.part))choices.unshift({name:criteria.part,label:'Fuera de la capa'});
 for(const p of choices){
  const option=document.createElement('option');
  option.value=p.name;option.textContent=p.label&&p.label!==p.name?p.label+' · '+p.name:p.name;
  select.append(option)
 }
 $('reviewSpec').hidden=!dxfScale();
 const measurements=['base','expected','margin','goal','limit'];
 const fieldValue=(key,value,toCm)=>viewUnit==='cm'&&measurements.includes(key)?reviewDecimal(value,toCm):value;
 for(const label of document.querySelectorAll('#reviewSettings .reviewUnit'))label.textContent=viewUnit;
 for(const [key,id] of Object.entries(fields))$(id).value=fieldValue(key,criteria[key],true);
 const linked=pattern&&walks.every(Boolean);
 $('reviewBase').disabled=!dxfScale();
 for(const key of ['reviewExpected','reviewMargin']){
  $(key+'Field').hidden=!linked;
  $(key).disabled=!dxfScale()
 }
 $('reviewHint').textContent=(dxfScale()?'Se comparan ancho, alto, perímetro y diferencias entre costuras.':'Calibrá con Medir para usar tolerancias.')+
  ' Separá los nombres con comas. Los criterios duran esta sesión.';
 function run(){
  const nextCriteria={...criteria};
  for(const [key,id] of Object.entries(fields))nextCriteria[key]=fieldValue(key,$(id).value,false);
  try{
   const results=reviewPattern(nextCriteria,viewUnit);
   showReviewResult(results,added);added=null;reviewCriteria=nextCriteria;
   $('reviewError').textContent='';settings.open=false;
   settings.querySelector('summary').textContent='Criterios de revisión'+(nextCriteria.base&&dxfScale()?' · ±'+$('reviewBase').value+' '+viewUnit:'')+(nextCriteria.goal&&dxfScale()?' · Con ficha':'')+(nextCriteria.details.trim()?' · Con detalles':'');
   return results
  }catch(e){
   $('reviewError').textContent=e.message;$('reviewAdded').hidden=true;
   settings.open=true;$('reviewRows').replaceChildren();$('reviewFilters').replaceChildren();
   $('seamSummary').hidden=true;$('reviewScope').textContent='Revisión pendiente'
  }
 }
 $('reviewRun').onclick=()=>{
  if(run()){
   const first=$('reviewRows').querySelector('button[aria-haspopup=dialog]');
   (first||$('reviewFilters').querySelector('button'))?.focus()
  }
 };
 function openSheet(result,fromExport){
  const session=fileSession,review=$('reviewDialog');
  if(review.open)review.close();
  $('sampleDialog').addEventListener('close',()=>{
   if(session!==fileSession||!params)return;
   if(fromExport)$('openExports').click();
   else{openReview(task);$('sampleOpen').focus()}
  },{once:true});
  sampleSheet.open(result,()=>reviewPattern(reviewCriteria,viewUnit).rows);
  showSaveState();
  if(fromExport)sampleSheet.next()
 }
 $('sampleOpen').onclick=()=>{
  const result=run();
  if(result)openSheet(result,false);
  else $('reviewError').scrollIntoView({block:'nearest'})
 };
 openAccessories();tramos.open();
 settings.onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();$('reviewRun').onclick()}};
 const result=run();
 if(task==='samplePending'&&result)return openSheet(result,true);
 colorReview.review();seamFit.open();openCollarReview();jacketPilot.open();panelRepair.open();sleeveDesk.open();$('reviewDialog').showModal();
 $('reviewDialog').scrollTop=0;
 if(!$('reviewAdded').hidden)$('reviewAdded').querySelector('button').focus()
}
$('reviewOpen').onclick=()=>openReview();
$('reviewClose').onclick=()=>$('reviewDialog').close();

const collarFields={height:'collarHeight',heightTolerance:'collarTolerance',zip:'zipLength',zipTolerance:'zipTolerance'};
const collarNumber=n=>n.toLocaleString('es-AR',{minimumFractionDigits:2,maximumFractionDigits:3});
const collarError=()=>Error('Indicá un alto de cuello mayor que cero y su tolerancia. Si pedís un largo de tapacierre, completá también su tolerancia.');
function checkedCollarGoals(goals,garment){
 if(goals===undefined)return null;
 const hasZip=goals?.zip!==undefined||goals?.zipTolerance!==undefined;
 const keys=hasZip?Object.keys(collarFields):['height','heightTolerance'];
 if(!garment?.collarParts||!goals||typeof goals!=='object'||Array.isArray(goals)||
    Object.keys(goals).length!==keys.length||keys.some(k=>!Object.hasOwn(goals,k)||
     !Number.isFinite(goals[k])||goals[k]<0||goals[k]===0&&!k.endsWith('Tolerance')))throw collarError();
 return Object.fromEntries(keys.map(k=>[k,goals[k]]))
}
function readCollarGoals(){
 const values=Object.fromEntries(Object.entries(collarFields).map(([key,id])=>[key,reviewValue($(id).value)]));
 if(values.zip===null&&values.zipTolerance===null){delete values.zip;delete values.zipTolerance}
 return checkedCollarGoals(values,pattern?.shape.garment)
}
function collarAvailability(){
 const parts=pattern?.shape.garment?.collarParts;
 if(!parts)return 'Disponible en el trazado original de Campera raglán con paneles del catálogo.';
 if(mm!==pattern.scale||!mm)return 'Hace falta la escala nominal en mm de esta base. Una foto o una calibración distinta no permite aplicar este cálculo.';
 if(!Object.values(parts).every(editablePart))return 'Elegí una capa que incluya delantero, tira de cuello, banda de cintura y tapacierre.';
 for(const part of Object.values(parts)){
  const {id}=pattern.shape.groups.get(part.group);
  if(params.tuning['w'+id]||params.tuning['h'+id]||ops[part.name]?.some(([kind])=>kind!=='all'))
   return 'Hay un retoque de forma en '+part.label+'. Conservá el dibujo y revisá el pedido a mano.';
 }
 return ''
}
function collarNominal(tuning,k=tuning.collar||0){
 const body=630*(1+(tuning.bodyLength||0)/100),height=78*(1+k/100);
 return {body,height,strip:2*height,zip:body-76+52+height}
}
function collarGeometry(tuning){
 const parts=patternShapes(ops,false,tuning);
 const find=key=>parts.find(p=>p.name===pattern.shape.garment.collarParts[key].name);
 const bounds=part=>box(points(part.nodes));
 const front=find('front'),frontBox=bounds(front);
 const body=frontBox.h*mm,drop=(front.nodes[0].p[1]-frontBox.y)*mm;
 const halfBand=bounds(find('band')).h*mm/2;
 const strip=bounds(find('collar')).h*mm,zip=bounds(find('zip')).w*mm,height=strip/2;
 const expected=collarNominal(tuning);
 // Margen de redondeo del DXF de origen, independiente de la tolerancia del pedido.
 const matches=(a,b)=>Math.abs(a-b)<.001;
 if(!matches(body,expected.body)||!matches(drop,76)||!matches(halfBand,52)||
    !matches(strip,expected.strip)||!matches(zip,expected.zip)||!matches(zip,body-drop+halfBand+height))
  throw Error('Las medidas del dibujo no coinciden con el cálculo nominal. Revisá las piezas antes de aplicar.');
 return {height,strip,zip,body,drop,halfBand}
}
const collarFits=(value,goal,tolerance)=>Math.abs(value-goal)<=tolerance+1e-7;
function collarGoalFits(actual,goals){
 return collarFits(actual.height,goals.height,goals.heightTolerance)&&
  (goals.zip===undefined||collarFits(actual.zip,goals.zip,goals.zipTolerance))
}
function collarGap(label,candidates,key,goal,tolerance){
 const values=candidates.map(candidate=>candidate[key]);
 const closest=values.reduce((a,b)=>Math.abs(b-goal)<Math.abs(a-goal)?b:a);
 const gap=Math.abs(closest-goal)-tolerance;
 const action=closest<goal?'faltan':'sobran';
 return label+' · rango '+collarNumber(Math.min(...values))+' a '+collarNumber(Math.max(...values))+
  ' mm. El valor más cercano es '+collarNumber(closest)+' mm. '+action[0].toUpperCase()+action.slice(1)+
  ' '+collarNumber(gap)+' mm para entrar en la tolerancia.'
}
function proposeCollar(goals,protect){
 const issue=collarAvailability();
 if(issue)throw Error(issue);
 const current=params.tuning.collar||0;
 const steps=protect?[current]:Array.from({length:21},(_,i)=>i-10);
 const options=steps.map(k=>({k,...collarNominal(params.tuning,k)}));
 const heightOptions=options.filter(p=>collarFits(p.height,goals.height,goals.heightTolerance));
 const feasible=heightOptions.filter(p=>collarGoalFits(p,goals));
 const noFit=protect?'El cuello está protegido. ':'';
 if(!heightOptions.length)throw Error(noFit+collarGap('Alto de cuello',options,'height',goals.height,goals.heightTolerance));
 if(!feasible.length)throw Error(noFit+collarGap('Tapacierre con el alto pedido',heightOptions,'zip',goals.zip,goals.zipTolerance));
 const error=p=>Math.abs(p.height-goals.height);
 feasible.sort((a,b)=>{
  const byHeight=error(a)-error(b);
  return Math.abs(byHeight)>1e-9?byHeight:Math.abs(a.k-current)-Math.abs(b.k-current)||a.k-b.k
 });
 const {k}=feasible[0],tuning={...params.tuning};
 if(k)tuning.collar=k;else delete tuning.collar;
 const actual=collarGeometry(params.tuning),proposed=collarGeometry(tuning);
 if(!collarGoalFits(proposed,goals))throw Error('El dibujo generado queda fuera de la tolerancia. Revisá las medidas.');
 return {k,tuning,actual,proposed}
}
function describeCollar(actual){
 return 'Cuello doblado '+collarNumber(actual.height)+' mm · tira plana '+collarNumber(actual.strip)+
  ' mm · tapacierre '+collarNumber(actual.zip)+' mm'
}
function collarGoalStatus(){
 const goals=params?.collarGoals;
 if(!goals)return '';
 const target=(goal,tolerance)=>collarNumber(goal)+' ± '+collarNumber(tolerance)+' mm';
 const heading='Objetivos guardados · cuello '+target(goals.height,goals.heightTolerance)+
  (goals.zip===undefined?'':' · tapacierre '+target(goals.zip,goals.zipTolerance));
 try{
  const issue=collarAvailability();
  if(issue)throw Error(issue);
  const actual=collarGeometry(params.tuning);
  const status=collarGoalFits(actual,goals)?'Dentro de la tolerancia en el dibujo.':'Fuera de la tolerancia en el dibujo.';
  return heading+'\n'+describeCollar(actual)+'\n'+status
 }catch(e){return heading+'\nRevisión pendiente. '+e.message}
}
function showCollarShape(){
 const panel=$('collarShape'),status=collarGoalStatus();
 panel.hidden=!status;panel.textContent=status
}
function openCollarReview(){
 const fields=$('collarFields'),result=$('collarResult'),accept=$('collarAccept'),cancel=$('collarCancel');
 const protect=$('protectCollar'),goals=params.collarGoals;
 const issue=collarAvailability();
 $('collarReview').open=!!goals;
 fields.hidden=!pattern?.shape.garment?.collarParts;
 $('collarHint').textContent=fields.hidden?issue:
  'Ingresá las medidas nominales en mm. El tapacierre es la pieza de tela. El largo comercial del cierre se revisa aparte.';
 protect.checked=false;
 for(const [key,id] of Object.entries(collarFields))$(id).value=String(goals?.[key]??'');
 const reset=(text=collarGoalStatus()||issue)=>{
  result.textContent=text;accept.hidden=cancel.hidden=true;accept.onclick=null
 };
 const signature=()=>JSON.stringify([deskLayer(),mm,params?.tuning,params?.collarGoals,ops,
  protect.checked,...Object.values(collarFields).map(id=>$(id).value)]);
 reset();
 for(const id of [...Object.values(collarFields),'protectCollar'])$(id).oninput=()=>reset();
 cancel.onclick=()=>reset();
 $('collarPropose').onclick=()=>{
  try{
   const issue=collarAvailability();
   if(issue)throw Error(issue);
   const goals=readCollarGoals(),proposal=proposeCollar(goals,protect.checked);
   const {k,tuning,actual,proposed}=proposal;
   const percent=n=>(n>0?'+':'')+n+' %';
   result.textContent='Actual ('+percent(params.tuning.collar||0)+') · '+describeCollar(actual)+'\n'+
    'Propuesto ('+percent(k)+') · '+describeCollar(proposed)+'\n'+
    'Tapacierre · cuerpo '+collarNumber(proposed.body)+' − escote '+collarNumber(proposed.drop)+
    ' + media banda '+collarNumber(proposed.halfBand)+' + alto de cuello '+collarNumber(proposed.height)+' mm.';
   accept.hidden=cancel.hidden=false;
   const source=pattern,fit=dxfFit,state=signature();
   accept.onclick=()=>{
    if(drag||source!==pattern||fit!==dxfFit||state!==signature())
     return reset('Cambió la copia o el pedido. Volvé a calcular la propuesta.');
    if(k!==(params.tuning.collar||0)||JSON.stringify(goals)!==JSON.stringify(params.collarGoals)){
     remember(lastSnap());
     params.tuning=tuning;params.collarGoals=goals;
     if(mode==='base')mode='new';
     mark=[];walkStart=null;compareProject();draw();
     showReviewResult(reviewPattern(reviewCriteria||reviewDefaults(),viewUnit))
    }
    reset()
   }
  }catch(e){reset(e.message)}
 }
}
