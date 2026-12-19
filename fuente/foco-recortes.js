// Sólo proyectar sobre una pieza cuya forma coincide con la del cálculo.
// Las coordenadas de la vista previa no se agregan a las operaciones.
const cutGuide=(()=>{
 let active=null;
 function clear(task){
  if(!active||task&&active.task!==task)return;
  active=null;stage.querySelector('.cutOverlay')?.remove()
 }
 function show(task,runs){
  clear();
  if(!deskB||!$('reviewDialog').open||mode==='base')return;
  const paths=[];
  for(const {part,coords,start} of runs){
   const current=scene.find(p=>p.name===part.name);
   if(!current)return;
   const nodes=current.nodes.filter((n,i,ns)=>!i||n.edge!==ns[i-1].edge);
   const offset=minus(nodes[0].p,part.nodes[0].p);
   if(nodes.length!==part.nodes.length||nodes.some((n,i)=>dist(n.p,plus(part.nodes[i].p,offset))*mm>.001))return;
   paths.push({points:coords.map(p=>plus(p,offset)),start})
  }
  active={task,paths,pattern,revision:materialRevision};redesk(true)
 }
 function overlay(u){
  if(!active||active.pattern!==pattern||active.revision!==materialRevision||!$(active.task).open)return '';
  let out='<g class="cutOverlay" pointer-events="none" aria-hidden="true">';
  for(const {points,start} of active.paths){
   const path='M '+points[0].join(' ')+(points.length===4?' C ':' L ')+points.slice(1).map(p=>p.join(' ')).join(' ');
   out+='<path d="'+path+'" fill="none" stroke="var(--panel)" stroke-width="'+5/u+'"/>'+
    '<path d="'+path+'" fill="none" stroke="var(--accent)" stroke-width="'+2.5/u+'" stroke-dasharray="'+6/u+' '+3/u+'"/>';
   for(const [i,[x,y]] of [points[0],points.at(-1)].entries()){
    const ty=y+(i?15:-15)/u;
    out+='<circle cx="'+x+'" cy="'+y+'" r="'+3.5/u+'" fill="var(--accent)" stroke="var(--panel)" stroke-width="'+1/u+'"/>'+
     '<circle cx="'+x+'" cy="'+ty+'" r="'+9/u+'" fill="var(--primary)"/>'+
     '<text x="'+x+'" y="'+(ty+4/u)+'" font-size="'+11/u+'" font-weight="700" text-anchor="middle" fill="var(--on-primary)">'+(start+i)+'</text>'
   }
  }
  return out+'</g>'
 }
 return {clear,show,overlay}
})();
// Al navegar con teclado, devolver el foco a una acción visible cuando
// la opción anterior desaparece. El ratón mantiene su recorrido habitual.
;(()=>{
 const dialog=$('reviewDialog');
 function focus(id){
  const el=$(id);
  if(!el||el.disabled||!el.getClientRects().length)return;
  el.focus({preventScroll:true});
  el.scrollIntoView({block:'center'})
 }
 const fields={
  jacketLeft:'jacketPreview',jacketRight:'jacketPreview',
  sleeveStart:'sleevePreview',sleeveEnd:'sleevePreview',
  sleeveDepthA:'sleevePreview',sleeveDepthB:'sleevePreview'
 };
 dialog.addEventListener('keydown',event=>{
  if(event.key!=='Enter'||event.isComposing||event.repeat||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
  const action=fields[event.target.id];
  if(!action)return;
  event.preventDefault();
  $(action).click()
 });
 for(const [button,field] of [['simpleCut','jacketLeft'],['simpleCutManual','jacketLeft'],['simpleSleeve','sleeveSide'],['simpleSleevePhoto','sleevePhotoX']]){
  $(button).addEventListener('click',event=>{
   if(deskB&&button==='simpleCut'&&currentPhoto&&dialog.open&&!pattern.sleeve?.whole){
    focus($('jacketChoice').hidden?'jacketResult':'jacketConfirm');return
   }
   if(!event.detail&&dialog.open)focus(button==='simpleCut'&&$('jacketLevels').hidden?'jacketCut':field)
  })
 }
 dialog.addEventListener('click',event=>{
  const id=event.target.id;
  if(!dialog.open){
   if((deskB||!event.detail)&&['sleeveApply','jacketOpen','jacketApply'].includes(id))focus('preview');
   return
  }
  if(id==='jacketManual')return focus('jacketLeft');
  if(id==='jacketPrint'||id==='jacketUnsure')return focus('jacketResult');
  if(event.detail&&(!deskB||id!=='sleevePanel'))return;
  if(['jacketPreview','jacketDemo','jacketDetect','jacketSkip'].includes(id)){
   if(!$('jacketChoice').hidden)return focus('jacketConfirm');
   if(!$('jacketOpen').hidden)return focus('jacketOpen');
   if(!$('jacketApply').hidden)return focus('jacketApply');
   return focus('jacketResult')
  }
  if(['sleevePreview','sleeveAlternative','sleeveUseGuide'].includes(id)){
   if($('sleeveComparison').hidden)return focus('sleeveStatus');
   return focus($('sleeveAlternative').hidden?'sleevePanel':'sleeveAlternative')
  }
  if(id==='sleevePanel')focus($('sleeveApply').hidden?'sleeveStatus':'sleeveApply');
  if(id==='sleeveUnsure'||id==='sleevePrint'||id==='sleeveKeep')focus('sleevePreview');
  if(id==='sleeveAddPoint')focus($('sleeveScan').disabled?'sleevePhotoX':'sleeveScan')
 })
})();
