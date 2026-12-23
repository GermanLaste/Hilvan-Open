// SPDX-License-Identifier: MPL-2.0
// La foto sugiere superficies de color. Ni los bordes ni las proporciones
// observadas se incorporan como costuras, piezas o medidas del proyecto.
const colorZoneNames={seam:'Unión de paños',shoulder:'Hombros',arm:'Mangas',side:'Laterales',stripe:'Franja horizontal',end:'Terminación'};
function garmentColors(data,w,h,kind){
 if(!kind||Math.min(w,h)<60||w*h>260000||data.length!==w*h*4)return null;
 const lower=lotLower(productFamily(kind));
 const arms=hasColorSleeves(kind);
 const median=a=>a.sort((x,y)=>x-y)[a.length>>1];
 const pixel=i=>[data[i*4],data[i*4+1],data[i*4+2]];
 const visible=i=>data[4*i+3]>200;
 const diff=(a,b)=>Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]),Math.abs(a[2]-b[2]));
 const hex=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');
 const tone=ids=>[0,1,2].map(c=>median(ids.map(i=>data[i*4+c])));
 const border=[];
 for(let x=0;x<w;x++)border.push(x,(h-1)*w+x);
 for(let y=1;y<h-1;y++)border.push(w*y,w*y+w-1);
 const opaque=border.filter(visible),back=opaque.length?tone(opaque):null;
 const plain=back&&opaque.filter(i=>diff(pixel(i),back)<25).length>border.length*.67;
 const clear=opaque.length<border.length*.12;
 // Las piernas se muestrean por separado para evitar el fondo entre ambas.
 const samples=[];
 for(let y=Math.floor(h*(lower ? .24:.29));y<h*(lower ? .56:.76);y+=2)
  for(let x=Math.floor(w*.29);x<w*.71;x+=2){
   const t=Math.abs(x/w-.5),i=y*w+x;
   if(visible(i)&&(lower?t>.067&&t<.205:t>.028&&t<.17))samples.push(i)
  }
 if(samples.length<45)return null;
 // Agrupar tonos cercanos antes de tomar la mediana evita mezclar la tela
 // con un dibujo, una botonadura o el hueco de un escote.
 const ranked=new Map();
 for(const i of samples){
  const c=pixel(i),key=c.map(v=>v>>5).join();
  ranked.set(key,(ranked.get(key)||0)+1)
 }
 let core=[],best=0;
 for(const [key] of [...ranked].sort((a,b)=>b[1]-a[1]).slice(0,10)){
  const c=key.split(',').map(n=>32*n+16);
  const near=samples.filter(i=>diff(pixel(i),c)<42);
  const score=near.length*(plain&&diff(c,back)<22 ? .63:1);
  if(score>best){core=near;best=score}
 }
 if(core.length<samples.length*.32)return null;
 const base=tone(core),body=hex(base);
 const result={body,zones:[]};
 const mask=new Uint8Array(w*h),hits=new Uint32Array(h),cols=new Uint32Array(w);
 for(let i=0;i<w*h;i++){
  if(!visible(i))continue;
  const c=pixel(i),gap=diff(c,base);
  if(plain&&diff(c,back)<18)continue;
  if(gap<42||plain||clear){hits[Math.floor(i/w)]++;cols[i%w]++}
  // Una sombra suele cambiar el brillo de los tres canales a la vez.
  const r=c[0]-base[0],g=c[1]-base[1],b=c[2]-base[2];
  if(gap>65&&(Math.max(r,g,b)-Math.min(r,g,b)>38||gap>105))mask[i]=1
 }
 const span=(a,n)=>[a.findIndex(v=>v>=n),a.length-[...a].reverse().findIndex(v=>v>=n)];
 let [top,bot]=span(hits,w*.105),[left,right]=span(cols,h*.12);
 if(top<0||left<0||bot-top<h*.23||right-left<w*.23){
  if(!plain||diff(base,back)>25)return null;
  top=0;bot=h;left=0;right=w
 }
 if(plain&&diff(base,back)<18&&hits.filter(v=>v>w*.05).length<h*.18)return null;
 // Un fondo texturado permite estimar el tono central, pero no ubicar
 // recortes con seguridad. Evitar trasladar objetos de la habitación.
 const W=right-left,H=bot-top,noisy=!plain&&!clear;
 // Si un puño toca otra prenda del mismo color, separar la zona central
 // inferior. Se conserva la superficie que corresponde a cada brazo.
 if(arms&&plain&&diff(base,back)<30)for(let y=top+Math.floor(.81*H);y<bot;y++)
  for(let x=left+Math.floor(.28*W);x<left+.72*W;x++)mask[y*w+x]=0;
 const regions=[],queue=new Int32Array(w*h);
 for(let seed=0;seed<mask.length;seed++){
  if(!mask[seed])continue;
  const c=pixel(seed);
  let count=1,x0=w,y0=h,x1=0,y1=0;
  queue[0]=seed;mask[seed]=0;
  for(let j=0;j<count;j++){
   const i=queue[j],x=i%w,y=Math.floor(i/w);
   x0=Math.min(x,x0);y0=Math.min(y,y0);x1=Math.max(x,x1);y1=Math.max(y,y1);
   for(const k of [i-w,i+w,x?i-1:-1,x<w-1?i+1:-1]){
    if(mask[k]&&diff(pixel(k),c)<66){mask[k]=0;queue[count++]=k}
   }
  }
  const a=(x0-left)/W,b=(x1+1-left)/W,t=(y0-top)/H,u=(y1+1-top)/H;
  const width=b-a,height=u-t,area=count/(W*H),fill=area/(width*height);
  if(area<.004||fill<.22||width<.026||height<.047||a<-.09||b>1.09||t<-.08||u>1.1)continue;
  const rgb=tone(Array.from(queue.subarray(0,count)));
  if(plain&&diff(rgb,back)<35)continue;
  if(noisy&&(Math.max(...rgb)-Math.min(...rgb)<64||opaque.filter(i=>diff(pixel(i),rgb)<40).length>border.length*.035))continue;
  regions.push({a,b,t,u,width,height,fill,area,rgb,x:(a+b)/2})
 }
 const add=(key,color,t,u,width=0)=>{
  if(result.zones.some(z=>z.key===key))return;
  result.zones.push({key,color:hex(color),from:clamp(t,0,.94),to:clamp(u,.06,1),width})
 };
 regions.sort((a,b)=>b.area-a.area);
 for(const r of regions){
  if(!noisy&&r.a<.26&&r.b>.74&&r.fill>.72&&r.width>2*r.height&&r.height<.42){
   add(r.u>.95?'end':'stripe',r.rgb,r.t,r.u);
   continue
  }
  // Exigir dos superficies concordantes para dibujar un par. Una insignia
  // o un bolsillo aislado nunca se espejan sobre la otra mitad.
  if(r.x>.38||r.width>.37)continue;
  const s=regions.find(z=>z.x>.62&&Math.abs(r.x+z.x-1)<(arms&&r.u>.52 ? .205:.125)&&
   Math.abs(r.t-z.t)<.13&&Math.abs(r.u-z.u)<.19&&
   Math.min(z.area,r.area)>.36*Math.max(z.area,r.area)&&diff(z.rgb,r.rgb)<55);
  if(!s)continue;
  const rgb=r.rgb.map((v,i)=>Math.round((v+s.rgb[i])/2));
  const t=(r.t+s.t)/2,u=(r.u+s.u)/2,width=(r.width+s.width)/2;
  const inset=(r.a+1-s.b)/2;
  if(arms&&inset<.21&&width>.085&&u>.52&&u-t>.22&&Math.min(r.fill,s.fill)>.46)
   add('arm',rgb,t,u,width);
  else if(arms&&r.x>.13&&t<.19&&u<.51&&u-t>.105&&width>.044)
   add('shoulder',rgb,t,u,width);
  else if(inset<.14&&width<.24&&u-t>.34&&r.fill>.42)
   add('side',rgb,t,u,width);
  else if(u>(lower ? .81:.91)&&t>.6&&width>.14&&r.fill>.56)
   add('end',rgb,t,u,width);
  else if(r.b>.43&&s.a<.57&&width>.2&&r.fill>.78&&u-t<.38)
   add('stripe',rgb,t,u)
 }
  // Una línea angosta puede cubrir el frente sin llegar a los costados.
 // Exigir tela de base arriba y abajo y un color uniforme a lo ancho.
 if(!lower&&!result.zones.some(z=>z.key==='stripe')){
  const center=median(core.map(i=>i%w));
  const half=Math.max(9,Math.floor(Math.min(w*.126,W*.2,center,w-center)));
  const bands=[],rows=[];
  for(let y=top;y<bot;y++){
   const ids=[];
   for(let x=Math.floor(center)-half;x<Math.floor(center)+half;x+=2)
    if(visible(y*w+x))ids.push(y*w+x);
   if(ids.length<half*.92){rows.push(null);continue}
   const rgb=tone(ids);
   rows.push({rgb,base:ids.filter(i=>diff(pixel(i),base)<48).length>half*.58,
    solid:diff(rgb,base)>101&&ids.filter(i=>diff(rgb,pixel(i))<37).length>=half*.82})
  }
  const first=rows.findIndex(r=>r?.base),last=rows.length-1-rows.slice().reverse().findIndex(r=>r?.base);
  if(first>=0&&last-first>h*.29){
   for(let a=first+1;a<last;a++){
    const r=rows[a];if(!r?.solid)continue;
    let b=a+1;while(b<last&&rows[b]?.solid&&diff(r.rgb,rows[b].rgb)<44)b++;
    if(b-a>=2&&(b-a)<(last-first)*.29&&rows.slice(Math.max(first,a-4),a).some(q=>q?.base)&&
       rows.slice(b,b+4).some(q=>q?.base)){
     bands.push({rgb:r.rgb,from:(a-first)/(last-first),to:(b-first)/(last-first)})
    }
    a=b-1
   }
   const best=bands.sort((a,b)=>(b.to-b.from)-(a.to-a.from))[0];
   if(best){
    const alike=bands.filter(b=>diff(best.rgb,b.rgb)<46).slice(0,16);
    result.zones.push({key:'stripe',color:hex(best.rgb),width:1,from:best.from,to:best.to,
     spans:alike.map(b=>[b.from,b.to])})
   }
  }
 }
 return result
}

