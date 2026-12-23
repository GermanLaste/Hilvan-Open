// Proyección frontal del contorno editado. El centro y el giro se calculan
// igual que en Revisar molde. Trasladar una pieza suelta no cambia su marca.
// Una posición ilustrativa no forma parte del proyecto hasta mover la marca.
function pocketSuggestion(model,p){
 const {parts}=model,marks=model.params?.placements||[];
 if(!p.s||!model.upright||model.kind!==p.kind||!(p.bodyHeight>0))return;
 const fronts=parts.filter(item=>/^(?:Delantero(?: x2)?|Delantal|Cuerpo x2)$/i.test(item.label));
 if(fronts.length!==1)return;
 const front=fronts[0],split=/^Delantero x2$/i.test(front.label);
 const pouch=parts.find(item=>!item.kitId&&/^Bolsillo canguro$/i.test(item.label));
 if(p.kind==='Buzo'&&pouch&&!split&&!marks.some(mark=>mark.name===pouch.name)){
  const h=box(points(pouch.nodes)).h,b=box(points(front.nodes));
  return {name:pouch.name,target:front.name,x:50,y:100*(1-(h/2+12*p.bodyHeight/productHemY(p))/b.h),angle:0}
 }
 if(pouch||marks.length||p.extra||lotLower(productFamily(p.kind))||p.kind==='Falda'||
    parts.some(item=>item.localPocket||item.kitId&&/bolsillo/i.test(item.label)))return;
 const patch=parts.filter(item=>/^Bolsillo x2$/i.test(item.label));
 if(patch.length===1)return {name:patch[0].name,target:front.name,x:split?50:p.kind==='Delantal'?72:50,y:p.kind==='Camisa'?42:66,angle:0}
}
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
   const outside=sideAt(cy),inside=ctx.inside?ctx.inside(cy):ctx.gap*clamp((cy-ctx.rise)/(494-ctx.rise),0,1);
   cx=-outside+(outside-inside)*fraction
  }
  const outline=polygon.map(([u,v])=>[cx+(u-x)*scale,cy+(v-y)*scale]);
  if(outline.some(([u,v])=>!Number.isFinite(u+v)))return;
  const d='M'+outline.map(pt=>pt.map(round).join(' ')).join('L')+'Z';
  // Usar la misma transformación del contorno para el pespunte y la boca.
  const inset=outline.map(pt=>mix(pt,[cx,cy],.105));
  const lip=outline[0],right=outline[1];
  let patch=ctx.path(d)+ctx.stitch('M'+inset.map(pt=>pt.map(round).join(' ')).join('L')+'Z');
  if(!pouch&&/^Bolsillo/i.test(item.label)&&outline.length>=4&&dist(lip,right)>box(outline).w*.65){
   const start=mix(lip,outline.at(-1),.16),end=mix(right,outline[2],.16);
   patch+=ctx.seam('M'+start.map(round).join(' ')+'L'+end.map(round).join(' '))
  }
  const one='<g data-accessory="'+kind+'">'+patch+'</g>';
  // Una marca sobre el delantero entero ya identifica su lado.
  art+=split&&/\bx2\b/i.test(item.label)?pair(one):one
 }
 for(const mark of marks){
  if(mark.target!==front.name)continue;
  const item=parts.find(part=>part.name===mark.name);
  if(item)add(item,mark,'marked')
 }
 const suggested=pocketSuggestion(model,p);
 if(suggested)add(parts.find(item=>item.name===suggested.name),suggested,pouch?'pouch':'suggested');
 else if(!pouch&&!marks.length)return fallback;
 return art
}
