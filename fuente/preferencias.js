// Preferencias visuales. Los archivos recientes solo viven en esta pestaña.
function readPreference(key,otherwise){
 try{return JSON.parse(window.localStorage.getItem('hilvan.view.'+key))??otherwise}catch{return otherwise}
}
function writePreference(key,value){
 try{window.localStorage.setItem('hilvan.view.'+key,JSON.stringify(value))}
 catch{message('El navegador solo permite recordar esta preferencia durante la sesión.')}
}
// El tema se aplica en la raíz. No se redibuja la mesa ni se toca el proyecto.
function setupTheme(){
 const main=$('themeToggle'),follow=$('followSystem'),buttons=[main];
 // Los diálogos nativos dejan inerte la cabecera. Reutilizar la misma acción.
 for(const dialog of document.querySelectorAll('dialog')){
  const button=main.cloneNode(true);
  button.removeAttribute('id');
  const close=dialog.querySelector('button');
  close.before(button);
  buttons.push(button)
 }
 function update(){
  const action=viewTheme.dark?'Activar modo claro':'Activar modo nocturno';
  for(const button of buttons){
   button.title=action;
   button.setAttribute('aria-label','Tema · '+action)
  }
  const command=$('commandResults').querySelector('.themeCommand');
  if(command)command.textContent='Tema · '+action;
  follow.setAttribute('aria-pressed',String(viewTheme.automatic));
  $('themeMode').textContent=viewTheme.automatic?'Automático':viewTheme.dark?'Nocturno':'Claro'
 }
 let timer;
 const notice=document.createElement('div');
 notice.className='themeNotice';
 notice.setAttribute('role','status');
 function choose(value,button){
  const saved=viewTheme.choose(value);
  update();
  clearTimeout(timer);
  notice.remove();
  if(!saved){
   (button.closest('dialog[open]')||document.body).append(notice);
   notice.textContent='No se pudo guardar el tema. Se mantiene hasta cerrar o recargar esta pestaña.';
   timer=setTimeout(()=>notice.remove(),6500)
  }
 }
 for(const button of buttons){
  // Un clic no debe confirmar el número en edición por pérdida del foco.
  button.addEventListener('mousedown',event=>{
   if(event.button===0&&document.activeElement?.matches('input,textarea,select,[contenteditable]'))event.preventDefault()
  });
  button.onclick=()=>choose(viewTheme.dark?'light':'dark',button)
 }
 follow.onclick=()=>choose(null,follow);
 viewTheme.listen(update);
 update()
}
if(document.documentElement)setupTheme();

let viewUnit=readPreference('unit','cm')==='mm'?'mm':'cm';
$('displayUnit').value=viewUnit;
$('displayUnit').onchange=()=>{
 viewUnit=$('displayUnit').value==='mm'?'mm':'cm';
 writePreference('unit',viewUnit);
 if($('measurements').open){
  const scroll=$('measureScroll'),{scrollTop,scrollLeft}=scroll;
  renderMeasurements();
  scroll.scrollTop=scrollTop;scroll.scrollLeft=scrollLeft
 }
 if(params)redesk()
};
function applyTextSize(large){
 document.body?.classList.toggle('largeText',large);
 $('textSize').setAttribute('aria-pressed',String(large));
 $('textSize').textContent=large?'A−':'A+';
 $('textSize').title=large?'Volver al tamaño normal':'Agrandar el texto';
 $('textSize').setAttribute('aria-label',$('textSize').title)
}
applyTextSize(readPreference('large',false)===true);
$('textSize').onclick=()=>{
 const large=$('textSize').textContent==='A+';
 applyTextSize(large);writePreference('large',large);
 if(params)redesk()
};
$('readPhoto').onclick=()=>{
 if(!currentPhoto)return;
 $('readLarge').src=currentPhoto;$('largeReference').showModal()
};
$('closeReference').onclick=()=>$('largeReference').close();
$('largeReference').onclose=()=>$('readLarge').removeAttribute('src');

