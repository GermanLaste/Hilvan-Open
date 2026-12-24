const $=id=>document.getElementById(id);
const samples=[
 {supported:true,view:'espalda',fit:21,shoulder:22,length:46,sleeve:32,neck:null,hem:7,yoke:0},
 {supported:true,view:'frente',fit:42,shoulder:29,length:51,sleeve:12,neck:56,hem:32,yoke:null},
 {supported:true,view:'espalda',fit:89,shoulder:91,length:34,sleeve:54,neck:null,hem:6,yoke:100}
];
const credits=['ada-nbvq3','jade-oh12m','austin-uwx2p'];
const notes=['La espalda parece lisa. La pose deja dudas sobre el largo. Se mantiene el escote delantero de la base.','Manga corta y escote redondo. El ajuste del ruedo es tentativo. La espalda queda sin recortes.','Interpreto la línea de la espalda como posible canesú. Desmarcalo si es un pliegue.'];
let observation=null,selected=0,params=null,mode='new',preferred=-1,origin='',requestId=0;
const views=['new','both','base'];
function message(s){
 $('alert').textContent=s;$('alert').hidden=!s;
 if(s&&deskB){revealPane($('alert'));$('workSide').scrollTop=0}
 $('homeError').textContent=s;
 if($('patterns').open)$('shelfError').textContent=s
}
function activate(id,n){[...$(id).children].forEach((b,i)=>b.classList.toggle('active',i===n))}
let example=-1,comparison=false,currentPhoto='',photoLot=null;
let photoChatRevision=0;
let completeDesk=false,deskPage='shape',deskPattern=null;
// Disposición optativa. Se trasladan los mismos controles, sin recrear campos
// ni cambiar el proyecto, la tarea elegida o el historial.
let deskB=false,cameraUnit=0;
// La elección dura en la pestaña. No cambiar la mesa al redimensionar una edición.
let deskChoice=null;
const deskSlots=[];
function deskPane(id,open){
 const button=$(id),tree=id==='treeToggle',name=tree?'piezas':'referencia e inspector';
 button.setAttribute('aria-expanded',String(open));
 button.title=(open?'Plegar ':'Mostrar ')+name;
 button.setAttribute('aria-label',button.title);
 $('editor').classList.toggle(tree?'treeClosed':'sideClosed',!open)
}
function revealPane(control){
 if(!deskB)return;
 if($('patternDetails').contains(control))deskPane('treeToggle',true);
 if($('workSide').contains(control)||$('reference').contains(control)){
  deskPane('sideToggle',true);
  if(photoFocus&&$('workSide').contains(control))setPhotoFocus(false)
 }
}
function setDeskB(enabled,opening=false){
 if(deskB===enabled||drag)return;
 const editor=$('editor'),grid=editor.querySelector('.grid'),side=$('workSide');
 function move(node,parent,before=null){
  deskSlots.push([node,node.parentNode,node.nextSibling]);
  parent.insertBefore(node,before)
 }
 if(!opening&&params&&frame.u&&!cameraUnit)cameraUnit=frame.u/zoom;
 deskB=enabled;
 if(enabled){
  move($('patternDetails'),grid,grid.firstChild);
  move($('reference'),grid,side);
  move($('inspector'),side,$('simpleDesk'));
  move($('tools'),$('deskToolbar'),$('railPhoto'));
  const header=$('actions').parentNode;
  for(const id of ['patternTools','undo','redo'])move($(id),header,$('deskMore'));
  move($('saveStatus'),$('actions'),$('save'));
  const footer=editor.querySelector('.foot');
  move(editor.querySelector('.deskLinks'),footer,footer.firstChild);
  move($('deskPanels'),footer);
  move($('viewSettings'),$('deskToolbar'));
  const menu=$('deskMore').querySelector('div');
  move($('pinPattern'),menu,$('fileChoices'));
  if(!currentPhoto)foldReference(true)
 }else{
  while(deskSlots.length){
   const [node,parent,next]=deskSlots.pop();
   parent.insertBefore(node,next)
  }

  $('fileChoices').hidden=true
 }
 editor.classList.toggle('deskB',enabled);
 $('patternDetails').hidden=!enabled&&!pattern;
 $('deskPanels').hidden=$('deskToolbar').hidden=!enabled;
 $('deskB').setAttribute('aria-pressed',String(enabled));
 $('deskB').textContent=enabled?'Paneles juntos':'Paneles separados';
 $('deskB').title=enabled?'Agrupar las piezas y los ajustes':'Mostrar las piezas a la izquierda y los ajustes a la derecha';
 $('patternName').tabIndex=enabled?0:-1;
 deskPane('treeToggle',true);deskPane('sideToggle',true);
 if(!params||opening)return;
 organizeDesk();
 if(enabled&&!pattern)patternPanel();
 precisionPanel();
 if(!enabled&&$('kind')){
  $('kind').textContent=selectedShape().nodes[idx].r?'Hacer recta':'Hacer curva';
  $('kind').title=''
 }
 side.scrollTop=0;
 redesk(true);
 if(enabled)revealSelectedPart()
}
$('fileExport').onclick=()=>{
 const menu=$('deskMore');
 menu.open=false;
 menu.querySelector('summary').focus();
 $('openExports').click()
};
$('viewSettings').onclick=()=>{
 const open=$('editor').classList.toggle('viewOptions');
 $('viewSettings').setAttribute('aria-expanded',String(open));
 $('viewLabel').textContent=open?'Menos':'Más';
 redesk(true)
};
$('deskB').onclick=()=>{
 if(!params||drag)return;
 setDeskB(!deskB);
 deskChoice=deskB
};
for(const id of ['treeToggle','sideToggle'])$(id).onclick=()=>{
 if(drag)return;
 if(photoFocus&&id==='sideToggle')setPhotoFocus(false);
 else deskPane(id,$(id).getAttribute('aria-expanded')!=='true');
 redesk(true);
 if(id==='treeToggle')revealSelectedPart()
};
function organizeDesk(){
 const editor=$('editor'),ready=!!params;
 $('showPhoto').textContent='Foto';
 $('showPhoto').title=currentPhoto?(pattern?.sleeve?'La foto queda solo en esta sesión':'La foto se guarda con el proyecto'):'Foto de referencia';
 if(deskPattern!==pattern){deskPattern=pattern;deskPage='shape';$('workSide').scrollTop=0}
 $('deskB').hidden=!ready;
 const simple=ready&&!!pattern&&!completeDesk;
 $('fileChoices').hidden=!deskB||!ready;
 $('deskLayout').hidden=!ready||!pattern;
 $('deskLayout').textContent=completeDesk?'Normal':'Avanzado';
 $('deskLayout').title=completeDesk?'Volver a la mesa por tareas':'Mostrar todas las herramientas de edición';
 $('deskLayout').setAttribute('aria-pressed',String(completeDesk));
 editor.classList.toggle('simple',simple);
 $('simpleDesk').hidden=!simple;
 if(!simple)return;
 $('simplePieces').hidden=deskB;
 if(deskB&&deskPage==='pieces')deskPage='shape';
 editor.dataset.page=deskPage;
 for(const [key,id] of [['shape','simpleShape'],['pieces','simplePieces'],['review','simpleCheck']])
  $(id).setAttribute('aria-pressed',String(key===deskPage));
 $('addDetail').hidden=!pocketDesk.supports(pattern)||mode==='base';
 $('addDetail').textContent=params.pockets?.length?'Editar o agregar bolsillo':'Agregar detalle · Bolsillo aplicado';
 const jacket=jacketPilot.eligible(),cuts=jacketPilot.cutPairs(pattern),cut=cuts?.length>0;
 $('simpleSleeve').hidden=!(jacket||cut)||deskPage==='pieces';
 const count=scene.length,edited=Object.values(params.tuning||{}).some(Boolean)||!!dxfFit||Object.values(ops).some(list=>list.some(op=>op[0]!=='all'));
 $('simplePieces').textContent='Piezas · '+count;
 $('simpleReview').hidden=deskPage!=='review';
 const link=pattern.shape.linked;
 $('simpleSeams').hidden=!link||!!pattern.sleeve||!!dxfFit||!mm;
 if(deskPage==='review'&&!$('simpleSeams').hidden){
  const pairs=seamFit.options();
  $('simpleSeams').hidden=!pairs.length;
 }
 $('simplePanel').hidden=!panelRepair.available();
 $('simpleCollar').hidden=!pattern.shape.garment?.collarParts;
 $('simpleCut').hidden=!(jacket||pattern.sleeve?.whole)||deskPage==='pieces';
 $('simpleCut').textContent=pattern.sleeve?.whole?'Recortar también el delantero':currentPhoto?'Buscar recorte en el delantero':'Definir alturas';
 $('simpleCutManual').hidden=!deskB||!jacket||!currentPhoto||$('simpleCut').hidden;
 $('simpleSleevePhoto').hidden=!deskB||!currentPhoto||$('simpleSleeve').hidden;
 $('simpleSleeve').textContent=deskB?'Manga · Curva a mano':'Revisar la manga';
 if(deskB&&!pattern.sleeve?.whole)$('simpleCut').textContent=currentPhoto?'Delantero · Buscar línea en foto':'Delantero · Definir alturas';
 let title=count+(count===1?' pieza':' piezas'),hint='';
 if(deskPage==='review'){
  title='¿Qué querés revisar?';
  hint='Elegí una tarea. Podés mirar la propuesta antes de aplicarla.'
 }else if(deskPage==='pieces'){
  title='Elegí una pieza para acercarla';
  hint='Tocá Todas en el dibujo para volver al conjunto.'
 }else if(jacket){
  title+=(edited?' · Forma ajustada':'')+' · Sin recorte nuevo';
  const adjustments=Object.entries(params.tuning).filter(([k,n])=>n&&pattern.shape.garment.controls[k])
   .map(([k,n])=>pattern.shape.garment.controls[k]+' '+(n>0?'+':'')+String(n).replace('.',',')+' %');
  hint=(adjustments.length?adjustments.join(' · ')+'. ':'')+
   'El panel del torso ya venía con la base. La manga sigue en un dibujo. El número indica dibujos en pantalla.'
 }else if(pattern.sleeve?.combined){
  title+=' · Delantero y manga recortados';
  hint='Revisá las uniones de los dos recortes o deshacé el último para volver a la copia anterior.'
 }else if(cut){
  title+=' · Copia con recorte';
  hint=cuts.some(p=>p.title==='Recorte nuevo · panel')?
   'Se separaron el delantero y el panel del torso. Podés recortar la manga desde Revisar.':
   'Se separó el delantero. El panel del torso queda entero. Podés recortar la manga desde Revisar.'
 }else if(pattern.sleeve){
  title+=' · Copia con recorte de manga';
  hint='Manga principal y panel nuevo. En Revisar también podés recortar el delantero en esta copia.'
 }else if(!pattern.shape.preset&&count===9){
  title+=' · Molde abierto';
  hint='Origen de las divisiones sin comprobar. El número indica dibujos en pantalla.'
 }else{
  title+=edited?' · Forma ajustada':' · Molde abierto';
  hint=pattern.shape.garment&&!pattern.pieceMode?'Mové las barras para ajustar la prenda. Podés deshacer cada cambio.':'Elegí una pieza en el dibujo para ajustar sus medidas.'
 }
 $('simpleTitle').textContent=title;
 $('simpleHelp').textContent=hint
}
$('simpleSleeve').onclick=()=>focusReview('sleeveReview');
$('simpleSleevePhoto').onclick=()=>{
 focusReview('sleeveReview');
 if(!$('sleeveReview').hidden&&currentPhoto)$('sleevePhoto').onclick()
};
$('simpleCutManual').onclick=()=>{
 focusReview('jacketReview');
 if(!$('jacketReview').hidden)$('jacketManual').onclick()
};
function chooseDeskPage(page){
 deskPage=page;organizeDesk();
 if(deskB){
  if(page==='pieces'){
   deskPane('treeToggle',true);
   revealSelectedPart();
   $('partsList').querySelector('.active')?.focus({preventScroll:true})
  }else{
   revealPane($('simpleDesk'));
   $('workSide').scrollTop=0
  }
 }else if(!$('simpleDesk').hidden)$('simpleDesk').scrollIntoView?.({block:'nearest'})
}
function switchDeskLayout(complete){
 completeDesk=complete;organizeDesk();
 if(deskB)revealPane($('simpleDesk'));
 redesk(deskB)
}
$('deskLayout').onclick=()=>switchDeskLayout(!completeDesk);
$('jumpControls').onclick=()=>{
 const tab=$('simpleShape');
 chooseDeskPage('shape');tab.focus({preventScroll:true});tab.scrollIntoView({block:'start'})
};
$('jumpDrawing').onclick=()=>{
 $('preview').focus({preventScroll:true});$('patternTools').scrollIntoView({block:'start'})
};
$('simpleShape').onclick=()=>chooseDeskPage('shape');
$('simplePieces').onclick=()=>chooseDeskPage('pieces');
$('simpleCheck').onclick=()=>chooseDeskPage('review');
function focusReview(id){
 openReview(id);
 if(!id||$(id).hidden)return;
 if(id==='seamFit')$('reviewTitle').textContent='Ajustar bordes que se cosen juntos';
 if(deskB&&id==='jacketReview')$('reviewTitle').textContent='Delantero';
 if(deskB&&id==='sleeveReview')$('reviewTitle').textContent='Manga';
 $('reviewDialog').dataset.task=id;$('reviewAll').hidden=false;
 $(id).open=true;
 if(id==='panelReview')$('panelPreview').onclick();
 $('reviewDialog').scrollTop=0;
 if(id==='seamFit')$('seamChoice').focus()
}
$('simpleCut').onclick=()=>{
 focusReview('jacketReview');
 if($('jacketReview').hidden)return;
 if(deskB&&pattern.sleeve?.whole)return $('jacketManual').onclick();
 if(currentPhoto)return $('jacketDetect').onclick();
 $('jacketManual').onclick()
};
$('simpleSeams').onclick=()=>focusReview('seamFit');
$('simplePanel').onclick=()=>focusReview('panelReview');
$('simpleCollar').onclick=()=>focusReview('collarReview');
$('simpleReport').onclick=()=>focusReview();
$('reviewAll').onclick=()=>{reviewLayout(false);$('reviewDialog').scrollTop=0};
function displayPhoto(src){
 foldReference(false);
 if(currentPhoto!==src){
  localVision.clear();
  sewFormer.clear();
  referenceMarks.clear();
  photoScan=null;photoChatRevision++;colorReview.clear();
  if(reviewCriteria)reviewCriteria.panels=null
 }
 currentPhoto=src;
 $('readPhoto').hidden=!src;
 if(src)$('readThumb').src=src;else $('readThumb').removeAttribute?.('src');
 inspectingPiece=false;
 if(pattern)$('view').textContent='';
 if(src)$('picture').src=src;
 else $('picture').removeAttribute?.('src');
 $('photoLabel').textContent=src?'Cambiar foto':'Agregar foto';
 $('deskPhotoLabel').textContent=$('photoLabel').textContent;
 $('deskRead').disabled=!src;
 $('lotPhotoOpen').hidden=!src;
 $('photoAudienceBox').hidden=!src||$('photoAudience').children.length<2;
 $('deskRead').title=src?'Elegí la prenda de la foto':'Primero agregá o pegá una foto';
 $('photoBox').hidden=!src;
 $('emptyPhoto').hidden=!!src;
 $('removePhoto').hidden=!src
}
function showExample(i){
 example=i;activate('examples',i);
 if(i<0){$('credit').textContent='';return}
 if(photos[i].startsWith('data:image/png')){$('credit').textContent='Esquema demostrativo generado localmente.';return}
 $('credit').innerHTML='Foto de <a href="https://www.eurosport.com.ar/productos/remera-'+credits[i]+'/" target="_blank" rel="noreferrer">Eurosport</a>.';
}
function clear(keepDesk=false){jacketLesson.stop();initDesk();comparison=false;resetReading();showExample(-1);$('desc').dataset.cloud='';observation=params=null;preferred=-1;$('base').value='-1';$('answer').value='';$('error').textContent='';$('view').textContent='';$('controls').replaceChildren();$('credit').textContent='';$('status').textContent='Esperando la interpretación de la nueva foto.';$('title').textContent='Foto cargada';$('origin').textContent='Sesión local';$('desc').textContent='La imagen se queda en este navegador.';activate('examples',-1);message('');mode='new';draw();
 if(deskB&&!keepDesk)setDeskB(false)
}
function draw(){
 if(params||currentPhoto)homeScreen(false);
 if(params){
  if(deskChoice===null)deskChoice=!!window.matchMedia?.('(min-width: 961px)').matches;
  if(deskChoice&&!deskB)setDeskB(true,true)
 }
 setPatternMode();
 const ready=!!params;
 if(!ready)$('pieceSizing').hidden=true;
 for(const id of ['save','export','reset','base'])$(id).disabled=!ready;
 [...$('modes').children].forEach((b,i)=>{
  b.disabled=!ready;
  b.setAttribute('aria-pressed',String(views[i]===mode))
 });
 activate('modes',views.indexOf(mode));$('preview').className=ready?'':'pending';
 $('library').disabled=!ready;
 if(!ready){
  $('preview').innerHTML=currentPhoto?
   '<div><h2 id="pickTitle">¿Qué prenda de la foto querés trabajar?</h2><p id="pickHint">Elegila para ver los moldes disponibles. Podés seguir sin usar IA.</p></div><select id="pickGarment" aria-label="Prenda de la foto"><option value="">Elegí una prenda</option></select><div id="matches" hidden></div><div class="flex"><button id="teePhoto">Crear remera ajustable</button><button id="go">Explorar catálogo</button><button id="fromPhoto">Abrir un DXF</button></div>':
   '<h2>Elegí una foto de referencia</h2><button class="main" id="go">Agregar foto</button>';
  $('go').onclick=()=>currentPhoto?$('catalogOpen').click():$('file').click();
  if(currentPhoto){
   $('teePhoto').onclick=()=>startTee(currentPhoto);
   $('fromPhoto').onclick=()=>$('load').click();
   fillGarments($('pickGarment'));
   $('pickGarment').onchange=()=>{
    readingLabel='';
    $('garment').value=$('pickGarment').value;
    $('answer').value='';$('prompt').value='';$('garmentDetail').value='';
    if($('garment').value===autoTarget)return toggleReading(true);
    showMatches()
   };
   showMatches()
  }
 }
 redesk()
}
function renderControls(){
 activeTune=null;
 $('shapeHint').textContent='Índices de 0 a 100';
 $('reset').title='Restaurar la base';
 $('controls').classList.toggle('pieceSize',false);
 $('controls').replaceChildren();
 fields.forEach((k,i)=>{
  const el=document.createElement('div'),box=k==='yoke';
  el.innerHTML='<label for="i'+i+'">'+labels[i]+'<b></b></label><input id="i'+i+'" type="'+(box?'checkbox':'range')+'" min="0" max="100" step="1">';
  const input=el.querySelector('input'),val=el.querySelector('b');
  input.dataset.adjustment=k;
  if(box){input.checked=params[k]===100;el.querySelector('label').append(input)}
  else{input.value=params[k];input.style.setProperty('--val',input.value+'%');val.textContent=params[k]}
  const control=box?null:attachTune(el,input,k,labels[i],catalog[selected][k]);
  let snapshot=null;
  input.oninput=()=>{activeTune=control;if(!snapshot){snapshot=lastSnap();remember(snapshot)}mark=[];params[k]=box?Number(input.checked)*100:Number(input.value);if(!box){val.textContent=params[k];input.style.setProperty('--val',input.value+'%')}if(mode==='base')mode='new';draw()};
  input.onchange=()=>{if(snapshot){snapshot=null;compareProject();showSaveState()}};
  $('controls').append(el);
 })
}
function startTee(photo,index=1){
 requestId++;clear();useCatalog(demos);displayPhoto(photo);
 $('base').value=String(index);comparison=!!photo;origin='Ajuste manual';
 choose();if(photo)markEdited()
}
$('teeStart').onclick=()=>startTee('');
$('deskTee').onclick=()=>{if(!drag&&(!params||safeSwitch()))startTee(currentPhoto)};
$('deskPhoto').onclick=()=>{if(photoAvailable())$('file').click()};
$('railPhoto').onclick=()=>$('deskPhoto').click();
$('deskCad').onclick=()=>{if(!drag)$('cadOpen').onclick()};
$('deskRead').onclick=()=>{
 if(!currentPhoto||drag)return;
 if(pattern&&tool==='seam')setTool('move');
 if(inspectingPiece||inspectingSketch)switchReference(false);
 if($('dialog').hidden)toggleReading(true);
 else $('dialog').scrollIntoView?.({block:'nearest'});
 photoOptionsOpen(true)
};
function choose(set){
 const pick=Number($('base').value);
 selected=pick<0?(preferred>=0?preferred:observation?ranking(observation)[0].id:0):pick;
 if(!set&&catalog!==demos){
  ops=copy(catalog[selected].ops);mm=catalog[selected].mm;legacy=false;
 }
 params=set||adapt(observation||{},selected);mode='new';
 titleUpdate();renderControls();draw();if(catalog!==demos)fitAll();if(!$('dialog').hidden)review()
}
function titleUpdate(){
 lastBase=$('base').value;
 if($('base').children[0])$('base').children[0].disabled=!observation;
 if(!observation){
  $('base').value=lastBase=String(selected);
  $('title').textContent='Remera · '+catalog[selected].name;
  $('origin').textContent='Ajuste manual';
  $('view').textContent='Referencia';
  $('desc').textContent='Cambiá de base arriba o usá Ajustes de forma. Verificá la escala con Medir antes de exportar.';
  message('');return
 }
 const ranks=ranking(observation),pick=Number(lastBase);
 $('title').textContent=catalog[selected].name+' · '+(pick>=0?'Base fijada':preferred>=0?'Elección de IA':'Selección por silueta');
 $('origin').textContent=!currentPhoto?'Edición sin foto':comparison?'Referencia · Sin aplicar':origin;
 if(comparison){
  $('title').textContent=params?'Molde actual · '+catalog[selected].name:'Foto lista';
  $('view').textContent='Comparación';
  $('desc').textContent=!currentPhoto?'Se conservan el molde y la escala. Podés agregar otra foto o guardar la edición sin imagen.':
   params?'La foto cambió. Se conservan el molde, la base y la escala.':'Usá Interpretar foto para crear un borrador.';
  message('');return
 }
 if(origin==='Lectura y selección · API'&&$('desc').dataset.cloud) $('desc').textContent=(pick>=0?'Recomendación original de la IA: ':'')+$('desc').dataset.cloud;
 $('view').textContent=({frente:'Frente',espalda:'Espalda',ambas:'Dos vistas'})[observation.view];
 const warn=[];
 if(catalog!==demos){
  const b=catalog[selected];
  const initial=adapt(observation,selected);
  const changes=fields.filter(k=>b[k]!==initial[k]).map(k=>labels[fields.indexOf(k)].toLowerCase());
  $('desc').textContent='Base propia · '+(changes.length?'Adaptación inicial de '+changes.join(', ')+'.':'Se conservaron los índices de la base.')+' Revisá curvas y uniones.';
  if(observation.yoke!=null&&observation.yoke!==b.yoke)warn.push('El canesú difiere. Se mantuvo el trazado de la base.');
 }
 if(pick<0&&ranks.length>1&&ranks[1].d-ranks[0].d<7)warn.push('Dos bases parecidas. Revisá la elección.');
 if(pick<0&&ranks[0].d>24)warn.push('Ninguna base se acerca lo suficiente. Borrador exploratorio.');
 if(observation.yoke===100&&catalog===demos)warn.push('Canesú tentativo. Confirmar si la línea es costura.');
 message(warn.join(' '))
}
function sample(i){
 requestId++;clear();useCatalog(demos);displayPhoto(photos[i]);observation=check(samples[i]);origin='Ejemplo · Interpretación precargada';showExample(i);
 $('desc').textContent=photos[i].startsWith('data:image/png')?'Ejemplo esquemático. Cambiá la foto para comparar con una prenda.':notes[i];choose();
}
$('demoStart').onclick=$('deskExamples').onclick=()=>{if(!drag)$('examplesDialog').showModal()};
$('closeExamples').onclick=()=>$('examplesDialog').close();
if(!photos.length||photos.every(src=>src.startsWith('data:image/png'))){
 $('demoStartLabel').textContent='Ver ejemplos de remeras';
 $('examplesLabel').textContent='Ejemplos de remeras'
}
[...$('examples').children].forEach((b,i)=>{
 if(photos[i]){
  const preview=document.createElement('img');preview.src=photos[i];preview.alt='';
  b.append(preview);
  b.querySelector('strong').textContent=['Ada','Jade','Austin'][i]+' · '+demos[i].name
 }
 b.onclick=()=>{
  if(drag||!safeSwitch())return;
  $('examplesDialog').close();
  if(photos[i])sample(i);else startTee('',i)
 }
});
[...$('modes').children].forEach((b,i)=>b.onclick=()=>{mode=views[i];walkStart=null;mark=[];draw()});
let lastBase='-1';
function changeBase(){
 const s=lastSnap();s.base=lastBase;remember(s);ops={};mm=0;mark=[];tool='point';idx=0;handle='p';zoom=1;center=[440,235];choose()
}
$('base').onchange=changeBase;
$('reset').onclick=()=>pattern?resetTuning():changeBase();
// Un único formulario conserva la consigna, el ticket y los eventos de la extensión.
function placeReading(){
 localVision.refresh();
 const panel=$('dialog'),intro=$('photoIntro');
 const central=!params&&currentPhoto&&!panel.hidden&&!panel.classList.contains('ready');
 const initial=central&&panel.classList.contains('photoStart');
 $('backPhoto').hidden=!central||initial;
 $('morePhoto').hidden=!initial;
 $('readingDetails').hidden=!$('summary').textContent;
 if(!$('readingDetails').hidden&&($('apply').disabled||params||!$('readingTypeBox').hidden&&$('matches').hidden))
  $('readingDetails').open=true;
 intro.hidden=!central;
 // Al elegir el camino, dejá libre el borde inferior de la foto.
 const zoomBar=$('photoZoomBar'),holder=central?$('refActions'):$('photoBox');
 if(zoomBar.parentElement!==holder)holder.append(zoomBar);
 $('photoHeading').textContent=panel.classList.contains('ready')?'Revisá la propuesta':
  central&&panel.classList.contains('photoStart')?'De la foto al molde':'Identificar con IA';
 if(central){
  if(panel.parentElement!==intro)intro.append(panel)
 }else if(panel.parentElement===intro)$('patternDetails').before(panel)
}
function photoToolsOpen(open){
 $('photoTools').hidden=!open;
 $('morePhoto').setAttribute('aria-expanded',String(open));
 $('morePhoto').textContent=open?'Ocultar herramientas':'Otras herramientas'
}
function photoOptionsOpen(open){
 $('dialog').classList.toggle('photoStart',!open);
 placeReading()
}
$('morePhoto').onclick=()=>photoToolsOpen($('photoTools').hidden);
$('manualChatToggle').onclick=()=>{
 const toggle=$('manualChatToggle'),open=toggle.getAttribute('aria-expanded')!=='true';
 toggle.setAttribute('aria-expanded',String(open));
 toggle.textContent=open?'Ocultar pasos manuales':'Copiar y pegar a mano'
};
function showPhotoStep(open){
 photoOptionsOpen(open);
 $('photoIntro').scrollTop=0;
 $(open?($('photoChat').hidden?'copy':'photoDraft'):'manualPhoto').focus({preventScroll:true})
}
$('identifyPhoto').onclick=()=>showPhotoStep(true);
$('backPhoto').onclick=()=>showPhotoStep(false);
$('manualPhoto').onclick=()=>{
 const label=readingLabel||$('garment').value;
 $('garment').value=label===autoTarget?'':label;
 toggleReading(false);$('pickGarment').focus()
};
$('photoOpen').onclick=()=>$('load').click();
function toggleReading(open){
 if(open)revealPane($('dialog'));
 if(open)foldReference(false);
 $('deskRead').setAttribute('aria-expanded',String(open));
 $('dialog').classList.toggle('editing',false);
 $('dialog').hidden=!open;$('meta').hidden=open;$('chat').setAttribute('aria-expanded',String(open));
 $('editor').classList.toggle('reading',open);
 if(open){
  suggestTarget();if(!$('garment').value)$('garment').value=autoTarget;updateGarment();
  $('dialog').scrollIntoView?.({block:'nearest'})
 }else{
  placeReading();
  clearLotSuggestion();
  readingLabel='';showReadingOriginals('');
  photoOptions=[];$('photoBase').value='native';
  if(!params&&currentPhoto&&$('matches')){
   if($('garment').value===autoTarget)$('garment').value='';
   showMatches()
  }
 }
}
function resetReading(){
 visualFacts.reset();
 $('photoClue').open=false;$('pasteNotice').hidden=true;
 $('readingType').value=$('visualBase').value=$('visualOperation').value='';
 photoToolsOpen(false);
 $('manualChatToggle').setAttribute('aria-expanded','false');
 $('manualChatToggle').textContent='Copiar y pegar a mano';
 $('taskComparison').open=$('readingDetails').open=false;
 $('garment').value='';$('garmentDetail').value='';$('prompt').value='';
 $('photoCopyStatus').textContent='';
 toggleReading(false);$('answer').value='';$('prompt').hidden=true;$('showPrompt').textContent='Ver texto';$('copy').textContent='Copiar consigna';resetPhoto()
}
$('chat').onclick=()=>toggleReading($('dialog').hidden);$('close').onclick=()=>toggleReading(false);
$('showPrompt').onclick=()=>{$('prompt').hidden=!$('prompt').hidden;$('showPrompt').textContent=$('prompt').hidden?'Ver texto':'Ocultar texto'};
$('copyPhoto').onclick=async()=>{
 const src=currentPhoto,img=$('picture'),status=$('photoCopyStatus');
 if(!src)return;
 $('copyPhoto').disabled=true;
 try{
  if(!img.complete||!img.naturalWidth||img.naturalWidth*img.naturalHeight>32000000)throw Error();
  const canvas=document.createElement('canvas');
  canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
  canvas.getContext('2d').drawImage(img,0,0);
  const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if(!png||src!==currentPhoto)throw Error();
  await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);
  if(src===currentPhoto){
   $('copy').textContent='Copiar consigna';
   status.textContent='Foto copiada. Pegala antes de copiar la consigna.'
  }
 }catch{
  if(src===currentPhoto)status.textContent='No se pudo copiar. Usá clic derecho sobre la foto y elegí «Copiar imagen».'
 }finally{$('copyPhoto').disabled=false}
};
$('copy').onclick=async()=>{
 const text=$('prompt').value;if(!text)return;
 $('photoCopyStatus').textContent='';
 try{await navigator.clipboard.writeText(text);if($('prompt').value===text)$('copy').textContent='Consigna copiada'}
 catch(e){if($('prompt').value!==text)return;if($('prompt').hidden)$('showPrompt').onclick();$('prompt').select();$('copy').textContent='Usá Ctrl + C'}
};
function parseResponse(str,limit=2500){
 if(str.length>limit)throw Error('La respuesta es demasiado larga. Pegá solo los datos pedidos en la consigna.');
 const raw=str.trim(),block=raw.match(/^```(?:json)?\s*([\s\S]+?)\s*```$/i);
 const s=block?block[1]:raw;
 const obj=JSON.parse(s);
 // Cada propiedad tiene un separador fuera de los textos. Si el lector
 // descartó una clave repetida, habrá menos propiedades que separadores.
 let remaining=(s.replace(/"(?:[^"\\]|\\.)*"/g,'').match(/:/g)||[]).length;
 const pending=[obj];
 while(pending.length){
  const value=pending.pop();
  if(value===null||typeof value!=='object')continue;
  const values=Object.values(value);
  if(!Array.isArray(value))remaining-=values.length;
  for(const child of values)if(child&&typeof child==='object')pending.push(child)
 }
 if(remaining)throw Error('Hay campos repetidos en la respuesta. Revisá cada objeto de la consigna.');
 return {obj,s}
}
function parsePhotoResponse(str){
 // Una única respuesta puede venir numerada en el chat. JSON.parse sigue rechazando objetos concatenados.
 return parseResponse(str.replace(/^\s*1[.)]\s+(?=\{)/,''))
}
function parseAnalysis(str){
 return checkedAnalysis(parseResponse(str).obj);
}
function reviewBase(cards,plan){
 $('photoFacts').hidden=$('workshopChoice').hidden=true;
 readingLabel='';
 delete $('apply').dataset.visual;
 $('readingTypeBox').hidden=$('visualCatalog').hidden=true;
 $('lotAnswer').textContent='Comparar respuesta con mis moldes';
 $('readingFallback').hidden=true;
 $('lotAnswer').hidden=true;
 $('summary').textContent='';$('error').textContent='';$('apply').disabled=true;
 $('dialog').classList.toggle('ready',false);
 $('apply').textContent='Aplicar propuesta';
 const target=$('garment').value;
 if(!target||!$('answer').value.trim())return;
 try{
  if(target!==teeTarget){
   return reviewGarment(parsePhotoResponse($('answer').value),target,cards,plan)
  }
  const obs=parseAnalysis($('answer').value);
  if(photoOptions===pendingPhotoOptions){
   $('summary').textContent='Revisando los originales antes de elegir la base…';
   return
  }
  if(currentPhoto&&comparisonEntries().some(e=>e.family==='REMERAS')){
   $('lotAnswer').hidden=false;
   if(pattern&&!photoOptions.length){
    $('summary').textContent='Lectura válida de remera de manga corta.';
    $('dialog').classList.toggle('ready',true);
    return obs
   }
  }
  const option=photoSelection(obs);
  if(option){reviewDxf(option,obs);$('dialog').classList.toggle('ready',true);return obs}
  const pick=Number($('base').value),i=pick<0?ranking(obs)[0].id:pick;
  const hidden=fields.filter(k=>obs[k]===null).map(k=>labels[fields.indexOf(k)].toLowerCase());
  $('summary').textContent=(pick<0?'Base sugerida':'Base fijada')+' · '+catalog[i].name+' · '+obs.view+'\n'+
   fields.flatMap((k,j)=>obs[k]===null?[]:[labels[j]+' '+(k==='yoke'?(obs[k]?'posible':'no'):obs[k])]).join(' · ')+
   (hidden.length?'\nDe la base se conserva '+hidden.join(', ')+'.':'')+
   (catalog!==demos&&obs.yoke!==null&&obs.yoke!==catalog[i].yoke?'\nSe mantiene el canesú de la base. Revisá la espalda.':'')+
   (params?'\nRecupera los retoques y la escala de la base. Podés deshacer.':'');
  $('apply').disabled=false;return obs;
 }catch(e){$('error').textContent=e instanceof SyntaxError?'Copiá la respuesta completa de ChatGPT, desde { hasta }, y volvé a pegarla acá.':e.message}
}
function clearLotSuggestion(){
 $('lotSuggestion').hidden=$('otherBase').hidden=true;
 $('lotSuggestedName').textContent=$('lotReason').textContent=$('lotAdjust').textContent='';
 $('lotThumb').innerHTML='';
}
function review(present=true){
 clearLotSuggestion();
 const tee=$('garment').value===teeTarget;
 const plans=new WeakMap();
 function plan(entry,query,current){
  if(!entry||!query||current&&Object.keys(current).length)return catalogProposal(entry,query,current);
  if(!plans.has(query))plans.set(query,new Map());
  const byBase=plans.get(query);
  if(!byBase.has(entry))byBase.set(entry,catalogProposal(entry,query));
  return byBase.get(entry)
 }
 // La última selección de cada evaluación define la grilla que se dibuja.
 let drawCards=()=>{
  if(!$('dialog').hidden&&$('answer').value.trim()&&$('error').textContent&&$('matches')&&!params){
   const grid=$('matches');grid.hidden=true;grid.replaceChildren();delete grid.dataset.selection;
   matchInputs.delete(grid);$('pickHint').textContent='Revisá la respuesta o elegí sin IA.';
   return
  }
  showMatches()
 };
 const cards=draw=>{drawCards=draw};
 const answer=reviewBase(cards,plan);
 showReadingOriginals(answer&&!tee?readingLabel||$('garment').value:'',answer?.query);
 let result;
 if(answer){
  const query=tee?lotReading(answer):answer.query;
  result={answer,query};
  if(answer.comparison){
   result.match=answer.match
  }else if($('lotAnswer').hidden&&!answer.locals?.length){
   if(tee)cards(()=>showMatches(null,null,[],query))
  }else if(tee||!answer.manual){
   try{
    result.match=reviewLotSuggestion(answer,query,tee,cards,plan)
   }catch{
    clearLotSuggestion();
    $('summary').textContent+='\nNo se pudo verificar el molde local. Revisá la carpeta.'
   }
  }
 }
 if(present){
  const note=detailSummary(result?.query);if(note)$('summary').textContent+=note;
  drawCards();placeReading()
 }
 return result
}
$('answer').oninput=()=>{
 visualFacts.reset();
 delete $('readingBase').dataset.answer;
 $('readingType').value=$('visualBase').value=$('visualOperation').value='';
 return review()
};
$('lotAnswer').onclick=()=>{
 if(!photoLot||!currentPhoto||drag)return;
 const result=review();
 if(result?.query)openLotPhoto(null,result.query)
};
$('editAnswer').onclick=()=>{
 $('dialog').classList.toggle('editing');
 if($('dialog').classList.contains('editing'))$('answer').focus()
};
// La elección de la pestaña es local y no forma parte de los ajustes de la IA.
function photoPieceControls(){
 if(!currentPhoto)return;
 deskPage='shape';
 if(pattern?.shape.garment)pattern.pieceMode=true;
 if(mode==='base')mode='new';
 if(tool==='seam'||tool==='measure'){tool='move';walkStart=null;mark=[]}
 revealPane($('pieceSizing'));
 $('workSide').scrollTop=0
}
function applyReading(alternative){
 if(drag)return;
 const result=review(false);
 if(!result||alternative&&$('otherBase').hidden||!alternative&&$('apply').disabled)return;
 const {answer:a,match}=result;
 requestId++;
 try{
  if(match&&match.preferred!==alternative)return applySuggestedLot(match,result.query);
  if(a.finishedEdits||$('garment').value!==teeTarget)return applyGarment(a);
  const option=photoSelection(a);
  if(option)return applyDxfPhoto(option.source,a,currentPhoto)
 }catch(error){$('error').textContent=error.message;return}
 if(params)remember(lastSnap());
 ops={};mm=0;idx=0;handle='p';piece='Delantero';mark=[];tool='point';zoom=1;center=[440,235];
 legacy=false;comparison=false;observation=a;preferred=-1;origin='Lectura importada · ChatGPT';dirty=true;
 $('desc').textContent='Los rasgos no visibles se conservan de la base.';toggleReading(false);$('answer').value='';photoPieceControls();choose()
}
$('apply').onclick=()=>applyReading(false);
$('otherBase').onclick=()=>applyReading(true);
let photoZoom=1,photoOffset=[0,0],photoDrag=null;
const photoBox=$('photoBox');
let photoFocus=false,inspectingPiece=false;
function foldReference(fold){
 if(fold&&photoFocus)setPhotoFocus(false);
 const button=$('foldRef');
 button.setAttribute('aria-expanded',String(!fold));
 button.textContent=fold?'Mostrar':'Plegar';
 button.title=fold?'Mostrar la referencia':'Plegar la referencia para ver más ajustes';
 $('reference').classList.toggle('folded',fold)
}
$('foldRef').onclick=()=>foldReference($('foldRef').getAttribute('aria-expanded')==='true');
function setPhotoFocus(open){
 if(open){revealPane($('reference'));foldReference(false)}
 photoFocus=open;
 $('editor').classList.toggle('photoFocus',open);
 const b=$('photoExpand');
 b.title=open?'Volver al panel':'Ampliar referencia';
 b.setAttribute('aria-label',b.title);
 b.setAttribute('aria-pressed',String(open))
}
$('photoExpand').onclick=()=>setPhotoFocus(!photoFocus);
function switchReference(toPiece){
 if(!params||!toPiece&&!currentPhoto||drag)return;
 foldReference(false);
 inspectingSketch=false;inspectingPiece=toPiece;
 setPhotoFocus(false);
 setPatternMode();
 if(pattern)patternPanel();
 else if(toPiece)pieceDiagram(selectedShape(),box(points(selectedShape().nodes)))
}
$('showPhoto').onclick=()=>switchReference(false);
$('showPiece').onclick=()=>switchReference(true);
let lastPhotoWidth=0;
function renderPhoto(){
 if(deskB&&(!photoBox.clientWidth||!photoBox.clientHeight))return;
 const img=$('picture'),w=photoBox.clientWidth||1,h=photoBox.clientHeight||1;
 const ratio=(img.naturalWidth||w)/(img.naturalHeight||h);
 const width=Math.min(w,h*ratio);
 if((deskB||cameraUnit)&&lastPhotoWidth&&photoZoom>1&&width!==lastPhotoWidth)photoOffset=photoOffset.map(v=>v*width/lastPhotoWidth);
 lastPhotoWidth=width;
 const limits=[Math.min(w,h*ratio),Math.min(h,w/ratio)].map((n,i)=>Math.max(0,(n*photoZoom-[w,h][i])/2));
 photoOffset=photoOffset.map((v,i)=>clamp(v,-limits[i],limits[i]));
 img.style.transform='translate('+photoOffset[0]+'px,'+photoOffset[1]+'px) scale('+photoZoom+')';
 referenceMarks.layout(width*photoZoom,width*photoZoom/ratio,photoOffset);
 img.style.cursor=photoZoom===1?'zoom-in':photoDrag?'grabbing':'grab';
 $('photoFit').textContent=Math.round(photoZoom*100)+'%';$('photoLess').disabled=photoZoom===1;$('photoMore').disabled=photoZoom===6
}
function resetPhoto(){photoDrag=null;photoZoom=1;photoOffset=[0,0];renderPhoto()}
function photoScale(f,e){
 const z=clamp(photoZoom*f,1,6),r=photoBox.getBoundingClientRect();
 const at=e?[e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2]:[0,0];
 photoOffset=mix(at,photoOffset,z/photoZoom);photoZoom=z;renderPhoto()
}
$('photoMore').onclick=()=>photoScale(1.35);$('photoLess').onclick=()=>photoScale(1/1.35);$('photoFit').onclick=resetPhoto;
$('picture').onload=()=>{renderPhoto();referenceMarks.paint()};
$('picture').ondblclick=resetPhoto;
photoBox.addEventListener('wheel',e=>{e.preventDefault();photoScale(e.deltaY>0?1/1.16:1.16,e)},{passive:false});
photoBox.onpointerdown=e=>{
 if(e.target!==$('picture')||e.button!==0)return;
 if(photoZoom===1){photoScale(2,e);return}
 photoDrag={id:e.pointerId,x:e.clientX,y:e.clientY,offset:photoOffset};photoBox.setPointerCapture(e.pointerId);renderPhoto()
};
photoBox.onpointermove=e=>{if(photoDrag?.id===e.pointerId){photoOffset=plus(photoDrag.offset,[e.clientX-photoDrag.x,e.clientY-photoDrag.y]);renderPhoto()}};
photoBox.onpointerup=photoBox.onpointercancel=photoBox.onlostpointercapture=()=>{photoDrag=null;renderPhoto()};
function reference(src){
 const target=params&&$('garment').value;
 if(params)remember(lastSnap());
 resetReading();showExample(-1);inspectingSketch=false;displayPhoto(src);comparison=true;dirty=true;message('');
 if(target)$('garment').value=target;
 if(pattern){
  draw();
  if(!$('walkPanel').hidden)$('status').textContent='Foto cargada. Salí de Uniones para verla.';
  else $('reference').scrollIntoView?.({block:'nearest'});
  return
 }
 if(params){titleUpdate();draw()}else{
  $('title').textContent='Foto lista';$('origin').textContent='Referencia local';
  $('desc').textContent='Elegí la prenda para comparar moldes. Si querés una sugerencia, usá Interpretar foto.';
  $('status').textContent='La foto se conserva al elegir el primer molde.';draw()
 }
}
function readImage(file){
 return new Promise((res,rej)=>{
 const r=new FileReader();r.onerror=()=>rej(Error('No se pudo leer la foto.'));r.onload=()=>res(r.result);r.readAsDataURL(file)
 })
}
function verifyPhoto(s,inspect){
 return new Promise((res,rej)=>{
 if(typeof s!=='string'||!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(s))return rej(Error('Se admite PNG, JPG o WebP.'));
 const img=new Image();img.onload=()=>{inspect?.(img);res(s)};img.onerror=()=>rej(Error('Foto ilegible.'));img.src=s;
 })
}
$('file').onchange=e=>{
 const file=e.target.files[0];e.target.value='';return loadPhoto(file)
};
// Solo recibimos los archivos del gesto del usuario. Nunca descargamos enlaces.
function photoAvailable(){
 return !drag&&!photoDrag&&!document.querySelectorAll('dialog[open]').length
}
function importPhoto(files,pasted=false){
 if(files.length!==1)return message('Agregá una sola imagen por vez.');
 return loadPhoto(files[0],pasted)
}
window.addEventListener('paste',e=>{
 if(e.defaultPrevented||!photoAvailable())return;
 if(e.target.isContentEditable||e.target.matches?.('textarea,input:not([type=file])'))return;
 const data=e.clipboardData;
 const files=data?.files?.length?data.files:Array.from(data?.items||[])
  .filter(item=>item.kind==='file'&&item.type.startsWith('image/')).map(item=>item.getAsFile()).filter(Boolean);
 if(!files.length)return;
 e.preventDefault();
 return importPhoto(files,true)
});
function photoHighlight(active){
 $('photoStart').classList.toggle('dragging',active&&!$('welcome').hidden);
 $('reference').classList.toggle('dragging',active&&$('welcome').hidden)
}
function photoTransfer(data){
 return data.types.includes('Files')||data.types.includes('text/uri-list')
}
window.addEventListener('dragover',e=>{
 if(!photoTransfer(e.dataTransfer))return;
 e.preventDefault();
 const available=photoAvailable();
 e.dataTransfer.dropEffect=available?'copy':'none';
 photoHighlight(available)
});
window.addEventListener('dragleave',e=>{if(!e.relatedTarget)photoHighlight(false)});
window.addEventListener('dragend',()=>photoHighlight(false));
window.addEventListener('drop',e=>{
 photoHighlight(false);
 if(!photoTransfer(e.dataTransfer))return;
 e.preventDefault();
 if(!photoAvailable())return;
 if(!e.dataTransfer.files.length)return message('Llegó un enlace. Usá «Copiar imagen» y pegala con Ctrl + V.');
 return importPhoto(e.dataTransfer.files)
});
async function loadPhoto(f,pasted=false){
 if(!f||drag)return;const id=++requestId;
 try{if(f.size>8*1024*1024)throw Error('La foto supera 8 MB.');
 let scan;
 const src=await verifyPhoto(await readImage(f),img=>{if(id===requestId)scan=scanPhoto(img)});
 if(id!==requestId||drag)return;
 reference(src);
 photoScan=scan;
 $('pasteNotice').hidden=!pasted;
 if(!params){
  $('garment').value=autoTarget;toggleReading(true);
  photoOptionsOpen(false);$('photoIntro').scrollTop=0;
  $('manualPhoto').focus({preventScroll:true})
 }
 }catch(e){if(id===requestId)message(e.message)}
};
function download(body,type,file){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type}));a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('save').onclick=()=>saveDesign();
$('sampleSave').onclick=()=>saveDesign();
$('sampleConfirmDownload').onclick=()=>{
 $('confirmDownload').click();
 if($('sampleConfirmDownload').hidden)$('sampleSave').focus()
};
$('sampleDialog').addEventListener('keydown',e=>{
 if(!(e.ctrlKey||e.metaKey)||e.altKey||e.key.toLowerCase()!=='s')return;
 e.preventDefault();
 $('sampleSave').click()
});
$('fileOpen').onclick=()=>$('load').click();
$('load').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(f)await loadProjectFile(f)
};
async function loadProjectFile(f){
 const id=++requestId;
 try{
 if(f.size>32*1024*1024)throw Error('El archivo supera los 32 MB.');
 if(/\.ads$/i.test(f.name))return await openAdsFile(f);
 const text=await f.text();
 if(id!==requestId)return;
 if(/\.dxf$/i.test(f.name))return openPattern({name:f.name,text});
 const d=JSON.parse(text.replace(/^\uFEFF/,''));
 if(!d||typeof d!=='object'||Array.isArray(d))throw Error('Elegí un proyecto de Hilván o un DXF de texto.');
 if(d?.format==='HilvanFicha1'||d?.format==='HilvanCambios1')throw Error('Para retomar el trabajo abrí la edición. Las propuestas se pegan en Modificar con IA → Respuesta.');
 if(['HilvanDXF1','HilvanDXF2','HilvanDXF3','HilvanDXF4','HilvanDXF5','HilvanDXF6','HilvanDXF7','HilvanDXF8','HilvanDXF9','HilvanADS1'].includes(d.format)){
  if(d.photo)await verifyPhoto(d.photo);
  if(id===requestId&&openPattern(d.source,d.layer,d))recordOpening(f,d);
  return
 }
 const {obs,p,edits,factor,classic,source}=readState(d);
 if(d.photo!==''||obs&&d.comparison!==true)await verifyPhoto(d.photo);
 if(id!==requestId||drag||!safeSwitch())return;clear();useCatalog(source?[source]:demos);displayPhoto(d.photo);observation=obs;
 $('base').value=String(d.selected);ops=edits;mm=factor;legacy=classic;comparison=d.comparison===true;origin='Edición recuperada';$('desc').textContent=d.photo?'Se restauró el borrador guardado con su foto.':'Se restauró el borrador sin foto.';choose(p);fitAll();recordOpening(f,d);
 if($('patterns').open)$('patterns').close();
 }catch(e){if(id===requestId)message('No se pudo abrir. '+(e instanceof SyntaxError||e instanceof TypeError||!e.message?'Elegí un DXF de texto o una edición de Hilván.':e.message))}
};
function boot(data){
 if(!data){homeScreen(true);return}
 try{const a=checkedAnalysis(data.attrs);
 const local=!!data.bases||data.local===true;
 if((!local&&![0,1,2].includes(data.base))||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(data.photo))throw Error();
 if(data.bases?.[0]?.format==='HilvanDxfSource1'){
  connectorLot=data.bases;
  const {options,problem}=photoCandidates(connectorLot);
  if(!options.length){
   reference(data.photo);$('garment').value=teeTarget;$('answer').value=JSON.stringify(data.attrs);toggleReading(true);
   $('error').textContent='No se encontró una remera DXF compatible. '+problem;return
  }
  applyDxfPhoto(photoRank(options,a)[0].source,a,data.photo);
  if(problem)message('Algunos DXF quedaron fuera de la selección. Revisá sus piezas y unidades.');
  return
 }
 const list=data.bases?nativeList(data.bases.map(data=>({data}))):demos;
 clear();useCatalog(list);observation=a;preferred=local?-1:data.base;displayPhoto(data.photo);
 origin=local?'Lectura por IA · Selección local':'Lectura y selección · API';
 if(local)$('desc').textContent='Comparación local de la silueta. Revisá hombros, amplitud y uniones.';
 else $('desc').dataset.cloud=data.reason+' '+data.advice;
 choose();
 }catch(e){clear();message('Lectura inválida. Cargá una foto o elegí un ejemplo.')}
}