// Reunir sólo para la vista frontal, nunca para editar ni exportar DXF.
// El enlace opcional de HilvanDXF9 se verifica contra todos los vértices.
// Se admite mover los paños en la mesa, pero no fingir una unión después
// de borrar una pieza o cambiar su contorno.
// Reproducir cada paso sobre el paño anterior en coordenadas del original.
// Sólo se comparan en la mesa los paños finales, después de la separación.
function replayColorPanel(source,record){
 const spec=record.photoPanel;
 const live=new Map(),joins=[];
 function expand(part,settings,first,inherited){
  const plan=photoDesign.colorPlan([part],{...settings,target:part.name},mm);
  joins.push(...plan.joins);
  plan.pieces.forEach((piece,i)=>{
   const paint=piece.extra&&settings.key!=='seam'?settings.color:inherited;
   live.set(first+i,{piece:{...piece,paint},item:plan.items[i]})
  })
 }
 expand(source,spec,spec.root||record.id,null);
 for(const step of spec.steps||[]){
  const {piece,item}=live.get(step.parent);
  live.delete(step.parent);
  expand({name:String(step.parent),label:item.label,closed:true,nodes:piece.ps.map(p=>({p}))},step,step.first,piece.paint)
 }
 const leaves=[...live.values()];
 return {ids:[...live.keys()],pieces:leaves.map(l=>l.piece),items:leaves.map(l=>l.item),joins}
}
function verifiedColorPanels(parts){
 const records=params.pieceSet?.added.filter(a=>a.photoPanel);
 if(!records?.length||!pattern?.removedParts)return [];
 const all=patternShapes(ops,false,params.tuning,{...pattern,removedParts:null});
 const verified=[];
 for(const record of records){
  const spec=record.photoPanel;
  if(!pattern.removedParts.has(spec.target)||records.some(r=>r!==record&&r.photoPanel.target===spec.target))continue;
  const source=all.find(p=>!p.kitId&&p.name===spec.target);
  if(!source)continue;
  let plan;
  try{plan=replayColorPanel(source,record)}catch{continue}
  const members=plan.ids.map(id=>parts.find(p=>p.kitId===id));
  if(!members.every((part,i)=>{
   const item=plan.items[i];
   if(!part||part.label!==item.label||part.nodes.length!==item.nodes.length)return false;
   const offset=minus(part.nodes[0].p,item.nodes[0].p);
   return part.nodes.every((n,k)=>!n.l&&!n.r&&dist(n.p,plus(item.nodes[k].p,offset))<1e-6)
  }))continue;
  verified.push({members,source,spec,plan,record})
 }
 return verified.filter(group=>!verified.some(other=>other!==group&&other.members.some(p=>group.members.includes(p))))
}
function assembledColorParts(parts){
 let result=parts;
 for(const {members,source,spec,plan} of verifiedColorPanels(parts)){
  result=result.filter(p=>!members.includes(p));
  result.push({...source,appliedPanel:{...spec,pieces:plan.pieces,joins:plan.joins}})
 }
 return result
}