let recentProjects=[];
function trackProject(file){
 if(!file?.name)return;
 recentProjects=[file,...recentProjects.filter(f=>f.name!==file.name)].slice(0,5);
 showRecent()
}
function showRecent(){
 const list=$('recentList');list.replaceChildren();
 $('forgetRecent').hidden=!recentProjects.length;
 $('recents').querySelector('summary').textContent='Proyectos recientes'+(recentProjects.length?' · '+recentProjects.length:'');
 if(!recentProjects.length)list.textContent='Todavía no abriste ni guardaste proyectos en esta pestaña.';
 for(const file of recentProjects){
  const link=document.createElement('button');link.textContent=file.name;
  link.title='Volver a abrir '+file.name;
  link.onclick=async()=>{
   const id=++requestId;
   try{
    const source=file.getFile?await file.getFile():file;
    if(id===requestId)await loadProjectFile(source)
   }catch{if(id===requestId)message('Volvé a elegir el archivo desde Abrir molde o edición.')}
  };
  list.append(link)
 }
}
$('forgetRecent').onclick=()=>{recentProjects=[];showRecent()};
showRecent();

const storedStars=readPreference('stars',[]);
const favorites=new Set(Array.isArray(storedStars)?storedStars.filter(s=>typeof s==='string'):[]);
function addFavorite(card,entry){
 const star=document.createElement('button');
 star.className='favorite';
 function update(){
  const on=favorites.has(entry.name);
  star.textContent=on?'★':'☆';star.setAttribute('aria-pressed',String(on));
  star.title=(on?'Quitar de favoritos · ':'Agregar a favoritos · ')+entry.name;
  star.setAttribute('aria-label',star.title)
 }
 star.onclick=()=>{
  if(favorites.has(entry.name))favorites.delete(entry.name);else favorites.add(entry.name);
  writePreference('stars',[...favorites]);update();
  if(category==='Favoritos'){showPresets();$('favoriteTab').focus()}
 };
 update();card.append(star)
}