function useCatalog(list){
 catalog=list;
 const select=$('base');select.replaceChildren();
 ['Automática',...list.map(b=>b.name)].forEach((name,i)=>{
  const opt=document.createElement('option');opt.value=String(i-1);opt.textContent=name;select.append(opt)
 });
 select.value='-1';$('count').textContent=list===demos?'0':String(list.length)
}
function replaceCatalog(list){
 if(!params||drag)return;
 if(dirty&&!confirm('Se adaptará la nueva base con la última lectura disponible. Podés deshacer el cambio. ¿Continuar?'))return;
 remember(lastSnap());useCatalog(list);preferred=-1;legacy=false;ops={};mm=0;mark=[];idx=0;piece='Delantero';handle='p';tool='point';
 $('desc').textContent='Propuesta con la última lectura disponible.';$('desc').dataset.cloud='';
 choose();fitAll();$('libraryPanel').close()
}
const libraryPanels=['catalogPanel','patterns','libraryPanel'];
function syncLibrarySource(id,source){
 const panel=$(id),nav=$('libraryChrome');
 panel.dataset.source=source;
 if(nav.parentElement!==panel)return;
 for(const button of nav.querySelectorAll('[data-source]')){
  button.setAttribute('aria-pressed',String(button.dataset.source===source))
 }
 $('includedCount').textContent=catalogEntries.length;
 $('libraryFolder').textContent=photoLot?'Gestionar carpeta':'Vincular carpeta';
 $('librarySize').textContent=$('textSize').textContent;
 $('librarySize').setAttribute('aria-label',$('textSize').title)
}
function openLibraryPanel(id,source){
 const panel=$(id),chrome=$('libraryChrome');
 $('deskMore').open=false;
 for(const other of libraryPanels)if(other!==id&&$(other).open)$(other).close();
 panel.classList.toggle('libraryDialog',true);
 if(panel.prepend){
  panel.prepend(chrome);
  chrome.hidden=false;
  syncLibrarySource(id,source)
 }
 if(!panel.open)panel.showModal();
 const content=panel.querySelector('.libraryContent');
 content.scrollTop=0;
 const field=id==='catalogPanel'?$('presetSearch'):id==='patterns'?($('patterns').classList.contains('noLibrary')?$('closePatterns'):$('shelfSearch')):$('dismiss');
 field.focus({preventScroll:true})
}
$('libraryChrome').onclick=event=>{
 const button=event.target.closest('button');
 if(!button)return;
 const {source,action}=button.dataset,panel=button.closest('dialog');
 if(source==='included'||source==='favorites')return browseCatalog('',source==='favorites'?'Favoritos':'Todos');
 if(source==='bases')return showLibrary();
 if(source)return openOriginalLibrary(source);
 if(action==='textSize'){
  $('textSize').click();
  syncLibrarySource(panel.id,panel.dataset.source);
  return
 }
 if(action==='folder'){
  const session=fileSession,previous=photoLot;
  panel.close();
  $('linkLot').dataset.fromLibrary='true';
  $('linkLot').addEventListener('close',()=>{
   delete $('linkLot').dataset.fromLibrary;
   if(fileSession!==session)return;
   if(previous!==photoLot)openOriginalLibrary('folder');
   else panel.showModal()
  },{once:true});
  openLinkLot();
  return
 }
 if(action==='open'){
  if(panel.id!=='patterns')openOriginalLibrary('all');
  $('load').click();return
 }
 panel.close();
 if(action==='file'){
  $('deskMore').open=true;
  $('deskMore').querySelector('summary').focus()
 }else $(action).click()
};
$('startLibraryTee').onclick=()=>{
 if(drag||params&&!safeSwitch())return;
 $('libraryPanel').close();
 startTee(currentPhoto)
};
function showLibrary(){
 const ready=!!params&&!pattern;
 $('libraryIntro').hidden=ready;
 $('libraryTee').hidden=!ready;
 if(!ready)return openLibraryPanel('libraryPanel','bases');
 $('libraryError').textContent='';$('baseList').replaceChildren();
 $('makeBase').disabled=legacy||!params;
 $('useDemo').disabled=catalog===demos;
 if(legacy)$('libraryError').textContent='El trazado anterior solo se puede guardar como edición.';
 const ranks=observation?ranking(observation):catalog.map((_,id)=>({id}));
 for(const {id} of ranks){
  const b=catalog[id],pieces=build(b,b.ops||{},legacy);
  const boxAll=box(pieces.flatMap(s=>points(s.nodes)));
  const row=document.createElement('div');row.className='choice';
  row.innerHTML='<svg aria-hidden="true" viewBox="'+[boxAll.x-25,boxAll.y-25,boxAll.w+50,boxAll.h+50].join(' ')+'">'+pieces.map(s=>'<path d="'+contour(s.nodes)+'" fill="var(--piece)" stroke="var(--edge)" stroke-width="6"/>').join('')+'</svg>';
  const info=document.createElement('span');info.textContent=b.name;
  const hint=document.createElement('div');hint.className='sub';
  hint.textContent=(b.ops?'Propia':'Ejemplo')+' · Amplitud '+b.fit+' · Hombro '+b.shoulder+(b.mm?' · mm':' · u');info.append(hint);row.append(info);
  const pin=document.createElement('button');pin.textContent=selected===id?'En uso':'Fijar';pin.disabled=selected===id;
  pin.onclick=()=>{$('base').value=String(id);changeBase();$('libraryPanel').close()};row.append(pin);
  $('baseList').append(row)
 }
 openLibraryPanel('libraryPanel','bases')
}
$('library').onclick=showLibrary;
$('dismiss').onclick=()=>$('libraryPanel').close();
$('useDemo').onclick=()=>replaceCatalog(demos);
$('makeBase').onclick=()=>{
 try{
  if(legacy||!params)return;
  const name=$('baseName').value.trim();
  const data=baseFile(name,params,ops,mm);
  nativeBase(data);
  download(JSON.stringify(data),'application/json',name.replace(/[^a-z0-9áéíóúüñ_-]/gi,'-')+'.json');
  $('libraryError').textContent='';$('libraryPanel').close()
 }catch(e){$('libraryError').textContent=e.message}
};
let baseLoad=0;
function finishBaseLoad(){
 baseLoad=0;
 $('chooseBases').disabled=false;
 $('basesProgress').textContent=''
}
$('libraryPanel').addEventListener('close',finishBaseLoad);
$('chooseBases').onclick=()=>$('importBases').click();
$('importBases').onchange=async e=>{
 const files=Array.from(e.target.files);e.target.value='';if(!files.length)return;
 const id=++requestId;
 baseLoad=id;
 $('chooseBases').disabled=true;
 $('libraryError').textContent='';
 $('basesProgress').textContent='Leyendo archivos…';
 try{
  if(files.length>30||files.reduce((n,f)=>n+f.size,0)>48*1024*1024)throw Error('Máximo 30 archivos y 48 MB por lote.');
  const input=[];
  for(const file of files){
   const data=JSON.parse(await file.text());
   input.push({data,label:file.name})
  }
  if(id===requestId&&baseLoad===id&&$('libraryPanel').open)replaceCatalog(nativeList(input))
 }catch(err){
  if(id===requestId&&baseLoad===id&&$('libraryPanel').open)$('libraryError').textContent='Se conservó el catálogo. '+(err instanceof SyntaxError?'El archivo no es una base válida.':err.message)
 }finally{if(baseLoad===id)finishBaseLoad()}
};

