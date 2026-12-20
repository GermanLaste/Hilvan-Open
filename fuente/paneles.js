// Corregir únicamente uniones declaradas por los generadores del catálogo.
const panelRepair=(()=>{
 const ensure=(ok,msg)=>{if(!ok)throw Error(msg)};
 const available=()=>!params?.pieceSet&&!!pattern?.shape.preset&&!pattern.shape.preset.publication&&
  pattern.parts.some(p=>/^(Panel lateral|Costado frente)/.test(p.label));
 const key=(part,i)=>part.name+'#'+i;
 const transform=([x,y],sign)=>[x*sign,y];
 function network(parts){
  const graph=new Map(),locked=new Set();
  const pairs=(catalogSeams(pattern.shape.preset,parts)||[]).filter(p=>p.panelLink);
  ensure(pairs.length,'No se reconocieron los recorridos del panel.');
  function point(part,i){
   const id=key(part,i);
   if(!graph.has(id))graph.set(id,{part,i,id,links:[]});
   return graph.get(id)
  }
  function segments(edges){
   return edges.flatMap(({part,start,end})=>{
    locked.add(key(part,start));locked.add(key(part,end));
    const list=[];
    for(let i=start;i!==end;i=(i+1)%part.nodes.length){
     ensure(!part.nodes[i].r,'Revisá los arcos del panel a mano.');
     list.push([point(part,i),point(part,(i+1)%part.nodes.length)])
    }
    return list
   })
  }
  const vector=([a,b])=>minus(b.part.nodes[b.i].p,a.part.nodes[a.i].p);
  for(const pair of pairs){
   const {reverse,mirror}=pair.panelLink,sign=mirror?-1:1;
   const A=segments(pair.A),B=segments(pair.B);
   if(reverse){B.reverse();for(const seg of B)seg.reverse()}
   ensure(A.length===B.length,'Cantidad de tramos incompatible.');
   A.forEach((seg,j)=>{
    ensure(dist(vector(seg),transform(vector(B[j]),sign))*mm<.001,
     'No se pudo confirmar la forma de la unión '+pair.title+'. Revisá los ajustes.');
    seg.forEach((a,i)=>{
     const b=B[j][i];
     a.links.push({to:b,sign});b.links.push({to:a,sign})
    })
   })
  }
  return {graph,locked,count:pairs.length}
 }
 function proposal(){
  ensure(available()&&mm>0&&mm===pattern.scale&&!dxfFit&&pattern.parts.every(editablePart),
   'Usá una base compatible del catálogo con la escala original y todas las piezas.');
  ensure(!Object.keys(params.tuning).some(k=>/^[wh]\d+$/.test(k)),'Revisá los ajustes individuales de pieza a mano.');
  const clean=patternShapes({},false,params.tuning),edits=copy(ops);
  const {graph,locked,count}=network(clean);
  const moves=new Map();
  for(const p of clean)for(const [kind,i,x,y] of edits[p.name]||[]){
   if(kind==='all')continue;
   const id=key(p,i);
   ensure(kind==='p'&&graph.has(id)&&!locked.has(id),
    'Hay retoques en extremos o fuera de los puntos interiores del panel. Se conserva la edición.');
   moves.set(id,plus(moves.get(id)||[0,0],[x,y]))
  }
  const changes=[],seen=new Set();
  for(const id of moves.keys()){
   if(seen.has(id))continue;
   const group=new Map([[graph.get(id),1]]);
   let shift=null;
   for(const [node,s] of group){
    seen.add(node.id);
    ensure(!locked.has(node.id),'La marca coincide con un extremo de otra unión. Revisala a mano.');
    const value=transform(moves.get(node.id)||[0,0],s);
    if(Math.hypot(...value)*mm>1e-6){
     ensure(!shift||dist(value,shift)*mm<1e-6,'Los lados tienen retoques distintos. Elegí a mano cuál conservar.');
     shift=value
    }
    for(const {to,sign} of node.links){
     ensure(!group.has(to)||group.get(to)===sign*s,'No se pudo confirmar el sentido de los bordes.');
     if(!group.has(to))group.set(to,sign*s)
    }
   }
   if(!shift)continue;
   for(const [node,s] of group){
    const delta=minus(transform(shift,s),moves.get(node.id)||[0,0]),size=Math.hypot(...delta)*mm;
    if(size<1e-6)continue;
    ensure(size<=12+1e-7,'El retoque supera los 12 mm del ensayo. Revisalo a mano.');
    const list=edits[node.part.name]??=[];
    ensure(list.length<2000,'No queda espacio para más retoques.');
    list.push(['p',node.i,...delta]);changes.push({name:node.part.name,index:node.i,size})
   }
  }
  const parts=patternShapes(edits,false,params.tuning);
  network(parts);
  const issue=reachableJacketIssue(pattern,pattern.parts,parts);
  ensure(!issue,'No se pudo verificar la propuesta. '+issue);
  return {parts,edits,changes,count}
 }
 function open(){
  const panel=$('panelReview'),apply=$('panelApply'),result=$('panelResult'),drawing=$('panelDrawing');
  function clear(){
   apply.hidden=true;apply.onclick=null;result.textContent='';drawing.replaceChildren()
  }
  clear();panel.open=false;panel.hidden=!available();
  if(panel.hidden)return;
  const source=pattern,signature=()=>JSON.stringify([mm,deskLayer(),ops,params.tuning]);
  $('panelSource').textContent=pattern.shape.preset.name;
  $('panelPreview').onclick=()=>{
   clear();
   try{
    const plan=proposal(),state=signature();
    if(!plan.changes.length){
     result.textContent='Los bordes de los paneles ya coinciden. Se revisaron '+plan.count+' uniones.';return
    }
    const labels=[];
    for(const p of plan.parts){
     const changes=plan.changes.filter(c=>c.name===p.name);
     if(!changes.length)continue;
     const before=scene.find(s=>s.name===p.name),b=box(points(p.nodes)),pad=Math.max(b.w,b.h)*.08;
     const card=document.createElement('figure'),caption=document.createElement('figcaption');
     card.innerHTML='<svg aria-hidden="true" viewBox="'+[b.x-pad,b.y-pad,b.w+2*pad,b.h+2*pad].join(' ')+'">'+
      '<path d="'+contour(p.nodes)+'" fill="var(--ok-bg)" stroke="var(--proposal)" stroke-width="'+pad*.15+'"/>'+
      '<path d="'+contour(before.nodes)+'" fill="none" stroke="var(--previous)" stroke-dasharray="'+pad*.25+'" stroke-width="'+pad*.08+'"/>'+
      changes.map(c=>'<circle transform="translate('+p.nodes[c.index].p.join(' ')+')" r="'+pad*.28+'" fill="var(--proposal)"/>').join('')+'</svg>';
     caption.textContent=p.label;card.append(caption);drawing.append(card);
     labels.push(p.label+' · '+changes.map(c=>'punto '+(c.index+1)+' ('+collarNumber(c.size)+' mm)').join(', '))
    }
    result.textContent='Rosa · actual. Verde · propuesta.\n'+labels.join('\n')+'\nSe verificaron '+plan.count+' uniones de panel. Sin validar el calce. No usar para corte.';
    apply.hidden=false;
    apply.onclick=()=>{
     if(pattern!==source||dxfFit||state!==signature()){clear();result.textContent='Cambió la edición. Volvé a revisar los paneles.';return}
     remember(lastSnap());ops=plan.edits;mark=[];walkStart=null;lastChange=null;mode='both';apply.onclick=null;
     $('reviewDialog').close();compareProject();draw();fitAll();
     $('status').textContent='Corrección de paneles aplicada. Deshacé con Ctrl + Z.'
    }
   }catch(e){clear();result.textContent=e.message}
  }
 }
 return {available,proposal,open}
})();
