const sleeveDesk=(()=>{
 const fields=['sleeveSide','sleeveStart','sleeveEnd','sleeveDepthA','sleeveDepthB'];
 const input=id=>$(id).value.trim()===''?NaN:Number($(id).value);
 const request=()=>({side:$('sleeveSide').value,a:input('sleeveStart')/100,b:input('sleeveEnd')/100,
  d1:input('sleeveDepthA'),d2:input('sleeveDepthB')});
 const instructions=['Marcá la axila sobre el borde donde empieza y termina la curva.',
  'Marcá el extremo cercano del puño sobre ese mismo borde.',
  'Marcá el extremo opuesto del puño.','Marcá el borde opuesto a la altura de la axila.'];
 let pending=null,anchors=[],pixels=null,photo='',model=null,guide=null;
 const photoGuideTransfer=true;
 function clearGuide(){
  guide=null;$('sleeveUseGuide').hidden=true;$('sleeveUseGuide').disabled=true;$('sleeveToggleGuide').hidden=true;
  $('sleeveConfirmGuide').hidden=true;$('sleeveSameEdge').checked=false
 }
 const status=s=>{$('sleeveStatus').textContent=s};
 const showPhoto=s=>{$('sleevePhotoStatus').textContent=s};
 function clear(note=''){
  cutGuide.clear('sleeveReview');
  pending=null;
  $('sleevePath').hidden=true;$('sleevePath').textContent='';$('sleeveStudy').scrollTop=0;
  for(const id of ['sleeveComparison','sleeveAlternative','sleeveApply'])$(id).hidden=true;
  status(note)
 }
 function open(){
  clear();clearGuide();anchors=[];pixels=null;photo=currentPhoto;model=pattern;
  $('sleeveReview').open=false;
  $('sleeveApply').textContent=deskB?'Abrir copia sin foto':'Crear copia en la mesa';
  $('sleeveReview').hidden=!sleeveCut.eligible();
  $('sleevePhoto').hidden=!photo;$('sleeveReference').hidden=true
 }
 const readSignature=()=>JSON.stringify([materialRevision,mm,pattern?.scale,deskLayer(),ops,params?.tuning,params?.collarGoals,walks,walkBook,pattern?.multiWalks,request()]);
 function valid(){
  if(pending&&$('reviewDialog').open!==false&&pattern===model&&currentPhoto===photo&&pending.signature===readSignature()&&sleeveCut.eligible())return true;
  clear('Cambió la copia o el recorrido. Volvé a calcular.');return false
 }
 function picture(plan,parent){
  const {main,panel,curve,middle}=plan;
  const originalBounds=box(points(parent.nodes)),mainBounds=box(points(main)),panelBounds=box(points(panel));
  const gap=originalBounds.w*.10;
  const originalShift=-originalBounds.w-gap;
  const shift=[mainBounds.x+mainBounds.w-panelBounds.x+gap,0];
  const second=panel.map(n=>({...n,p:plus(n.p,shift),...(n.r?{r:plus(n.r,shift)}:{}),...(n.l?{l:plus(n.l,shift)}:{})}));
  const frame=box([...points(parent.nodes).map(([x,y])=>[x+originalShift,y]),...points(main),...points(second)]);
  const w=Math.max(frame.w,frame.h),pad=w*.075,sw=w*.004;
  const svg='<svg role="img" aria-label="Manga principal y panel propuestos, con marcas compartidas" viewBox="'+
   [frame.x-pad,frame.y-pad,frame.w+2*pad,frame.h+2*pad].join(' ')+'">'+
   '<path transform="translate('+originalShift+' 0)" d="'+contour(parent.nodes)+'" fill="var(--piece)" stroke="var(--edge)" stroke-width="'+sw+'"/>'+
   [main,second].map((nodes,i)=>'<path d="'+contour(nodes)+'" fill="'+(i?'var(--warning-bg)':'var(--selected-piece)')+
    '" stroke="var(--edge)" stroke-width="'+sw+'"/>').join('')+
   [[originalShift,0],[0,0],shift].map(delta=>{
    const nums=p=>plus(p,delta).map(round).join(' ');
    return '<path d="M '+nums(curve[0])+' C '+curve.slice(1).map(nums).join(' ')+'" fill="none" stroke="var(--mark)" stroke-width="'+
     sw*1.35+'" stroke-dasharray="'+sw*3+' '+sw*2+'"/>'+
     [curve[0],middle,curve[3]].map(p=>{const [x,y]=plus(p,delta);return '<circle cx="'+x+'" cy="'+y+'" r="'+sw*1.9+'" fill="var(--mark)"/>'}).join('')
   }).join('')+(deskB?[curve[0],curve[3]].map(([x,y],i)=>
    '<text x="'+(x+originalShift+(request().side==='derecha'?1:-1)*sw*7)+'" y="'+(y+sw*2)+'" text-anchor="middle" fill="var(--ink)" stroke="var(--paper)" stroke-width="'+sw+'" paint-order="stroke" font-size="'+sw*7+'" font-weight="700">'+(i+1)+'</text>'
   ).join(''):'')+'</svg>';
  $('sleeveDrawing').innerHTML='<p>Manga entera · Manga principal y panel propuestos</p>'+svg
 }
 function preview(fromGuide=false){
  clear();
  showCutStudy('sleeveReview');
  try{
   if(pattern!==model||currentPhoto!==photo)throw Error('La copia cambió. Volvé a abrir Revisar.');
   const result=sleeveCut.candidate(request());
   pending={result,signature:readSignature()};
   picture(result.plan,result.parent);
   $('sleeveComparison').hidden=false;
   const alternative=result.plan.alternative;
   if(deskB){
    const {side,a,b,d1,d2}=request();
    cutGuide.show('sleeveReview',[{part:result.parent,coords:result.plan.curve,start:1}]);
    $('sleevePath').textContent='Vista previa · '+(fromGuide===true?'Guía visual':'Curva manual')+
     '\nBorde '+(side==='derecha'?'derecho':'izquierdo')+' del dibujo · axila → puño'+
     '\n1 Inicio '+collarNumber(a*100)+' % → 2 Fin '+collarNumber(b*100)+' % sobre el mismo borde.'+
     '\nControles '+collarNumber(alternative?.d1??d1)+' y '+collarNumber(alternative?.d2??d2)+' mm.'+
     (alternative?' Alternativa sin aceptar.':'\n'+splitPhotoNotice(result.saved.format));
    $('sleevePath').hidden=false
   }
   $('sleeveAlternative').hidden=!alternative;
   $('sleeveChoice').hidden=!!alternative;
   status(alternative?'La curva queda angosta. La alternativa se aparta hasta '+collarNumber(alternative.shift)+' mm.':
    'Vista previa · La copia tendría '+result.shapes.length+' dibujos. Se separaría una manga en dos paños. Sin márgenes. No usar para corte.'+(result.transfer?'\n'+result.transfer:''))
  }catch(e){clear(e.message)}
 }
 function candidateTrace(anchors,a,b,sample){
  if(anchors.length!==4||!(a>=0&&b<=1&&b-a>=.12))return null;
  const [p0,p1,q1,q0]=anchors;
  const corners=[p0,p1,q1,q0];
  const signs=corners.map((p,i)=>{
   const u=minus(corners[(i+1)%4],p),v=minus(corners[(i+2)%4],p);
   return u[0]*v[1]-u[1]*v[0]
  });
  if(signs.some(s=>Math.abs(s)<150||Math.sign(s)!==Math.sign(signs[0]))||Math.min(dist(p0,q0),dist(p1,q1))<24)return null;
  const at=(v,u)=>mix(mix(p0,p1,v),mix(q0,q1,v),u);
  const candidates=[];
  for(let j=0;j<31;j++){
   const t=.10+.8*j/30,v=a+(b-a)*t,z=4*t*(1-t);
   const w=dist(at(v,0),at(v,1)),step=1/w;
   let best=null;
   for(let u=3*step;u<.50-3*step;u+=step){
    const l=[sample(at(v,u-step)),sample(at(v,u-2*step))],r=[sample(at(v,u+step)),sample(at(v,u+2*step))];
    if([...l,...r].some(x=>!Number.isFinite(x)))continue;
    const score=(r[0]+r[1]-l[0]-l[1])/2;
    if(!best||Math.abs(score)>Math.abs(best.score))best={u,score,j,z}
   }
   if(best&&Math.abs(best.score)>=42)candidates.push(best)
  }
  if(candidates.length<23)return null;
  const ordered=candidates.map(c=>c.u/c.z).sort((a,b)=>a-b),p50=ordered[Math.floor(ordered.length/2)];
  const retained=candidates.filter(c=>Math.abs(c.u-p50*c.z)<=.045);
  if(retained.length<23||retained[0].j>4||retained.at(-1).j<26||
   retained.some((r,i)=>i&&r.j-retained[i-1].j>5))return null;
  if(Math.max(...[-1,1].map(sign=>retained.filter(c=>Math.sign(c.score)===sign).length))/retained.length<.8)return null;
  const p=retained.reduce((s,c)=>s+c.u*c.z,0)/retained.reduce((s,c)=>s+c.z*c.z,0);
  const residual=retained.reduce((s,c)=>s+Math.abs(c.u-p*c.z),0)/retained.length;
  if(p<.09||p>.38||residual>.023)return null;
  return {p,residual,points:Array.from({length:41},(_,i)=>{const t=i/40;return at(a+(b-a)*t,4*p*t*(1-t))})}
 }
 const canvas=()=>$('sleeveCanvas');
 function paint(line=[]){
  const ctx=canvas().getContext('2d');ctx.putImageData(pixels,0,0);
  for(const [i,[x,y]] of anchors.entries()){
   ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fillStyle='#ffe08a';ctx.fill();
   ctx.strokeStyle='#121c24';ctx.stroke();ctx.fillText(String(i+1),x+6,y-6)
  }
  if(line.length){
   ctx.beginPath();line.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
   ctx.strokeStyle='#182637';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle='#ffd876';ctx.lineWidth=2;ctx.stroke()
  }
 }
 function mark(x,y){
  if(!pixels||anchors.length===4||x<0||y<0||x>=pixels.width||y>=pixels.height||![x,y].every(Number.isFinite))return;
  clear();anchors.push([x,y]);paint();
  $('sleeveScan').disabled=anchors.length!==4;
  showPhoto(instructions[anchors.length]||'Si la manga está desplegada y se ven ambos bordes, buscá un indicio de línea.')
 }
 $('sleevePhoto').onclick=()=>{
  const img=$('picture');
  if(!img.complete||!img.naturalWidth||!img.naturalHeight){status('Esperá a que se cargue la foto.');return}
  const r=Math.min(1,640/Math.max(img.naturalWidth,img.naturalHeight)),cv=canvas();
  cv.width=Math.round(img.naturalWidth*r);cv.height=Math.round(img.naturalHeight*r);
  if(cv.width<32||cv.height<32){status('La referencia es demasiado chica para marcar los bordes.');return}
  const ctx=cv.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(img,0,0,cv.width,cv.height);pixels=ctx.getImageData(0,0,cv.width,cv.height);
  $('sleeveReference').hidden=false;$('sleeveResetPhoto').onclick()
 };
 $('sleeveResetPhoto').onclick=()=>{
  clear();clearGuide();anchors=[];$('sleeveScan').disabled=true;paint();showPhoto(instructions[0])
 };
 $('sleeveCanvas').onclick=e=>{
  const b=canvas().getBoundingClientRect();
  mark((e.clientX-b.left)*canvas().width/b.width,(e.clientY-b.top)*canvas().height/b.height)
 };
 $('sleeveAddPoint').onclick=()=>{
  if(pixels)mark(input('sleevePhotoX')/100*(pixels.width-1),input('sleevePhotoY')/100*(pixels.height-1))
 };
 $('sleeveScan').onclick=()=>{
  if(!pixels||pattern!==model||currentPhoto!==photo)return;
  clear();
  clearGuide();
  const {a,b}=request(),sample=([x,y])=>{
   x=Math.round(x);y=Math.round(y);
   if(x<0||x>=pixels.width||y<0||y>=pixels.height)return null;
   const k=4*(y*pixels.width+x),d=pixels.data;
   return d[k+3]<240?null:.2126*d[k]+.7152*d[k+1]+.0722*d[k+2]
  };
  const line=candidateTrace(anchors,a,b,sample);
  if(!line){paint();showPhoto('No se distingue un trazo continuo entre los extremos. Podés mantener la manga entera.');return}
  paint(line.points);
  showPhoto('Guía visual sobre la foto. Compará las referencias y ajustá la curva en el molde. Si el borde es un pliegue, dejá la manga entera.');
  guide={line,signature:readSignature(),visible:true,role:'trazo visual'};
  const toggle=$('sleeveToggleGuide');
  toggle.hidden=false;toggle.textContent='Ocultar línea';toggle.setAttribute('aria-pressed','true');
  const usable=photoGuideTransfer&&!photoScan?.worn&&!photoScan?.uncertain;
  $('sleeveUseGuide').hidden=$('sleeveConfirmGuide').hidden=!usable;
  status(usable?'Confirmá la costura y el borde antes de usar la guía.':'La línea queda como referencia sobre la foto. Marcá el recorte a mano si reconocés el borde.')
 };
 $('sleeveToggleGuide').onclick=()=>{
  if(!guide||!pixels)return;
  guide.visible=!guide.visible;paint(guide.visible?guide.line.points:[]);
  $('sleeveToggleGuide').textContent=guide.visible?'Ocultar línea':'Mostrar línea';
  $('sleeveToggleGuide').setAttribute('aria-pressed',String(guide.visible))
 };
 $('sleeveSameEdge').onchange=()=>{$('sleeveUseGuide').disabled=!$('sleeveSameEdge').checked};
 $('sleeveUseGuide').onclick=()=>{
  if(!photoGuideTransfer||!$('sleeveSameEdge').checked||photoScan?.worn||photoScan?.uncertain||
   !guide||!sleeveCut.eligible()||pattern!==model||currentPhoto!==photo||guide.signature!==readSignature())return;
  const {a,b}=request(),nodes=scene[scene.length-5].nodes.filter((n,i,ns)=>!i||n.edge!==ns[i-1].edge);
  const w=v=>Math.abs(mix(nodes[8].p,nodes[9].p,v)[0]-mix(nodes[11].p,nodes[10].p,v)[0])*mm;
  $('sleeveDepthA').value=String(+(4*guide.line.p*w(a)/3).toFixed(2));
  $('sleeveDepthB').value=String(+(4*guide.line.p*w(b)/3).toFixed(2));
  clearGuide();paint();preview(true)
 };
 for(const id of fields){
  $(id).oninput=()=>{clear();clearGuide();if(pixels)paint()}
 }
 $('sleeveZoom').oninput=()=>{$('sleeveDrawing').style.setProperty('--sleeve-zoom',$('sleeveZoom').value+'%')};
 $('sleevePreview').onclick=()=>preview();
 $('sleeveKeep').onclick=()=>clear('Manga entera. Se conserva la copia actual.');
 $('sleeveUnsure').onclick=()=>clear('Manga entera. La zona queda pendiente.');
 $('sleevePrint').onclick=()=>clear('Manga entera. Podés usar la zona como referencia de estampa.');
 $('sleeveAlternative').onclick=()=>{
  if(!valid())return;
  const alt=pending.result.plan.alternative;
  if(!alt)return;
  $('sleeveDepthA').value=String(alt.d1);$('sleeveDepthB').value=String(alt.d2);preview()
 };
 $('sleevePanel').onclick=()=>{
  if(!valid()||!pending.result.saved)return;
  pending.accepted=true;
  $('sleeveApply').hidden=false;
  status('Elegiste dos paños. Creá la copia cuando quieras abrirla en la mesa.'+(pending.result.transfer?'\n'+pending.result.transfer:''))
  if(!deskB)status($('sleeveStatus').textContent+'\n'+splitPhotoNotice(pending.result.saved.format))
 };
 $('sleeveApply').onclick=()=>{
  if($('sleeveApply').hidden||!valid()||!pending.accepted)return;
  const next=pending.result.saved,prior=before.slice(),previousPhoto=currentPhoto,priorClean=cleanState;
  try{
   if(!openPattern(next.source,next.layer,next,'',true))return;
   before=[...prior.slice(-59),{sleeveTransition:pattern.sleeve.base,livePhoto:previousPhoto}];
   cleanState=priorClean;markEdited();draw();$('reviewDialog').close();clear();
   $('status').textContent='Copia de '+scene.length+' dibujos abierta sin foto. Usá Guardar proyecto para guardar la copia o Deshacer para volver a la manga entera.'
  }catch(e){clear(e.message)}
 };
 return {open,candidateTrace}
})();
