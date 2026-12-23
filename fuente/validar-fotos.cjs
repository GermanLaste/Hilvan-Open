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

function pendientes(item,referencia){
 const texto=s=>typeof s==='string'&&s.length<=80&&s.trim()===s&&s.length
 const faltas=[]
 if(referencia&&item.autorizada!==true)faltas.push('Se requiere autorización.')
 if(!texto(item.prenda)&&item.prenda!==null)faltas.push('Revisá prenda.')
 for(const k of ['bases','detalles']){
  const lista=item[k]
  if(!Array.isArray(lista)||!lista.every(texto)||new Set(lista).size!==lista.length)
   faltas.push('Revisá '+k+'. Usá una lista sin repeticiones.')
 }
 if(!referencia){
  if(Array.isArray(item.bases)&&item.bases.length>3)faltas.push('Anotá solo las primeras tres opciones.')
  if(item.correcciones!=null&&(!Number.isSafeInteger(item.correcciones)||item.correcciones<0))
   faltas.push('Registrá las correcciones como entero no negativo o null.')
  if(typeof item.editable!=='boolean')faltas.push('Indicá si la copia quedó editable.')
  else if(item.editable?!(Number.isFinite(item.segundos)&&item.segundos>0):item.segundos!==null)
   faltas.push('Registrá el tiempo en segundos o dejalo en null si no se obtuvo una copia.')
 }
 return faltas
}

// Cada persona puede verificar su propia planilla sin acceder a la otra.
// Nunca incluir nombres, anotaciones, bases ni datos de registros desconocidos.
function avance(rol,filas){
 assert(rol==='modelista'||rol==='mesa','Elegí modelista o mesa.')
 assert(Array.isArray(filas),'Se esperaba una lista de casos.')
 const casos=new Map(),fueraDeLista=[]
 for(const [i,item] of filas.entries()){
  if(!ids.includes(item?.id)){fueraDeLista.push(i+1);continue}
  casos.set(item.id,casos.has(item.id)?null:item)
 }
 const revisar=[]
 for(const id of ids){
  const item=casos.get(id)
  const motivos=item===undefined?['Falta el registro.']:item===null?['Código repetido.']:pendientes(item,rol==='modelista')
  if(motivos.length)revisar.push({id,motivos})
 }
 return {rol,total:ids.length,completos:ids.length-revisar.length,
  listaCompleta:!revisar.length&&!fueraDeLista.length,fueraDeLista,revisar}
}

