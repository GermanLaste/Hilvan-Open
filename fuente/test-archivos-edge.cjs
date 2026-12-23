// Selector sustituido. Edge escribe un archivo real en su almacenamiento privado.
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright-core');
const fs=require('node:fs');
function guardarGuias(folder,{original,tests}){
 const ficha=[
  'Hilván · Ensayo de importación de campera',
  'Ejemplo sintético de 10 piezas. Guía de revisión. No cortar.',
  '',
  'Abrí cada DXF por separado, sin ajustar tamaño. Elegí la unidad del nombre del archivo.',
  'Comprobá que haya diez contornos cerrados en cada importación.',
  'Medí el ancho y el alto antes de girar las piezas. Comprobá el perímetro sobre el contorno.',
  'Todas las medidas de esta tabla están en mm. Si el programa indica cm, multiplicá por diez.',
  'Si cambia la escala o se pierde un trazo, detené la prueba y conservá el original.',
  '',
  'Pieza · Ancho · Alto · Perímetro',
  ...original.map(({label,values},i)=>(i+1)+' '+label+' · '+values.map(n=>n.toFixed(3)).join(' · ')),
  '',
  'Completá después de importar en Audaces y volver a abrir cada archivo.',
  'Versión de Audaces y fecha ______________________________',
  ...tests.map(t=>'Campera-'+t.unit+'.dxf · Unidad elegida ______ Contornos ______ Diferencias __________________'),
  'El control automático sólo comprueba la lectura en Hilván.'
 ];
 fs.mkdirSync(folder);
 for(const {unit,text} of tests)fs.writeFileSync(path.join(folder,'Campera-'+unit+'.dxf'),text,{flag:'wx'});
 fs.writeFileSync(path.join(folder,'Control.txt'),ficha.join('\r\n')+'\r\n',{flag:'wx'})
}
(async()=>{
 const [destino,folder,...extra]=process.argv.slice(3);
 if(destino!==undefined&&(destino!=='--guias'||!folder||extra.length))throw Error('Usá HTML --guias CARPETA_NUEVA.');
 if(folder&&fs.existsSync(folder))throw Error('El destino ya existe. Elegí una carpeta nueva.');
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const url='https://hilvan.test/';
  const html=path.resolve(process.argv[2]||path.join(__dirname,'../Hilvan.html'));
  const context=await browser.newContext();
  // Origen seguro local para el almacenamiento, sin servidor ni tráfico externo.
  const files=new Map([[url,html]]);
  if(path.basename(html)==='plantilla.html'){
   const template=require('node:fs').readFileSync(html,'utf8');
   files.set(url+'mesa.css',path.join(path.dirname(html),'mesa.css'));
   for(const [,name] of template.matchAll(/<script src="([\w-]+\.js)"><\/script>/g))
    files.set(url+name,path.join(path.dirname(html),name))
  }
  await context.route('**/*',route=>{
   const file=files.get(route.request().url());
   return file?route.fulfill({path:file}):route.abort()
  });
  const page=await context.newPage();
  await page.goto(url);
  await page.click('#homeJacket');
  const result=await page.evaluate(async()=>{
   const root=await navigator.storage.getDirectory();
   window.showSaveFilePicker=()=>root.getFileHandle('ensayo.json',{create:true});
   const copy=jacketPilot.proposal(null,[45,57,true]).split.saved;
   openPattern(copy.source,copy.layer,copy);
   const data=JSON.stringify(saveState());
   await saveDesign();
   if(dirty||saveNotice!=='saved')throw Error('Guardado incompleto');
   window.showSaveFilePicker=()=>{throw new DOMException('Cancelado','AbortError')};
   remember(lastSnap());opFor(scene[0].name,['all',0,1,1]);draw();
   await saveDesign();
   if(!dirty)throw Error('Se perdió el aviso tras cancelar');
   revert(false);
   const measure=(parts,scale)=>{
    if(parts.length!==10||parts.some(p=>!p.closed)||!(scale>0))throw Error('Revisá la escala y los diez contornos.');
    return parts.map(part=>{
     const {bounds,perimeter}=reviewOutline(part.nodes);
     const values=[bounds.w,bounds.h,perimeter].map(n=>n*scale);
     if(!values.every(n=>Number.isFinite(n)&&n>0))throw Error('Medidas de control inválidas.');
     return {label:part.label,values}
    })
   };
   const original=measure(scene,mm);
   const tests=['mm','cm'].map(unit=>{
    const text=exportPattern(unit);
    const reread=preparePattern({name:'prueba.dxf',text});
    const measured=measure(reread.parts,reread.scale);
    const errors=measured.flatMap(({values},i)=>values.map((n,k)=>Math.abs(n-original[i].values[k])));
    const maxError=Math.max(...errors);
    if(reread.units!==unit||maxError>.01)throw Error('Escala DXF '+unit+' · diferencia máxima en mm '+maxError);
    return {unit,maxError,text}
   });
   return {data,original,tests}
  });
  await page.close();
  const next=await context.newPage();
  await next.goto(url);
  const text=await next.evaluate(async()=>{
   const root=await navigator.storage.getDirectory(),handle=await root.getFileHandle('ensayo.json');
   return (await handle.getFile()).text()
  });
  assert.equal(text,result.data);
  await next.locator('#load').setInputFiles({name:'ensayo.json',buffer:Buffer.from(text),mimeType:'application/json'});
  await next.waitForFunction(()=>scene.length===10);
  assert.equal(await next.evaluate(()=>JSON.stringify(saveState())),text);
  if(folder)guardarGuias(folder,result);
  console.log('OK · destino simulado, escritura, cancelación y nueva pestaña · 10 piezas, 60 medidas · error máximo en mm',
   result.tests.map(t=>t.unit+' '+t.maxError).join(' · '))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
