// Relaciones dirigidas entre recorridos. Los extremos pertenecen al DXF
// original del catálogo. La mesa vuelve a localizarlos por identidad de borde.
const seamFit=(()=>{
 const total=list=>list.reduce((s,e)=>s+e.len,0);
 const check=(ok,text)=>{if(!ok)throw Error(text)};
 const networks=new WeakMap();
 function network(model){
  if(networks.has(model))return networks.get(model);
  const {shape:{preset,linked}}=model;
  const parts=model.parts.filter(p=>!p.kitId&&!p.localPocket);
  if(!preset||!linked)return [];
  const find=re=>parts.find(p=>re.test(p.label)),pairs=[];
  const edge=(part,start,end)=>({part,start,end,len:walkLength(part.nodes,start,end)});
  const add=(title,a,b)=>{
   const A=[a].flat(),B=[b].flat();
   pairs.push({title,A,B,ratio:total(B)/total(A)})
  };
  const f=find(/^Delantero/),b=find(/^Espalda/),s=find(/^Manga/),leg=find(/^Trasero/);
  const wrist=find(/^(Medio puño|Puño( elástico)? x)/);
  if(wrist&&s){
   const i=s.nodes.length===121?71:s.nodes.length===20?9:17;
   const j=preset.publication?.key==='hugo'?1:0;
   const cuff=edge(wrist,j,j+1);
   add('Boca de manga y puño',edge(s,i,i+1),wrist.label.startsWith('Medio')?[cuff,cuff]:cuff)
  }
  const ankle=find(/^(Puño .*tobillo|Tobillo|Banda de pierna)/);
  if(ankle&&leg){
   const paco=preset.publication?.key==='paco',panel=find(/^Panel lateral/);
   const hem=paco?[edge(f,29,30),edge(leg,50,51)]:
    [edge(f,24,25),leg.nodes.length===28?edge(leg,14,15):edge(leg,24,25)];
   if(panel)hem.push(edge(panel,6,7));
   add('Botamanga y banda',hem,edge(ankle,0,1))
  }
  const band=find(/^(Cintura|Banda de cintura|Bajo busto)$/);
  if(band&&b&&f.nodes.length!==52){
   const panel=find(/^Panel lateral/),hugo=preset.publication?.key==='hugo';
   const hem=(p,i)=>edge(p,i,p.nodes.length-i);
   const lower=hugo?[edge(f,0,1),edge(b,0,1)]:panel?
    [edge(f,29,30),edge(panel,11,12)]:f.label.includes('x2')?
     [f.nodes.length===26?edge(f,24,25):edge(f,33,41)]:[];
   const runs=hugo?[...lower,...lower]:[
    ...lower,...lower,...(lower.length?[]:[hem(f,f.nodes.length===82?33:f.nodes.length===50?24:25)]),
    hem(b,panel?24:b.nodes.length===82?33:b.nodes.length===50?24:25)];
   add('Ruedo y banda',runs,edge(band,0,1))
  }
  const flap=find(/^Tapa( de bolsillo)? x/),pocket=find(/^Bolsillo x/);
  if(flap&&pocket)add('Bolsillo y tapa',edge(pocket,0,1),edge(flap,0,1));
  if(find(/^Vivo bolsillo/))add('Bolsillo y vivo',edge(find(/^Bolsillo trasero/),0,1),edge(find(/^Vivo bolsillo/),0,1));
  const placket=find(/^Cartera$/);
  if(placket&&f.label.includes('x2'))add('Centro delantero y cartera',edge(f,41,0),edge(placket,0,1));
  const binding=find(/^Vivo de sisa/);
  if(binding)add('Sisas y vivo',[edge(f,27,91),edge(b,27,91)],edge(binding,0,1));
  if(preset.publication?.key==='hugo'){
   add('Centro y lateral de capucha',edge(find(/^Centro capucha/),1,2),edge(find(/^Capucha lateral/),71,173));
   add('Bolsillo y vista',edge(find(/^Medio canguro/),1,29),edge(find(/^Vista bolsillo/),0,30))
  }
  const facing=find(/^Vista cierre/),bag=find(/^Fondo bolsillo/);
  if(facing&&bag)add('Fondo de bolsillo y vista',edge(bag,0,bag.nodes.length===6?2:8),edge(facing,0,1));
  const strap=find(/^Bretel/);
  if(strap)for(const p of [f,b])for(const flip of [false,true]){
   const n=p.nodes.length;
   add('Bretel y '+p.label.toLowerCase()+' · lado '+(flip?2:1),
    flip?edge(p,n-9,n-8):edge(p,8,9),edge(strap,1,2))
  }
  const fly=find(/^Vista (botonera|botamanga)/);
  if(fly){
   const buttons=fly.nodes.length===14;
   add(buttons?'Costado y botonera':'Abertura y vista de botamanga',edge(f,25,buttons?0:26),edge(fly,0,buttons?6:1))
  }
  const piping=find(/^Vivo de ruedo/),stripe=find(/^Panel lateral/);
  if(piping&&stripe)add('Ruedo con panel y vivo',[edge(f,24,25),edge(leg,24,25),edge(stripe,6,7)],edge(piping,0,1));
  if(preset.name==='Musculosa nadadora'){
   for(const i of [9,49])add('Vivo y sisas · lado '+(i===9?1:2),[edge(f,i,i+8),edge(b,i,i+8)],edge(find(/^Vivo sisa/),0,1))
  }
  const zip=find(/^Tapacierre/),guard=find(/^Vista de cierre/);
  if(zip&&guard)add('Vista y tapacierre',edge(guard,0,1),edge(zip,0,1));
  else if(zip&&f.label.includes('x2')){
   const run=[edge(f,f.nodes.length-1,0)],collar=find(/^Cuello (alto|bajo)/);
   for(const part of [collar,band])if(part)run.push({...edge(part,1,2),weight:.5,len:walkLength(part.nodes,1,2)/2});
   add('Centro delantero y tapacierre',run,edge(zip,0,1))
  }
  if(preset.name==='Cárdigan')add('Abertura y vista',edge(f,34,1),edge(find(/^Vista x2/),0,1));
  if(preset.name==='Saco de solapa')add('Escote y solapa',edge(f,0,1),edge(find(/^Solapa/),4,0));
  if(preset.name==='Jean recto')add('Alto de pretina y pasacinto',edge(find(/^Pretina/),1,2),edge(find(/^Pasacinto/),0,1));
  const expand=list=>list.flatMap(({name,i,j,count})=>Array(count).fill(edge(parts.find(p=>p.name===name),i,j)));
  for(const j of linked.joins)add(j.title,expand(j.driver),expand(j.follower));
  const known=catalogSeams(preset,parts)??autoStitches.compare(parts,parts,preset);
  for(const {title,A,B} of known){
   if(/^Vivo (delantero|trasero|de cuello)$|^Base y cuerpo$/.test(title))continue;
   add(title,A,B)
  }
  networks.set(model,pairs);
  return pairs
 }

 // Derivada de una longitud poligonal respecto de cada extremo.
 function measure(path,points,gradient,weight){
  let length=0;
  for(const {start,end,weight:count=1} of path){
   for(let a=start;a!==end;){
    const b=points[a].next,u=points[a].p,v=points[b].p;
    const x=v[0]-u[0],y=v[1]-u[1],d=Math.hypot(x,y);
    check(d>1e-9,'Hay puntos superpuestos en la unión.');
    length+=count*d;
    if(gradient){
     const k=weight*count/d;
     gradient[2*b]+=x*k;gradient[2*b+1]+=y*k;
     gradient[2*a]-=x*k;gradient[2*a+1]-=y*k
    }
    a=b
   }
  }
  return length
 }
 // Proyectar simultáneamente las diferencias de recorrido. La matriz pequeña
 // tiene una fila por restricción. La regularización admite pares repetidos.
 function solve(rows){
  const dot=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s};
  const m=rows.map(({g,error},i)=>[...rows.map(({smooth},j)=>dot(g,smooth)+(i===j?1e-8:0)),error]);
  for(let i=0;i<m.length;i++){
   const pivot=m[i][i];
   for(let k=i;k<=m.length;k++)m[i][k]/=pivot;
   for(let j=0;j<m.length;j++)if(j!==i){
    const factor=m[j][i];
    for(let k=i;k<=m.length;k++)m[j][k]-=factor*m[i][k]
   }
  }
  return m.map(row=>row.at(-1))
 }
 function prepare(parts){
  const points=[],byName=new Map();
  for(const part of parts){
   const offset=points.length,n=part.nodes.length;
   check(n<=500&&part.nodes.every(v=>!v.l&&!v.r),'Revisá manualmente las curvas editadas o los contornos muy densos.');
   const map=new Map(),coords=part.nodes.map(v=>v.p),bounds=box(coords);
   const radius=Math.max(bounds.w,bounds.h)*.24;
   const rect=n===4&&coords.every(([x,y],i)=>Math.abs(x-coords[(i+1)%n][0])<1e-7||Math.abs(y-coords[(i+1)%n][1])<1e-7);
   part.nodes.forEach((v,i)=>{
    if(!map.has(v.edge))map.set(v.edge,offset+i);
    points.push({p:v.p.slice(),next:offset+(i+1)%n,name:part.name,i,coords,offset,radius,rect})
   });
   byName.set(part.name,{map,offset})
  }
  const locate=({part,start,end,manual,weight})=>{
   const {map,offset}=byName.get(part.name);
   const position=i=>manual?offset+i:map.get(i);
   const a=position(start),b=position(end);
   check(Number.isInteger(a)&&Number.isInteger(b)&&a!==b,'Faltan extremos de la unión.');
   return {start:a,end:b,weight}
  };
  return {points,locate}
 }
 // Solo los vértices con gradiente distinto de cero necesitan una vecindad.
 // Sus pesos se mantienen fijos durante las iteraciones de una propuesta.
 function neighborhood(point){
  if(point.neighbors)return point.neighbors;
  const {coords,offset,radius,rect,i}=point,[u,v]=coords[i],neighbors=[];
  const limit=-Math.log(.00001)*radius*radius;
  for(let j=0;j<coords.length;j++){
   const dx=u-coords[j][0],dy=v-coords[j][1],d2=dx*dx+dy*dy;
   if(rect)neighbors.push([2*(offset+j),Number(Math.abs(dx)<1e-7),Number(Math.abs(dy)<1e-7)]);
   else if(d2<limit){
    const w=Math.exp(-d2/(radius*radius));
    neighbors.push([2*(offset+j),w,w])
   }
  }
  point.neighbors=neighbors;
  return neighbors
 }
 function smoothGradient(points,g){
  const result=new Float64Array(g.length);
  for(let i=0;i<points.length;i++){
   const x=g[2*i],y=g[2*i+1];
   if(!x&&!y)continue;
   for(const [k,u,v] of neighborhood(points[i])){
    result[k]+=u*x;result[k+1]+=v*y
   }
  }
  return result
 }
 // Criterio geométrico del banco de regresión, en mm.
 const cuffEpsilon=.001,wristTitle='Boca de manga y puño',applyDeclaredSeamRules=true;
 function cuffSides(nodes,scale){
  if(nodes.some((v,i)=>v.l||v.r||!Number.isInteger(v.edge)||v.edge<0||v.edge>3||
   i&&v.edge<nodes[i-1].edge))return null;
  const corners=[0,1,2,3].map(edge=>nodes.findIndex(v=>v.edge===edge));
  if(corners[0]!==0||corners.includes(-1))return null;
  const sides=[];
  for(const [edge,index] of corners.entries()){
   const from=nodes[index].p,to=nodes[corners[(edge+1)%4]].p;
   const [x,y]=minus(to,from).map(n=>n*scale),length=Math.hypot(x,y);
   if(!Number.isFinite(length)||length<=cuffEpsilon||Math.min(Math.abs(x),Math.abs(y))>cuffEpsilon)return null;
   let previous=0;
   for(let i=index+1;i<(corners[edge+1]??nodes.length);i++){
    const [u,v]=minus(nodes[i].p,from).map(n=>n*scale);
    const along=(u*x+v*y)/length,off=(u*y-v*x)/length;
    if(!Number.isFinite(along)||!Number.isFinite(off)||Math.abs(off)>cuffEpsilon||
     along-previous<=cuffEpsilon||length-along<=cuffEpsilon)return null;
    previous=along
   }
   sides.push([x,y])
  }
  const horizontal=([x,y])=>Math.abs(x)>Math.abs(y);
  if(horizontal(sides[0])===horizontal(sides[1])||
   [0,1].some(i=>Math.hypot(...plus(sides[i],sides[i+2]))>cuffEpsilon))return null;
  return sides
 }
 function cuffChange(prior,after,scale,side,target){
  const opposite=(side+2)%4;
  const sameInventory=prior.length===after.length&&prior.every((v,i)=>v.edge===after[i].edge);
  const widths=[side,opposite].map(i=>{
   const from=after.find(v=>v.edge===i),to=after.find(v=>v.edge===(i+1)%4);
   return from&&to?dist(from.p,to.p)*scale:null
  });
  const before=cuffSides(prior,scale),sides=sameInventory&&cuffSides(after,scale);
  if(!before||!sides)return {valid:false,widths};
  const factor=target/Math.hypot(...before[side]);
  const valid=Number.isFinite(factor)&&factor>0&&before.every((vector,i)=>{
   const expected=i%2===side%2?vector.map(n=>n*factor):vector;
   return dist(expected,sides[i])<=cuffEpsilon
  });
  return {valid,widths}
 }
 function inspectCuff(pair,parts,edits,pattern,mm){
  const {A,B}=pair,{part:mother,start,end}=B[0];
  const piece=parts.find(p=>p.name===mother.name);
  const message='Revisá '+piece.label+' manualmente. No se pudo verificar el puño rectangular. Se conserva tu edición.';
  const count=mother.label.startsWith('Medio puño')?2:1;
  // Un ajuste confirmado también guarda operaciones p. Con cuatro esquinas
  // todavía se puede verificar el rectángulo sin atribuirle un papel a un nodo.
  const cornersOnly=piece.nodes.length===4;
  check(pattern.shape.preset&&Number.isFinite(mm)&&mm>0&&mm===pattern.scale&&network(pattern).includes(pair)&&
   A.length===1&&A[0].end===A[0].start+1&&end===start+1&&
   B.length===count&&B.every(e=>e===B[0])&&mother.nodes.length===4&&
   (edits[mother.name]||[]).every(([kind])=>kind==='cut'||kind==='all'||cornersOnly&&kind==='p'),message);
  const original=cuffSides(mother.nodes,mm),current=cuffSides(piece.nodes,mm);
  check(original&&current&&original.every(([x,y],i)=>x*current[i][0]+y*current[i][1]>0&&
   (Math.abs(x)>Math.abs(y))===(Math.abs(current[i][0])>Math.abs(current[i][1]))),message);
  return {piece,side:start,count}
 }
 function solveShape(pairs,index,percent,baseEdits=ops,lockedNames=[],scope=null){
  check(Number.isInteger(percent)&&Math.abs(percent)<=10,'Elegí un porcentaje entero entre −10 y 10.');
  check(Number.isInteger(index)&&pairs[index],'Elegí una unión de la lista.');
  const model=scope?.model||pattern,scale=scope?.model.scale??mm,tuning=scope?.tuning||params.tuning,fit=scope?null:dxfFit;
  const names=new Set(pairs.flatMap(p=>[...p.A,...p.B].map(e=>e.part.name)));
  const parts=patternShapes(baseEdits,false,tuning,model,fit).filter(p=>(scope?p.closed:editablePart(p))&&names.has(p.name));
  check(parts.length===names.size,'Faltan piezas de la unión. Revisá la capa activa.');
  const wrist=pairs[index].title===wristTitle;
  const verified=wrist?inspectCuff(pairs[index],parts,baseEdits,model,scale):null;
  const {points,locate}=prepare(parts);
  const title=pairs[index]?.title,group=s=>s.replace(/ · (lado [12]|izq\.|der\.)$/,'');
  // Al variar el puño se mantienen fijos los recorridos ya ajustados del cuello.
  const constraints=pairs.map(({title:name,A,B,ratio})=>{
   const a=A.map(locate),b=B.map(locate);
   const selected=title&&group(name)===group(title);
   const locked=wrist&&/Escote|Pie y cuello/.test(name);
   return {a,b,ratio,target:selected||locked?measure(a,points)*(selected?1+percent/100:1):0}
  });
  // Mover sólo los extremos de la boca y los cuatro puntos del puño
  // cuando el resto de las relaciones ya coincide con la base.
  const cuff=constraints[index];
  if(wrist&&constraints.every(({a,b,ratio})=>Math.abs(measure(a,points)*ratio-measure(b,points))*scale<.0001)){
   const {start,end}=cuff.a[0],name=points[cuff.b[0].start].name;
   points.forEach((p,i)=>{
    if(p.name!==name)p.neighbors=i===start||i===end?[[2*i,1,1]]:[]
   })
  }
  for(const p of points)if(lockedNames.includes(p.name))p.neighbors=[];
  const selected=constraints[index];
  const readings=()=>[selected.a,selected.b].map(path=>measure(path,points)*scale);
  const initial=readings();
  let maxError=Infinity;
  for(let step=0;step<16;step++){
   const rows=[];
   const row=(g,error)=>rows.push({g,error});
   for(const {a,b,ratio,target} of constraints){
    const g=new Float64Array(points.length*2);
    const x=measure(a,points,g,-ratio),y=measure(b,points,g,1);
    row(g,x*ratio-y);
    if(target){
     const h=new Float64Array(g.length);
     measure(a,points,h,1);row(h,target-x)
    }
   }
   maxError=Math.max(...rows.map(r=>Math.abs(r.error)*scale));
   if(maxError<.0001)break;
   for(const row of rows)row.smooth=smoothGradient(points,row.g);
   const weights=solve(rows);
   rows.forEach(({smooth},i)=>{
    for(let j=0;j<points.length;j++){
     points[j].p[0]+=smooth[j*2]*weights[i];
     points[j].p[1]+=smooth[j*2+1]*weights[i]
    }
   })
  }
  check(maxError<.0001,'Las uniones entran en conflicto. Probá un cambio menor o revisá los extremos.');
  const edits=copy(baseEdits),changed=new Set(),original=new Map(parts.map(p=>[p.name,p]));
  for(const {p,name,i} of points){
   const base=original.get(name).nodes[i].p;
   const delta=[p[0]-base[0],p[1]-base[1]];
   if(Math.hypot(...delta)<1e-10)continue;
   check(Math.hypot(...delta)*scale<=120,'El ajuste desplaza un punto más de 120 mm. Reducí el cambio.');
   (edits[name]??=[]).push(['p',i,...delta]);
   changed.add(name)
  }
  checkedOps(edits,model.parts);
  const candidates=patternShapes(edits,false,tuning,model,fit);
  if(verified){
   const {piece,side,count}=verified,next=candidates.find(p=>p.name===piece.name);
   const target=selected.target*selected.ratio*scale/count;
   const {valid,widths}=cuffChange(piece.nodes,next.nodes,scale,side,target);
   const format=n=>Number.isFinite(n)?n.toLocaleString('es-AR',{minimumFractionDigits:2,maximumFractionDigits:2})+' mm':'sin medida';
   check(valid,piece.label+' · La propuesta deforma el puño rectangular. Borde de unión: '+format(widths[0])+
    '. Borde opuesto: '+format(widths[1])+'. Se conserva tu edición.')
  }
  const result=candidates.filter(p=>changed.has(p.name));
  for(const part of result){
   const q=reviewOutline(part.nodes);
   check(q.empty<0&&q.area>0&&!reviewCrossing(q.lines),'Revisá el contorno de '+part.label+'. Probá un cambio menor.')
  }
  return {edits,result,maxError,initial,lengths:readings()}
 }
 function balance(model,tuning,pairs){
  const index=pairs.findIndex(p=>p.title!==wristTitle);
  return solveShape(pairs,Math.max(0,index),0,{},[],{model,tuning}).edits
 }
 function markInputs(pairs){
  const names=new Set(pairs.flatMap(p=>[...p.A,...p.B].map(e=>e.part.name)));
  return pattern.parts.filter(p=>names.has(p.name)).flatMap(part=>(ops[part.name]||[])
   .flatMap(([kind],operation)=>kind==='cut'?[{part,operation,id:part.name+' · '+(operation+1)}]:[]))
 }
 // Medir desde la arista original aunque una marca haya subdividido el borde.
 function pathMeasure(shapes){
  const parts=new Map(shapes.map(p=>[p.name,p.nodes]));
  return edges=>edges.reduce((sum,e)=>{
   const ns=parts.get(e.part.name),at=edge=>e.manual?edge:ns.findIndex(n=>n.edge===edge);
   const a=at(e.start),b=at(e.end);
   check(a>=0&&b>=0&&a<ns.length&&b<ns.length,'Falta una referencia de la unión.');
   return sum+walkLength(ns,a,b)*(e.weight||1)*mm
  },0)
 }
 function propose(pairs,index,percent,{policies={},locked=[],intervals=false}={}){
  const inputs=markInputs(pairs),requested=Object.keys(policies);
  if(!inputs.length&&!requested.length&&!intervals&&!params.placements?.length)
   return solveShape(pairs,index,percent,ops,locked);
  const manual='Revisá las marcas a mano o elegí una referencia para cada inserción que deba moverse.';
  const prior=patternShapes(ops,false,params.tuning);
  let plan;
  if(requested.length){
   check(mm===pattern.scale&&mm>0&&requested.length===inputs.length&&
    !pairs.some(p=>[...p.A,...p.B].some(e=>e.manual))&&
    inputs.every(m=>['fraction','fractionEnd','start','end'].includes(policies[m.id])),manual);
   const mother=copy(ops),marks=new Map();
   for(const {part} of inputs){
    if(marks.has(part.name))continue;
    const edits=mother[part.name],first=edits.findIndex(op=>op[0]==='cut');
    check(edits.slice(first).every(([kind])=>kind==='cut'||kind==='all'),manual);
    marks.set(part.name,straightInsertions(part.nodes,edits.slice(first)).map(m=>({...m,operation:m.operation+first})));
    mother[part.name]=edits.filter(op=>op[0]!=='cut')
   }
   plan=solveShape(pairs,index,percent,mother,locked);
   const before=patternShapes(mother,false,params.tuning),after=patternShapes(plan.edits,false,params.tuning);
   for(const [name,list] of marks){
    const ns=before.find(p=>p.name===name).nodes,dst=after.find(p=>p.name===name).nodes;
    const positions=[];
    for(const {edge,t,operation} of list){
     check(!ns[edge].r&&!dst[edge].r,manual);
     const old=dist(ns[edge].p,next(ns,edge).p)*mm,length=dist(dst[edge].p,next(dst,edge).p)*mm;
     const mode=policies[name+' · '+(operation+1)];
     const fraction=mode==='start'?t*old/length:mode==='end'?1-(1-t)*old/length:t;
     positions.push({edge,t,fraction,length})
    }
    positions.sort((a,b)=>b.edge-a.edge||b.t-a.t);
    let edge=-1,end=1;
    for(const p of positions){
     if(p.edge!==edge){edge=p.edge;end=1}
     check(p.fraction*p.length>.001&&(end-p.fraction)*p.length>.001,'Las referencias de las marcas se cruzan o salen del borde. '+manual);
     plan.edits[name].push(['cut',edge,p.fraction/end,0]);end=p.fraction
    }
   }
   checkedOps(plan.edits,pattern.parts)
  }else plan=solveShape(pairs,index,percent,ops,locked);
  const candidate=patternShapes(plan.edits,false,params.tuning);
  if(requested.length){
   const length=pathMeasure(candidate);
   check(pairs.every(p=>Math.abs(length(p.B)-p.ratio*length(p.A))<=.001),'La copia con marcas alteró otra unión. Se conserva tu edición.')
  }
  const equal=(a,b)=>dist(a.p,b.p)*mm<.001;
  for(const {part} of inputs){
   if(requested.length)break;
   const src=prior.find(p=>p.name===part.name).nodes,dst=candidate.find(p=>p.name===part.name).nodes;
   for(const [i,n] of src.entries())if(i&&n.edge===src[i-1].edge){
    const start=src.findIndex(v=>v.edge===n.edge),end=src.findIndex(v=>v.edge===(n.edge+1)%part.nodes.length);
    check([start,i,end].every(k=>k>=0&&equal(src[k],dst[k])),manual)
   }
  }
  const result=candidate.filter((p,i)=>p.nodes.length!==prior[i].nodes.length||p.nodes.some((n,j)=>{
   const old=prior[i].nodes[j];
   return n.edge!==old.edge||['p','l','r'].some(key=>!!n[key]!==!!old[key]||n[key]&&dist(n[key],old[key])*mm>1e-7)
  }));
  for(const p of result){
   const q=reviewOutline(p.nodes);
   check(!locked.includes(p.name)&&q.empty<0&&q.area>0&&!reviewCrossing(q.lines),'Revisá '+p.label+' antes de aplicar.');
  }
  for(const place of params.placements||[]){
   if(!result.some(p=>p.name===place.name||p.name===place.target))continue;
   const report=accessoryOutline(place,candidate);
   check(report&&!report.warning,'Revisá el contacto del accesorio antes de aplicar.')
  }
  let audit=[];
  if(intervals){
   const pair=pairs[index];
   check(pair.A.length===1&&pair.B.length===1&&[...pair.A,...pair.B].every(e=>e.manual&&e.via!==undefined),
    'Marcá una vía en ambos recorridos A y B antes de exigir las proporciones por tramo.');
   const measure=(parts,e)=>walkIntervals(parts.find(p=>p.name===e.part.name).nodes,e)
    .map(chain=>chain.map(edge=>edge.map(p=>p.map(n=>n*mm))));
   const [a,b]=[pair.A[0],pair.B[0]],x=measure(prior,a),y=measure(prior,b),u=measure(candidate,a),v=measure(candidate,b);
   audit=x.map((chain,i)=>{
    const reference=flatJoin.drawingInterval(chain,y[i],10);
    return flatJoin.compareInterval(u[i],v[i],{ratio:reference.right/reference.left,extra:0,tolerance:.001})
   });
   check(audit.every(r=>r.status==='dentro'),'La propuesta cambia la proporción de un tramo A/B o falta certeza. Revisá ambos intervalos.')
  }
  return {...plan,result,audit}
 }
 function options(){
  if(!pattern?.shape.linked||pattern.sleeve||dxfFit||!mm)return [];
  const pairs=network(pattern).filter(pair=>[...pair.A,...pair.B].every(e=>pieceKit.active(pattern,e.part)));
  if(walks.every(Boolean)){
   const parts=currentShapes();
   const edges=walks.map(w=>{
    const part=parts.find(p=>p.name===w.name);
    return part&&{...w,part,manual:true,len:walkLength(part.nodes,w.start,w.end)}
   });
   if(edges.every(Boolean))pairs.push({title:'Recorridos A y B · proporción actual',A:[edges[0]],B:[edges[1]],ratio:edges[1].len/edges[0].len})
  }
  return pairs
 }
 let draft=null,release=null,fitPreview=null;
 function dismiss(){
  release?.();release=null
 }
 function overlay(u){
  if(!draft)return '';
  let out='<g class="seamOverlay" fill="none" pointer-events="none">';
  for(const {base,prior,next} of draft){
   for(const [part,ink,width,dash] of [[base,'--mark',2,'1 4'],[prior,'--previous',2,'5 3'],[next,'--proposal',2.8,'']]){
    out+='<path d="'+contour(part.nodes)+'" stroke="var('+ink+')" stroke-width="'+width+
     '" stroke-dasharray="'+dash+'" vector-effect="non-scaling-stroke"/>'
   }
  }
  return out+'</g>'
 }
 // La base sigue el borde de catálogo. Los recorridos manuales usan los
 // índices de la copia, que incluyen las subdivisiones recreadas en la base.
 function describe(pair,plan,prior,marks,settings,pairs){
  const groups=[pair.A,pair.B],manual=pair.A[0].manual;
  const originals=manual&&originalWalkParts(prior);
  const base=groups.map(edges=>manual?originals&&walkLength(originals.find(p=>p.name===edges[0].name).nodes,
   edges[0].start,edges[0].end)*mm:total(edges)*mm);
  const summary=groups.map((edges,i)=>{
   const path=edges.map(e=>{
    const nodes=prior.find(p=>p.name===e.part.name).nodes;
    const at=k=>1+(e.manual?k:nodes.findIndex(n=>n.edge===k));
    const ends=[at(e.start),at(e.end)];
    if(e.backward)ends.reverse();
    return e.part.label+' '+ends.join(' → ')+(e.via!==undefined?' · vía '+at(e.via):'')+(e.weight?' × '+e.weight:'')
   });
   return 'AB'[i]+' · '+path.join(' + ')+'\nBase '+(base[i]===null?'sin correspondencia':collarNumber(base[i])+' mm')
  });
  const changed=plan.result.map(p=>p.name),names=parts=>parts.map(p=>p.label||p.name).join(', ')||'ninguna';
  const diff=([a,b])=>collarNumber(a-b);
  $('seamRelation').textContent='B/A · '+pair.ratio.toLocaleString('es-AR',{maximumFractionDigits:6})+
   (manual?' de la copia':' de la base')+'\nTotal A − B · '+diff(plan.initial)+' → '+diff(plan.lengths)+' mm';
  const details=['Cambian · '+names(plan.result),'Sin cambio · '+names(prior.filter(p=>!changed.includes(p.name))),
   'Fijadas · '+names(prior.filter(p=>settings.locked.includes(p.name))),...summary];
  const proposed=patternShapes(plan.edits,false,params.tuning);
  const from=pathMeasure(prior),to=pathMeasure(proposed);
  const linked=pairs.filter(p=>p!==pair&&[...p.A,...p.B].some(e=>changed.includes(e.part.name)));
  details.push('Otras uniones en las piezas que cambian · '+linked.length);
  for(const p of linked){
   const measure=fn=>[fn(p.A),fn(p.B)],old=measure(from),updated=measure(to);
   const lengths=values=>values.map(n=>collarNumber(n)).join(' / ');
   const residual=([a,b])=>collarNumber(b-a*p.ratio);
   details.push(p.title+' · A / B en mm · '+lengths(old)+' → '+lengths(updated)+
    '\nDesvío de la proporción B/A '+p.ratio.toLocaleString('es-AR',{maximumFractionDigits:6})+
    ' · '+residual(old)+' → '+residual(updated)+' mm')
  }
  const labels={fraction:'fracción desde el inicio',fractionEnd:'fracción desde el fin',start:'distancia desde el inicio',end:'distancia desde el fin'};
  details.push('Inserciones · '+(marks.map(({id})=>id+' ('+(labels[settings.policies[id]]||'sin traslado')+')').join(', ')||'ninguna'));
  if(manual&&walks.every(w=>w.via!==undefined)){
   const a=measuredWalkIntervals(prior),b=measuredWalkIntervals(proposed);
   const row=r=>[r.left,r.right,r.left-r.right].map(n=>collarNumber(n*mm)).join(' / ');
   details.push('Tramos A / B / A − B en mm · actual → propuesta',...a.map((r,i)=>(i+1)+' · '+row(r)+' → '+row(b[i])))
  }else details.push('Sin tramos comparables. Para medirlos, elegí recorridos A y B con una vía en cada uno.');
  $('seamDetails').textContent=details.join('\n')
 }
 function open(){
  dismiss();
  $('lessonReview').hidden=true;
  const section=$('seamFit'),select=$('seamChoice'),amount=$('seamAmount'),apply=$('seamApply');
  const preview=$('seamChanges'),measures=$('seamMeasures'),report=$('seamReport');
  const text=$('seamResult'),drawing=$('seamDrawing'),pairs=options();
  const dialog=$('reviewDialog'),outcome=$('seamReadout');
  let recenter=null,pending;
  function protect(on){
   for(const id of ['accessoryReview','panelReview','jacketReview','sleeveReview','collarReview'])$(id).inert=on
  }
  function clear(){
   clearTimeout(pending);fitPreview=null;$('seamOutcome').scrollTop=0;
   if(draft){
    draft=null;stage.querySelector('.seamOverlay')?.remove();
    if(recenter&&recenter.fit===center&&recenter.source===pattern){
     center=recenter.center;zoom=recenter.zoom;redesk(true)
    }
    recenter=null
   }
   protect(false);
   $('seamDiscard').hidden=true;
   preview.hidden=true;measures.replaceChildren();report.hidden=true;report.open=false;
   apply.hidden=true;apply.disabled=true;apply.onclick=null;text.textContent='';drawing.replaceChildren()
  }
  release=clear;
  function invalidate(cause){
   if(preview.hidden)return;
   clear();text.textContent='La edición cambió ('+cause+'). Volvé a elegir un porcentaje para ver el cambio.';outcome.scrollTop=0
  }
  $('seamDiscard').onclick=()=>{clear();amount.value='0';showCurrent();amount.focus()};
  clear();section.open=false;section.hidden=!pairs.length;
  if(section.hidden)return;
  const ruleBox=$('seamPolicies'),locked=$('seamLocked'),intervals=$('seamIntervals');
  ruleBox.replaceChildren();locked.replaceChildren();intervals.checked=false;$('seamRules').open=false;
  const marks=markInputs(pairs);
  const policyFields=marks.map(({part,id})=>{
   const label=document.createElement('label'),field=document.createElement('select');
   label.textContent=part.label+' · inserción '+id.split(' · ').at(-1)+' ';
   for(const [value,name] of [['','Revisar'],['fraction','Fracción desde el inicio'],['fractionEnd','Fracción desde el fin'],
    ['start','Distancia desde el inicio'],['end','Distancia desde el fin']]){
    const option=document.createElement('option');option.value=value;option.textContent=name;field.append(option)
   }
   field.value='';field.onchange=()=>invalidate('marca');label.append(field);ruleBox.append(label);
   return {id,field}
  });
  if(policyFields.length)$('seamRules').open=true;
  const names=new Set(pairs.flatMap(p=>[...p.A,...p.B].map(e=>e.part.name)));
  for(const p of pattern.parts.filter(p=>names.has(p.name))){
   const option=document.createElement('option');option.value=p.name;option.textContent=p.label;locked.append(option)
  }
  locked.onchange=intervals.onchange=()=>invalidate('piezas fijas o tramos');
  const rules=()=>({policies:Object.fromEntries(policyFields.filter(p=>p.field.value).map(p=>[p.id,p.field.value])),
   locked:[...(locked.selectedOptions||[])].map(o=>o.value),intervals:intervals.checked});
  $('seamCount').textContent=pairs.length+(pairs.length===1?' opción':' opciones');
  select.replaceChildren();
  for(const [i,pair] of pairs.entries()){
   const item=document.createElement('option');
   item.value=i;item.textContent=pair.title;select.append(item)
  }
  const labels=edges=>[...new Set(edges.map(e=>e.part.label||e.part.name))].join(' + ');
  function showCurrent(){
   const pair=pairs[Number(select.value)],summary=$('seamCurrent');
   summary.textContent='';
   if(!section.open||!pair||!mm||pattern!==source)return;
   try{
    const measure=pathMeasure(patternShapes(ops,false,params.tuning));
    summary.textContent='Ahora · '+[pair.A,pair.B].map(edges=>labels(edges)+' '+collarNumber(measure(edges))+' mm').join('  /  ')
   }catch(e){summary.textContent=e.message}
  }
  select.value='0';amount.value='0';
  section.ontoggle=showCurrent;
  select.onchange=()=>{clear();amount.value='0';showCurrent()};
  amount.oninput=()=>{
   clear();
   if(!amount.value.trim())return;
   const state=JSON.stringify(signature());
   pending=setTimeout(()=>{
    if(dialog.open&&pattern===source&&state===JSON.stringify(signature()))calculate()
   },200)
  };
  amount.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();calculate()}};
  for(const [id,n] of [['seamReduce',-5],['seamBase',0],['seamGrow',5]]){
   $(id).onclick=()=>{amount.value=String(n);calculate()}
  }
  const source=pattern;
  const signature=()=>({
   'escala':JSON.stringify([pattern.scale,mm,originalCalibration]),
   'pieza o borde':JSON.stringify([piece,idx,handle,tool,mode,seamIndex,walkSlot,walkStart]),
   'unión o marcas':JSON.stringify([walks,walkBook,select.value,rules(),options().map(p=>[p.title,p.ratio,
    ...[p.A,p.B].map(edges=>edges.map(e=>[e.part.name,e.start,e.end,e.weight,e.len]))])]),
   'objetivo':amount.value,
   'geometría':JSON.stringify([pattern.source,deskLayer(),ops,params.tuning,params.placements,scene,pattern.parts,dxfFit]),
   'revisión del proyecto':materialRevision
  });
  function calculate(){
   clear();outcome.scrollTop=0;
   try{
    const active=options(),index=Number(select.value);
    check(mm,'Sin escala. Calibrá la copia antes de calcular.');
    check(pattern===source&&active.length===pairs.length&&active.every((p,i)=>p.title===pairs[i].title),
     'La edición cambió. Volvé a abrir la revisión.');
    const state=signature(),wasOpen=dialog.open,settings=rules();
    check(amount.value.trim(),'Ingresá el cambio deseado.');
    const plan=propose(active,index,Number(amount.value),settings);
    if(!plan.result.length){text.textContent='Las proporciones ya coinciden. Elegí un porcentaje para cambiar la unión.';return}
    const current=patternShapes(ops,false,params.tuning),layers=[];
    for(const part of plan.result){
     const prior=current.find(p=>p.name===part.name),base=pattern.parts.find(p=>p.name===part.name);
     layers.push({prior,base,next:part});
     const b=box([part,prior,base].flatMap(p=>points(p.nodes)));
     const card=document.createElement('figure'),label=document.createElement('figcaption'),pad=Math.max(b.w,b.h)*.06;
     card.innerHTML='<svg aria-hidden="true" viewBox="'+[b.x-pad,b.y-pad,b.w+2*pad,b.h+2*pad].join(' ')+'">'+
      '<path d="'+contour(part.nodes)+'" fill="var(--ok-bg)" stroke="var(--proposal)" stroke-width="'+pad*.15+'"/>'+
      '<path d="'+contour(base.nodes)+'" fill="none" stroke="var(--mark)" stroke-dasharray="'+pad*.08+' '+pad*.19+'" stroke-width="'+pad*.1+'"/>'+
      '<path d="'+contour(prior.nodes)+'" fill="none" stroke="var(--previous)" stroke-dasharray="'+pad*.25+'" stroke-width="'+pad*.08+'"/></svg>';
     label.textContent=part.label;card.append(label);drawing.append(card)
    }
    const pair=active[index];
    describe(pair,plan,current,markInputs(active),settings,active);
    for(const [i,edges] of [pair.A,pair.B].entries()){
     const row=document.createElement('tr'),label=document.createElement('th');
     label.textContent='AB'[i]+' · '+labels(edges);
     label.scope='row';row.append(label);
     for(const n of [plan.initial[i],plan.lengths[i]]){
      const cell=document.createElement('td');
      cell.textContent=collarNumber(n)+' mm';row.append(cell)
     }
     measures.append(row)
    }
    text.textContent='Vista previa · '+plan.result.length+(plan.result.length===1?' pieza cambiaría':' piezas cambiarían');
    preview.hidden=false;report.hidden=false;$('seamDiscard').hidden=false;protect(true);
    if(deskB&&dialog.open&&dialog.dataset.view==='side'){
     draft=layers;
     const parts=layers.flatMap(layer=>Object.values(layer));
     fitPreview=()=>{
      const outside=parts.some(p=>points(p.nodes).some(([x,y])=>
       x*frame.u+frame.sx<34||x*frame.u+frame.sx>frame.w-2||y*frame.u+frame.sy<25||y*frame.u+frame.sy>frame.h-2));
      if(outside){
       if(!recenter||recenter.fit!==center)recenter={center,zoom,source};
       fitAll(false,parts);recenter.fit=center
      }
     };
     redesk(true);fitPreview()
    }
    if(!applyDeclaredSeamRules&&(Object.keys(rules().policies).length||rules().locked.length||rules().intervals)){
     text.textContent+=' · Vista de diagnóstico. Se conserva tu edición.';
     return
    }
    apply.hidden=false;apply.disabled=false;
    const commit=()=>{
     if(apply.onclick!==commit)return;
     if(wasOpen&&!dialog.open){clear();return}
     const now=pattern===source&&signature();
     const cause=!now?'proyecto':Object.keys(state).find(k=>state[k]!==now[k]);
     if(cause){invalidate(cause);amount.focus();return}
     recenter=null;remember(lastSnap());ops=plan.edits;mark=[];walkStart=null;lastChange=null;mode='both';clear();
     $('reviewDialog').close();compareProject();draw();fitAll();
     if(deskB)stage.focus({preventScroll:true});
     jacketLesson.applied(pair.title);
     $('status').textContent='Uniones ajustadas. Deshacé con Ctrl + Z.'
    }
    apply.onclick=commit
   }catch(e){clear();text.textContent=e.message;amount.focus()}
  }
 }
 return {open,dismiss,overlay,resize:()=>fitPreview?.(),options,propose,network,cuffChange,balance}
})();