function indice(filas,referencia){
 assert(Array.isArray(filas)&&filas.length===100,'Se requieren exactamente 100 casos por archivo.')
 const casos=new Map()
 for(const item of filas){
  const id=item?.id
  assert(ids.includes(id)&&!casos.has(id),'Usá cada código F001 a F100 una sola vez.')
  const [problema]=pendientes(item,referencia)
  if(problema)throw Error(id+' · '+problema)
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

function compararVersiones(pares){
 const completas=pares.filter(p=>p.inicial.editable&&p.mesa.editable)
 const diferencias=completas.map(p=>p.inicial.segundos-p.mesa.segundos).sort((a,b)=>a-b)
 const n=diferencias.length
 const anterior=completas.reduce((sum,p)=>sum+p.inicial.segundos,0)
 const ahorro=diferencias.reduce((sum,t)=>sum+t,0)
 const dosDecimales=t=>+t.toFixed(2)
 const cambio=(casos,cumple)=>{
  let mejoran=0,empeoran=0
  for(const {ref,inicial,mesa} of casos){
   const antes=cumple(ref,inicial),ahora=cumple(ref,mesa)
   if(antes&&!ahora)empeoran++
   if(!antes&&ahora)mejoran++
  }
  return {casos:casos.length,mejoran,empeoran,iguales:casos.length-mejoran-empeoran}
 }
 const conBase=pares.filter(p=>p.ref.bases.length)
 const referencias=pares.filter(p=>p.ref.prenda!==null)
 const anotadas=pares.filter(p=>p.inicial.correcciones!=null&&p.mesa.correcciones!=null)
 const ajustes=anotadas.map(p=>p.inicial.correcciones-p.mesa.correcciones)
 const detalles={recuperados:0,perdidos:0,sinRespaldoNuevos:0,sinRespaldoRetirados:0}
 for(const {ref,inicial,mesa} of pares){
  const visibles=new Set(ref.detalles),previos=new Set(inicial.detalles),actuales=new Set(mesa.detalles)
  for(const d of actuales)if(!previos.has(d))detalles[visibles.has(d)?'recuperados':'sinRespaldoNuevos']++
  for(const d of previos)if(!actuales.has(d))detalles[visibles.has(d)?'perdidos':'sinRespaldoRetirados']++
 }
 return {
  prenda:cambio(referencias,(ref,fila)=>ref.prenda===fila.prenda),
  ambiguasSinClasificar:cambio(pares.filter(p=>p.ref.prenda===null),(_,fila)=>fila.prenda===null),
  sinBaseSinPropuesta:cambio(pares.filter(p=>!p.ref.bases.length),(_,fila)=>!fila.bases.length),
  detalles,
  correcciones:{casos:ajustes.length,excluidos:pares.length-ajustes.length,
   menos:ajustes.filter(n=>n>0).length,mas:ajustes.filter(n=>n<0).length,
   iguales:ajustes.filter(n=>n===0).length,ahorradas:ajustes.length?ajustes.reduce((a,b)=>a+b,0):null},
  primeraBase:cambio(conBase,(ref,fila)=>ref.bases.includes(fila.bases[0])),
  baseEntreTres:cambio(conBase,(ref,fila)=>fila.bases.some(b=>ref.bases.includes(b))),
  copiaEditable:cambio(pares,(_,fila)=>fila.editable),
  tiempo:{casos:n,excluidos:pares.length-n,
   segundosAhorrados:n?dosDecimales(ahorro):null,
   porcentajeAhorrado:n?dosDecimales(100*ahorro/anterior):null,
   medianaAhorroSegundos:n?dosDecimales((diferencias[Math.floor((n-1)/2)]+diferencias[Math.floor(n/2)])/2):null,
   masRapidos:diferencias.filter(t=>t>0).length,masLentos:diferencias.filter(t=>t<0).length}
 }
}

function comparar(modelista,mesa,inicial){
 const esperado=indice(modelista,true),obtenido=indice(mesa,false)
 const antes=inicial===undefined?null:indice(inicial,false)
 const pares=ids.map(id=>({ref:esperado.get(id),mesa:obtenido.get(id),inicial:antes?.get(id)}))
 const prendas=new Set(pares.map(p=>p.ref.prenda))
 const informe=filas=>antes?{...resumen(filas),cambio:compararVersiones(filas)}:resumen(filas)
 return {total:informe(pares),porPrenda:Array.from(prendas,prenda=>({
  categoria:prenda,...informe(pares.filter(p=>p.ref.prenda===prenda))
 }))}
}

if(require.main===module){
 const [a,b,c,...extra]=process.argv.slice(2)
 const leer=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''))
 try{
  if(extra.length)throw Error('Revisá la cantidad de argumentos.')
  if(a==='--avance'){
   if(!['modelista','mesa'].includes(b)||!c)throw Error('Usá --avance modelista ARCHIVO o --avance mesa ARCHIVO.')
   console.log(JSON.stringify(avance(b,leer(c)),null,2))
  }else if(a==='--plantillas'&&b&&!c){
   for(const nombre of ['modelista','mesa']){
    if(fs.existsSync(path.join(b,nombre+'.json')))throw Error('La carpeta ya contiene '+nombre+'.json. Elegí otra carpeta.')
   }
   for(const [nombre,filas] of Object.entries(plantillas())){
    fs.writeFileSync(path.join(b,nombre+'.json'),JSON.stringify(filas,null,2)+'\n',{flag:'wx'})
   }
  }else if(a&&b&&!a.startsWith('--')){
   console.log(JSON.stringify(comparar(leer(a),leer(b),c?leer(c):undefined),null,2))
  }else throw Error('Usá --plantillas CARPETA, --avance ROL ARCHIVO o modelista.json mesa.json [inicial.json].')
 }catch(e){
  console.error(e instanceof SyntaxError?'Revisá la sintaxis de los JSON.':e.message)
  process.exitCode=1
 }
}
module.exports={comparar,plantillas,avance}
