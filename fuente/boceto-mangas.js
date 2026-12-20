// Vista frontal de una manga extendida y doblada sobre su eje. Las distancias
// se calculan en la misma escala que el cuerpo, sin usar posiciones de la mesa.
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
 const dx=long ? .32 : clamp((under-35)/cap.width,.38,.88),dy=Math.sqrt(1-dx*dx);
 const shift=([x,y],along,across)=>[x+dx*along+dy*across,y+dy*along-dx*across];
 const axis=[chest,under],start=[shoulder,26];
 const row=t=>{
  const y=cap.y+t*(end-cap.y);
  const range=t===1?{lo:left[0],hi:right[0],width:dist(left,right)*scale/2}:
   section(Math.min(y,Math.min(left[1],right[1])));
  const center=shift(axis,length*t,cap.width/2);
  return {...range,inner:shift(center,0,-range.width/2),outer:shift(center,0,range.width/2)}
 };
 const rows=Array.from({length:33},(_,i)=>row(i/32));
 if(!rows.every(r=>r.width>0&&Number.isFinite(r.width)))return null;
 const first=rows[0],last=rows.at(-1);
 const crown=section((b.y+cap.y)/2).width;
 const lift=clamp((cap.y-b.y)*scale*.19,4,34);
 const c1=[shoulder+crown*.48,26+lift*.24],c2=shift(first.outer,-lift,0);
 const coord=q=>q.map(round).join(' ');
 const line=pts=>'M'+pts.map(coord).join('L');
 const shape='M'+coord(start)+'C'+[c1,c2,first.outer].map(coord).join(' ')+
  'L'+rows.slice(1).map(r=>coord(r.outer)).join('L')+
  'L'+rows.slice().reverse().map(r=>coord(r.inner)).join('L')+
  'Q'+coord([shoulder,under*.8])+' '+coord(start)+'Z';
 const bounds=rows.flatMap(r=>[r.inner,r.outer]).concat([start,c1,c2]);
 let art=path(shape);
 const trim=model.parts.find(p=>/^(MEDIO )?PUNO( ELASTICO)? [X×]\s*[24]$/.test(label(p)));
 if(trim){
  const size=box(points(trim.nodes));
  const width=size.w*scale*(label(trim).startsWith('MEDIO')?1:.5);
  const center=shift(mix(last.inner,last.outer,.5),size.h*scale/2,0);
  const a=shift(center,0,width/2),z=shift(center,0,-width/2);
  const cuff=line([last.inner,last.outer,a,z])+'Z';
  bounds.push(a,z);
  art+=path(cuff)+panel(cuff)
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
 return {art:'<g data-product-sleeves="1">'+pair(art)+'</g>',project,
  extent:Math.max(...bounds.map(q=>Math.abs(q[0]))),bottom:Math.max(...bounds.map(q=>q[1]))}
}
