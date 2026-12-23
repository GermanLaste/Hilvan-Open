// Solo se corrige la consulta local. Conservar el JSON recibido para poder
// volver a leerlo y para distinguir evidencias explícitas de inferencias.
const visualFacts=(()=>{
 let draft=null;
 function reset(){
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
 $('factBack').onchange=()=>{draft.back=$('factBack').value;changed()};
 $('factSleeve').onchange=()=>{
  draft.sleeve=$('factSleeve').value;
  const menu=$('readingType'),long='Remera de manga larga';
  if($('garment').value===autoTarget&&[teeTarget,long].includes(menu.value)&&['larga','corta'].includes(draft.sleeve)){
   menu.value=menu.dataset.manual=draft.sleeve==='larga'?long:teeTarget;
   draft.key=JSON.stringify([menu.value,$('answer').value])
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
  for(const tag of traitNames(family)){
   const row=document.createElement('label'),input=document.createElement('input');
   input.type='checkbox';input.value=tag;input.checked=draft.tags.has(tag);
   row.append(input,tag);list.append(row);boxes.set(tag,input);
   input.onchange=()=>{
    if(input.checked){
     for(const group of [...incompatibleTraits,['Bolsillo','Bolsillo canguro']]){
      if(!group.includes(tag))continue;
      for(const other of group)if(other!==tag&&boxes.has(other)){
       boxes.get(other).checked=false;draft.tags.delete(other)
      }
     }
     draft.tags.set(tag,{name:tag,origin:'corrección local'})
    }else draft.tags.delete(tag);
    changed()
   }
  }
 }
 function read(label,obj,changedRegion,elements){
  const family=garmentLotFamily(label),data=changedRegion?{}:obj;
  const key=JSON.stringify([label,$('answer').value]);
  if(draft?.key!==key){
   const evidence=visibleEvidence(family,data);
   const tags=new Map(evidence.map(t=>[t.name,t]));
   if(!changedRegion)for(const e of elements){
    const name=e.tipo==='recorte'?'Recorte':'Bolsillo';
    if(e.estado==='visible'&&!tags.has(name)&&traitNames(family).includes(name))
     tags.set(name,{name,origin:'elemento visible'})
   }
   const sleeve=readSleeve(data.manga);
   const hidden=/ESPALDA (?:NO |OCULT|TAPAD|DUDOS|INCIERT)|NO SE (?:VE|DISTINGUE) (?:LA )?ESPALDA/.test(lotPlain([data.rasgos,data.dudas].join(' ')));
   draft={key,tags,sleeve:lotUpper(family)&&Object.hasOwn(sleeveTypes,sleeve)?sleeve:'',
    back:!hidden&&data.espalda==='visible'?'visible':''};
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
  $('observedFacts').textContent=[
   [arm&&(sleeve==='sin'?'Sin mangas':'Manga '+arm),...tags.keys()].filter(Boolean).join(' · '),
   'Espalda '+(back||'desconocida'),
   pending.length?'Sin confirmar · '+pending.join(', '):''
  ].filter(Boolean).join('\n');
  const adjusted={...data,manga:sleeve};
  if(sleeve!==readSleeve(data.manga))adjusted.ajustes={ruedoMedio:data.ajustes?.ruedoMedio};
  const query=visualQuery(label,adjusted,[...tags.values()]);
  if(query&&!changedRegion&&data.visible===true){
   const design=photoDesign.read(data);
   if(design&&!(sleeve==='sin'&&design.zone==='MANGA'))query.design=design
  }
  if(query&&!changedRegion&&elements.length){
   query.elements=elements.filter(e=>e.estado!=='visible'||tags.has(e.tipo==='recorte'?'Recorte':'Bolsillo'))
  }
  return query
 }
 return {read,reset}
})();
