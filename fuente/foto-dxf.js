// La IA solo aporta la lectura visual. El perfil y la copia se calculan en la mesa.
let dxfFit=null,photoOptions=[],connectorLot=[];
function teeProfile(model,manual=false){
 if(!manual&&!model.scale)throw Error('El DXF necesita una unidad declarada.');
 const groups=new Map();
 for(const p of model.parts.filter(p=>p.closed)){
  if(!groups.has(p.group))groups.set(p.group,[]);
  groups.get(p.group).push(p)
 }
 const invalid=()=>{throw Error('Se necesitan delantero y espalda enteros, de pie, y una o dos mangas cortas con nombre.')};
 if(model.publication||/vestido|camisa|buzo|hoodie|ragl[aá]n|polo/i.test(model.source.name)||!manual&&/manga larga/i.test(model.source.name))invalid();
 const bodies=[],sleeves=[];
 for(const [group,parts] of groups){
  const p=parts.find(p=>p.layer==='1')||parts[0];
  const label=p.label.toLowerCase().replace(/[_-]/g,' ');
  if(manual&&/ragl[aá]n|al doblez/.test(label))invalid();
  if(manual&&/\b(puño|cuff)\b/.test(label))continue;
  if(/cuello|rib\b|banda|tira|neckband/.test(label))continue;
  if(new Set(parts.map(q=>q.layer)).size!==parts.length||parts.length>1&&
     parts.some(q=>!['1','14'].includes(q.layer)))invalid();
  const pts=p.nodes.map(n=>n.p),b=box(pts);
  if(!(b.h>0&&b.w>0))invalid();
  const info={group,...b};
  if(/\b(manga|sleeve)\b/.test(label)){
   if(b.w/b.h<(manual ? .35 : .95)||b.w/b.h>3.5||!pts.some(([x,y])=>y<b.y+.08*b.h&&Math.abs(x-b.x-b.w/2)<b.w*.2))invalid();
   sleeves.push(info);continue
  }
  const front=/\b(delanter[oa]|frente|front)\b/.test(label);
  if(!front&&!/\b(espalda|traser[oa]|back)\b/.test(label))invalid();
  const top=pts.filter(([,y])=>y<b.y+.23*b.h);
  const span=box(top).w/b.w;
  const neck=pts.filter(([,y])=>y<b.y+.02*b.h).map(([x])=>(x-b.x)/b.w);
  if(b.w/b.h<.5||b.w/b.h>1.2||span<.66||!neck.some(x=>x>.2&&x<.47)||
     !neck.some(x=>x>.53&&x<.8)||box(pts.filter(([,y])=>y>b.y+.9*b.h)).w<b.w*.62)invalid();
  const waist=pts.filter(([,y])=>y>b.y+.56*b.h&&y<b.y+.8*b.h);
  const taper=waist.length>=2?clamp(1-box(waist).w/b.w,0,.18):0;
  bodies.push({...info,front,span,taper})
 }
 if(bodies.length!==2||bodies[0].front===bodies[1].front||![1,2].includes(sleeves.length))invalid();
 const [a,b]=bodies;
 const h=(a.h+b.h)/2,w=(a.w+b.w)/2;
 const sl=sleeves.reduce((sum,s)=>sum+s.h,0)/sleeves.length;
 if(Math.abs(a.h-b.h)>.12*h||Math.abs(a.w-b.w)>.14*w||sl/h>(manual?1.25:.53)||sl/h<.15||
    sleeves.some(s=>Math.abs(s.h-sl)>.08*sl))invalid();
 // Índices orientativos de silueta, independientes de las unidades del archivo.
 const index=n=>clamp(Math.round(n),0,100);
 return {bodies,sleeves,w,h,sl,fit:index(48+(w/h-.76)*215-(a.taper+b.taper)*110),
  shoulder:index(33+((a.span+b.span)/2-.85)*360),sleeve:index(35+(sl/h-.31)*260)}
}
function photoRank(options,reading){
 const distance=p=>['fit','shoulder','sleeve'].reduce((sum,k,i)=>
  sum+(reading[k]===null?0:[4,5,1][i]*Math.abs(p[k]-reading[k])),0);
 return options.slice().sort((a,b)=>distance(a.profile)-distance(b.profile))
}
function fitAmounts(p,r){
 // Porcentajes acotados, sin convertir una foto en medidas del cuerpo.
 const delta=(v,base,gain,limit)=>v===null?0:clamp(Math.round((v-base)*gain*10)/10,-limit,limit);
 return {width:delta(r.fit,p.fit,.12,3),length:delta(r.length,55,.16,5),sleeve:delta(r.sleeve,p.sleeve,.2,7)}
}
function fitDescription(amounts){
 const value=n=>(n>0?'+':'')+String(n).replace('.',',')+' %';
 return 'Ancho '+value(amounts.width)+' · Largo '+value(amounts.length)+' · Manga '+value(amounts.sleeve)
}
function makeDxfFit(model,data){
 if(data===undefined)return null;
 if(data?.version!==1)throw Error('Formato de adaptación DXF desconocido.');
 const reading=checkedAnalysis(data.reading);
 const p=teeProfile(model),amounts=fitAmounts(p,reading);
 const ramp=(x,start,end)=>clamp((x-start)/(end-start),0,1);
 // La misma deformación en todo el bloque, incluidas las guías y capas interiores.
 // Se conserva el centro del escote. El cambio de largo comienza debajo de la sisa o copa.
 const parts=model.parts.map(part=>{
  const body=p.bodies.find(b=>b.group===part.group);
  const ref=body||p.sleeves.find(s=>s.group===part.group);
  if(!ref)return part;
  const middle=ref.x+ref.w/2;
  const nodes=part.nodes.map(node=>{
   const [x,y]=node.p,h=(y-ref.y)/ref.h;
   const dx=body?Math.sign(x-middle)*p.w*amounts.width/200*ramp(Math.abs(x-middle)/ref.w,.22,.34):0;
   // Desplazar completo el extremo inferior para conservar el doblez en ambas capas.
   const dy=body?p.h*amounts.length/100*ramp(h,.55,.88):p.sl*amounts.sleeve/100*ramp(h,.7,.85);
   return {...node,p:[x+dx,y+dy]}
  });
  return {...part,nodes}
 });
 return {parts,amounts,data:{version:1,reading:{supported:true,...reading}}}
}
function sameDxf(source){
 return !!pattern&&pattern.source.name===source.name&&pattern.source.text===source.text
}
// Solo se conserva el perfil mientras exista el original, nunca las piezas decodificadas.
const photoProfiles=new WeakMap();
function photoProfile(source){
 const {name,text}=source,prior=photoProfiles.get(source);
 if(prior&&prior.name===name&&prior.text===text)return prior;
 const item={name,text};
 try{item.profile=teeProfile(sameDxf(source)?pattern:preparePattern(source))}
 catch(e){item.problem=e.message}
 photoProfiles.set(source,item);
 return item
}
function photoSearch(sources){
 const options=[],issues=new Set(),seen=new Map();
 let index=0,total=0;
 function next(){
  const source=sources[index++];
  if(!seen.has(source.name))seen.set(source.name,new Set());
  const texts=seen.get(source.name);
  if(texts.has(source.text))return;
  texts.add(source.text);total++;
  const {profile,problem}=photoProfile(source);
  if(profile)options.push({source,profile});
  else issues.add(problem)
 }
 return {
  get index(){return index},
  next,
  result:()=>({options,total,problem:[...issues].join(' ')})
 }
}
// El conector entrega un lote acotado. La biblioteca de la mesa se procesa por tandas.
function photoCandidates(sources){
 const search=photoSearch(sources);
 while(search.index<sources.length)search.next();
 return search.result()
}
let pendingPhotoOptions=null;
function preparePhotoChoices(restarted=false){
 const sources=pattern?[pattern.source,...connectorLot,...originals]:[...connectorLot,...originals];
 const saved=originals,count=saved.length,search=photoSearch(sources);
 const menu=$('photoBase');
 const selection=photoOptions.length?menu.value:'',prior=photoOptions[selection]?.source;
 const pending=pendingPhotoOptions=photoOptions=[];
 menu.hidden=true;$('photoChoices').hidden=!sources.length;
 function batch(){
  // Cerrar la lectura o cambiar de prenda invalida la búsqueda anterior.
  if(pending!==photoOptions)return;
  if(originals!==saved||originals.length!==count)return preparePhotoChoices(true);
  const first=search.index,start=Date.now();
  while(search.index<sources.length){
   search.next();
   if(window.requestAnimationFrame&&search.index<sources.length&&
      (search.index-first>=24||Date.now()-start>=6)){
    $('photoHint').textContent='Revisando '+search.index+' de '+sources.length+' originales…';
    window.requestAnimationFrame(batch);return
   }
  }
  pendingPhotoOptions=null;
  showPhotoChoices(search.result());
  if(first||restarted){
   // Si se quitó otro guardado mientras estaba abierta la lectura, conservar la elección manual.
   const index=prior?photoOptions.findIndex(o=>o.source.name===prior.name&&o.source.text===prior.text):-1;
   if(index>=0)menu.value=String(index);
   else if(selection==='native'&&!pattern)menu.value='native';
   review()
  }
 }
 batch()
}
function showPhotoChoices({options,total,problem}){
 photoOptions=options;
 const menu=$('photoBase');menu.replaceChildren();
 function add(value,text){
  const option=document.createElement('option');option.value=value;option.textContent=text;menu.append(option)
 }
 if(!pattern)add('native','Bases de Hilván');
 if(options.length)add('auto','Elegir entre mis DXF ('+options.length+')');
 options.forEach(({source},i)=>add(String(i),source.key||source.name));
 menu.value=options.length&&(pattern||!params)?'auto':'native';
 menu.hidden=!options.length;
 $('photoHint').textContent=options.length+' de '+total+' originales compatibles.'+
  (options.length?' Usá un mismo talle. Se comparan amplitud, hombro y manga.':'')+
  (problem?' Fuera de la selección. '+problem:'');
 $('apply').textContent='Aplicar propuesta'
}
function photoSelection(obs){
 if(photoOptions===pendingPhotoOptions)throw Error('Revisando los originales. Esperá a que termine la búsqueda.');
 if(!pattern&&$('photoBase').value==='native')return null;
 if(!photoOptions.length){
  if(!pattern)return null;
  throw Error('No hay remeras DXF compatibles. Revisá las piezas y las unidades.')
 }
 const option=$('photoBase').value==='auto'?photoRank(photoOptions,obs)[0]:photoOptions[Number($('photoBase').value)];
 if(!option)throw Error('Elegí un molde de partida.');
 return option
}
function reviewDxf(option,reading){
 const {source,profile}=option;
 $('summary').textContent=($('photoBase').value==='auto'?'Sugerencia':'Base fijada')+' · '+(source.key||source.name)+'\n'+
  fitDescription(fitAmounts(profile,reading))+'\n'+
  (sameDxf(source)?'Conserva tus retoques. Podés deshacer.':'Abre una copia del original elegido.')+
  ' Se conservan el escote y la estructura de la espalda.';
 $('apply').textContent='Adaptar copia DXF';
 $('apply').disabled=false
}
function applyDxfPhoto(source,obs,photo){
 if(sameDxf(source)&&params?.pieceSet)throw Error('Guardá tus cambios y abrí una copia de la base para adaptar por foto.');
 if(!photo)throw Error('Agregá una foto de referencia.');
 const model=sameDxf(source)?pattern:preparePattern(source);
 const proposal=makeDxfFit(model,{version:1,reading:{supported:true,...obs}});
 if(!sameDxf(source)){
  if(!openPattern(source,'',null,photo))return;
 }
 remember(lastSnap());
 dxfFit=proposal;observation=obs;comparison=false;mode='both';
 tool='move';walkStart=null;mark=[];idx=0;handle='p';markEdited();
 toggleReading(false);$('answer').value='';message('');
 photoPieceControls();draw();fitAll()
}
function fitPanel(){
 $('editor').classList.toggle('fitted',!!dxfFit);
 $('fitNote').hidden=!dxfFit;
 if(!dxfFit)return;
 $('fitTitle').textContent=comparison?'Ajustes de la foto anterior':'Ajustes de la propuesta';
 const percent=n=>(n>0?'+':'')+String(n).replace('.',',')+' %';
 $('fitWidth').textContent=percent(dxfFit.amounts.width);
 $('fitLength').textContent=percent(dxfFit.amounts.length);
 $('fitSleeve').textContent=percent(dxfFit.amounts.sleeve);
 $('fitDetail').textContent=dxfFit.data.reading.yoke===100?'Revisá el posible canesú. Quedó sin trazar.':''
}
$('photoBase').onchange=review;
$('reuseReading').onclick=()=>{
 if(!observation||comparison||!currentPhoto)return;
 $('answer').value=JSON.stringify({supported:true,...observation});review()
};