// La barra sigue representando el ajuste relativo. El cambio físico es la
// diferencia real del contorno con y sin ese ajuste, manteniendo los demás.
let activeTune=null;
const tuneHelp={
 fit:'Modifica el ancho del cuerpo.',shoulder:'Cambia la inclinación del hombro. Revisá la sisa.',
 length:'Sube o baja el ruedo del cuerpo.',sleeve:'Cambia el largo de la manga desde el ruedo.',
 neck:'Modifica la profundidad del escote delantero.',hem:'Da más o menos curva al ruedo.',
 yoke:'Agrega o quita el recorte superior de la espalda.'
};
function attachTune(row,input,key,label,base){
 const desc=tuneHelp[key]||(/^w\d+$/.test(key)?'Modifica el ancho del bloque en todas sus capas.':
  /^h\d+$/.test(key)?'Modifica el alto del bloque en todas sus capas.':
  'Ajusta '+label.toLowerCase()+' en las piezas indicadas. Revisá las uniones.');
 row.title=desc+' Doble clic en la barra para restaurar este ajuste.';
 const control={row,input,key,label,base};
 const select=()=>{if(activeTune!==control){activeTune=control;showTuneInfo()}};
 const reveal=()=>{
  if(!$('tuneInfo').hidden)$('tuneInfo').scrollIntoView?.({block:'nearest'})
 };
 input.onfocus=select;input.onpointerdown=select;input.onpointerup=reveal;
 input.onkeyup=reveal;
 row.querySelector('b').onclick=e=>{e.preventDefault();select();reveal();if(!$('lengthForm').hidden)$('lengthDelta').select()};
 const set=value=>{
  if(drag)return;
  activeTune=control;input.value=String(value);input.oninput(null,true);input.onchange();showTuneInfo();reveal()
 };
 input.ondblclick=()=>set(base);
 input.onkeydown=e=>{if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();set(base)}};
 for(const sign of [-1,1]){
  const button=document.createElement('button');
  button.className=sign===1?'stepUp':'stepDown';
  button.textContent=sign===1?'+':'−';
  button.title=(sign===1?'Aumentar ':'Disminuir ')+label.toLowerCase();
  button.setAttribute('aria-label',button.title);
  button.onclick=()=>set(Math.min(+input.max,Math.max(+input.min,Math.round((+input.value+sign)*1e6)/1e6)));
  row.append(button)
 }
 return control
}
function affectedParts(key){
 if(!pattern){
  const other=build({...params,[key]:params[key]<100?params[key]+1:params[key]-1},ops,legacy);
  return scene.filter((s,i)=>JSON.stringify(s.nodes)!==JSON.stringify(other[i]?.nodes))
 }
 const t={...params.tuning},n=t[key]||0;
 const other={...t,[key]:n>=9?n-1:n+1};
 return (dxfFit?.parts||pattern.parts).filter(p=>!p.localPocket&&!p.kitId&&pieceKit.active(pattern,p)&&editablePart(p)&&
  JSON.stringify(tunedPart(p,t).nodes)!==JSON.stringify(tunedPart(p,other).nodes))
}
function adjustmentMeasure(key){
 if(!pattern||!dxfScale())return;
 const {tee,groups}=pattern.shape;
 const axis=tee?({fit:'w',length:'h',sleeve:'h'})[key]:/^[wh]\d+$/.test(key)?key[0]:null;
 if(!axis)return;
 const group=tee?(key==='sleeve'?tee.sleeves[0]:tee.bodies.find(b=>b.front)).group:selectedShape().group;
 if(!tee&&groups.get(group)?.id!==+key.slice(1))return;
 const part=(dxfFit?.parts||pattern.parts).find(p=>p.group===group&&editablePart(p));
 if(!part)return;
 const size=value=>{
  const p=tunedPart(part,{...params.tuning,[key]:value});
  const ns=copy(p.nodes);
  for(const op of ops[p.name]||[])if(op[0]!=='all')operate(ns,op);
  return box(points(ns))[axis]*displayFactor()
 };
 const start=size(0);
 const delta=n=>size(n)-start;
 const current=delta(params.tuning[key]||0);
 return {delta,current,part:part.label,axis:axis==='w'?'ancho':'alto'}
}
// Medir el resultado combinado de la adaptación, las barras y los retoques.
// El movimiento de una pieza completa no cambia su forma.
function showPieceChanges(){
 const panel=$('pieceChanges'),rows=$('changeRows');
 panel.hidden=!params||mode==='base';
 if(panel.hidden)return;
 const original=new Map((pattern?pattern.parts.filter(p=>!p.localPocket&&!p.kitId):currentShapes(true)).map(p=>[p.name,p]));
 const units=dxfScale()?unit():'%';
 $('changeUnit').textContent='Cambios por pieza · '+units;
 // Conservar los botones al redibujar para no perder el foco ni el desplazamiento.
 if(rows.children.length!==scene.length)rows.replaceChildren();
 for(const [i,part] of scene.entries()){
  const base=original.get(part.name);
  const changed=base&&base!==part&&reviewChanged(part.nodes,base.nodes);
  const a=changed&&box(points(base.nodes)),b=changed&&box(points(part.nodes));
  function delta(key){
   if(!changed)return '';
   if(units!=='%')return dimensionChange(b[key],a[key]);
   if(!a[key])return '—';
   const diff=+(100*(b[key]/a[key]-1)).toFixed(2);
   return diff?(diff>0?'+':'')+decimalMeasure(diff):''
  }
  const w=delta('w'),h=delta('h');
  const note=!base?'Pieza nueva':changed&&!w&&!h?'Contorno':'';
  const label=(part.label||part.name)+(pattern&&!deskLayer()&&pattern.layers.length>1?' · '+part.layer:'');
  let button=rows.children[i];
  if(!button){
   button=document.createElement('button');
   for(let j=0;j<3;j++)button.append(document.createElement('span'));
   rows.append(button)
  }
  const [name,width,height]=button.children;
  name.textContent=label;
  width.textContent=note||w||'0';height.textContent=h||'0';height.hidden=!!note;
  width.classList.toggle('changeNote',!!note);
  width.classList.toggle('changed',!!(w||note));height.classList.toggle('changed',!!h);
  button.setAttribute('aria-pressed',String(part.name===piece));
  const info=note==='Contorno'?'Cambió el contorno sin variación visible de ancho o alto':
   note||'Ancho '+(w||'0')+' '+units+' · Alto '+(h||'0')+' '+units;
  button.title=(pattern?.shape.garment?'Ajustar ':'Ver ')+label+' · '+info;
  button.setAttribute('aria-label',button.title);
  button.onclick=()=>{
   if(drag)return;
   if(pattern?.shape.garment)pattern.pieceMode=true;
   selectPart(part.name)
  }
 }
}
function showTuneInfo(){
 showPieceChanges();
 showCollarShape();
 const info=$('tuneInfo'),control=activeTune;
 info.hidden=true;$('deltaError').textContent='';
 if(!control||!params||mode==='base'||!$('controls').contains?.(control.row))return;
 const {key,input,label}=control;
 info.hidden=false;
 const affected=affectedParts(key);
 const names=[...new Set(affected.map(s=>s.label||s.name))];
 const text=label+' · '+(names.join(', ')||'Sin variación visible');
 $('affected').textContent=text;
 const measure=adjustmentMeasure(key);
 $('lengthForm').hidden=!measure;
 if(measure){
  const formatted=(measure.current>0?'+':'')+decimalMeasure(+measure.current.toFixed(2));
  $('deltaLabel').textContent='Δ '+measure.axis+' ('+unit()+')';
  $('deltaLabel').title='Cambio total respecto del ajuste en cero · '+measure.part;
  $('lengthDelta').value=formatted;
  $('lengthDelta').setAttribute('aria-label','Cambio de '+measure.axis+' en '+unit()+' · '+measure.part);
  input.setAttribute('aria-valuetext',formatted+' '+unit()+' · '+text)
 }
 const parts=[...$('partsList').children];
 parts.forEach((el,i)=>el.classList.toggle('affected',affected.some(s=>s.name===scene[i]?.name)));
 for(const el of stage.querySelectorAll?.('[data-piece]')||[]){
  const i=+el.dataset.piece;
  el.classList.toggle('affected',affected.some(s=>pattern?s.name===scene[i]?.name:s.name===pieceNames[i]))
 }
}
$('lengthForm').onsubmit=e=>{
 e.preventDefault();
 if(!activeTune||drag||mode==='base'||$('lengthForm').hidden)return;
 const {key}=activeTune,measure=adjustmentMeasure(key);
 if(!measure)return;
 const raw=$('lengthDelta').value.trim().replace(',','.').replace('−','-');
 const error=$('deltaError');
 if(!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(raw)||!Number.isFinite(+raw)){
  error.textContent='Escribí un cambio de medida, por ejemplo +1 o −0,5.';return
 }
 const amount=Number(raw);
 if(amount===+measure.current.toFixed(2)){error.textContent='';return}
 const end=amount<0?-10:10,limit=measure.delta(end);
 const value=amount===0?0:+(end*amount/limit).toFixed(6);
 if(!Number.isFinite(value)||Math.abs(value)>10||Math.abs(measure.delta(value)-amount)>0.00001){
  error.textContent='Cambio fuera de rango o incompatible. Probá la barra entre −10 y +10 %.';return
 }
 remember(lastSnap());
 if(value)params.tuning[key]=value;else delete params.tuning[key];
 mark=[];walkStart=null;compareProject();draw()
};
