// Solo se corrige la consulta local. Conservar el JSON recibido para poder
// volver a leerlo y para distinguir evidencias explícitas de inferencias.
const visualFacts=(()=>{
 const drafts=new Map();
 const conflicts=[['Manga montada','Raglán'],...incompatibleTraits,['Bolsillo','Bolsillo canguro']];
 const sleeveTraits=['Manga montada','Raglán','Manga amplia','Manga tres cuartos','Puño'];
 let draft=null,answer='';
 function reset(){
  drafts.clear();answer='';
  draft=null;
  delete $('readingType').dataset.manual;
  $('correctFacts').open=false;
  $('preferWorkshop').checked=false
 }
 function changed(){
  $('visualBase').value='';
  review()
 }
 $('resetFacts').onclick=()=>{
  reset();
  if($('garment').value===autoTarget)$('readingType').value='';
  changed()
 };
 $('preferWorkshop').onchange=changed;
 $('factBack').onchange=()=>{draft.back=$('factBack').value;draft.changedBack=true;changed()};
 $('factSleeve').onchange=()=>{
  draft.sleeve=$('factSleeve').value;draft.changedSleeve=true;
  if(draft.sleeve==='sin'){
   for(const tag of sleeveTraits)draft.tags.delete(tag);
   render(garmentLotFamily(draft.label))
  }
  const menu=$('readingType'),long='Remera de manga larga';
  if($('garment').value===autoTarget&&[teeTarget,long].includes(menu.value)&&['larga','corta'].includes(draft.sleeve)){
   menu.value=menu.dataset.manual=draft.sleeve==='larga'?long:teeTarget;
   drafts.delete(draft.label);
   draft.label=menu.value;
   drafts.set(menu.value,draft)
  }
  changed()
 };
 function render(family){
  const list=$('factList');
  list.replaceChildren();
  $('observedArm').hidden=!lotUpper(family);
  $('factSleeve').value=draft.sleeve;
  $('factBack').value=draft.back;
  const boxes=new Map();
  const extra=reviewTraits(family);
  for(const tag of [...traitNames(family),...extra]){
   if(tag===extra[0]){
    const heading=document.createElement('strong');
    heading.textContent='Para revisar · sin efecto en la búsqueda';list.append(heading)
   }
   const row=document.createElement('label'),input=document.createElement('input');
   input.type='checkbox';input.value=tag;input.checked=draft.tags.has(tag);
   row.append(input,tag);list.append(row);boxes.set(tag,input);
   input.onchange=()=>{
    if(input.checked){
     for(const group of conflicts){
      if(!group.includes(tag))continue;
      for(const other of group)if(other!==tag&&boxes.has(other)){
       boxes.get(other).checked=false;draft.tags.delete(other)
      }
     }
     draft.tags.set(tag,{name:tag,origin:'corrección local'})
    }else draft.tags.delete(tag);
    if(draft.label==='Remera raglán'&&!draft.tags.has('Raglán')&&$('garment').value===autoTarget){
     const nextLabel=({larga:'Remera de manga larga',corta:teeTarget,sin:'Musculosa / top'})[draft.sleeve];
     if(nextLabel){
      const menu=$('readingType');
      drafts.delete(draft.label);draft.label=menu.value=menu.dataset.manual=nextLabel;
      drafts.set(nextLabel,draft)
     }
    }
    changed()
   }
  }
 }
 function read(label,obj,changedRegion,elements,panels){
  const family=garmentLotFamily(label),data=changedRegion?{}:obj;
  if(answer!==$('answer').value){
   answer=$('answer').value;drafts.clear();draft=null
  }
  if(!drafts.has(label)){
   const evidence=visibleEvidence(family,data,[...traitNames(family),...reviewTraits(family)]);
   const tags=new Map(evidence.map(t=>[t.name,t]));
   if(!changedRegion&&panels.length&&!tags.has('Recorte')&&traitNames(family).includes('Recorte'))
    tags.set('Recorte',{name:'Recorte',origin:'descripción',panelOnly:true});
   if(!changedRegion)for(const e of elements){
    const name=e.tipo==='recorte'?'Recorte':'Bolsillo';
    if(e.estado==='visible'&&!tags.has(name)&&traitNames(family).includes(name))
     tags.set(name,{name,origin:'elemento visible'})
   }
   const sleeve=readSleeve(data.manga);
   const hidden=/ESPALDA (?:NO |OCULT|TAPAD|DUDOS|INCIERT)|NO SE (?:VE|DISTINGUE) (?:LA )?ESPALDA/.test(lotPlain([data.rasgos,data.dudas].join(' ')));
   drafts.set(label,{label,tags,original:[...tags.keys()],sleeve:lotUpper(family)&&Object.hasOwn(sleeveTypes,sleeve)?sleeve:'',
    back:!hidden&&data.espalda==='visible'?'visible':''})
  }
  if(draft!==drafts.get(label)){
   draft=drafts.get(label);
   render(family)
  }
  $('photoFacts').hidden=false;
  const {tags,sleeve,back}=draft;
  const arm=({corta:'corta',larga:'larga',sin:'sin mangas'})[sleeve];
  const pending=[];
  if(lotUpper(family)){
   if(!arm)pending.push('manga');
   if(![...tags.keys()].some(t=>/Cuello|Escote|Capucha/.test(t)))pending.push('cuello')
  }
  if(!tags.has('Bolsillo')&&!tags.has('Bolsillo canguro'))pending.push('bolsillos');
  if(!tags.has('Recorte')&&!tags.has('Panel lateral'))pending.push('recortes');
  const observed=[],probable=[],corrected=[],removed=draft.original.filter(t=>!tags.has(t));
  if(lotUpper(family)&&(arm||draft.changedSleeve))
   (draft.changedSleeve?corrected:observed).push(sleeve==='sin'?'Sin mangas':'Manga '+(arm||'desconocida'));
  if(back||draft.changedBack)(draft.changedBack?corrected:observed).push('Espalda '+(back||'desconocida'));
  for(const {name,origin} of tags.values()){
   (origin==='corrección local'?corrected:origin==='descripción'?probable:observed).push(name)
  }
  const line=(name,items)=>items.length?name+' · '+items.join(', '):'';
  $('observedFacts').textContent=[
   line('Observado en la lectura',observed),line('Probable por descripción',probable),
   line('Corregido por vos',corrected),line('Retirado por vos',removed),
   !back&&!draft.changedBack?'Espalda desconocida':'',
   pending.length?'Sin confirmar · '+pending.join(', '):''
  ].filter(Boolean).join('\n');
  const clash=conflicts.find(group=>group.filter(tag=>tags.has(tag)).length>1);
  const impossible=sleeve==='sin'?sleeveTraits.filter(tag=>tags.has(tag)):[];
  if(clash||impossible.length){
   $('correctFacts').open=true;
   const choices=clash?clash.filter(tag=>tags.has(tag)):['Sin mangas',...impossible];
   throw Error('Hay datos incompatibles. Corregí lo visible antes de comparar · '+choices.join(' y ')+'.')
  }
  const adjusted={...data,manga:sleeve};
  if(sleeve!==readSleeve(data.manga))adjusted.ajustes={ruedoMedio:data.ajustes?.ruedoMedio};
  const allowed=traitNames(family);
  const query=visualQuery(label,adjusted,[...tags.values()].filter(t=>!t.panelOnly&&allowed.includes(t.name)));
  if(query)Object.defineProperty(query,'removed',{value:removed});
  if(query&&!changedRegion&&data.visible===true){
   const design=photoDesign.read(data);
   if(design){
    if(removed.includes('Recorte')||removed.includes('Canesú'))design.divide=design.cut=design.vertical=false;
    if(removed.includes('Manga amplia')||sleeve==='sin')design.volume=false;
    if(sleeve==='sin')design.sleeve=false;
    if(removed.includes('Ruedo con vuelo'))design.flare=false;
    const hidden=design.zone==='MANGA'&&sleeve==='sin'||design.zone==='ESPALDA'&&!back;
    if(!hidden&&(design.front||design.sleeve||design.cut||design.volume||design.divide||design.flare||design.pleat))
     query.design=design
   }
   if(panels.length)query.panels=panels.filter(t=>!removed.includes('Recorte')&&
    (t.part!=='espalda'||back==='visible')&&(t.part!=='manga'||sleeve!=='sin'))
  }
  if(query&&!changedRegion&&elements.length){
   query.elements=elements.filter(e=>{
    const tag=e.tipo==='recorte'?'Recorte':'Bolsillo';
    return !removed.includes(tag)&&(e.zona!=='manga'||sleeve!=='sin')&&(e.estado!=='visible'||tags.has(tag))
   })
  }
  return query
 }
 return {read,reset}
})();
