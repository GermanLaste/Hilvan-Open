// La ficha pertenece a una edición. No se incrusta en la base ni en los contornos.
const workshop=(()=>{
 const sessions=new WeakMap();
 function state(){
  if(!sessions.has(fileSession))sessions.set(fileSession,{records:[],ids:new Map(),next:0,invalid:false});
  return sessions.get(fileSession)
 }
 // Las copias de recorte cambian de sesión de archivo incluso al deshacer.
 function carry(previous){
  if(sessions.has(previous))sessions.set(fileSession,sessions.get(previous))
 }
 // Un detalle eliminado puede volver a usar el mismo nombre, incluso el mismo dibujo.
 // Sólo el historial de esta edición puede recuperar su identidad anterior.
 function retire(name){
  const s=state();
  s.ids.set(name,++s.next)
 }
 const snapshot=()=>[...state().ids];
 function resume(ids){state().ids=new Map(ids||[])}
 const slot=ref=>JSON.stringify([ref.pieza,ref.capa]);
 function reference(p,factor){
  const nodes=p.nodes.map(({p,l,r})=>[p,l,r]);
  return {pieza:p.name,rotulo:p.label||p.name,capa:p.layer||'',
   escalaMmPorUnidad:sharedAdsScale()?null:factor,
   huellaContorno:adsGeometryKey(JSON.stringify(nodes)),bordes:nodes.length}
 }
 function same(record,ref,factor){
  const old=record.ref;
  return record.id===(state().ids.get(ref.pieza)||0)&&old.pieza===ref.pieza&&old.capa===ref.capa&&
   old.rotulo===ref.rotulo&&old.bordes===ref.bordes&&old.huellaContorno===ref.huellaContorno&&
   old.escalaMmPorUnidad===ref.escalaMmPorUnidad&&record.factor===factor
 }
 function hasData({data}){
  return data.count||data.grain||data.notches||data.values.some(v=>v!==null)
 }
 function pieces(all){
  return all&&pattern?patternShapes(ops).filter(p=>p.closed):currentShapes()
 }
 function index(parts,factor){
  const result=new Map();
  for(const p of parts){
   const ref=reference(p,factor),key=slot(ref);
   result.set(key,result.has(key)?null:ref)
  }
  return result
 }
 function rows(parts,factor){
  const s=state(),refs=index(parts,factor);
  // Descartar únicamente borradores vacíos al volver a abrir la ficha.
  s.records=s.records.filter(hasData);
  return parts.map(p=>{
   const ref=refs.get(JSON.stringify([p.name,p.layer||'']));
   const data={count:'',grain:'',notches:'',values:Array(p.nodes.length).fill(null)};
   if(!ref)return {p,data,prior:null};
   const current=s.records.find(item=>same(item,ref,factor));
   const old=s.records.findLast(item=>item!==current&&item.ref.pieza===p.name&&item.ref.capa===ref.capa);
   const prior=old?copy(old.data):null;
   if(current)return {p,data:current.data,prior};
   s.records.push({ref,data,factor,id:s.ids.get(p.name)||0});
   return {p,data,prior}
  })
 }
 function summary(all=false){
  const s=state(),parts=pieces(all);
  if(!s.records.length)return {missing:parts.length,edges:parts.reduce((n,p)=>n+p.nodes.length,0),total:parts.length,invalid:s.invalid};
  const factor=dxfScale(),refs=index(parts,factor);
  let missing=0,edges=0;
  for(const p of parts){
   const ref=refs.get(JSON.stringify([p.name,p.layer||'']));
   const data=ref&&s.records.find(item=>same(item,ref,factor))?.data;
   const gaps=data?data.values.filter(v=>v===null).length:p.nodes.length;
   if(gaps||!data?.count||!data.grain||!data.notches)missing++;
   edges+=gaps
  }
  return {missing,edges,total:parts.length,invalid:s.invalid}
 }
 function encode({ref,data}){
  const margenesMm={};
  data.values.forEach((v,i)=>{if(v!==null)margenesMm[i+1]=v});
  return {...ref,cantidadCorte:data.count?Number(data.count):null,hilo:data.grain,piquetes:data.notches,margenesMm}
 }
 function attach(project){
  const records=sessions.get(fileSession)?.records.filter(hasData);
  if(!records?.length)return project;
  const factor=dxfScale(),refs=index(pieces(true),factor);
  const taller={version:1,piezas:[]},porRevisar=[];
  for(const item of records){
   const ref=refs.get(slot(item.ref));
   // La escala compartida de ADS nunca viaja como calibración de la copia.
   const active=ref&&ref.escalaMmPorUnidad!==null&&same(item,ref,factor);
   (active?taller.piezas:porRevisar).push(encode(item))
  }
  if(porRevisar.length)taller.porRevisar=porRevisar;
  return {...project,taller}
 }
 // Leer sólo campos conocidos. Validar el bloque completo antes de publicarlo.
 const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const text=(v,n)=>typeof v==='string'&&v.length<=n;
 function check(ok){if(!ok)throw Error('Ficha de taller incompatible.')}
 function decode(block){
  check(object(block)&&block.version===1&&Array.isArray(block.piezas));
  const {piezas,porRevisar=[]}=block;
  check(Array.isArray(porRevisar)&&piezas.length+porRevisar.length<=4096);
  const used=new Set(),records=[];
  let total=0;
  for(const list of [piezas,porRevisar])for(const row of list){
   check(object(row));
   const {pieza,rotulo,capa,escalaMmPorUnidad:factor,huellaContorno,bordes,
    cantidadCorte:count=null,hilo='',piquetes='',margenesMm={}}=row;
   const active=list===piezas;
   check(text(pieza,256)&&pieza&&text(rotulo,256)&&text(capa,1024));
   check(validScale(factor)||(!active&&factor===null));
   check(text(huellaContorno,24)&&/^[0-9a-f]{24}$/.test(huellaContorno));
   check(Number.isInteger(bordes)&&bordes>=3&&bordes<=maxEditPart+2000);
   total+=bordes;
   check(total<=1000000);
   check(count===null||Number.isInteger(count)&&count>0&&count<=99999);
   check(text(hilo,120)&&text(piquetes,180)&&object(margenesMm));
   const ref={pieza,rotulo,capa,escalaMmPorUnidad:factor,huellaContorno,bordes};
   if(active){check(!used.has(slot(ref)));used.add(slot(ref))}
   const values=Array(bordes).fill(null);
   for(const [key,v] of Object.entries(margenesMm)){
    check(/^[1-9]\d*$/.test(key)&&Number(key)<=bordes&&Number.isFinite(v)&&v>=0);
    values[Number(key)-1]=v
   }
   const data={count:count===null?'':String(count),grain:hilo.trim(),notches:piquetes.trim(),values};
   records.push({ref,data,factor,id:active?0:-1})
  }
  return records
 }
 // También comprobar la salida, sin repetir esta validación en cada repintado.
 function valid(project){
  try{
   if(project.taller!==undefined)decode(project.taller);
   return true
  }catch{return false}
 }
 function restore(project){
  sessions.delete(fileSession);
  if(project?.taller===undefined)return true;
  const s=state();
  try{
   const records=decode(project.taller);
   const factor=dxfScale(),refs=index(pieces(true),factor);
   for(const record of records){
    const ref=refs.get(slot(record.ref));
    // Una entrada dudosa al abrir no se activa al modificar luego el dibujo.
    if(!ref||!same(record,ref,factor))record.id=-1
   }
   s.records=records;
   return true
  }catch{
   s.invalid=true;
   return false
  }
 }
 return {rows,summary,attach,valid,restore,carry,retire,snapshot,resume}
})();
