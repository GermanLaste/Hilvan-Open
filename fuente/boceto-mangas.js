// Vista frontal de una manga extendida y doblada sobre su eje. Las distancias
// se calculan en la misma escala que el cuerpo, sin usar posiciones de la mesa.
function sleeveBands(start,c1,c2,rows,count,raglan){
 if(!count)return '';
 // El ribete recorre el exterior de la manga. El ancho es ilustrativo.
 const join=pts=>pts.map(q=>q.map(round).join(' ')).join('L');
 const offset=(p,dx,dy)=>[p[0]+dx,p[1]+dy];
 let art='';
 for(let i=0;i<count;i++){
  const d=6+i*8;
  const outside=rows.map(r=>mix(r.outer,r.inner,Math.min(.44,d/r.width)));
  const a=raglan?offset(start,4,d):offset(start,0,d);
  const curve=[offset(c1,0,d),offset(c2,-d,0),outside[0]].map(q=>q.map(round).join(' ')).join(' ');
  art+='<path d="M'+join([a])+'C'+curve+'L'+join(outside.slice(1))+'" fill="none" stroke="var(--ribbon)" stroke-width="4.6"/>'
 }
 return '<g class="colors" data-sleeve-bands="'+count+'">'+art+'</g>'
}
function productSleeves(ctx){
 const {model,scale,tank,long,shoulder,chest,under,path,pair,panel,seam}=ctx;
 if(tank||!model?.upright||!(scale>0&&Number.isFinite(scale)))return null;
 const label=p=>lotPlain(p.label||p.name||'');
 const parts=model.parts.filter(p=>/^MANGA (RAGLAN )?[X×]\s*2$/.test(label(p)));
 const sleeve=model.pattern?.sleeve?productJoined(model,'manga'):parts.length===1?parts[0]:null;
 if(!sleeve?.nodes?.length)return null;
 const outline=points(sleeve.nodes),b=box(outline);
 if(!(b.h>0&&b.w>0))return null;
 // Los extremos de la boca se buscan por separado para tolerar inclinaciones
 // y marcas insertadas sobre una de las costuras.
 const mid=b.x+b.w/2;
 const wrist=sign=>outline.filter(q=>sign*(q[0]-mid)>0).reduce((a,q)=>
  !a||q[1]>a[1]||q[1]===a[1]&&sign*(q[0]-a[0])>0?q:a,null);
 const left=wrist(-1),right=wrist(1);
 if(!left||!right)return null;
 const end=(left[1]+right[1])/2;
 function section(y){
  let lo=Infinity,hi=-Infinity;
  for(let i=0;i<outline.length;i++){
   const a=outline[i],z=outline[(i+1)%outline.length];
   if(a[1]===z[1]||y<Math.min(a[1],z[1])||y>Math.max(a[1],z[1]))continue;
   const x=a[0]+(z[0]-a[0])*(y-a[1])/(z[1]-a[1]);
   lo=Math.min(lo,x);hi=Math.max(hi,x)
  }
  return {lo,hi,width:(hi-lo)*scale/2}
 }
 // La copa acaba donde alcanza su mayor amplitud antes de la boca. Tomar
 // también las alturas de vértice evita redondear la sisa a una muestra fija.
 const levels=sleeve.nodes.map(n=>n.p[1]).filter(y=>y>b.y&&y<end-b.h*.06);
 if(!levels.length)return null;
 const cap=levels.map(y=>({y,...section(y)})).sort((a,b)=>b.width-a.width||a.y-b.y)[0];
 const length=(end-cap.y)*scale;
 if(!(cap.width>0&&length>0))return null;
 // Bajar la manga larga junto al costado y respetar la anchura proyectada de cada sección.
 const dx=long ? .085 : clamp((under-35)/cap.width,.57,.84),dy=Math.sqrt(1-dx*dx);
 const shift=([x,y],along,across)=>[x+dx*along+dy*across,y+dy*along-dx*across];
 const axis=[chest,under],start=[shoulder,ctx.draft?.shoulderY??26];
 const row=t=>{
  const y=cap.y+t*(end-cap.y);
  const range=t===1?{lo:left[0],hi:right[0],width:dist(left,right)*scale/2}:
   section(Math.min(y,Math.min(left[1],right[1])));
  const center=shift(axis,length*t,cap.width/2);
  if(long)center[0]+=Math.sin(t*Math.PI)*Math.min(18,length*.046);
  if(ctx.draft?.inset){
   // La manga raglán se curva hacia el cuerpo y recoge la boca sobre el puño.
   center[0]-=length*.075*t;
   center[1]+=length*.018*Math.sin(t*Math.PI)
  }
  return {...range,inner:shift(center,0,-range.width/2),outer:shift(center,0,range.width/2)}
 };
 const rows=Array.from({length:33},(_,i)=>row(i/32));
 if(!rows.every(r=>r.width>0&&Number.isFinite(r.width)))return null;
 const first=rows[0],last=rows.at(-1);
 const crown=section((b.y+cap.y)/2).width;
 const lift=clamp((cap.y-b.y)*scale*.19,4,34);
 const raglan=!!ctx.draft?.inset;
 const c1=raglan?[shoulder+(first.outer[0]-shoulder)*.5,start[1]+lift*1.22]:
  [shoulder+crown*(long ? .68:.45),start[1]+lift*.34];
 const c2=shift(first.outer,-Math.max(lift,(first.outer[1]-start[1])*.52),long?-5:0);
 const coord=q=>q.map(round).join(' ');
 const line=pts=>'M'+pts.map(coord).join('L');
 const shape='M'+coord(start)+'C'+[c1,c2,first.outer].map(coord).join(' ')+
  'L'+rows.slice(1).map(r=>coord(r.outer)).join('L')+
  'L'+rows.slice().reverse().map(r=>coord(r.inner)).join('L')+
  (ctx.draft?'L'+ctx.draft.right.arm.slice().reverse().map(coord).join('L'):'Q'+coord([shoulder,under*.8])+' '+coord(start))+'Z';
 const bounds=rows.flatMap(r=>[r.inner,r.outer]).concat([start,c1,c2]);
 // Desplegar la línea transversal entre ambos bordes de la manga visible.
 function projectPanel([x,y]){
  const r=row(clamp((y-cap.y)/(end-cap.y),0,1));
  return mix(r.inner,r.outer,clamp((x-r.lo)/(r.hi-r.lo||1),0,1))
 }
 let art=path(shape,null,{arm:{row},cut:sleeve.appliedPanel,map:projectPanel});
 // Luces y sombras ilustrativas dentro de la manga. No representan recortes.
 if(long){
  for(const [t,side,reach] of [[.18,1,.42],[.4,0,.68],[.46,0,.44],[.68,1,.61],[.83,0,.46]]){
   const pt=(u,f)=>{const r=row(u);return mix(r.inner,r.outer,side?1-f:f)};
   const a=pt(t,.02),b=pt(t+.045,.04),c=pt(t-.07,reach),h=pt(t+.01,reach*.46);
   art+='<path class="drape" d="M'+coord(a)+'Q'+coord(h)+' '+coord(c)+'Q'+coord(h)+' '+coord(b)+'Z"/>'
  }
 }
 art+=sleeveBands(start,c1,c2,rows,ctx.bands,raglan);
 const ends=[last.inner,last.outer];
 if(ctx.draft)art+=ctx.stitch(line(ctx.draft.right.arm),5,0);
 const trim=model.parts.find(p=>/^(MEDIO )?PUNO( ELASTICO)? [X×]\s*[24]$/.test(label(p)));
 if(trim){
  const size=box(points(trim.nodes));
  const width=size.w*scale*(label(trim).startsWith('MEDIO')?1:.5);
  const center=shift(mix(last.inner,last.outer,.5),size.h*scale/2,0);
  const a=shift(center,0,width/2),z=shift(center,0,-width/2);
  const cuff=line([last.inner,last.outer,a,z])+'Z';
  bounds.push(a,z);
  ends.push(a,z);
  art+='<g class="trim">'+path(cuff,null,{cuff:true})+panel(cuff)+ctx.stitch(line([mix(a,last.outer,.2),mix(z,last.inner,.2)]))+'</g>'
 }else{
  const hem=row(1-Math.min(.35,8/length));
  art+=seam(line([hem.inner,hem.outer]))
 }
 // Los dos costados de la manga abierta confluyen en la costura interior.
 function project([x,y]){
  const r=row(clamp((y-cap.y)/(end-cap.y),0,1));
  const t=clamp(2*Math.min(x-r.lo,r.hi-x)/(r.hi-r.lo||1),0,1);
  return mix(r.inner,r.outer,t)
 }
 return {ends,axis:line([start,mix(last.inner,last.outer,.5)]),art:'<g data-product-sleeves="1">'+pair(art)+'</g>',project,
  extent:Math.max(...bounds.map(q=>Math.abs(q[0]))),bottom:Math.max(...bounds.map(q=>q[1]))}
}
