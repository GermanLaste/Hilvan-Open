// Los paños de la campera se separan en la mesa por traslación. Reconstruir
// una copia para la vista frontal, sin usar la selección ni las vías A y B.
function productCutGeometry(model,key){
 const base=model?.pattern;
 if(!base?.source)return null;
 const generated=base.sleeve?.pairs??jacketPilot.cutPairs(base);
 const labels={frente:['Frente superior x2','Delantero x2'],panel:['Panel superior x2','Panel lateral delant'],
  manga:['Manga principal','Manga raglán x2']};
 const [main,label]=labels[key];
 const cut=generated?.find(r=>r.cut&&[...r.A,...r.B].some(e=>e.part.label===main));
 if(!cut)return null;
 // compare sigue los índices de origen después de insertar marcas.
 const [row]=autoStitches.compare(base.parts,model.parts,null,[cut]);
 if(!row)return null;
 const [a,b]=row.A[0].part.label===main?[row.A[0],row.B[0]]:[row.B[0],row.A[0]];
 const at=(e,i)=>e.part.nodes[i].p;
 const offset=mix(minus(at(a,a.start),at(b,b.end)),minus(at(a,a.end),at(b,b.start)),.5);
 const move=p=>plus(p,offset);
 // Seguir los bordes exteriores. Al unir extremos distintos se toma su
 // punto medio, conservando solo los tiradores que miran al exterior.
 function outer(e,project){
  const ns=e.part.nodes;
  return Array.from({length:walkSteps(ns,e.end,e.start)+1},(_,j)=>{
   const n=ns[(e.end+j)%ns.length];
   return {p:project(n.p),...(n.r?{r:project(n.r)}:{}),...(n.l?{l:project(n.l)}:{})}
  })
 }
 const left=outer(a,p=>p),right=outer(b,move);
 function join(first,second){
  const last=first.pop(),next=second[0];
  next.p=mix(last.p,next.p,.5);
  if(last.l)next.l=last.l;else delete next.l
 }
 join(left,right);
 join(right,left);
 const part={...a.part,label,nodes:left.concat(right)};
 // Comparar por distancia recorrida, incluso si se editó un solo paño o
 // uno tiene más puntos que el otro. Una marca sobre una recta no la dobla.
 function sample(e,reverse){
  const ns=e.part.nodes;
  const pts=Array.from({length:walkSteps(ns,e.start,e.end)},(_,j)=>poly(ns,(e.start+j)%ns.length)).flat();
  pts.push(at(e,e.end));
  if(reverse)pts.reverse();
  const lens=[0];
  for(let i=1;i<pts.length;i++)lens.push(lens[i-1]+dist(pts[i-1],pts[i]));
  let i=1;
  return Array.from({length:49},(_,j)=>{
   const d=lens[lens.length-1]*j/48;
   while(i<pts.length-1&&lens[i]<d)i++;
   return mix(pts[i-1],pts[i],(d-lens[i-1])/(lens[i]-lens[i-1]||1))
  })
 }
 const line=()=>{
  const peer=sample(b,true);
  return sample(a,false).map((p,i)=>mix(p,move(peer[i]),.5))
 };
 return {part,line}
}
function productJoined(model,key){
 return productCutGeometry(model,key)?.part||null
}
function productCuts(ctx,sleeves){
 const {model,p,seam,pair,panelAt,sideAt,hemY}=ctx;
 if(p.kind!=='Campera'||!model?.pattern)return '';
 let art='';
 function draw(key,pts){
  if(!pts.every(q=>q?.length===2&&q.every(Number.isFinite)))return;
  const d=pts.map(([x,y],i)=>(i?'L':'M')+round(x)+' '+round(y)).join('');
  art+='<g data-product-cut="'+key+'">'+pair(seam(d))+'</g>'
 }
 const front=productCutGeometry(model,'frente');
 if(front){
  const bounds=box(points(front.part.nodes)),line=front.line();
  const start=line[0],end=line[line.length-1];
  // El primer extremo cae en el panel, el último sobre el cierre.
  const scale=hemY/bounds.h,level=y=>clamp((y-bounds.y)*scale,0,hemY);
  const fraction=(x,a,b)=>clamp((x-a)/(b-a),0,1);
  draw('frente',line.map(([x,y])=>{
   const h=level(y);
   return [fraction(x,end[0],start[0])*panelAt(h),h]
  }));
  const panel=productCutGeometry(model,'panel');
  if(panel){
   const edge=panel.line(),outer=edge[0],inner=edge[edge.length-1];
   draw('panel',edge.map(([x,y])=>{
    const h=level(start[1]+y-inner[1]),t=fraction(x,inner[0],outer[0]);
    return [panelAt(h)*(1-t)+sideAt(h)*t,h]
   }))
  }
 }
 const sleeve=productCutGeometry(model,'manga');
 if(sleeve&&sleeves?.project)draw('manga',sleeve.line().map(q=>sleeves.project(q)));
 return art
}