// Las manchas se recortan con el trazado de la edición antes de aplicar la
// textura. La vista técnica conserva únicamente la construcción del molde.
function colorPanels(zones,pair){
 let defs='',serial=0;
 function paint(d,frame){
  if(!frame)return '';
  const cut=frame.cut;
  const line=rows=>'M'+rows.map(p=>p.map(round).join(' ')).join('L');
  const clip=layers=>{
   if(!layers)return '';
   const id='zone'+serial++;
   defs+='<clipPath id="'+id+'"><path d="'+d+'"/></clipPath>';
   return '<g clip-path="url(#'+id+')">'+layers+'</g>'
  };
  let applied='';
  if(cut&&frame.map){
   const patch=cut.pieces.filter(p=>p.paint).map(p=>'<path class="colors" d="'+line(p.ps.map(frame.map))+'Z" fill="'+p.paint+'"/>').join('');
   const edges=cut.joins.map(j=>'<path class="detail" data-panel-seam="1" d="'+line(j.seam.map(frame.map))+'"/>').join('');
   applied=clip(frame.mirror?pair(patch+edges):patch+edges)
  }
  if(!zones?.length)return applied;
  let layers='';
  const {arm,shoulder,neck,under,sideAt,leg,top=0,bottom=494}=frame;
  for(const zone of zones){
   const {key,color,from,to,width}=zone;
   if(key===cut?.key||cut?.steps?.some(step=>step.key===key)||!Object.hasOwn(colorZoneNames,key)||!/^#[0-9a-f]{6}$/i.test(color)||![from,to,width].every(Number.isFinite))continue;
   const add=(shape,both=false)=>{
    const patch='<path data-color-zone="'+key+'" d="'+shape+'" fill="'+color+'"/>';
    layers+=both?pair(patch):patch
   };
   const y=top+(bottom-top)*from,end=top+(bottom-top)*to;
   if(frame.cuff||frame.waist){
    if(key===(frame.cuff?'arm':'end'))add(d)
   }else if(arm){
    if(key!=='arm')continue;
    // La base de la copa y el puño determinan la altura útil de la manga.
    const t=clamp((from-.30)/.68,0,.89);
    if(!arm.row||from<.26)add(d);
    else{
     const a=arm.row(t),b=arm.row(Math.max(0,t-.095));
     const start=mix(a.inner,a.outer,-1),stop=mix(b.inner,b.outer,2);
     add(line([start,stop])+'v1200H'+round(start[0])+'Z')
    }
   }else if(key==='shoulder'&&shoulder&&neck&&under){
    const w=Math.max(8,shoulder-neck),x=neck+.15*w;
    const dx=clamp(width*3.2,.26,.75)*w,h=clamp(end,under*.5,under*1.23);
    add(`M${x} 0 Q${shoulder+dx*.36} 20 ${shoulder-3} ${h} Q${shoulder-dx} ${h*.75} ${shoulder-dx} ${h*.43} Q${shoulder-dx} ${h*.2} ${x} 0Z`,true)
   }else if(key==='stripe'||key==='end'){
    if(key==='end'){
     if(!frame.hasCuff)add(`M-1400 ${bottom-clamp(to-from,.04,.38)*(bottom-top)}H1400V${bottom+80}H-1400Z`)
    }else for(const [a,b] of zone.spans||[[from,to]]){
     if(Number.isFinite(a+b))add(`M-1400 ${top+(bottom-top)*a}H1400V${top+(bottom-top)*b}H-1400Z`)
    }
   }else if(key==='side'&&sideAt){
    const start=Math.max(y,under||top),last=to>.93?bottom+4:end;
    if(last<=start)continue;
    const rows=Array.from({length:25},(_,i)=>{
     const v=start+(last-start)*i/24;
     return [sideAt(Math.min(v,bottom))*clamp(1-width*2,.58,.94),v]
    });
    add(line(rows)+'H1400V'+start+'Z',!leg)
   }
  }
  return applied+clip(layers?'<g class="colors">'+layers+'</g>':'')
 }
 return {paint,defs:()=>defs}
}
