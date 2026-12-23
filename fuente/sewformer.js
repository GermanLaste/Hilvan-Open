// SPDX-License-Identifier: MPL-2.0
// Lector independiente de _predicted_single_specification.json. Solo vista 2D.
const sewFormer=(()=>{
 const limit=256*1024;
 const input=$('sewFile'),choice=$('sewChoice'),status=$('sewStatus'),canvas=$('sewMap');
 let views=[],revision=0;
 function check(ok,message){
  if(!ok)throw Error(message)
 }
 const pair=(v,bound)=>Array.isArray(v)&&v.length===2&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<=bound);
 function panelNodes(panel){
  const {vertices,edges}=panel||{};
  check(Array.isArray(vertices)&&vertices.length>=3&&vertices.length<=14&&
   Array.isArray(edges)&&edges.length===vertices.length,'Panel incompleto o cantidad de bordes incompatible.');
  const nodes=vertices.map(p=>{
   check(pair(p,10000),'Vértice inválido.');
   return {p:[p[0],-p[1]]}
  });
  edges.forEach((edge,i)=>{
   const ends=edge?.endpoints,a=nodes[i],b=next(nodes,i);
   check(Array.isArray(ends)&&ends.length===2&&ends[0]===i&&ends[1]===(i+1)%nodes.length&&
    dist(a.p,b.p)>1e-5,'Panel abierto, desordenado o con un borde nulo.');
   if(edge.curvature===undefined)return;
   check(pair(edge.curvature,10),'Control de curva incompatible.');
   // SewFormer da un control cuadrático relativo en Y ascendente.
   // Invertida la Y, cambia el signo del desplazamiento perpendicular.
   const [u,v]=edge.curvature,dx=b.p[0]-a.p[0],dy=b.p[1]-a.p[1];
   check(v!==0||(u>=0&&u<=1),'Curva plegada.');
   const control=[a.p[0]+u*dx+v*dy,a.p[1]+u*dy-v*dx];
   a.r=mix(a.p,control,2/3);b.l=mix(b.p,control,2/3)
  });
  checkAIContour(nodes,nodes.map((_,i)=>i+1));
  const pts=points(nodes),bounds=box(pts);
  const area=pts.reduce((sum,[x,y],i)=>{
   const [x2,y2]=next(pts,i);return sum+x*y2-y*x2
  },0);
  check(Math.abs(area)>1e-7*Math.max(bounds.w,bounds.h)**2,'Panel sin superficie.');
  return nodes
 }
 function read(data){
  const {pattern,properties}=data||{}, {panels,panel_order:order,stitches}=pattern||{};
  check(properties?.curvature_coords==='relative'&&properties.units_in_meter===100&&
   panels&&typeof panels==='object'&&!Array.isArray(panels)&&Array.isArray(order)&&
   order.length>=1&&order.length<=23&&order.length===Object.keys(panels).length&&
   new Set(order).size===order.length,'Se necesita una especificación de SewFormer con paneles ordenados.');
  const parts=order.map((name,i)=>{
   check(typeof name==='string'&&/^[a-zA-Z0-9_]{1,48}$/.test(name)&&Object.hasOwn(panels,name),'Identificador de panel inválido.');
   return {number:i+1,name,nodes:panelNodes(panels[name])}
  });
  check(Array.isArray(stitches)&&stitches.length<=28,'Lista de uniones inválida.');
  const seen=new Set();
  const seams=stitches.map(s=>{
   check(Array.isArray(s)&&s.length===2,'Se necesitan dos lados por unión.');
   return s.map(side=>{
    const part=parts[order.indexOf(side?.panel)],edge=side?.edge;
    check(part&&Number.isInteger(edge)&&edge>=0&&edge<part.nodes.length,'La unión indica un borde inexistente.');
    const key=part.number+':'+edge;
    check(!seen.has(key),'La predicción reutiliza un borde de unión.');
    seen.add(key);
    return {part,edge}
   })
  });
  return {parts,seams}
 }
 function show(){
  const sides=views[choice.selectedIndex];
  if(!sides)return;
  const ctx=canvas.getContext('2d'),w=canvas.width/sides.length,h=canvas.height;
  ctx.fillStyle='#f6f5ee';ctx.fillRect(0,0,canvas.width,h);
  const boxes=sides.map(({part})=>box(points(part.nodes)));
  const zoom=Math.min(...boxes.map(b=>Math.min((w-48)/b.w,(h-48)/b.h)));
  sides.forEach(({part,edge},j)=>{
   const b=boxes[j],s=part.nodes;
   const project=([x,y])=>[(j+.5)*w+(x-b.x-b.w/2)*zoom,h/2+(y-b.y-b.h/2)*zoom];
   function draw(i){
    const a=s[i],end=next(s,i);
    if(a.r)ctx.bezierCurveTo(...project(a.r),...project(end.l),...project(end.p));
    else ctx.lineTo(...project(end.p))
   }
   ctx.beginPath();ctx.moveTo(...project(s[0].p));s.forEach((_,i)=>draw(i));ctx.closePath();
   ctx.fillStyle='#cee9df';ctx.fill();ctx.strokeStyle='#18463d';ctx.lineWidth=4;ctx.stroke();
   if(edge!==undefined){
    ctx.beginPath();ctx.moveTo(...project(s[edge].p));draw(edge);
    ctx.strokeStyle='#a73817';ctx.lineWidth=9;ctx.stroke()
   }
  });
  const info=$('sewDetail');
  if(sides.length===1){
   const {name,nodes}=sides[0].part;
   info.textContent=name+' · '+nodes.length+' bordes. Curvos: '+nodes.filter(n=>n.r).length+'.'
  }else{
   const lengths=sides.map(({part,edge})=>lengthOf(part.nodes,edge));
   const diff=(1-Math.min(...lengths)/Math.max(...lengths))*100;
   const labels=sides.map(({part,edge})=>'Panel '+part.number+', borde '+(edge+1));
   info.textContent=labels.join(' ↔ ')+'. Diferencia aproximada del '+diff.toFixed(1).replace('.',',')+' % respecto del recorrido mayor. Revisá la unión propuesta.'
  }
 }
 function clear(){
  revision++;views=[];input.value='';choice.replaceChildren();canvas.width=720;
  $('sewPreview').hidden=$('sewClear').hidden=true;
  status.textContent=$('sewDetail').textContent=''
 }
 async function open(file){
  if(!file)return;
  clear();
  const ticket=revision;
  status.textContent='Leyendo predicción…';$('sewClear').hidden=false;
  try{
   check(file.size<=limit,'La predicción supera 256 KiB.');
   const text=await file.text();
   if(ticket!==revision)return;
   const {parts,seams}=read(JSON.parse(text));
   views=[...parts.map(part=>[{part}]),...seams];
   views.forEach((s,i)=>{
    const op=document.createElement('option');
    op.textContent=s.length===1?'Panel '+(i+1)+' · '+s[0].part.name:'Unión '+(i-parts.length+1);
    choice.append(op)
   });
   choice.selectedIndex=0;show();$('sewPreview').hidden=false;
   status.textContent='Paneles: '+parts.length+'. Uniones propuestas: '+seams.length+'. El molde queda intacto.'
  }catch(error){
   if(ticket!==revision)return;
   clear();status.textContent=error instanceof SyntaxError?'No pude leer el JSON de SewFormer.':error.message
  }
 }
 $('sewOpen').onclick=()=>input.click();
 $('sewClear').onclick=()=>{clear();$('sewOpen').focus()};
 input.onchange=()=>open(input.files[0]);choice.onchange=show;
 return {read,clear}
})();