// En B las herramientas se activan. Guardar, restaurar, fijar y modificar
// siempre requieren una segunda acción desde el buscador.
const toolKeys={u:'seam',v:'point',i:'add',m:'move',h:'pan',d:'measure'};

function commandMatches(query){
 const list=[],home=$('editor').hidden;
 const needModel=!params&&'Primero abrí un molde o creá una remera.';
 const needPattern=!pattern&&'Abrí una base del catálogo o una copia DXF o ADS.';
 const needPhoto=!currentPhoto&&'Primero agregá una foto.';
 const needReference=needPhoto||pattern&&tool==='seam'&&mode!=='base'&&'Salí de Uniones para mostrar la foto.';
 const needTee=(!params||pattern)&&'Creá una remera ajustable para usar tus bases.';
 const original=activeOriginal();
 const focus=control=>{
  if(!$('simpleDesk').hidden&&!$('editor').classList.contains('viewOptions')&&
     (['deskB','sideToggle','treeToggle','snap'].includes(control.id)||$('modes').contains?.(control)))$('viewSettings').click();
  const folded=deskB&&($('editor').classList.contains('treeClosed')||$('editor').classList.contains('sideClosed'));
  revealPane(control);
  if($('homeExtras').contains?.(control))$('homeExtras').open=true;
  if(!$('simpleDesk').hidden){
   if($('patternDetails').contains?.(control))chooseDeskPage('pieces');
   if($('controls').contains?.(control)||control===$('reset'))chooseDeskPage('shape');
   if(['pinPattern','openAI'].some(id=>control===$(id))||!deskB&&$('tools').contains?.(control))switchDeskLayout(true)
  }
  if($('deskMore').contains(control))$('deskMore').open=true;
  if(folded)redesk(true);
  control.focus({focusVisible:true});control.scrollIntoView({block:'nearest'})
 };
 const locate=id=>Object.assign(()=>focus($(id)),{action:'Ir al control'});
 const panel=id=>()=>$(id).click();
 const referenceControl=id=>()=>{
  revealPane($('reference'));
  foldReference(false);
  if(inspectingPiece||inspectingSketch)switchReference(false);
  focus($(id))
 };
 const shortcuts={'Guardar proyecto':'Ctrl + S',Deshacer:'Ctrl + Z',Rehacer:'Ctrl + Y','Ver pieza':'F','Agregar foto':'Ctrl + V','Cambiar foto':'Ctrl + V','Buscar herramienta':'Ctrl + K'};
 const add=(name,route,aliases,run,reason,action,shortcut=shortcuts[name]||'')=>{
  list.push({name,route,aliases,run,reason,shortcut,action:action||run?.action||'Abrir'})
 };
 const photo=home?'photoStart':'deskPhoto';
 add('Biblioteca',home?'Inicio → Base':'Archivo','catálogo buscar bases prendas moldes favoritos',panel('catalogOpen'));
 add('Guardados y carpeta','Biblioteca','mis moldes originales limpiar',panel('myPatterns'));
 add('Calcar prenda','Referencia · Marcar','calco trazar contorno de foto curva',()=>{
  referenceControl('markPhoto')();
  if($('markTools').hidden)$('markPhoto').click();
  $('markShow').checked=true;
  $('markMode').value='trace';$('markMode').onchange();$('photoLayer').focus()
 },needReference);
 add('Superponer pieza','Referencia · Marcar','comparar silueta de la pieza sobre foto',referenceMarks.comparePiece,needModel||needReference);
 add('Abrir molde o edición','Archivo','archivo importar recuperar ADS DXF JSON',locate(home?'askFile':'fileOpen'));
 add(currentPhoto?'Cambiar foto':'Agregar foto',home?'Inicio':'Archivo','imagen referencia pegar captura cargar'+(needPhoto?' interpretar comparar con mi lote':''),locate(photo));
 add('Crear remera ajustable',home?'Inicio':'Archivo','nueva base entallada recta amplia',locate(home?'teeStart':'deskTee'));
 add('Visor ADS / DXF','Archivo','audaces abrir carpeta capas editar copia',panel(home?'cadOpen':'deskCad'));
 add(photoLot?'Carpeta de moldes':'Vincular carpeta de moldes','Biblioteca','vincular desvincular biblioteca lote ADS'+(currentPhoto&&!photoLot?' comparar con mi lote':''),openLinkLot);
 add('Ejemplos de remeras','Archivo','foto demostración',panel(home?'demoStart':'deskExamples'));
 add('Abrir principal','Archivo','estrella favorito',locate(home?'homeMain':'mainShortcut'),!primary&&'Marcá un original como principal en Biblioteca.');
 add('Bases de remera','Biblioteca','mis bases importar guardar cargar base propia',showLibrary);
 add('Cambiar base de remera','Documento','automática entallada recta amplia',locate('base'),needTee);
 if(!home)add('Volver al inicio','Hilván','cerrar mesa',locate('homeButton'));

 add('Buscar herramienta','Barra superior','buscador comandos',panel('commandOpen'));
 add('Ayuda','Barra superior','guía visual instrucciones',panel('guide'));
 add('Guardar proyecto','Barra superior','descargar JSON copia',locate('save'),needModel);
 add('Guardar original','Biblioteca','mis moldes base guardar',()=>{
  openOriginalLibrary('saved');focus($('saveOriginal'))
 },needPattern||pattern.fromFolder&&'El molde pertenece a la carpeta local.'||original&&'Ya está guardado en la biblioteca.');
 if(pocketDesk.supports(pattern))add('Agregar detalle · Bolsillo aplicado','Pieza','parche ubicar accesorio',()=>pocketDesk.open(),mode==='base'&&'Volvé a Edición.');
 add('Revisar molde','Barra superior','control medidas errores simetría detalles cruces tolerancia',panel('reviewOpen'),needModel);
 add('Exportar copia','Barra superior','audaces DXF SVG cm mm descargar',panel('openExports'),needModel||exportBusy&&'Esperá a que termine la exportación.');
 add('Ver prenda','Barra superior','visualizar confeccionada venta producto imagen IA Gemini Nano Banana ChatGPT prompt',panel('showProduct'),needModel&&needPhoto);
 add('Interpretar foto','Foto','chatgpt IA lectura consigna respuesta prenda',()=>{
  $('deskRead').click();photoOptionsOpen(true);$('photoClue').open=true;focus($('garment'))
 },needPhoto);
 add('Comparar con mi lote','Foto','buscar moldes similares carpeta ADS',()=>openLotPhoto(),needPhoto||!photoLot&&'Vinculá una carpeta de moldes.');
 add('Ampliar foto','Foto','zoom referencia imagen',referenceControl('photoExpand'),needReference,'Ir al control');
 add('Quitar foto','Foto','eliminar borrar referencia imagen',referenceControl('removePhoto'),needReference,'Ir al control');
 add('Modificar con IA','Pieza','retoque ficha JSON propuesta chatgpt',panel('openAI'),needModel||mode==='base'&&'Volvé a Edición o Propuesta para modificar la copia.');
 add('Medidas por pieza','Piezas','ancho alto comparar dimensiones diferencias',panel('compareMeasures'),needModel);
 add('Calibrar esta copia','Medir','escala referencia distancia real centímetros individual',locate('scaleAction'),needModel);
 add('Escala del lote ADS','Piezas · Datos del archivo','compartir calibración CADZ',panel('lotButton'),!pattern?.estimatedCm&&'Se necesita un ADS con escala estimada reconocida.');
 for(const [key,name,words] of [
  ['seam','Uniones','costuras comparar bordes recorridos A B'],
  ['point','Puntos','vértices curvas tiradores coordenadas espejo'],
  ['add','Insertar','agregar punto dividir tramo'],
  ['move','Mover','desplazar pieza'],
  ['measure','Medir','distancia regla'],
  ['pan','Vista','desplazar mesa encuadre']
 ]){
  const shortcut=Object.keys(toolKeys).find(k=>toolKeys[k]===key).toUpperCase();
  add(name,'Herramientas',words,()=>{
   const button=$('tools').querySelector('[data-tool="'+key+'"]');
   if(!deskB)return focus(button);
   button.click();stage.focus({preventScroll:true})
  },needModel,deskB?'Activar herramienta':'Ir al control',shortcut)
 }
 add('Imán','Herramientas','atracción snap',locate('snap'),needModel);
 add('Ver pieza','Zoom','acercar centrar encuadrar',locate('focusPiece'),needModel);
 add('Unidad de la mesa','Mesa','cm mm',()=>{$('compareMeasures').click();$('displayUnit').focus()},needModel);
 add('Todas las piezas','Zoom','encuadrar ajustar vista',locate('fit'),needModel);
 add('Deshacer','Documento','volver atrás',locate('undo'),needModel||!before.length&&'No hay cambios para deshacer.');
 add('Rehacer','Documento','repetir',locate('redo'),needModel||!after.length&&'No hay cambios para rehacer.');
 for(const [id,name,alias] of [
  ['less','Alejar','zoom'],['more','Acercar','zoom'],
  ['deskB',deskB?'Paneles juntos':'Paneles separados','disposición'],['textSize','Agrandar el texto','tamaño de letra']
 ])add(name,'Mesa',alias,locate(id),id!=='textSize'&&needModel);
 if(deskB){
  for(const [id,name] of [['treeToggle','Piezas'],['sideToggle','Inspector']])
   add(name,'Mesa',$(id).title,locate(id));
  if(mode!=='base'&&tool==='point'){
   for(const [id,name] of [['anchorIndex','Número de ancla'],['pickAnchor','Ir al ancla'],['pick-p','Ancla'],['pick-l','Tirador de entrada'],['pick-r','Tirador de salida'],['xy0','Coordenada X'],['xy1','Coordenada Y'],['kind',$('kind').textContent],['mirror','Espejo'],['goXY','Aplicar coordenadas']]){
    add(name,'Inspector','punto borde curva',locate(id),$(id).disabled&&'El ancla no tiene ese tirador.')
   }
  }
  if(mode!=='base'&&tool==='move')for(const [id,name] of [['moveBy0','Desplazar por distancia'],['moveBy1','Desplazamiento Y'],['applyMove','Mover pieza']])add(name,'Inspector','mover pieza coordenadas',()=>{
   $('moveBy').open=true;focus($(id))
  },false,'Ir al control')
 }
 [pattern?'Edición':'Propuesta','Superponer',pattern?'Original':'Base'].forEach((view,i)=>
  add(view,'Documento','comparar vistas',()=>focus($('modes').children[i]),needModel,'Ir al control')
 );
 add(original?.main?'Desmarcar principal':'Usar como molde preferido','Documento','estrella favorito hacer principal',locate('pinPattern'),needPattern||pattern.fromFolder&&'El molde pertenece a la carpeta local.');
 add('Lista de piezas','Piezas','seleccionar parte contorno árbol',()=>focus($('partsList').querySelector('button.active')||$('partsList').children[0]),deskB?needModel:needPattern,'Ir al control');
 add('Cambiar capa','Piezas','talle bloque',locate('editLayer'),needPattern||$('layerField').hidden&&'Esta copia tiene una única capa.');
 add('Restaurar original','Piezas','volver borrar retoques',locate('backOriginal'),needPattern);
 add('Restaurar ajustes','Ajustes de forma','reiniciar valores',locate('reset'),needModel||$('reset').disabled&&'No hay ajustes para restaurar.');

 // El perfil cambia con la prenda. Incluir ambos alcances aunque uno esté oculto.
 const shape=pattern?.shape,garment=shape?.garment;
 const body=shape?garmentControls(shape):Object.fromEntries(fields.map((key,i)=>[key,labels[i]]));
 if(shape?.linked&&!pattern.sleeve&&!dxfFit&&mm){
  add('Ajustar uniones','Revisar molde','costura puños recorridos largos',()=>focusReview('seamFit'))
 }
 if(deskB&&pattern){
  const jacket=jacketPilot.eligible();
  if(jacket||pattern.sleeve?.whole)add('Delantero · Alturas a mano','Recortes','manual cierre panel',panel('simpleCutManual'));
  if(jacket)add('Delantero · Buscar línea en foto','Recortes','detección frontal',panel('simpleCut'),needPhoto);
  if(sleeveCut.eligible()){
   add('Manga · Curva a mano','Recortes','manual axila puño',panel('simpleSleeve'));
   add('Manga · Marcar sobre foto','Recortes','detectar línea guía',panel('simpleSleevePhoto'),needPhoto)
  }
 }
 const sizes=pattern&&!shape.tee?pieceControls(selectedShape()):{};
 for(const controls of [body,sizes])for(const [key,name] of Object.entries(controls)){
  const single=controls===sizes;
  add(name,'Ajustes de forma · '+(single?'Pieza':'Prenda'),/^Largo($| del cuerpo| de vestido| del saco)/.test(name)?'ruedo alargar acortar':'',()=>{
   if(garment&&!!pattern.pieceMode!==single)$('shapeScope').click();
   const input=[...$('controls').querySelectorAll('input')].find(el=>el.dataset.adjustment===key);
   if(input)focus(input)
  },needModel,'Ir al control')
 }
 const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const term=plain(query),words=term.split(/\s+/);
 if(term)for(const name of [...labels,'Largo','Cintura','Tiro','Ancho de pierna','Alto de pretina']){
  if(Object.values(body).some(label=>label.startsWith(name))||!words.every(word=>plain(name).includes(word)))continue;
  add(name,'Ajustes de forma · Prenda','',null,needModel||'Esta prenda no dispone de ese ajuste.')
 }
 const chord=s=>plain(s).replace(/control|meta|cmd/g,'ctrl').replace(/[+\s]/g,'');
 const key=chord(term);
 const exact=list.filter(c=>c.shortcut&&(chord(c.shortcut)===key||key==='ctrlshiftz'&&c.name==='Rehacer'));
 if(exact.length)return exact;
 const matches=list.filter(c=>{
  const text=plain([c.name,c.route,c.aliases].join(' '));
  return words.every(w=>text.includes(w))
 });
 const priority=c=>c.reason?3:plain(c.name)===term?0:plain(c.name).includes(term)?1:2;
 return matches.sort((a,b)=>priority(a)-priority(b))
}
function renderCommands(){
 const results=$('commandResults');
 results.replaceChildren();
 for(const {name,route,reason,run,action,shortcut} of commandMatches($('commandQuery').value)){
  const button=document.createElement('button');
  for(const [tag,text] of [['strong',name],['small',route],['span',reason],['em',reason?'':action]]){
   if(!text)continue;
   const label=document.createElement(tag);label.textContent=text;button.append(label);

  }
  if(shortcut){
   const key=document.createElement('kbd');key.textContent=shortcut;button.append(key)
  }
  if(reason)button.setAttribute('aria-disabled','true');
  else button.onclick=()=>{
   $('commandDialog').close();
   if(photoFocus)setPhotoFocus(false);
   run()
  };
  results.append(button)
 }
 if(!results.children.length){
  const hint=document.createElement('p');
  hint.textContent='Sin resultados. Probá con costura, escala o foto.';results.append(hint)
 }
 results.scrollTop=0
}
$('commandQuery').oninput=renderCommands;
$('commandOpen').onclick=()=>{
 if(!photoAvailable())return;
 $('deskMore').open=false;
 $('commandQuery').value='';renderCommands();
 $('commandDialog').showModal();$('commandQuery').focus()
};
$('commandClose').onclick=()=>$('commandDialog').close();
$('commandDialog').onkeydown=e=>{
 e.stopPropagation();
 if(e.isComposing)return;
 const query=$('commandQuery'),buttons=[...$('commandResults').querySelectorAll('button')];
 if(e.key==='Enter'&&e.target===query){
  e.preventDefault();buttons[0]?.click();return
 }
 if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
 e.preventDefault();
 const next=buttons.indexOf(e.target)+(e.key==='ArrowDown'?1:-1);
 (e.target===query&&e.key==='ArrowUp'?buttons[buttons.length-1]||query:buttons[next]||query).focus()
};
window.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='k'&&photoAvailable()){
  e.preventDefault();$('commandOpen').click()
 }
});
