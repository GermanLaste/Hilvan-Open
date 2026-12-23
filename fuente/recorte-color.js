// SPDX-License-Identifier: MPL-2.0
// Propuestas temporales en Revisar molde. Sólo las piezas confirmadas pasan
// a la copia mediante el mismo historial que Transformar según foto.
const colorReview=(()=>{
 const tag=p=>lotPlain(p.label||p.name);
 const eligible=p=>p.closed&&!p.localPocket;
 // Sólo se conserva el último análisis local. Los porcentajes se refieren
 // a la pieza visible, nunca al tamaño de la foto en la pantalla.
 let cached=null;
 const lineTitle=z=>{
  if(!z.line||z.key!=='seam')return colorZoneNames[z.key];
  const {a,b,axis,hint,curve}=z.line;
  const name=hint==='cintura'?'Unión de cintura':curve?'Recorte curvo':a!==b?'Recorte diagonal':
   axis==='H'?'Recorte horizontal':'Recorte vertical';
  return name+' · '+Math.round((a+b)/2+curve)+' %'
 };
 function proposals(){
  if(!currentPhoto||!pattern||!$('picture').complete||$('picture').src!==currentPhoto)return [];
  const model=productModel(),kind=model.kind||sketchKinds.get(pattern)||'';
  const ref=sketchReference(kind||'Prenda');
  const sleeves=model.parts.some(p=>/^MANGA\b/.test(tag(p)));
  const zones=kind?visibleColorZones({...model,withoutSleeves:!sleeves,sleeve:true},ref):ref?.zones||[];
  const family=productFamily(kind);
  const hints=reviewCriteria?.photo===currentPhoto?reviewCriteria.panels:null;
  if(cached?.photo!==currentPhoto||cached.kind!==kind||cached.hints!==hints||cached.sleeves!==sleeves){
   const detected=photoDesign.photo('recortes',family)?.lines||[];
   const lines=[];
   const add=(line,origin)=>{
    if(line.part==='manga'&&!sleeves)return;
    const match=lines.find(z=>z.line.part===line.part&&z.line.axis===line.axis&&
     Math.abs(z.line.a-line.a)<=5&&Math.abs(z.line.b-line.b)<=5&&Math.abs(z.line.curve-line.curve)<=4);
    if(match){
     if(match.origin==='ChatGPT'&&origin==='Foto')match.origin='ChatGPT y foto';
     return
    }
    lines.push({key:'seam',line,origin,color:'#9cbeb9'})
   };
   for(const line of hints||[])add(line,'ChatGPT');
   for(const line of detected)add({...line,part:lotLower(family)?'pierna':'delantero'},'Foto');
   cached={photo:currentPhoto,kind,hints,sleeves,lines}
  }
  // Conservar la línea indicada por el chat en el paño de color cuando
  // ambas lecturas describen la misma unión de la manga o del bajo.
  const result=zones.filter(z=>!z.off);
  for(const lineZone of cached.lines){
   const t=lineZone.line;
   const color=zones.find(z=>{
    if(t.part==='espalda')return false;
    if(t.axis==='V')return z.key==='side'&&Math.min(t.a,100-t.a)<28&&t.part!=='manga';
    const middle=(t.a+t.b)/2+t.curve;
    if(t.part==='manga')return z.key==='arm'&&Math.abs(middle-z.from*100)<7;
    if(z.key!=='stripe'&&z.key!=='end')return false;
    return (z.spans||[[z.from,z.to]]).some(pair=>pair.some(v=>Math.abs(v*100-middle)<5))
   });
   if(!color){result.push(lineZone);continue}
   if(color.off)continue;
   if(color.key==='arm'||color.key==='end'){
    const i=result.indexOf(color);
    if(i<0)continue;
    lineZone.key=color.key;lineZone.color=color.color;
    result[i]=lineZone
   }else if(lineZone.origin.includes('ChatGPT'))result.push(lineZone)
  }
  return result
 }
 function choices(){
  return currentShapes().filter(eligible).sort((a,b)=>reviewOutline(b.nodes).area-reviewOutline(a.nodes).area)
 }
 function suggested(parts,zone){
  const match=zone.key==='arm'||zone.line?.part==='manga'?/^MANGA\b/:
   zone.line?.part==='espalda'?/^(ESPALDA|TRASERO|POSTERIOR)\b/:/^(DELANTERO|FRENTE|CUERPO|GAJO)\b/;
  return parts.find(p=>!p.kitId&&match.test(tag(p)))||parts.find(p=>p.name===piece)||parts[0]
 }
 function review(){
  const group=$('reviewColors'),list=$('colorProposals');
  list.replaceChildren();group.hidden=true;
  const zones=proposals();
  if(!zones.length)return;
  const parts=choices();
  if(!parts.length)return;
  const applied=productModel().parts.filter(p=>p.appliedPanel);
  group.hidden=false;
  const ready=pieceKit.available()&&mm>0&&mm===pattern.scale;
  $('colorHint').textContent=!pieceKit.available()?'Para dividir piezas usá una edición compatible de una sola capa.':
   !ready?'Calibrá la escala del molde para probar los recortes.':
   'Comprobá cada unión. Un pliegue, una estampa o un bolsillo pueden parecer una costura.';
  for(const zone of zones){
   const row=document.createElement('div'),label=document.createElement('div'),dot=document.createElement('i');
   const title=document.createElement('strong'),sub=document.createElement('small'),button=document.createElement('button');
   dot.style.backgroundColor=zone.color;
   title.textContent=lineTitle(zone);
   const target=suggested(parts,zone);
   const hem=zone.line?.axis==='H'&&zone.line.part!=='manga'&&Math.min(zone.line.a,zone.line.b)>86;
   const existing=zone.line?.hint==='cintura'?/^(PRETINA|CINTURA|BANDA DE CINTURA)/:zone.key==='side'?/^PANEL LATERAL/:zone.key==='end'||hem?/^(PUNO (DE )?TOBILLO|BANDA DE CINTURA)/:null;
   const part=existing&&parts.find(p=>existing.test(tag(p)));
   const done=applied.find(p=>{
    const c=p.appliedPanel;
    if(!zone.line)return c.key===zone.key||c.steps?.some(step=>step.key===zone.key);
    if(c.key!==zone.key)return false;
    if(!matchesPiece(zone.line,p))return false;
    const q=defaults(zone,p,0);
    return q.mode===c.mode&&Math.abs(q.start-c.start)<3&&Math.abs(q.tilt-c.tilt)<3&&Math.abs(q.bend-c.bend)<3
   });
   sub.textContent=done?'Aplicado · '+done.label:part?'Ya hay una pieza · '+part.label:'Propuesta · '+(target.label||target.name);
   if(zone.line){
    const source=zone.origin+' · '+zone.line.hint;
    sub.textContent=source+' · '+(!done&&!matchesPiece(zone.line,target)?'Elegí la pieza de '+zone.line.part:sub.textContent);
   }
   if(part&&!done&&zone.line?.hint==='cintura'){
    sub.textContent='Ya hay una pieza · '+part.label+'. Revisá si hace falta otro recorte.'
   }
   button.textContent=done?'Aplicar a otra pieza':'Probar recorte';button.disabled=!ready;
   button.setAttribute('aria-label',button.textContent+' · '+title.textContent);
   button.setAttribute('aria-haspopup','dialog');
   button.onclick=()=>open(zone);
   label.append(title,sub);row.append(dot,label,button);list.append(row)
  }
 }
 function matchesPiece(t,p){
  const name=tag(p);
  return t.part==='espalda'?/^(ESPALDA|TRASERO|POSTERIOR)\b/.test(name):
   t.part==='manga'?/^MANGA\b/.test(name):!/^(MANGA|ESPALDA|TRASERO|POSTERIOR)\b/.test(name)
 }
 function fitLine(line,p){
  let {a,b,curve}=line;
  const horizontal=line.axis==='H',name=tag(p);
  // Si la base representa medio torso, proyectar la mitad correspondiente
  // de la parábola. Una pierna o una manga x2 sigue siendo una pieza entera.
  const half=/X2|DOBLEZ|MITAD/.test(name)&&/^(DELANTERO|ESPALDA|FRENTE|CUERPO)\b/.test(name)&&
   !lotLower(productFamily(productModel().kind))&&!['manga','pierna'].includes(line.part);
  if(half){
   if(horizontal){a=(a+b)/2+curve;curve/=4}
   else{
    if((a-50)*(b-50)<0)return {invalid:true};
    curve*=a+b<100?-2:2;
    a=2*Math.abs(a-50);b=2*Math.abs(b-50)
   }
  }
  const round=v=>Math.round(v*10)/10;
  const mode=horizontal?'top':a+b>100?'right':'left';
  const sign=mode==='right'?-1:1;
  const spec={mode,start:round(sign===1?a:100-a),tilt:round((a-b)*sign),end:50,bend:round(curve*sign)};
  // Preferir el trazado recibido. Cerca de un vértice probar desplazamientos
  // pequeños y explícitos. No sustituir una línea imposible por un corte libre.
  for(const offset of [0,.5,-.5,1,-1,2,-2]){
   const candidate={...spec,start:round(spec.start+offset)};
   try{
    photoDesign.colorPlan([p],{target:p.name,...candidate},mm);
    return {...candidate,offset}
   }catch{}
  }
  return spec
 }
 function defaults(zone,p,index){
  if(zone.line){
   const spec=fitLine(zone.line,p);
   if(zone.key==='arm'||zone.key==='end')spec.mode='bottom';
   return spec
  }
  const name=tag(p),half=/X2|DOBLEZ|MITAD/.test(name);
  const lower=lotLower(productFamily(productModel().kind));
  const percent=n=>clamp(Math.round(n*1000)/10,1,99);
  const span=zone.spans?.[index]||[zone.from,zone.to];
  const spec={mode:'bottom',start:percent(zone.from),end:percent(zone.to),tilt:0,bend:0};
  if(zone.key==='stripe'){
   spec.mode='band';spec.start=percent(span[0]);spec.end=percent(span[1])
  }else if(zone.key==='shoulder'){
   spec.mode=half?'right':'both';
   spec.start=clamp(Math.round(zone.width*(half?380:190)),half?34:17,half?56:28);
   // El mismo ángulo puede terminar en la sisa o bajar hasta el ruedo.
   // Comparar las intersecciones en la pieza antes de sugerir una línea.
   const b=box(points(p.nodes)),height=clamp(zone.to,.18,.34);
   const width=spec.start;
   spec.bend=half?5:3;
   let score=Infinity;
   for(const start of [width,width+(half?8:4),width-(half?6:3)]){
    for(const factor of [.5,.65,.8,1,1.2,1.45]){
     const tilt=Math.min(300,Math.round(start*factor/height));
     let plan;
     try{plan=photoDesign.colorPlan([p],{...spec,target:p.name,start,tilt},mm)}catch{continue}
     const error=Math.max(...plan.joins.map(({seam})=>{
      const end=(seam.at(-1)[1]-b.y)/b.h;
      return Math.abs(end-height)+Math.max(0,end-.36)
     }))+.1*Math.abs(start-width)/width;
     if(error<score){score=error;spec.start=start;spec.tilt=tilt}
    }
   }
  }else if(zone.key==='side'){
   spec.mode=half?(lower?'left':'right'):'both';
   spec.start=clamp(Math.round(zone.width*(half?145:90)),10,26)
  }else if(zone.key==='end'){
   spec.start=percent(1-(zone.to-zone.from))
  }else if(zone.key==='arm'){
   spec.start=clamp(percent(zone.from),15,90);spec.tilt=6;spec.bend=2
  }
  return spec
 }
 function draw(plan,color,separate){
  const svg=$('panelCutPreview');
  const contours=separate?plan.items:plan.pieces.map(p=>({nodes:p.ps.map(q=>({p:q})),extra:p.extra}));
  const b=box(contours.flatMap(p=>points(p.nodes))),pad=Math.max(b.w,b.h)*.05;
  svg.setAttribute('viewBox',[b.x-pad,b.y-pad,b.w+pad*2,b.h+pad*2].join(' '));
  for(const part of contours){
   const path=document.createElementNS('http://www.w3.org/2000/svg','path');
   path.setAttribute('d',contour(part.nodes));
   if(part.extra)path.style.fill=color;
   svg.append(path)
  }
  if(!separate)for(const {seam} of plan.joins){
   const line=document.createElementNS('http://www.w3.org/2000/svg','polyline');
   line.setAttribute('points',seam.map(p=>p.join(',')).join(' '));svg.append(line)
  }
 }
 function open(zone){
  const dialog=$('panelCutDialog'),model=pattern,rev=materialRevision,photo=currentPhoto,scale=mm;
  if(dialog.open||!pieceKit.available())return;
  const parts=choices(),target=$('panelCutPiece'),band=$('panelCutBand'),mode=$('panelCutMode');
  const ok=$('panelCutConfirm'),apply=$('panelCutApply'),notes=$('panelCutNotes'),separate=$('panelCutSeparate');
  const fields={start:$('panelCutStart'),end:$('panelCutEnd'),tilt:$('panelCutTilt'),bend:$('panelCutBend')};
  const option=(select,value,text)=>{
   const o=document.createElement('option');o.value=value;o.textContent=text;select.append(o)
  };
  target.replaceChildren();band.replaceChildren();
  for(const p of parts)option(target,p.name,p.label||p.name);
  target.value=suggested(parts,zone).name;
  if(zone.line&&!matchesPiece(zone.line,parts.find(p=>p.name===target.value))){
   option(target,'','Elegí la pieza de '+zone.line.part);
   target.value=''
  }
  const spans=(zone.spans||[]).slice().sort((a,b)=>a[0]-b[0]);
  spans.forEach(([a,b],i)=>option(band,String(i),Math.round(a*1000)/10+' – '+Math.round(b*1000)/10+' %'));
  $('panelCutBandField').hidden=spans.length<2;
  $('panelCutPhoto').src=photo;
  $('panelCutTitle').textContent=zone.line?lineTitle(zone):'Recorte · '+colorZoneNames[zone.key];
  separate.checked=false;
  let confirmed='',offset=0,invalid=false;
  function render(commit=false,keep=false){
   apply.disabled=true;
   if(!keep&&!commit){ok.checked=false;confirmed=''}
   ok.disabled=true;
   const spec={target:target.value,mode:mode.value};
   for(const [key,input] of Object.entries(fields))spec[key]=input.valueAsNumber;
   $('panelCutEndField').hidden=spec.mode!=='band';
   $('panelCutFrom').textContent=({left:'Desde la izquierda',right:'Desde la derecha',both:'Desde cada lado'})[spec.mode]||'Desde arriba';
   $('panelCutPreview').replaceChildren();
   notes.classList.remove('warn');
   try{
    if(model!==pattern||rev!==materialRevision||photo!==currentPhoto||scale!==mm||!proposals().includes(zone))
     throw Error('Cambió la edición o la foto. Volvé a revisar el molde.');
    if(!target.value)throw Error('Elegí la pieza que corresponde a la zona de la foto.');
    if(invalid)throw Error('La línea atraviesa el centro. Elegí una pieza completa o ajustá la línea manualmente.');
    const plan=photoDesign.colorPlan(currentShapes(),spec,mm);
    plan.photoPanel={...spec,end:spec.mode==='band'?spec.end:0,key:zone.key,color:zone.color};
    const {data,id,divided,continued}=pieceKit.checkTransform(plan);
    if(parts.find(p=>p.name===spec.target)?.kitId){
     const steps=data.added.find(a=>a.id===id)?.photoPanel?.steps;
     plan.notes.push('Los porcentajes se miden sobre el paño elegido.');
     if(steps)plan.notes.push('Recorte '+(steps.length+1)+' de la misma pieza.');
    }
    if(continued)plan.notes.push('Recorridos entre paños actualizados · '+continued);
    if(divided)plan.notes.push('Pares que pasan de Mis pares a Revisar molde → Recorridos entre paños en modo de consulta · '+divided);
    draw(plan,zone.color,separate.checked);
    notes.textContent=plan.items.length+' paños · '+plan.notes.join(' · ')+(offset?' · Línea desplazada '+Math.abs(offset)+' puntos porcentuales para evitar un cruce.':'');
    const fingerprint=JSON.stringify([spec,plan.items,divided,continued]);
    if(commit){
     if(!ok.checked||confirmed!==fingerprint)throw Error('Revisá nuevamente la posición antes de aplicar.');
     pieceKit.transform(plan);
     dialog.close();$('reviewDialog').close();return
    }
    ok.disabled=false;
    if(ok.checked)confirmed=fingerprint;
    apply.disabled=!ok.checked
   }catch(e){
    notes.textContent=e.message;notes.classList.add('warn');ok.checked=false;confirmed=''
   }
  }
  function reset(){
   const p=parts.find(p=>p.name===target.value);
   const spec=p?defaults({...zone,spans},p,Number(band.value)):{};
   offset=spec.offset||0;invalid=!!spec.invalid;
   if(!p||invalid){for(const input of Object.values(fields))input.value='';mode.value='top';render();return}
   mode.value=spec.mode;
   for(const [key,input] of Object.entries(fields))input.value=spec[key];
   render()
  }
  $('panelCutFields').oninput=e=>{
   if(e.target===target||e.target===band)return reset();
   offset=0;invalid=false;render()
  };
  $('panelCutReset').onclick=reset;
  ok.onchange=separate.onchange=()=>render(false,true);
  apply.onclick=()=>render(true);
  $('panelCutCancel').onclick=()=>dialog.close();
  dialog.onclose=()=>{
   $('panelCutPhoto').removeAttribute('src');
   $('panelCutFields').oninput=$('panelCutReset').onclick=ok.onchange=separate.onchange=apply.onclick=dialog.onclose=null
  };
  reset();dialog.showModal()
 }
 $('picture').addEventListener?.('load',()=>{if($('reviewDialog').open)review()});
 return {review,clear:()=>{cached=null}}
})();
