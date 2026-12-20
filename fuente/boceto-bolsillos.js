// Proyección frontal del contorno editado. El centro y el giro se calculan
// igual que en Revisar molde. Trasladar una pieza suelta no cambia su marca.
function productPockets(ctx){
 const {model,p,lower,skirt,sideAt,panel,pair,scale}=ctx;
 if(!model||model.kind!==p.kind)return null;
 const {parts}=model,marks=model.params?.placements||[];
 const pouch=parts.find(item=>!item.kitId&&/^Bolsillo canguro$/i.test(item.label));
 // Un bolsillo local o un extra suelto aún no tiene lado asignado.
 const fallback=marks.length||p.extra||parts.some(item=>item.localPocket||item.kitId&&/bolsillo/i.test(item.label))?'':null;
 if(!model.upright||!p.s)return fallback;
 const fronts=parts.filter(item=>/^(?:Delantero(?: x2)?|Delantal|Cuerpo x2)$/i.test(item.label));
 if(fronts.length!==1)return fallback;
 const front=fronts[0],border=points(front.nodes),b=box(border);
 const split=/^Delantero x2$/i.test(front.label);
 const top=lower||skirt?ctx.belt:ctx.bagTop||0;
 if(!(scale>0&&Number.isFinite(scale)&&b.w>0))return '';
 let art='';
 function add(item,mark,kind){
  const {x,y,polygon}=accessoryProjection(mark,item,b);
  if(!accessoryFits(polygon,border))return;
  const cy=top+(y-b.y)*scale;
  let cx=(x-b.x-(split?0:b.w/2))*scale;
  if(lower&&!skirt){
   // En la pernera nativa, el costado está a la izquierda y el tiro a
   // la derecha. Ubicar el centro entre esos bordes sin deformar el giro.
   const row=[];
   border.forEach(([u,v],i)=>{
    const [r,s]=border[(i+1)%border.length];
    if((v>y)!==(s>y))row.push(u+(r-u)*(y-v)/(s-v))
   });
   if(row.length!==2||row[0]===row[1])return;
   const fraction=(x-Math.min(...row))/Math.abs(row[1]-row[0]);
   const outside=sideAt(cy),inside=ctx.gap*clamp((cy-ctx.rise)/(494-ctx.rise),0,1);
   cx=-outside+(outside-inside)*fraction
  }
  const outline=polygon.map(([u,v])=>[cx+(u-x)*scale,cy+(v-y)*scale]);
  if(outline.some(([u,v])=>!Number.isFinite(u+v)))return;
  const d='M'+outline.map(pt=>pt.map(round).join(' ')).join('L')+'Z';
  const one='<g data-accessory="'+kind+'">'+panel(d)+'</g>';
  // Una marca sobre el delantero entero ya identifica su lado.
  art+=split&&/\bx2\b/i.test(item.label)?pair(one):one
 }
 for(const mark of marks){
  if(mark.target!==front.name)continue;
  const item=parts.find(part=>part.name===mark.name);
  if(item)add(item,mark,'marked')
 }
 // Solo el canguro de los buzos propios tiene una posición ilustrativa
 // central. Cualquier marca explícita de esa pieza reemplaza la sugerida.
 if(p.kind==='Buzo'&&pouch&&!split&&!marks.some(mark=>mark.name===pouch.name)){
  const h=box(points(pouch.nodes)).h;
  add(pouch,{x:50,y:100*(1-(h/2+12/scale)/b.h),angle:0},'pouch')
 }
 if(!pouch&&!marks.length){
  if(fallback!==null||lower||skirt)return fallback;
  // La posición sin marca es ilustrativa. Conservar el contorno del
  // bolsillo del catálogo, aunque el modelista haya retocado su boca.
  const patch=parts.filter(item=>/^Bolsillo x2$/i.test(item.label));
  if(patch.length!==1)return fallback;
  const high=p.kind==='Camisa';
  add(patch[0],{x:split?50:p.kind==='Delantal'?72:50,y:high?42:66,angle:0},'suggested')
 }
 return art
}
