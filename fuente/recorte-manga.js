const sleeveCut=(()=>{
 const check=(ok,message)=>{if(!ok)throw Error(message)};
 const writeMarkedDouble=true;
 const frontOnly=model=>!!model&&!model.sleeve&&!!jacketPilot.cutPairs(model)?.length;
 // Las copias D103–D105 guardaban la escala antes de normalizar el DXF.
 const sameScale=(a,b)=>Number.isFinite(a)&&b>0&&Math.abs(a-b)<=Number.EPSILON*b*8;
 const eligible=()=>!!pattern&&(jacketPilot.eligible()||frontOnly(pattern))&&sameScale(mm,pattern.scale)&&deskLayer()==='1'&&!dxfFit;
 const area=poly=>poly.reduce((s,p,i)=>{const q=poly[(i+1)%poly.length];return s+p[0]*q[1]-p[1]*q[0]},0)/2;
 const piecesCount=8;
 function exactArea(nodes,scale){
  const o=nodes[0].p;
  return nodes.reduce((sum,n,i)=>{
   const v=next(nodes,i),a=minus(n.p,o),b=minus(v.p,o);
   if(!n.r)return sum+(a[0]+b[0])*(b[1]-a[1])/2;
   const l=minus(n.r,o),r=minus(v.l,o);
   for(const u of [-1,0,1]){
    const t=.5+u*Math.sqrt(.6)/2,s=1-t;
    const x=s**3*a[0]+3*s*s*t*l[0]+3*s*t*t*r[0]+t**3*b[0];
    const dy=3*(s*s*(l[1]-a[1])+2*s*t*(r[1]-l[1])+t*t*(b[1]-r[1]));
    sum+=(u?5:8)/18*x*dy
   }
   return sum
  },0)*scale**2
 }
 function cut(vertices,{side,a,b,d1,d2},scale){
  check(vertices.length===20&&vertices.every(p=>p.length===2&&p.every(Number.isFinite))&&scale>0,'Manga o escala incompatible.');
  check(vertices.every((p,i)=>vertices.slice(i+1).every(q=>dist(p,q)*scale>1e-7)),'La manga contiene puntos repetidos.');
  const [R0,R1,L1,L0]=vertices.slice(8,12);
  check(side==='derecha'||side==='izquierda','Elegí un borde del dibujo.');
  check([a,b,d1,d2].every(Number.isFinite),'Completá los extremos y la curva.');
  // Las uniones ajustadas pueden inclinar el puño. Medir cada lado desde
  // su propia axila y verificar los tres tramos después de separar el panel.
  const right=side==='derecha',outer=right?[R0,R1]:[L0,L1],inner=right?[L0,L1]:[R0,R1];
  const H=(outer[1][1]-outer[0][1])*scale,len=dist(...outer)*scale,span=H*(b-a);
  check(H>0&&inner[1][1]>inner[0][1]&&R1[0]>L1[0]&&R0[0]>L0[0]&&
   Math.abs(dist(...inner)*scale-len)<.001,'El borde y su pareja de cierre no se pueden verificar.');
  check(a<b&&a*len>=15&&(1-b)*len>=15&&span>=60,'Separá los extremos de las esquinas y entre sí.');
  const width=t=>{
   const p=mix(...outer,t),u=(p[1]-inner[0][1])/(inner[1][1]-inner[0][1]);
   check(u>=0&&u<=1,'La curva queda fuera de la zona de cierre.');
   return (right?1:-1)*(p[0]-mix(...inner,u)[0])
  };
  const make=(x,y)=>{
   check(x>0&&y>0,'Los dos controles deben entrar en la manga.');
   for(const [i,d] of [x,y].entries()){
    const v=a+(i+1)*(b-a)/3;
    check(width(v)*scale-d>=12,'La curva deja muy poco paño del otro lado.');
    const dx=(outer[1][0]-outer[0][0])*scale*(b-a)/3+(right?1:-1)*(i?d:-d);
    const dy=span/3;
    check(H*d/(len*Math.hypot(dx,dy))>=.2,'La curva queda casi tangente al borde.');
   }
   check([.25,.5,.75].every(t=>3*t*(1-t)*((1-t)*x+t*y)>=12),'estrecho');
   const panelArea=span*(x+y)/4;
   const total=area(vertices.map(p=>minus(p,vertices[0])))*scale**2;
   check(Math.min(panelArea,total-panelArea)>=600,'Uno de los paños queda muy chico.');
   const curve=[0,x,y,0].map((d,i)=>{
    const [u,v]=mix(...outer,a+(b-a)*i/3);
    return [u+(right?-1:1)*d/scale,v]
   });
   const [start,c1,c2,end]=curve;
   const cubic=[{p:start,r:c1},{p:end,l:c2}];split(cubic,0,.5);
   const middle=cubic[1].p,opposite=[mix(...inner,a),mix(...inner,b)];
   const node=(p,id)=>({p,id});
   const I=node(start,'I'),F=node(end,'F'),M=node(middle,'M');
   const [J,K]=opposite.map((p,i)=>node(p,i?'K':'J'));
   const original=vertices.map((p,i)=>node(p,i));
   function chain(path,reverse){
    const nodes=path.map(n=>({...n}));
    const handles=reverse?cubic.slice().reverse().map(n=>({r:n.l,l:n.r})):cubic;
    for(const [i,id] of (reverse?['F','M','I']:['I','M','F']).entries()){
     const n=nodes.find(n=>n.id===id);
     if(handles[i].r)n.r=handles[i].r;
     if(handles[i].l)n.l=handles[i].l
    }
    return nodes.map((n,edge)=>({...n,edge}))
   }
   const raw=right?[...original.slice(0,9),I,M,F,...original.slice(9,11),K,J,...original.slice(11)]:
    [...original.slice(0,9),J,K,...original.slice(9,11),F,M,I,...original.slice(11)];
   const main=chain(raw,!right),panel=chain(right?[I,F,M]:[F,I,M],right);
   check(Math.abs(exactArea(main,scale)-(total-panelArea))<.001&&
    Math.abs(exactArea(panel,scale)-panelArea)<.001,'La partición no conserva el área de la manga.');
   return {main,panel,curve,middle,opposite,areas:[total,total-panelArea,panelArea]}
  };
  try{return make(d1,d2)}catch(e){
   if(e.message!=='estrecho')throw e;
   if(d1===d2)for(let i=1;i*.375<=4;i++){
    const d=d1+i*.5;
    try{return {...make(d,d),alternative:{d1:d,d2:d,shift:i*.375}}}catch(err){if(err.message!=='estrecho')break}
   }
   throw Error('El panel queda angosto y no hay una alternativa dentro de 4 mm.')
  }
 }
 // Recuperar los puntos insertados en la recta que sigue existiendo.
 // Nunca proyectarlos sobre la curva del recorte.
 function restoreMarks(plan,inserted,scale){
  const paths=[plan.main,plan.panel];
  for(const {p} of inserted){
   if(paths.some(ns=>ns.some(n=>dist(n.p,p)*scale<1e-6)))continue;
   const matches=[];
   for(const ns of paths)ns.forEach((node,i)=>{
    if(node.r)return;
    const a=node.p,b=next(ns,i).p,t=dist(a,p)/dist(a,b);
    if(t>0&&t<1&&dist(mix(a,b,t),p)*scale<1e-6)matches.push({ns,i})
   });
   check(matches.length===1,'No se puede ubicar una marca de manga en un único paño.');
   const {ns,i}=matches[0];
   ns.splice(i+1,0,{p})
  }
  for(const ns of paths)ns.forEach((n,i)=>n.edge=i)
 }
 function build(model,base,request){
  check(model.shape.preset?.name===trackName&&model.parts.length===piecesCount&&
   model.parts.every(p=>p.closed&&p.layer==='1')&&base.mm===model.scale&&model.scale>0&&base.layer==='1',
   'Hace falta la campera del catálogo, completa y con su escala original.');
  check(base.format==='HilvanDXF4'||base.format==='HilvanDXF1','La edición de origen no admite este recorte.');
  check(!base.fit&&!base.armholeFit&&base.photo===''&&
   Object.keys(base.tuning||{}).every(k=>!(/^[wh]\d+$/.test(k))), 'Hay ajustes o marcas que requieren revisar el recorte a mano.');
  const tuning=checkedTuning(model,base),edits=checkedOps(base.ops,model.parts);
  check(Object.values(edits).every(list=>list.every(op=>['all','p','cut'].includes(op[0]))),'Hay curvas manuales. Conservá la copia y revisá la manga a mano.');
  checkedWalkBook(base.walkBook,model.parts,edits);
  checkedWalks(base.walks,model.parts,edits);
  checkedCollarGoals(base.collarGoals,model.shape.garment);
  const edited=patternShapes(edits,false,tuning,model,null);
  const parts=edited.map(p=>({...p,nodes:p.nodes.filter((n,i,ns)=>!i||n.edge!==ns[i-1].edge)}));
  check(parts.every((p,i)=>p.nodes.length===model.parts[i].nodes.length&&p.nodes.every((n,j)=>n.edge===j)),
   'No se reconocen las referencias de la base.');
  for(const [i,p] of edited.entries()){
   const plain=parts[i].nodes;
   for(const [k,n] of p.nodes.entries()){
    if(!k||p.nodes[k-1].edge!==n.edge)continue;
    const a=plain[n.edge].p,b=next(plain,n.edge).p;
    const t=dist(a,n.p)/dist(a,b);
    check(t<1&&dist(mix(a,b,t),n.p)*model.scale<1e-6&&dist(a,p.nodes[k-1].p)<dist(a,n.p),
     'Un punto insertado cambió la forma del borde. Revisá la pieza antes de recortar.')
   }
  }
  check(catalogSeams(model.shape.preset,parts).every(p=>!p.equal||Math.abs(p.base)*model.scale<.001),
   'Hay uniones con largos diferentes. Revisá las costuras antes de dividir la manga.');
  return partition(model,request,parts,edited,3,catalogSeams(model.shape.preset,parts))
 }
 function partition(model,request,parts,edited,index,relations){
  const parent=parts[index];
  check(parent.label==='Manga raglán x2'&&!parent.nodes.some(n=>n.r||n.l),'No se reconoce el contorno de manga.');
  const plan=cut(parent.nodes.map(n=>n.p),request,model.scale);
  restoreMarks(plan,edited[index].nodes.filter((n,i,ns)=>i&&n.edge===ns[i-1].edge),model.scale);
  const indexed=edited.map(p=>({...p,nodes:p.nodes.map((n,edge)=>({...n,edge}))}));
  const right=request.side==='derecha';
  const shift=[Math.max(...parts.flatMap(p=>p.nodes.map(n=>n.p[0])))-Math.min(...plan.panel.map(n=>n.p[0]))+35/model.scale,0];
  const child=(id,label,nodes,move)=>({...parent,name:id,label,group:id,nodes:nodes.map(n=>{
   const {id,...rest}=n;
   return {...rest,p:plus(n.p,move),...(n.r?{r:plus(n.r,move)}:{}),...(n.l?{l:plus(n.l,move)}:{})}
  })});
  const main=child('Manga principal','Manga principal',plan.main,[0,0]),panel=child('Panel de manga','Panel de manga',plan.panel,shift);
  const kids=[main,panel],list=i=>i?plan.panel:plan.main;
  const edge=(part,start,end)=>({part,start,end});
  function span(i,a,b){
   const nodes=list(i),start=nodes.findIndex(n=>n.id===a),end=nodes.findIndex(n=>n.id===b);
   check(start>=0&&end>=0&&start!==end,'No se conservó una referencia de unión.');
   return edge(kids[i],start,end)
  }
  const lengths=e=>e.reduce((s,{part,start,end})=>s+walkLength(part.nodes,start,end),0);
  function pair(title,A,B,cut=false,equal=true){
   return {title,A,B,base:lengths(A)-lengths(B),generated:true,cut,equal}
  }
  const pairs=relations.filter(p=>p.title!=='Cierre de manga').map(p=>{
   const map=e=>{
    if(e.part.name===parent.name)return span(0,e.start,e.end);
    const i=parts.indexOf(e.part),at=k=>edited[i].nodes.findIndex(n=>n.edge===k);
    return edge(indexed[i],at(e.start),at(e.end))
   };
   return pair(p.title,p.A.map(map),p.B.map(map),!!p.cut,p.equal)
  });
  const A=right?span(1,'F','I'):span(0,'F','I'),B=right?span(0,'I','F'):span(1,'I','F');
  pairs.push(pair('Recorte nuevo · manga',[A],[B],true));
  const sides=right?[[span(0,8,'I'),span(1,'I','F'),span(0,'F',9)],[span(0,'J',11),span(0,'K','J'),span(0,10,'K')]]:
   [[span(0,8,'J'),span(0,'J','K'),span(0,'K',9)],[span(0,'I',11),span(1,'F','I'),span(0,10,'F')]];
  sides[0].forEach((e,i)=>pairs.push(pair('Cierre de manga · tramo '+(i+1),[e],[sides[1][i]])));
  const walks=[A,B].map(({part,start,end},i)=>({name:part.name,start,via:start+1,end,...(i?{}:{backward:true})}));
  const shapes=[...indexed.slice(0,index),main,panel,...indexed.slice(index+1)];
  check(parts.every(p=>{const q=reviewOutline(p.nodes);return q.area>0&&q.empty<0&&!reviewCrossing(q.lines)}),
   'Revisá el contorno original antes de separar la manga.');
  check(shapes.every(p=>{const q=reviewOutline(p.nodes);return q.area>0&&q.empty<0&&!reviewCrossing(q.lines)}),
   'Se encontró un cruce o un contorno inválido.');
  check(shapes.every(p=>p.nodes.every((n,i)=>n.edge===i))&&
   pairs.filter(p=>p.title.startsWith('Cierre de manga')||p.cut).every(p=>Math.abs(p.base)*model.scale<.001),
   'No se conservaron los tramos de la manga.');
  return {plan,shapes,pairs,walks,parent,edited}
 }
 function baseState(saved){
  // El original queda dentro del JSON sin foto para poder deshacer incluso
  // después de cerrar y volver a abrir la copia.
  const {source,mm,layer,format,ops,tuning,garment,collarGoals,walks,walkBook}=saved;
  return copy({source,mm,layer,format,ops,tuning,garment,collarGoals,walks,walkBook,photo:''})
 }
 function candidate(request){
  check(eligible(),'Abrí la campera del catálogo con la escala original.');
  if(frontOnly(pattern))return combine(pattern,request);
  const base=baseState(patternState()),model=preparePattern(base.source);
  model.shape=shapeProfile(model);
  const result=build(model,base,request);
  if(result.plan.alternative)return result;
  const {source,...origin}=base;
  const saved={format:'HilvanDXF5',source,layer:'1',mm:base.mm,photo:'',ops:{},walks:result.walks,
   sleeve:{version:1,origin,request:copy(request)}};
  const raw=result.shapes.slice();
  raw[4]={nodes:result.plan.panel};
  const transfer=transferWalkBook(saved,{parts:result.shapes,scale:model.scale},result.edited,raw,[0,1,2,3,3,4,5,6,7]);
  return {...result,saved,transfer}
 }
 // Combinar siempre sobre la copia lineal del delantero. La curva se
 // reconstruye por sus controles, sin convertirla a una polilínea DXF.
 function combinedParts(model,request,prior){
  const relations=jacketPilot.cutPairs(model);
  check(relations?.length,'No se reconocen las costuras del delantero.');
  const index=model.parts.length-5;
  const edited=model.parts.slice();
  if(prior.sleeve){
   // El DXF del delantero es lineal. Recuperar las marcas de la manga
   // en la misma fracción de cada lado, sin redondear sus controles.
   const source=prior.sleeve.whole[3].nodes,target=model.parts[index],nodes=[];
   const start=source[0].p,anchor=target.nodes[0].p;
   const vertices=source.filter((n,i)=>!i||source[i-1].edge!==n.edge);
   for(const [i,n] of source.entries()){
    const k=n.edge,a=target.nodes[k].p;
    if(!i||source[i-1].edge!==k){
     const expected=minus(n.p,start).map(x=>x*prior.scale);
     const actual=minus(a,anchor).map(x=>x*model.scale);
     check(dist(expected,actual)<.001,'La manga anterior no pertenece al delantero guardado.');
     nodes.push(target.nodes[k])
    }else{
     const b=next(target.nodes,k).p;
     const origin=vertices[k].p;
     const t=dist(origin,n.p)/dist(origin,next(vertices,k).p);
     nodes.push({p:mix(a,b,t),edge:k})
    }
   }
   edited[index]={...target,nodes}
  }
  const result=partition(model,request,model.parts,edited,index,relations);
  check(result.pairs.length===relations.length+3&&result.pairs.every(p=>Math.abs(p.base)*model.scale<.003),
   'No se conservaron las uniones de los dos recortes.');
  return {...result,index}
 }
 function combinedFrame(result,prior,front){
  const {index,shapes,plan}=result,raw=shapes.slice();
  if(front){
   const frontOrigins=index===5?[0,0,1,2,2]:[0,0,1,2];
   const origins=[...frontOrigins,...prior.parts.slice(3).map((_,i)=>i+3)];
   for(let i=0;i<raw.length;i++)raw[i]=i<index?front.raw[i]:prior.parts[origins[i]];
   return {raw,origins}
  }
  raw[index+1]={nodes:plan.panel};
  return {raw,origins:shapes.map((_,i)=>i<=index?i:i-1)}
 }
 function transferMarks(result,model,prior,front,edits){
  const {shapes}=result,{raw,origins}=combinedFrame(result,prior,front);
  const byDestination=new Map(),marks=[];
  const keep='La marca queda en la edición anterior. Revisá el destino antes del segundo recorte.';
  for(const [i,part] of prior.parts.entries()){
   const inserted=straightInsertions(part.nodes,edits[part.name]||[]);
   if(!inserted.length)continue;
   const targets=raw.flatMap((p,j)=>origins[j]===i?[{name:shapes[j].name,nodes:p.nodes}]:[]);
   const cache=new Map();
   for(const {operation,edge,t} of inserted){
    const a=part.nodes[edge],b=next(part.nodes,edge),length=dist(a.p,b.p);
    const tol=1e-6/prior.scale;
    if(!cache.has(edge))cache.set(edge,tramos.pieces(a,b,targets,tol,true));
    const hits=cache.get(edge),along=t*length;
    check(hits,keep);
    const matches=hits.filter(h=>h.lo-tol<=along&&along<=h.hi+tol);
    check(matches.length===1,'La marca coincide con el corte. '+keep);
    const hit=matches[0],fraction=(along-hit.lo)/(hit.hi-hit.lo);
    check(fraction>0&&fraction<1&&!(hit.lo>tol&&fraction<=.005)&&
     !(hit.hi<length-tol&&1-fraction<=.005),'La marca queda en el límite entre paños. '+keep);
    const j=shapes.findIndex(p=>p.name===hit.name),node=shapes[j].nodes[hit.start],end=next(shapes[j].nodes,hit.start);
    const reference=raw[j].nodes,vector=minus(end.p,node.p).map(x=>x*model.scale);
    const original=minus(next(reference,hit.start).p,reference[hit.start].p).map(x=>x*prior.scale);
    check(!node.r&&!end.l&&dist(vector,original)<.001,keep);
    const local=hit.reversed?1-fraction:fraction;
    const mark={id:i+'.'+operation,revision:1,role:'subdivision',
     source:{name:part.name,edge,t},target:{name:hit.name,edge:hit.start,t:local,backward:!!hit.reversed}};
    marks.push(mark);
    if(!byDestination.has(j))byDestination.set(j,new Map());
    const edges=byDestination.get(j);
    if(!edges.has(hit.start))edges.set(hit.start,[]);
    edges.get(hit.start).push(local)
   }
  }
  const indices=shapes.map(p=>p.nodes.map((_,i)=>i));
  const updated=shapes.slice();
  for(const [j,edges] of byDestination){
   const insert=(nodes,scale)=>{
    const expanded=[];
    for(const [i,node] of nodes.entries()){
     indices[j][i]=expanded.length;
     expanded.push({...node,edge:expanded.length});
     const end=next(nodes,i);
     const fractions=(edges.get(i)||[]).sort((a,b)=>a-b);
     let last=0;
     for(const t of fractions){
      const length=dist(node.p,end.p)*scale;
      check((t-last)*length>.001&&(1-t)*length>.001,'Las marcas quedan demasiado juntas. '+keep);
      expanded.push({p:mix(node.p,end.p,t),edge:expanded.length});
      last=t
     }
    }
    return expanded
   };
   updated[j]={...shapes[j],nodes:insert(shapes[j].nodes,model.scale)};
   raw[j]={...raw[j],nodes:insert(raw[j].nodes,prior.scale)}
  }
  const walks=(front?front.walks:result.walks).map(e=>{
   const j=shapes.findIndex(p=>p.name===e.name),at=indices[j];
   return {...e,start:at[e.start],end:at[e.end],via:at[e.via]}
  });
  const pairs=result.pairs.map(p=>{
   const map=e=>{
    const j=shapes.indexOf(e.part),at=indices[j];
    return {...e,part:updated[j],start:at[e.start],end:at[e.end]}
   };
   return {...p,A:p.A.map(map),B:p.B.map(map)}
  });
  const originsEdited=patternShapes(
   Object.fromEntries(Object.entries(edits).map(([name,list])=>[name,list.filter(op=>op[0]==='cut')])),
   false,{},prior,null);
  return {shapes:updated,pairs,walks,raw,origins,marks,originsEdited}
 }
 function verifyMarks(input,expected){
  const same=(a,b)=>b&&typeof b==='object'?
   a&&typeof a==='object'&&Array.isArray(a)===Array.isArray(b)&&Object.keys(a).length===Object.keys(b).length&&
    Object.entries(b).every(([k,value])=>Object.hasOwn(a,k)&&same(a[k],value)):a===b;
  check(expected.length&&same(input,expected),'Las marcas guardadas no coinciden con los bordes de origen y destino.')
 }
 function combine(model,request,front=null){
  check(Object.values(ops).every(list=>list.every(op=>['all','cut'].includes(op[0])))&&
   !Object.keys(params.tuning).length&&!dxfFit&&sameScale(mm,pattern.scale),
   'Guardá tus retoques y deshacelos antes del segundo recorte. Solo se trasladan inserciones en rectas.');
  const base=combinedParts(model,request,pattern);
  if(base.plan.alternative)return base;
  const origin=copy(patternState());
  origin.photo='';
  const edits=checkedOps(origin.ops,pattern.parts);
  const marked=Object.values(edits).some(list=>list.some(op=>op[0]==='cut'));
  check(!marked||writeMarkedDouble,'El traslado está desactivado. Conservá la edición anterior y sus marcas.');
  const result=marked?{...base,...transferMarks(base,model,pattern,front,edits)}:
   {...base,...combinedFrame(base,pattern,front),walks:front?front.walks:base.walks,originsEdited:pattern.parts};
  const {shapes,walks,raw,origins,originsEdited}=result;
  const saved={format:marked?'HilvanDXF7':'HilvanDXF6',source:model.source,layer:'1',mm:model.scale,ops:{},photo:'',walks,
   sleeve:{version:marked?3:2,origin,request:copy(request),...(marked?{front:front?.levels??null,marks:result.marks}:{})}};
  for(const [i,source] of origins.entries()){
   const list=edits[pattern.parts[source].name]?.filter(op=>op[0]==='all');
   if(list?.length)saved.ops[shapes[i].name]=list.map(([kind,,x,y])=>[kind,0,x*mm/model.scale,y*mm/model.scale])
  }
  checkedOps(saved.ops,shapes);
  const pairsNote=transferWalkBook(saved,{parts:shapes,scale:model.scale},originsEdited,raw,origins);
  const transfer=[marked?'Marcas trasladadas a la copia: '+result.marks.length+'.':'',pairsNote].filter(Boolean).join('\n');
  return {...result,saved,transfer}
 }
 function restoreCombined(model,saved){
  const data=saved.sleeve,base=data?.origin,q=data?.request;
  const marked=saved.format==='HilvanDXF7';
  check(data?.version===(marked?3:2)&&base?.photo===''&&base.layer==='1'&&
   saved.photo===''&&saved.layer==='1'&&saved.mm===model.scale&&!saved.fit&&!saved.tuning&&!saved.collarGoals&&
   q&&Object.keys(q).sort().join(',')==='a,b,d1,d2,side'&&
   ['HilvanDXF1','HilvanDXF5'].includes(base.format)&&!base.fit&&!base.tuning&&!base.collarGoals&&
   base.ops&&Object.values(base.ops).every(list=>Array.isArray(list)&&
    list.every(op=>op?.[0]==='all'||marked&&op?.[0]==='cut')),
   'El origen del segundo recorte es incompatible.');
  const prior=preparePattern(base.source);
  check(sameScale(base.mm,prior.scale),'La escala del proyecto anterior no coincide con su fuente.');
  prior.shape=shapeProfile(prior);
  if(base.format==='HilvanDXF5'){
   restore(prior,base);
   check(Object.keys(q).every(k=>base.sleeve.request[k]===q[k]),'La curva no corresponde a la manga anterior.')
  }else check(base.source.name===model.source.name&&base.source.text===model.source.text,'Cambió el delantero original.');
  const edits=checkedOps(base.ops,prior.parts);
  checkedWalks(base.walks,prior.parts,base.ops);
  checkedWalkBook(base.walkBook,prior.parts,base.ops);
  tramos.read(base.multiWalks,prior.parts);
  let result=combinedParts(model,q,prior);
  check(!result.plan.alternative,'La curva requiere una nueva elección.');
  if(marked){
   check(Object.keys(data).sort().join(',')==='front,marks,origin,request,version',
    'La copia con marcas contiene datos incompatibles.');
   let front=null;
   if(prior.sleeve){
    const levels=data.front;
    check(Array.isArray(levels)&&levels.length===3&&typeof levels[2]==='boolean',
     'Faltan las alturas del delantero guardado.');
    front=jacketPilot.frontGeometry(jacketPilot.frontParts(prior),levels,prior.scale,false);
    check(front.model.source.text===model.source.text,'El delantero guardado no coincide con el recorte de origen.')
   }else check(data.front===null,'El orden de los recortes guardados es incompatible.');
   const restored=transferMarks(result,model,prior,front,edits);
   verifyMarks(data.marks,restored.marks);
   result={...result,...restored}
  }
  model.parts=result.shapes;
  model.sleeve={data:copy(data),base,pairs:result.pairs,combined:true,format:saved.format};
  model.shape={groups:new Map(model.parts.map((p,id)=>[p.group,{...box(points(p.nodes)),id}]))}
 }
 function restore(model,saved){
  if(saved.format==='HilvanDXF6'||saved.format==='HilvanDXF7')return restoreCombined(model,saved);
  const data=saved.sleeve;
  check(data?.version===1&&data.origin?.photo===''&&saved.photo===''&&saved.layer==='1'&&
   saved.mm===model.scale&&!saved.fit&&!saved.tuning&&!saved.collarGoals&&!saved.armholeFit,
   'El recorte de manga no coincide con la versión, unidad o capa guardada.');
  const q=data.request;
  check(q&&typeof q==='object'&&Object.keys(q).sort().join(',')==='a,b,d1,d2,side','Faltan referencias del recorte de manga.');
  const base=baseState({...data.origin,source:model.source});
  check(Object.keys(data.origin).every(k=>['mm','layer','format','ops','tuning','garment','collarGoals','photo','walks','walkBook'].includes(k)),
   'La base del recorte tiene datos incompatibles.');
  const r=build(model,base,q);
  check(!r.plan.alternative,'La curva guardada necesita una nueva elección.');
  model.parts=r.shapes;
  model.sleeve={data:copy({version:1,origin:data.origin,request:q}),base,pairs:r.pairs,whole:r.edited};
  model.shape={groups:new Map(r.shapes.map((p,id)=>[p.group,{...box(points(p.nodes)),id}]))}
 }
 return {eligible,cut,candidate,restore,combine}
})();
