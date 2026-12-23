// Informe de solo lectura. Cada tramo se refiere a vértices de la copia
// antes de editar. Las inserciones heredan edge y no desplazan los extremos.
const tramos=(()=>{
 function read(input=[],parts){
  function valid(ok){if(!ok)throw Error('Revisá los recorridos entre paños del archivo.')}
  valid(Array.isArray(input)&&input.length<=80);
  return input.map(pair=>{
   valid(typeof pair?.name==='string'&&pair.name.trim()&&pair.name.length<=60&&!/[\x00-\x1f]/.test(pair.name));
   valid(Array.isArray(pair.edges)&&pair.edges.length===2);
   const edges=pair.edges.map(list=>{
    valid(Array.isArray(list)&&list.length>0&&list.length<=32);
    valid(list.filter(item=>item?.via===true).length<=1);
    return list.map((item,i)=>{
     const p=parts.find(p=>p.name===item?.name&&p.closed);
     valid(p&&[item.start,item.end].every(i=>Number.isInteger(i)&&i>=0&&i<p.nodes.length));
     valid(item.start!==item.end&&typeof item.backward==='boolean');
     valid(item.via===undefined||item.via===true&&i<list.length-1);
     return {name:p.name,start:item.start,end:item.end,backward:item.backward,...(item.via?{via:true}:{})}
    })
   });
   valid(edges.some(list=>new Set(list.map(e=>e.name)).size>1));
   return {name:pair.name,edges}
  })
 }
 // Admitir únicamente una partición completa, sin huecos ni solapamientos.
 // Un borde curvo requiere también identidad de los tiradores.
 function pieces(a,b,targets,tol,allowReverse=false){
  const length=dist(a.p,b.p),hits=[];
  if(length<=tol)return null;
  function at(p){
   const t=dist(a.p,p)/length;
   return t<=1+tol/length&&dist(mix(a.p,b.p,t),p)<=tol?t*length:null
  }
  for(const {nodes,name} of targets){
   for(let i=0;i<nodes.length;i++){
    const u=nodes[i],j=(i+1)%nodes.length,v=nodes[j];
    if(a.r||u.r){
     if(!a.r||!u.r||!b.l||!v.l||dist(a.r,u.r)>tol||dist(b.l,v.l)>tol||
        dist(a.p,u.p)>tol||dist(b.p,v.p)>tol)continue
    }
    const lo=at(u.p),hi=at(v.p);
    if(lo===null||hi===null)continue;
    if(hi>lo+tol)hits.push({lo,hi,name,start:i,end:j});
    else if(allowReverse&&lo>hi+tol)hits.push({lo:hi,hi:lo,name,start:i,end:j,reversed:true})
   }
  }
  hits.sort((x,y)=>x.lo-y.lo);
  let cursor=0;
  for(const h of hits){
   if(Math.abs(h.lo-cursor)>tol)return null;
   cursor=h.hi
  }
  return Math.abs(cursor-length)<=tol?hits:null
 }
 function transfer(saved,model,parts,shapes,origins,book,scale,previous=pattern?.multiWalks||[]){
  const reports=[],cache=new Map();
  function map(edge,prior){
   const i=parts.findIndex(p=>p.name===edge.name);
   if(i<0)return null;
   const ns=parts[i].nodes,targets=[];
   origins.forEach((origin,k)=>{
    if(origin===i&&shapes[k].nodes.length===model.parts[k].nodes.length)
     targets.push({name:model.parts[k].name,nodes:shapes[k].nodes})
   });
   const vertex=k=>prior?ns.findIndex(n=>n.edge===k):k;
   const start=vertex(edge.start),end=vertex(edge.end);
   if(!targets.length||![start,end].every(k=>Number.isInteger(k)&&k>=0&&k<ns.length)||start===end)return null;
   const runs=[];
   let viaAfter=-1;
   for(let k=start;k!==end;k=(k+1)%ns.length){
    if(runs.length>32)return null;
    const key=i+'-'+k;
    if(!cache.has(key))cache.set(key,pieces(ns[k],next(ns,k),targets,1e-6/scale));
    const hits=cache.get(key);
    if(!hits)return null;
    for(const hit of hits){
     const last=runs.at(-1);
     if(last&&runs.length-1!==viaAfter&&last.name===hit.name&&last.end===hit.start)last.end=hit.end;
     else runs.push({name:hit.name,start:hit.start,end:hit.end,backward:!!edge.backward})
    }
    if(!prior&&['HilvanDXF7','HilvanDXF9'].includes(saved.format)&&(k+1)%ns.length===edge.via)viaAfter=runs.length-1;
   }
   const measured=runs.reduce((sum,r)=>sum+walkLength(model.parts.find(p=>p.name===r.name).nodes,r.start,r.end),0);
   if(Math.abs(measured*model.scale-walkLength(ns,start,end)*scale)>.001)return null;
   if(edge.backward)runs.reverse();
   if(viaAfter>=0)runs[edge.backward?runs.length-2-viaAfter:viaAfter].via=true;
   if(prior&&edge.via)runs.at(-1).via=true;
   return runs
  }
  function include(name,edges){
   if(reports.length>=80||edges.some(list=>!list.length||list.length>32||list.some(e=>!e||e.start===e.end)))return;
   if(edges.some(list=>new Set(list.map(e=>e.name)).size>1))reports.push({name,edges})
  }
  for(const {name,edges} of previous)
   include(name,edges.map(list=>list.flatMap(e=>map(e,true))));
  for(const {name,edges} of book){
   if(!saved.walkBook?.some(p=>p.name===name))include(name,edges.map(e=>map(e,false)||[]))
  }
  if(reports.length)saved.multiWalks=read(reports,model.parts)
 }
 function open(){
  const panel=$('multiReview'),body=$('multiList'),reports=params?.pieceSet?.multiWalks||pattern?.multiWalks;
  panel.hidden=!reports?.length;panel.open=false;body.replaceChildren();
  if(panel.hidden)return;
  const parts=currentShapes();
  const add=(tag,value)=>{
   const el=document.createElement(tag);
   el.textContent=value;body.append(el);return el
  };
  add('p','Medidas actuales en orden de recorrido. Desplegá una unión para editar un punto del paño. Para cambiar el par entero, volvé al original.');
  const revision=materialRevision;
  const format=n=>collarNumber(n*mm)+' mm';
  for(const {name,edges} of reports){
   add('h4',name);
   const totals=[],drawings=[];
   edges.forEach((list,i)=>{
    const label=i?'B':'A',steps=[];
    let total=0;
    for(const item of list){
     const p=parts.find(p=>p.name===item.name);
     const at=k=>p?.nodes.findIndex(n=>n.edge===k)??-1;
     const a=at(item.start),b=at(item.end);
     if(a<0||b<0||!(mm>0)){add('p',label+' · Revisá la capa y la escala.');return}
     const length=walkLength(p.nodes,a,b);
     const order=item.backward?[b,a]:[a,b];
     const caption=p.label+' ('+order.map(k=>k+1).join(' → ')+') · '+format(length)+(item.via?' · vía':'');
     steps.push(caption);
     drawings.push({part:p,start:a,end:b,order,i,label:label+steps.length+' · '+caption});
     total+=length
    }
    add('strong',label+' · '+format(total));
    totals.push(total);
    add('p',steps.join(' + '))
   })
   if(totals.length!==2)continue;
   add('strong','A − B · '+format(totals[0]-totals[1]));
   // Dibujar a pedido. En archivos grandes puede haber decenas de pares.
   const views=add('details','');
   const summary=document.createElement('summary'),grid=document.createElement('div');
   summary.textContent='Ver los '+drawings.length+' tramos de la unión';
   grid.className='seamPreview';views.append(summary,grid);
   views.ontoggle=()=>{
    grid.replaceChildren();
    if(!views.open)return;
    for(const edge of drawings){
     const panel=document.createElement('div'),caption=document.createElement('div');
     panel.innerHTML=seamDiagram(edge,walkColors[edge.i]);
     caption.textContent=edge.label;panel.append(caption);
     const controls=document.createElement('div');controls.className='flex';
     controls.style.cssText='justify-content:center;flex-wrap:wrap;margin-top:6px';
     for(const [k,index] of edge.order.entries()){
      const button=document.createElement('button');
      button.type='button';button.textContent=(k?'Fin ':'Inicio ')+(index+1);
      button.setAttribute('aria-label','Editar '+button.textContent+' · '+edge.label);
      button.onclick=()=>{
       if(drag||!$('reviewDialog').open)return;
       if(materialRevision!==revision){
        caption.textContent='Cambió la edición. Volvé a abrir Revisar molde.';return
       }
       followReview({name:edge.part.name,index});
       stage.focus({preventScroll:true})
      };
      controls.append(button)
     }
     panel.append(controls);grid.append(panel)
    }
   }
  }
 }
 return {read,transfer,open,pieces}
})();
