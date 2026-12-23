// SPDX-License-Identifier: MPL-2.0
// Propuestas temporales en Revisar molde. Sólo las piezas confirmadas pasan
// a la copia mediante el mismo historial que Transformar según foto.
const colorReview=(()=>{
 const tag=p=>lotPlain(p.label||p.name);
 const eligible=p=>p.closed&&!p.localPocket;
 function proposals(){
  if(!currentPhoto||!pattern||!$('picture').complete||$('picture').src!==currentPhoto)return [];
  const model=productModel(),kind=model.kind||sketchKinds.get(pattern)||'';
  // Un DXF sin categoría conserva las sugerencias generales de contraste.
  const ref=sketchReference(kind||'Prenda');
  const zones=kind?visibleColorZones({...model,withoutSleeves:!model.parts.some(p=>/^MANGA\b/.test(tag(p))),sleeve:true},ref):ref?.zones||[];
  return zones.filter(z=>!z.off)
 }
 function choices(){
  return currentShapes().filter(eligible).sort((a,b)=>reviewOutline(b.nodes).area-reviewOutline(a.nodes).area)
 }
 function suggested(parts,key){
  const match=key==='arm'?/^MANGA\b/:/^(DELANTERO|FRENTE|CUERPO|GAJO)\b/;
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
   'Un cambio de color también puede ser una estampa. Revisá dónde se unirían los paños.';
  for(const zone of zones){
   const row=document.createElement('div'),label=document.createElement('div'),dot=document.createElement('i');
   const title=document.createElement('strong'),sub=document.createElement('small'),button=document.createElement('button');
   dot.style.backgroundColor=zone.color;
   title.textContent=colorZoneNames[zone.key];
   const target=suggested(parts,zone.key);
   const existing=zone.key==='side'?/^PANEL LATERAL/:zone.key==='end'?/^(PUNO TOBILLO|BANDA DE CINTURA)/:null;
   const part=existing&&parts.find(p=>existing.test(tag(p)));
   const done=applied.find(p=>p.appliedPanel.key===zone.key);
   sub.textContent=done?'Aplicado · '+done.label:part?'Ya hay una pieza · '+part.label:'Propuesta · '+(target.label||target.name);
   button.textContent=done?'Aplicar a otra pieza':'Probar recorte';button.disabled=!ready;
   button.setAttribute('aria-label',button.textContent+' · '+title.textContent);
   button.setAttribute('aria-haspopup','dialog');
   button.onclick=()=>open(zone);
   label.append(title,sub);row.append(dot,label,button);list.append(row)
  }
 }
 function defaults(zone,p,index){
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
  target.value=suggested(parts,zone.key).name;
  const spans=(zone.spans||[]).slice().sort((a,b)=>a[0]-b[0]);
  spans.forEach(([a,b],i)=>option(band,String(i),Math.round(a*1000)/10+' – '+Math.round(b*1000)/10+' %'));
  $('panelCutBandField').hidden=spans.length<2;
  $('panelCutPhoto').src=photo;
  $('panelCutTitle').textContent='Recorte · '+colorZoneNames[zone.key];
  separate.checked=false;
  let confirmed='';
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
    const plan=photoDesign.colorPlan(currentShapes(),spec,mm);
    if(!parts.find(p=>p.name===spec.target)?.kitId){
     plan.photoPanel={...spec,end:spec.mode==='band'?spec.end:0,key:zone.key,color:zone.color}
    }
    pieceKit.checkTransform(plan);
    draw(plan,zone.color,separate.checked);
    notes.textContent=plan.items.length+' paños · '+plan.notes.join(' · ');
    const fingerprint=JSON.stringify([spec,plan.items]);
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
   const spec=defaults({...zone,spans},p,Number(band.value));
   mode.value=spec.mode;
   for(const [key,input] of Object.entries(fields))input.value=spec[key];
   render()
  }
  $('panelCutFields').oninput=e=>e.target===target||e.target===band?reset():render();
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
 return {review}
})();
