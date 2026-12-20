// Ver prenda con la campera ficticia. No se envían imágenes ni consultas.
const {chromium}=require('playwright-core');
const path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');

async function checkCuts(){
 const check=(ok,what)=>{if(!ok)throw Error(what)};
 const src=presetSource(catalogEntries.find(e=>e.name===trackName));
 const fresh=()=>{confirmProject();check(openPattern(src),'Campera original')};
 const open=s=>{confirmProject();check(openPattern(s.source,s.layer,copy(s)),'Reapertura')};
 const snap=()=>JSON.stringify(saveState());
 async function sketch(zones){
  const before=snap();
  $('showProduct').click();
  check($('productKind').value==='Campera','Reconocer la campera dividida');
  const image=$('productImage');
  await image.decode();
  const svg=decodeURIComponent(image.src.split(',').slice(1).join(','));
  const doc=new DOMParser().parseFromString(svg,'image/svg+xml');
  const lines={};
  for(const g of doc.querySelectorAll('[data-product-cut]')){
   const d=g.querySelector('path').getAttribute('d');
   check(!/NaN|Infinity|undefined/.test(d),'Recorte inválido');
   lines[g.getAttribute('data-product-cut')]=d
  }
  $('productClose').click();
  check(before===snap(),'El boceto modificó el proyecto');
  check(Object.keys(lines).join(' ')===(zones||''),'Recortes esperados '+zones+' / obtenidos '+Object.keys(lines));
  if(lines.frente){
   const coords=lines.frente.slice(1).split('L');
   check(coords.at(-1).startsWith('0 '),'El recorte del frente no llega al cierre');
   if(lines.panel)check(lines.panel.split('L').at(-1)===coords[0],'El recorte no continúa en el panel')
  }
  return lines
 }
 const byLabel=label=>scene.find(p=>p.label===label);
 const change=(part,op)=>{remember(lastSnap());opFor(part.name,op);draw()};
 fresh();await sketch('');
 for(const first of ['manga','frente'])for(const extended of [false,true]){
  fresh();
  const q={side:extended?'derecha':'izquierda',a:.25,b:.75,d1:75,d2:62};
  const sleeve=()=>sleeveCut.candidate(q).saved;
  const front=()=>jacketPilot.proposal(null,[45,57,extended]).split.saved;
  const body=extended?'frente panel':'frente',all=body+' manga';
  const armFirst=first==='manga';
  open(armFirst?sleeve():front());
  const firstZones=armFirst?'manga':body;
  const firstArt=await sketch(firstZones);
  if(extended){
   const part=byLabel(armFirst?'Panel de manga':'Frente inferior x2');
   change(part,['cut',0,.42,0]);
   check(JSON.stringify(await sketch(firstZones))===JSON.stringify(firstArt),'Una marca recta deformó el recorte')
  }
  const second=armFirst?front():sleeve();
  check(second.format===(extended?'HilvanDXF7':'HilvanDXF6'),'Formato doble');
  open(second);
  const before=await sketch(all);
  revert(false);await sketch(firstZones);
  revert(true);check(JSON.stringify(await sketch(all))===JSON.stringify(before),'Rehacer la copia doble');
  change(byLabel('Panel de manga'),['all',0,19/mm,31/mm]);
  check(JSON.stringify(await sketch(all))===JSON.stringify(before),'El traslado del paño deformó el boceto');
  revert(false);
  for(const [zone,label] of [['frente','Frente inferior x2'],['panel','Panel inferior x2'],['manga','Panel de manga']]){
   if(!before[zone])continue;
   const part=byLabel(label);
   const i=zone==='manga'?part.nodes.findIndex(n=>n.r&&n.l):part.nodes.findIndex(n=>n.edge===1);
   change(part,['p',i,zone==='manga'?4/mm:0,zone==='manga'?0:4/mm]);
   const changed=(await sketch(all))[zone];
   check(changed!==before[zone],'El boceto ignoró un punto de '+zone);
   revert(false);check((await sketch(all))[zone]===before[zone],'Deshacer '+zone);
   revert(true);check((await sketch(all))[zone]===changed,'Rehacer '+zone);
   open(saveState());check((await sketch(all))[zone]===changed,'Reabrir '+zone)
  }
 }
}

(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href);
  await page.evaluate(checkCuts);
  assert.deepEqual(errors,[]);
  console.log('OK',browser.version(),'· bocetos de campera, ambos órdenes, panel opcional, marcas, puntos, historial y reapertura')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
