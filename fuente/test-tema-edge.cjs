// node fuente/test-tema-edge.cjs [HTML] [carpeta de resultados] [frente PNG sintético]
// Perfil nuevo sin red. Se miden estado real y salidas, sin usar el selector nativo.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
// Leer las capturas completas de Chromium (PNG RGB o RGBA de 8 bits).
// El recorte del navegador vuelve a componer la foto con redondeos distintos.
function rgb(buf){
 assert(buf[24]===8&&[2,6].includes(buf[25])&&buf[28]===0);
 const w=buf.readUInt32BE(16),h=buf.readUInt32BE(20),c=buf[25]===2?3:4,rows=[];
 for(let i=8;i<buf.length;){let n=buf.readUInt32BE(i);if(buf.subarray(i+4,i+8).toString()==='IDAT')rows.push(buf.subarray(i+8,i+8+n));i+=n+12}
 const data=require('node:zlib').inflateSync(Buffer.concat(rows)),raw=Buffer.alloc(w*h*c);
 let pos=0,j=0;
 for(let y=0;y<h;y++){
  const t=data[pos++];
  for(let x=0;x<w*c;x++){
   let a=x<c?0:raw[j-c],b=y?raw[j-w*c]:0,d=x<c||!y?0:raw[j-w*c-c],p=a+b-d;
   const A=Math.abs(p-a),B=Math.abs(p-b),D=Math.abs(p-d),paeth=A<=B&&A<=D?a:B<=D?b:d;
   raw[j++]=data[pos++]+[0,a,b,Math.floor((a+b)/2),paeth][t]
  }
 }
 return {w,h,c,raw}
}
const hash=x=>require('node:crypto').createHash('sha256').update(x).digest('hex');
const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href;
const out=process.argv[3],report={casos:[],errores:[]};
if(out)fs.mkdirSync(out,{recursive:true});
function flush(){
 if(out)fs.writeFileSync(path.join(out,'tema.json'),JSON.stringify(report,null,2))
}
async function check(browser,blocked){
 const page=await browser.newPage({viewport:{width:1366,height:768},offline:true,colorScheme:'light',acceptDownloads:true});
 page.setDefaultTimeout(6000);
 page.on('dialog',d=>d.accept());page.on('pageerror',e=>report.errores.push(e.message));
 await page.route(/^https?:/,r=>r.abort());
 await page.addInitScript(blocked=>{
  window.showSaveFilePicker=undefined;
  if(blocked)Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Bloqueado','SecurityError')}})
 },blocked);
 const E=(fn,a)=>page.evaluate(fn,a),click=q=>page.click(q),key=k=>page.keyboard.press(k);
 const theme=()=>E(()=>document.documentElement.dataset.theme);
 const ready=()=>E(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
 const system=async value=>{
  await page.emulateMedia({colorScheme:value});
  // Edge puede entregar el evento de cambio después de los dos primeros cuadros.
  await page.waitForFunction(v=>matchMedia('(prefers-color-scheme: dark)').matches===(v==='dark')&&
   (!viewTheme.automatic||document.documentElement.dataset.theme===v),value);
  await ready()
 };
 const shot=async name=>{if(out&&!blocked)await page.screenshot({path:path.join(out,name+'.png')})};
 const load=async()=>{
  await page.goto(url);
  // La entrada portátil redirige. El marcado se ve antes de que termine inicio.js.
  await page.waitForFunction(()=>document.getElementById('startupWarning')?.hidden&&
   typeof document.getElementById('themeToggle')?.onclick==='function');
  await ready()
 };
 async function state(){
  return E(()=>{
   const rect=id=>{const {x,y,width,height}=$(id).getBoundingClientRect();return [x,y,width,height]};
   const scroll=[...document.querySelectorAll('*')].filter(e=>e.scrollTop||e.scrollLeft).map(e=>[e.id,e.scrollLeft,e.scrollTop]);
   const modal=document.querySelector('dialog[open]')?.id;
   return {seleccion:[piece,idx,handle,tool,mode],camara:[mm,zoom,center,rect('preview'),frame.u,frame.sx,frame.sy],
    foto:[photoFocus,photoZoom,photoOffset,rect('photoBox'),$('picture').style.transform,currentPhoto],
    proyecto:params?JSON.stringify(saveState()):'',geometria:JSON.stringify(scene),
    svg:params?vectorExport(currentShapes(),pattern?.publication,mm):'',
    dxf:pattern&&mm?exportPattern('mm'):'',historial:JSON.stringify([before,after]),
    guardar:[dirty,saveNotice,$('saveStatus').textContent,$('confirmDownload').hidden],
    modal,scroll,propuesta:[$('seamResult').textContent,$('seamMeasures').textContent,$('seamApply').hidden,$('seamApply').disabled],
    campos:[$('xy0')?.value,$('xy1')?.value,$('seamAmount').value,$('seamChoice').value,$('guideSearch').value]}
  })
 }
 async function pair(name,button='#themeToggle',keyboard=false){
  const el=page.locator(button);
  if(keyboard)await el.focus();
  await ready();
  const a=await state(),initial=await theme(),focus=await E(()=>document.activeElement.id);
  const action=initial==='light'?'Activar modo nocturno':'Activar modo claro';
  assert.equal(await el.getAttribute('title'),action);assert.match(await el.getAttribute('aria-label'),new RegExp(action));
  await shot(name+'-'+initial);
  if(keyboard)await key('Space');else await el.click();
  await ready();
  const b=await state(),now=await theme();
  assert.notEqual(now,initial);
  for(const k of Object.keys(a))assert.equal(hash(JSON.stringify([a[k]])),hash(JSON.stringify([b[k]])),name+' · '+k);
  if(a.modal)assert(await E(()=>document.activeElement.closest('dialog[open]')!==null));
  if(focus==='xy0')assert.equal(await E(()=>document.activeElement.id),focus);
  const entry={name,blocked,initial,now,focus,despues:await E(()=>document.activeElement.id||document.activeElement.className),
   ...a,foto:a.foto.slice(0,5)};
  for(const k of ['proyecto','geometria','svg','dxf','historial'])entry[k]=hash(a[k]);
  report.casos.push(entry);flush();await shot(name+'-'+now)
 }
 const modal='dialog[open] .themeAction';
 await load();assert.equal(await theme(),'light');await system('dark');assert.equal(await theme(),'dark');
 await page.focus('#themeToggle');await key('Enter');assert.equal(await theme(),'light');
 if(blocked)assert.match(await page.innerText('.themeNotice'),/pestaña/);
 await system('light');await system('dark');assert.equal(await theme(),'light');
 await page.reload();await ready();assert.equal(await theme(),blocked?'dark':'light');
 if(blocked)await click('#themeToggle');
 await click('#deskMore>summary');await click('#themePreferences>summary');await click('#followSystem');
 assert.equal(await theme(),'dark');await system('light');assert.equal(await theme(),'light');
 if(!blocked){
  await pair('inicio');await page.reload();await ready();assert.equal(await theme(),'dark');
  await click('#guide');await page.fill('#guideSearch','puño');await pair('guia',modal,true);await click('#guideClose');
  await click('#catalogOpen');await pair('catalogo',modal);await click('#closeCatalog');
 }
 await click('#homeJacket');
 const photo=process.argv[4]||{name:'ficticia.png',mimeType:'image/png',buffer:Buffer.from(await E(()=>{
  const c=document.createElement('canvas');c.width=c.height=120;const ctx=c.getContext('2d');
  ctx.fillStyle='#963727';ctx.fillRect(0,0,120,120);ctx.fillStyle='#36815c';ctx.fillRect(25,25,70,70);
  return c.toDataURL().split(',')[1]
 }),'base64')};
 await page.setInputFiles('#file',photo);await page.waitForFunction(()=>currentPhoto&&$('picture').naturalWidth);
 if(await page.isVisible('#simplePieces'))await click('#simplePieces');await page.locator('#partsList button').filter({hasText:'Puño'}).first().click();await click('#fit');
 await click('#deskLayout');await click('#photoExpand');await click('#photoMore');
 await key('Control+k');await page.fill('#commandQuery','tema');await key('Enter');
 assert(await E(()=>photoFocus&&photoZoom>1));assert.equal(await theme(),blocked?'dark':'light');
 await ready();
 const clip=await E(()=>{const {x,y,width,height}=$('photoBox').getBoundingClientRect();
  return {x:Math.ceil(x)+10,y:Math.ceil(y)+10,width:Math.floor(width)-20,height:Math.floor(height)-55}});
 const pixels=async()=>{
  const png=await page.screenshot(),{w,c,raw}=rgb(png),area=[];
  for(let y=clip.y;y<clip.y+clip.height;y++){
   const j=(w*y+clip.x)*c;
   area.push(raw.subarray(j,j+clip.width*c))
  }
  return hash(Buffer.concat(area))
 };
 const img=await pixels();await pair('foto-ampliada');
 if(await pixels()!==img)report.errores.push('Píxeles de referencia distintos, bloqueo '+blocked);
 report.casos.at(-1).pixeles={clip,sha256:img};
 await click('#photoExpand');await click('#deskLayout');
 await click('#simpleCheck');await click('#simpleSeams');
 await page.selectOption('#seamChoice',String(await E(()=>seamFit.options().findIndex(x=>x.title==='Boca de manga y puño'))));
 await click('#seamGrow');await page.waitForSelector('#seamApply');
 const prev=await E(()=>[JSON.stringify(saveState()),before.length]);
 await E(()=>$('reviewDialog').scrollTop=38);await pair('propuesta',modal,true);
 await click('#seamApply');assert.equal(await E(()=>before.length),prev[1]+1);
 await key('Control+z');assert.equal(await E(()=>JSON.stringify(saveState())),prev[0]);await key('Control+y');
 const download=page.waitForEvent('download');await key('Control+s');
 const copy=fs.readFileSync(await (await download).path(),'utf8');
 assert.deepEqual(JSON.parse(copy),await E(()=>saveState()));
 assert.match(await page.innerText('#saveStatus'),/Verificá/);await pair('descarga');
 await page.reload();await page.setInputFiles('#load',{name:'edicion.json',mimeType:'application/json',buffer:Buffer.from(copy)});
 await page.waitForFunction(()=>scene.length===8&&currentPhoto&&$('picture').complete);
 assert.deepEqual(await E(()=>saveState()),JSON.parse(copy));await pair('reapertura');
 await click('#simpleCheck');await click('#simpleSleeve');await page.fill('#sleeveDepthB','65');
 await click('#sleevePreview');await click('#sleevePanel');await click('#sleeveApply');
 await click('#deskLayout');await click('[data-tool=point]');
 await E(()=>{piece=scene[3].name;idx=9;handle='r';fitAll(true);draw()});
 assert.equal(await E(()=>handle),'r');
 await page.fill('#xy0','23.45');await pair('tirador');
 await E(()=>{confirmProject();openPattern(presetSource(catalogEntries.find(e=>e.name==='Camisa de vestir')))});
 await click('#reviewOpen');
 await E(()=>{$('seamFit').open=true;const i=seamFit.options().findIndex(o=>o.title.includes('Boca de manga'));
  $('seamChoice').value=i;$('seamGrow').click();const {part,start}=seamFit.options()[i].B[0];
  opFor(part.name,['cut',start,.37,0]);draw();piece=part.name;idx=start+1});
 await page.press('#seamApply','Enter');assert.match(await page.innerText('#seamResult'),/cambió/);
 await pair('vencida',modal);await page.press('#seamAmount','Enter');
 assert.match(await page.innerText('#seamResult'),/262,50.*250,17/);assert(!await page.isVisible('#seamApply'));
 await pair('bloqueo',modal);await key('Escape');
 if(!blocked){
  await E(()=>confirmProject());await page.reload();
  const dialogs=await E(()=>[...document.querySelectorAll('dialog')].map(d=>d.id));
  for(const id of dialogs){
   await E(id=>$(id).showModal(),id);
   const el=page.locator('#'+id+' .themeAction');assert.equal(await el.count(),1);
   await el.focus();const was=await theme();await key('Enter');assert.notEqual(await theme(),was,id);
   assert(await E(id=>$(id).open&&$(id).contains(document.activeElement),id),id);
   await E(id=>$(id).close(),id)
  }
  report.dialogos=dialogs
 }
 await page.close();console.log('OK tema · '+(blocked?'sin almacenamiento':'preferencia local'))
}
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--disable-sync']});
 report.edge=browser.version();
 try{for(const blocked of [false,true])await check(browser,blocked);assert.deepEqual(report.errores,[])}
 finally{flush();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
