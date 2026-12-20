const assert=require('node:assert/strict')
const {comparar,plantillas}=require('./validar-fotos.cjs')
const {modelista,mesa}=plantillas()
assert.throws(()=>comparar(modelista,mesa),/autorización/)
for(const [i,f] of modelista.entries()){
 Object.assign(f,{autorizada:true,prenda:i<90?'Buzo':null,bases:i<80?['A','B']:[],detalles:['Capucha','Canguro']})
 Object.assign(mesa[i],{prenda:i<85?'Buzo':null,bases:i<75?['C','D','B']:[],detalles:['Capucha','Panel'],
  editable:i<70,segundos:i<70?i+1:null})
}
const {total,porPrenda}=comparar(modelista,mesa.reverse())
assert.equal(total.prenda.aciertos,85)
assert.equal(total.prenda.total,90)
assert.equal(total.ambiguasSinClasificar.aciertos,10)
assert.equal(total.baseEntreTres.porcentaje,93.75)
assert.equal(total.sinBaseSinPropuesta.aciertos,20)
assert.equal(total.detallesVisibles.porcentaje,50)
assert.equal(total.precisionDetalles.porcentaje,50)
assert.equal(total.copiaEditable.porcentaje,70)
assert.equal(total.medianaSegundos,35.5)
assert.equal(total.p90Segundos,63)
assert.equal(porPrenda.find(p=>p.categoria===null).medianaSegundos,null)
assert.throws(()=>comparar(modelista,mesa.slice(1)),/100 casos/)
for(const cambio of [{id:'F099'},{detalles:['A','A']},{bases:['A','B','C','D']},{editable:true},{segundos:0}]){
 assert.throws(()=>comparar(modelista,[{...mesa[0],...cambio},...mesa.slice(1)]))
}
console.log('OK · 100 anotaciones ficticias, métricas, casos ambiguos, tiempos y entradas inválidas')
