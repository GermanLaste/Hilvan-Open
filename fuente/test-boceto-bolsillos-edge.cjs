const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:820}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(4000);
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href);
  const preset=name=>page.evaluate(name=>{
   if(params)confirmProject();
   openPreset(catalogEntries.find(e=>e.name===name))
  },name);
  const sketch=()=>page.evaluate(()=>{
   const model=productModel(),profile=productProfile(model,model.kind);
   const svg=productArt(profile,'#346e84');
   const root=new DOMParser().parseFromString(svg,'image/svg+xml');
   if(root.querySelector('parsererror')||/NaN|Infinity/.test(svg))throw Error('SVG inválido');
   return [...root.querySelectorAll('[data-accessory]')].map(el=>({
    type:el.getAttribute('data-accessory'),d:el.querySelector('path').getAttribute('d')
   }))
  });
  const mark=(back,x,y)=>page.evaluate(({back,x,y})=>{
   const target=scene.find(p=>(back?/^Espalda/:/^Delantero/).test(p.label));
   const item=scene.find(p=>/^Bolsillo/.test(p.label));
   params.placements=[{target:target.name,name:item.name,x,y,angle:0}];draw()
  },{back,x,y});
  for(const name of ['Buzo con capucha','Buzo canguro corto','Buzo canguro oversize','Buzo canguro de entrenamiento','Buzo canguro amplio de básquet','Buzo rompeviento']){
   await preset(name);
   const original=await sketch();assert.deepEqual(original.map(x=>x.type),['pouch'],name);
   await page.evaluate(()=>{opFor(scene.find(p=>/canguro/i.test(p.label)).name,['p',1,3,1]);draw()});
   assert.notDeepEqual(await sketch(),original,name+' · retoque del contorno')
  }
  await mark(false,50,68);assert.deepEqual((await sketch()).map(x=>x.type),['marked']);
  await mark(true,50,68);assert.deepEqual(await sketch(),[],'No duplicar atrás y adelante');
  for(const name of ['Pantalón cargo','Camisa de vestir']){
   await preset(name);await mark(false,50,48);
   assert.deepEqual((await sketch()).map(x=>x.type),['marked','marked'],name+' · piezas x2')
  }
  await page.evaluate(()=>{
   confirmProject();
   openPreset(withSportExtra(catalogEntries.find(e=>e.name==='Remera de equipo'),sportExtras[0]))
  });
  assert.deepEqual(await sketch(),[],'El extra suelto aún no tiene ubicación');
  await mark(false,65,48);
  const right=await sketch();assert.equal(right.length,1);
  await mark(false,35,48);
  const left=await sketch();assert.equal(left.length,1);
  const firstX=shape=>Number(shape.d.slice(1).split(' ')[0]);
  assert(firstX(right[0])>0&&firstX(left[0])<0,'El centro sigue al lado marcado');
  await mark(false,0,48);assert.deepEqual(await sketch(),[],'La marca fuera del delantero se omite');
  await preset('Remera boxy');
  await page.click('#addDetail');await page.fill('#detailX','66');await page.click('#detailApply');
  const first=await sketch();assert.deepEqual(first.map(x=>x.type),['marked']);
  await page.click('#addDetail');await page.fill('#detailAngle','15');await page.click('#detailApply');
  const turned=await sketch();assert.equal(turned.length,1);assert.notEqual(turned[0].d,first[0].d);
  const [x,y,u,v]=turned[0].d.slice(1).split(/[ L]/,4).map(Number);
  assert(Math.abs(Math.atan2(v-y,u-x)*180/Math.PI-15)<.01,'Conservar el giro de la boca');
  await page.click('#addDetail');await page.selectOption('#detailPiece','');
  await page.fill('#detailX','32');await page.click('#detailApply');
  const two=await sketch();assert.equal(two.length,2);assert.notEqual(two[0].d,two[1].d);
  await page.click('#undo');assert.deepEqual(await sketch(),turned);
  await page.click('#redo');assert.deepEqual(await sketch(),two);
  await page.evaluate(()=>{const state=copy(saveState());confirmProject();openPattern(state.source,state.layer,state)});
  assert.deepEqual(await sketch(),two);
  await page.evaluate(()=>{opFor(scene.at(-1).name,['all',0,12,5]);draw()});
  assert.deepEqual(await sketch(),two,'Mover la pieza suelta no cambia su ubicación sobre el delantero');
  assert.deepEqual(errors,[]);
  console.log('Boceto · seis canguros, delantero y espalda, piezas x2, giro, doble bolsillo, historial y reapertura OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
