// Comparación local de anotaciones independientes. No lee fotos ni proyectos.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const ids=Array.from({length:100},(_,i)=>'F'+String(i+1).padStart(3,'0'))

function plantillas(){
 return {
  modelista:ids.map(id=>({id,autorizada:false,prenda:null,bases:null,detalles:null})),
  mesa:ids.map(id=>({id,prenda:null,bases:null,detalles:null,editable:null,segundos:null,correcciones:null}))
 }
}

function indice(filas,referencia){
 assert(Array.isArray(filas)&&filas.length===100,'Se requieren exactamente 100 casos por archivo.')
 const casos=new Map()
 const texto=s=>typeof s==='string'&&s.length<=80&&s.trim()===s&&s.length
 for(const item of filas){
  const id=item?.id
  assert(ids.includes(id)&&!casos.has(id),'Usá cada código F001 a F100 una sola vez.')
  if(referencia)assert(item.autorizada===true,id+' requiere autorización.')
  assert(texto(item.prenda)||item.prenda===null,id+' · Revisá prenda.')
  for(const k of ['bases','detalles']){
   const lista=item[k]
   assert(Array.isArray(lista)&&lista.every(texto)&&new Set(lista).size===lista.length,
    id+' · Revisá '+k+'. Usá una lista sin repeticiones.')
  }
  if(!referencia){
   assert(item.bases.length<=3,id+' · Anotá solo las primeras tres opciones.')
   assert(item.correcciones==null||Number.isSafeInteger(item.correcciones)&&item.correcciones>=0,
    id+' · Registrá las correcciones como entero no negativo o null.')
   assert(typeof item.editable==='boolean'&&(item.editable?
    Number.isFinite(item.segundos)&&item.segundos>0:item.segundos===null),
   id+' · Registrá el tiempo en segundos o dejalo en null si no se obtuvo una copia.')
  }
  casos.set(id,item)
 }
 return casos
}

function resumen(pares){
 const tasa=(aciertos,total)=>({aciertos,total,porcentaje:total?+(100*aciertos/total).toFixed(2):null})
 const prendas=pares.filter(({ref})=>ref.prenda!==null)
 const conBase=pares.filter(({ref})=>ref.bases.length)
 const sinBase=pares.filter(({ref})=>!ref.bases.length)
 const sumar=fn=>pares.reduce((n,p)=>n+fn(p),0)
 const comunes=sumar(({ref,mesa})=>ref.detalles.filter(d=>mesa.detalles.includes(d)).length)
 const anotados=pares.filter(p=>p.mesa.correcciones!=null)
 const correcciones=anotados.reduce((n,p)=>n+p.mesa.correcciones,0)
 const tiempos=pares.filter(p=>p.mesa.editable).map(p=>p.mesa.segundos).sort((a,b)=>a-b)
 const n=tiempos.length
 return {
  casos:pares.length,
  prenda:tasa(prendas.filter(p=>p.ref.prenda===p.mesa.prenda).length,prendas.length),
  ambiguasSinClasificar:tasa(pares.filter(p=>p.ref.prenda===null&&p.mesa.prenda===null).length,pares.length-prendas.length),
  primeraBase:tasa(conBase.filter(p=>p.ref.bases.includes(p.mesa.bases[0])).length,conBase.length),
  baseEntreTres:tasa(conBase.filter(p=>p.mesa.bases.some(b=>p.ref.bases.includes(b))).length,conBase.length),
  sinBaseSinPropuesta:tasa(sinBase.filter(p=>!p.mesa.bases.length).length,sinBase.length),
  detallesVisibles:tasa(comunes,sumar(p=>p.ref.detalles.length)),
  precisionDetalles:tasa(comunes,sumar(p=>p.mesa.detalles.length)),
  detallesSinRespaldo:sumar(p=>p.mesa.detalles.length)-comunes,
  correcciones:{casos:anotados.length,total:anotados.length?correcciones:null,
   promedio:anotados.length?+(correcciones/anotados.length).toFixed(2):null},
  copiaEditable:tasa(n,pares.length),
  medianaSegundos:n?(tiempos[Math.floor((n-1)/2)]+tiempos[Math.floor(n/2)])/2:null,
  p90Segundos:tiempos[Math.ceil(n*.9)-1]??null
 }
}

function comparar(modelista,mesa){
 const esperado=indice(modelista,true),obtenido=indice(mesa,false)
 const pares=ids.map(id=>({ref:esperado.get(id),mesa:obtenido.get(id)}))
 const prendas=new Set(pares.map(p=>p.ref.prenda))
 return {total:resumen(pares),porPrenda:Array.from(prendas,prenda=>({
  categoria:prenda,...resumen(pares.filter(p=>p.ref.prenda===prenda))
 }))}
}

if(require.main===module){
 const [a,b]=process.argv.slice(2)
 try{
  if(a==='--plantillas'&&b){
   for(const [nombre,filas] of Object.entries(plantillas())){
    fs.writeFileSync(path.join(b,nombre+'.json'),JSON.stringify(filas,null,2)+'\n',{flag:'wx'})
   }
  }else if(a&&b){
   const leer=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''))
   console.log(JSON.stringify(comparar(leer(a),leer(b)),null,2))
  }else throw Error('Usá --plantillas CARPETA o modelista.json mesa.json.')
 }catch(e){
  console.error(e instanceof SyntaxError?'Revisá la sintaxis de los JSON.':e.message)
  process.exitCode=1
 }
}
module.exports={comparar,plantillas}
