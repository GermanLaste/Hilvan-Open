// Avisos locales. Se comparan las operaciones de puntos con la forma ajustada
// previa a los retoques. El informe y la mesa usan las mismas recomendaciones.
const traceAdvice=(()=>{
 const local=op=>['p','l','r','bend','line'].includes(op[0]);
 const wrap=(i,n)=>(i%n+n)%n;
 function sources(parts){
  if(!parts.some(p=>ops[p.name]?.some(local)))return new Map();
  const base=pattern?patternShapes({},false,params.tuning):build(params,{},legacy);
  return new Map(base.map(p=>[p.name,p.nodes]))
 }
 // Parametrizar cada borde original por [i,i+1]. Una inserción no requiere
 // que exista un vértice en el mismo lugar del lado opuesto.
 function reference(nodes,actions){
  const ref=copy(nodes),time=nodes.map((_,i)=>i),last=nodes.map(()=>0);
  actions.forEach(([type,i,t],order)=>{
   if(type==='cut'){
    time.splice(i+1,0,time[i]+((time[i+1]??nodes.length)-time[i])*t);
    last.splice(i+1,0,0);
    split(ref,i,t)
   }else if(type!=='all')last[i]=order+1
  });
  return {time,last,ref}
 }
 function counterpart(ns,time,t,count){
  let lo=0,hi=time.length;
  while(lo+1<hi){
   const mid=(lo+hi)>>1;
   if(time[mid]<=t)lo=mid;else hi=mid
  }
  const end=time[hi]??count;
  if(Math.abs(t-time[lo])<1e-8)return {p:ns[lo].p,index:lo};
  if(Math.abs(t-end)<1e-8)return {p:next(ns,lo).p,index:hi%ns.length};
  return {p:curve(ns,lo,(t-time[lo])/(end-time[lo]))}
 }
 function turn(ns,i){
  const n=ns[i],a=ns[wrap(i-1,ns.length)],b=next(ns,i);
  const v=minus(n.p,n.l||a.p),w=minus(n.r||b.p,n.p);
  return Math.atan2(v[0]*w[1]-v[1]*w[0],v[0]*w[0]+v[1]*w[1])*180/Math.PI
 }
 // El escote requiere un torso entero y dos uniones altas a ambos lados.
 // No identificarlo por el nombre de un DXF externo ni en una delantera partida.
 function neckline(part,ref,b){
  if(!/^(Delantero|Espalda)$/.test(part.label||part.name))return;
  if(pattern&&!(pattern.shape.tee||pattern.shape.preset&&!pattern.publication&&lotUpper(productFamily(productModel([part]).kind))))return;
  const x=b.x+b.w/2;
  const corners=[-1,1].map(side=>ref.findIndex(({p})=>
   Math.abs(p[1]-b.y)<b.h*.002&&(p[0]-x)*side>b.w*.035&&(p[0]-x)*side<b.w*.32));
  if(corners.includes(-1))return;
  const l=ref[corners[0]].p[0],r=ref[corners[1]].p[0];
  const inside=i=>ref[i].p[0]>l+1e-5&&ref[i].p[0]<r-1e-5&&ref[i].p[1]<b.y+b.h*.43;
  const center=ref.findIndex((n,i)=>inside(i)&&Math.abs(n.p[0]-x)<b.w*.00001);
  const nodes=part.nodes;
  const tip=center>=0&&nodes[center].p[1]>Math.max(...corners.map(i=>nodes[i].p[1]))&&
   Math.abs(turn(nodes,center))>32;
  return {inside,center,tip,corners}
 }
 function measure(n){
  const scale=dxfScale();
  return String(+(n*(scale||1)).toFixed(2)).replace('.',',')+(scale?' mm':' u')
 }
 function correction(p,q,eps){
  const [dx,dy]=minus(q,p),moves=[];
  if(Math.abs(dx)>eps*.25)moves.push(measure(Math.abs(dx))+(dx>0?' a la derecha':' a la izquierda'));
  if(Math.abs(dy)>eps*.25)moves.push(measure(Math.abs(dy))+(dy>0?' hacia abajo':' hacia arriba'));
  return moves.join(' y ')
 }
 function symmetry(ns,base,ref,time,last,axis,start,eps,neck){
  const values=base.map(n=>n.p[axis]);
  const shifts=ref.map((n,i)=>ns[i].p[axis]-n.p[axis]).sort((a,b)=>a-b);
  const shift=(shifts[Math.floor((ns.length-1)/2)]+shifts[Math.floor(ns.length/2)])/2;
  const sum=Math.min(...values)+Math.max(...values)+2*shift;
  const reflect=p=>axis?[p[0],sum-p[1]]:[sum-p[0],p[1]];
  let best;
  for(let i=0;i<ns.length;i++){
   const node=ns[i],j=(i+1)%ns.length;
   for(const t of node.r?[0,.33,.67]:[0]){
    const at=time[i]+t*((time[i+1]??base.length)-time[i]);
    const other=counterpart(ns,time,wrap(start-at,base.length),base.length);
    const p=t?curve(ns,i,t):node.p,q=reflect(other.p);
    const onAxis=other.index===i&&!t;
    const goal=onAxis?mix(p,q,.5):q;
    const gap=dist(p,goal);
    if(gap<eps)continue;
    const index=t>.5?j:i;
    const side=other.index;
    const changed=last[index]||0;
    // Si se desplazó el ancla, el movimiento también arrastra ambos
    // tiradores. Priorizar la corrección del ancla en ese caso.
    const score=gap*(changed?1.01:1)*(t ? .45:1);
    if(best&&(best.score>score+eps*.01||Math.abs(score-best.score)<=eps*.01&&best.order>=changed))continue;
    best={score,order:changed,index,side,onAxis,goal,gap,handle:t?t>.5?'l':'r':'p',p}
   }
  }
  if(!best)return;
  const {index,side,onAxis,goal,gap,handle,p}=best,atNeck=neck?.inside(index);
  const point='Punto '+(index+1),zone=atNeck||handle!=='p'&&neck?.corners.includes(index)?'Escote':'Contorno';
  let title=zone+' · asimetría',body;
  if(handle!=='p'){
   title=zone+' · curvas diferentes';
   body=point+'. La curva se separa unos '+measure(gap)+' de su reflejo. Revisá el tirador de '+(handle==='r'?'salida':'entrada')+' si buscás simetría.'
  }else if(onAxis){
   title=atNeck?(neck.tip?'Escote en V · punta descentrada':'Escote descentrado'):'Punto fuera del eje';
   body=point+'. Para recuperar la simetría, movelo '+correction(p,goal,eps)+'.'
  }else{
   const pair=side===undefined?'el otro lado':'el punto '+(side+1);
   body=point+'. Para mantener la simetría con '+pair+', movelo '+correction(p,goal,eps)+'.'
  }
  return {kind:'mirror',axis,index,handle,title,body,goal:handle==='p'?goal:null,side,score:gap}
 }
 function kink(ns,ref,last,eps,neck){
  const turns=ns.map((_,i)=>turn(ns,i)),prior=ref.map((_,i)=>turn(ref,i));
  let best;
  for(let i=0;i<ns.length;i++){
   const a=wrap(i-1,ns.length),b=(i+1)%ns.length;
   const magnitude=Math.abs(turns[i]),old=Math.abs(prior[i]);
   if(old>35||magnitude<17||magnitude-old<12)continue;
   const reverse=[a,b].some(j=>turns[j]*turns[i]<0&&Math.abs(turns[j])>10&&Math.abs(prior[j])<35);
   if(magnitude<30&&!reverse)continue;
   const p=ns[i].p,left=ns[a].p,right=ns[b].p;
   const span=Math.min(dist(p,left),dist(p,right));
   if(span*Math.sin(Math.min(magnitude,90)*Math.PI/180)<eps)continue;
   const near=neck?.inside(i);
   // Una punta centrada y los extremos del escote pueden ser intencionales.
   if(near&&i===neck.center&&neck.tip||neck?.corners.includes(i))continue;
   const score=magnitude-old+(last[i]?12:0)+(reverse?8:0);
   if(best&&best.score>=score)continue;
   let title=(near?'Escote':'Contorno')+(reverse?' · zigzag':' · quiebre nuevo');
   let guide,body;
   if(near&&neck.tip){
    title='Escote en V · quiebre lateral';
    const corner=neck.corners[ref[i].p[0]<ref[neck.center].p[0]?0:1];
    guide=[ns[neck.center].p,ns[corner].p];
    body='Punto '+(i+1)+'. Si buscás una V recta, alineá los puntos de este lado con la guía punteada desde la punta hasta el hombro.'
   }else{
    const curved=ns[i].l||ns[i].r;
    body='Punto '+(i+1)+'. El giro pasó de '+Math.round(old)+'° a '+Math.round(magnitude)+'°. '+
     (curved?'Para suavizarlo, alineá los tiradores con la dirección de la curva.':
      'Para suavizarlo, acercá este punto a la línea entre sus vecinos.')
    if(!curved)guide=[left,right]
   }
   best={kind:'kink',index:i,handle:'p',title,body,guide,score}
  }
  return best
 }
 function contact(ns,ref,last){
  // Los controles completos de curvas y piezas grandes quedan en Revisar molde.
  if(ns.length>1200)return;
  const shape=reviewOutline(ns);
  if(shape.empty>=0&&lengthOf(ref,shape.empty)>1e-8)return {
   kind:'contact',index:shape.empty,handle:'p',title:'Dos puntos coinciden',
   body:'Separá los puntos '+(shape.empty+1)+' y '+((shape.empty+1)%ns.length+1)+' para recuperar el tramo.'
  };
  const cross=reviewCrossing(shape.lines);
  if(!cross||cross.partial||reviewCrossing(reviewOutline(ref).lines))return;
  const {i,j}=cross;
  const index=[i,(i+1)%ns.length,j,(j+1)%ns.length].sort((a,b)=>last[b]-last[a])[0];
  return {kind:'contact',index,handle:'p',title:'Posible cruce del borde',
   body:'Revisá los tramos '+(i+1)+' y '+(j+1)+'. Separá los bordes cerca del punto '+(index+1)+' o deshacé el último movimiento.'}
 }
 function check(part,base,quick=false){
  const actions=ops[part.name]||[];
  if(!base||!actions.some(local))return null;
  const ns=part.nodes,b=box(base.map(n=>n.p));
  const {time,last,ref}=reference(base,actions);
  if(ref.length!==ns.length)return null;
  // Umbral visual de orientación, no de confección. Sin escala la referencia
  // es el tamaño de la pieza, nunca una medida física deducida de una foto.
  const extent=Math.max(b.w,b.h);
  const eps=dxfScale()?Math.max(.5/dxfScale(),extent*1e-6):Math.max(1e-6,extent*.002);
  const items=[],axes=new Map();
  const conflict=quick&&contact(ns,ref,last);
  if(conflict)items.push(conflict);
  const vertical=mirrorStart(base,0);
  const neck=vertical<0?null:neckline(part,ref,b);
  for(const axis of [0,1]){
   const first=axis?mirrorStart(base,1):vertical;
   if(first<0)continue;
   const issue=symmetry(ns,base,ref,time,last,axis,first,eps,axis?null:neck);
   axes.set(axis,!!issue);
   if(issue)items.push(issue)
  }
  const bend=kink(ns,ref,last,eps,neck);
  if(bend)items.push(bend);
  return {items,axes}
 }
 let active=null,following=0,dismissed='';
 const panel=$('traceNotice');
 function hide(){
  panel.hidden=true;active=null;
  return ''
 }
 function drawNotice(part,live){
  if(!params||mode==='base'||!['point','add'].includes(tool)||drag)return hide();
  if(!live){
   const result=check(part,sources([part]).get(part.name),true);
   if(!result?.items.length)return hide();
   const key=JSON.stringify([materialRevision,part.name,result.items]);
   if(key===dismissed)return hide();
   if(active?.key!==key)following=0;
   active={key,items:result.items};
  }
  if(!active)return '';
  const {items}=active,issue=items[following],n=part.nodes[issue.index];
  const point=n[issue.handle],u=frame.u;
  if(!point)return hide();
  panel.hidden=false;
  panel.classList.toggle('above',frame.sy+point[1]*u>frame.h*.55);
  const title=$('traceTitle'),message=$('traceMessage');
  if(title.textContent!==issue.title)title.textContent=issue.title;
  if(message.textContent!==issue.body)message.textContent=issue.body;
  $('traceNext').hidden=items.length<2;
  $('traceNext').textContent='Otro aviso · '+(following+1)+'/'+items.length;
  const ring=(p,r,color)=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+r/u+'" fill="none" stroke="var('+color+')" stroke-width="'+2/u+'"/>';
  const guide=issue.guide||(issue.goal?[point,issue.goal]:null);
  let art=ring(point,10,'--mark');
  if(guide){
   art+='<path d="M'+guide[0].join(' ')+'L'+guide[1].join(' ')+'" fill="none" stroke="var(--guide)" stroke-width="'+1.8/u+'" stroke-dasharray="'+5/u+' '+3/u+'"/>';
   if(issue.goal)art+=ring(issue.goal,5,'--guide')
  }
  return '<g data-trace="'+issue.kind+'" pointer-events="none">'+art+'</g>'
 }
 function locate(name,index,key='p'){
  const target=currentShapes().find(s=>s.name===name);
  if(!target?.nodes[index]?.[key]||drag)return;
  piece=name;idx=index;handle=key;tool='point';mark=[];walkStart=null;
  const b=box(points(target.nodes));
  center=target.nodes[index][key].slice();
  zoom=Math.min(12,Math.max(zoom,2.6*Math.min(frame.w/b.w,frame.h/b.h)*zoom/frame.u));
  dismissed='';redesk();
  if(active){
   const at=active.items.findIndex(item=>item.index===index&&item.handle===key);
   if(at>=0&&(active.items[following].index!==index||active.items[following].handle!==key)){
    following=at;redesk(true)
   }
  }
  stage.focus({preventScroll:true})
 }
 $('traceLocate').onclick=()=>{
  const item=active?.items[following];
  if(item)locate(piece,item.index,item.handle)
 };
 $('traceNext').onclick=()=>{
  if(!active||drag)return;
  following=(following+1)%active.items.length;
  $('traceLocate').onclick()
 };
 $('traceDismiss').onclick=()=>{
  if(!active||drag)return;
  dismissed=active.key;hide();redesk(true);stage.focus({preventScroll:true})
 };
 return {check,sources,drawNotice,hide,locate}
})();
