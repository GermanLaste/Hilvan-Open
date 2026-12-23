// SPDX-License-Identifier: MPL-2.0
// Campera ficticia. La textura es una señal, no una medida.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:850}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  page.setDefaultTimeout(4500);
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href);
  const click=id=>page.locator('#'+id).click();
  const state=()=>page.evaluate(()=>JSON.stringify(saveState()));
  const {url,blank,hint,negative}=await page.evaluate(()=>{
   const canvas=document.createElement('canvas');canvas.width=canvas.height=400;
   const c=canvas.getContext('2d');
   c.fillStyle='#eee';c.fillRect(0,0,400,400);
   c.fillStyle='#947ab0';c.fillRect(120,60,160,270);c.fillRect(75,70,45,300);c.fillRect(280,70,45,300);
   const scan=()=>photoDesign.inspect(c.getImageData(0,0,400,400).data,400,400);
   const blank=scan();
   c.fillStyle='#eee';c.fillRect(75,350,45,20);c.fillRect(280,350,45,20);
   c.fillStyle='#947ab0';c.fillRect(82,350,31,20);c.fillRect(287,350,31,20);
   c.fillStyle='#503372';c.fillRect(120,128,160,3);
   for(const x of [86,141,237,292])for(let y=165;y<311;y+=18)c.fillRect(x,y,22,4);
   return {url:canvas.toDataURL(),blank,hint:scan(),negative:photoDesign.read({rasgos:'Sin frunces verticales en el delantero. Posible recorte superior.'})}
  });
  assert(!blank.axis&&!blank.sleeve&&!blank.level&&!blank.volume&&!negative);
  assert(hint.axis>48&&hint.axis<75&&hint.volume&&hint.sleeve&&hint.level>19&&hint.level<30,JSON.stringify(hint));
  await page.locator('#file').setInputFiles({name:'ensayo.png',mimeType:'image/png',buffer:Buffer.from(url.split(',')[1],'base64')});
  await page.waitForSelector('#photoIntro #copy');
  await page.locator('#answer').fill(JSON.stringify({
   prenda:'Campera',visible:true,rasgos:'Cierre central, recorte superior y frunces verticales en delantero y mangas.',
   dudas:'Espalda oculta.',manga:'larga',espalda:null,detalles:['Cuello alto','Cierre','Recorte','Manga amplia'],
   proporcion:.61,silueta:[94,97,100],ajustes:{mangaCuerpo:null,ruedoMedio:null}
  }));
  await page.locator('#matches button').filter({hasText:'Campera de entrenamiento'}).first().click();
  await page.waitForSelector('#designDialog[open]');
  const initial=await state();
  const stats=await page.evaluate(()=>{
   const parts=currentShapes(),src=JSON.stringify(parts);
   const settings={cut:true,front:true,arm:true,axis:55,width:18,level:30,gain:25,sleeve:20,volume:15};
   const {items}=photoDesign.build(parts,settings,mm);
   const [upper,center,strip,side,arm]=items.map(i=>i.nodes.map(n=>n.p));
   const ps=label=>parts.find(p=>p.label.startsWith(label)).nodes.map(n=>n.p);
   const sleeve=ps('Manga'),front=ps('Delantero');
   const bottom=ns=>ns.filter(p=>Math.abs(p[1]-box(ns).y-box(ns).h)<1e-5);
   const cap=ns=>{
    const tips=bottom(ns),points=ns.filter(p=>!tips.includes(p));
    return points.map(([x,y])=>[x-points[0][0],y-points[0][1]])
   };
   const sideLength=ns=>{
    const tip=bottom(ns)[0],i=ns.indexOf(tip);
    const p=[ns[(i+1)%ns.length],ns[(i+ns.length-1)%ns.length]].find(v=>!bottom(ns).includes(v));
    return Math.hypot(tip[0]-p[0],tip[1]-p[1])
   };
   const originalCap=cap(sleeve),newCap=cap(arm);
   const delta=(a,b)=>Math.abs(a-b)*mm<.01;
   const topWidth=ns=>box(ns.filter(p=>Math.abs(p[1]-box(ns).y)<1e-5)).w;
   let refused=false;
   try{photoDesign.build(parts,{...settings,width:44,axis:86},mm)}catch{refused=true}
   return [refused,src===JSON.stringify(parts),
    delta(box(bottom(upper)).w,topWidth(center)+topWidth(strip)+topWidth(side)),
    delta(box(upper).h+box(center).h,box(front).h),delta(box(center).h*1.25,box(strip).h),
    delta(sideLength(sleeve)*1.2,sideLength(arm)),delta(box(bottom(sleeve)).w*1.15,box(bottom(arm)).w),
    originalCap.every((p,i)=>p.every((v,k)=>delta(v,newCap[i][k])))]
  });
  assert(stats.every(Boolean),JSON.stringify(stats));
  assert.match(await page.innerText('#designSignals'),/Lectura.*frunce delantero/);
  assert.equal(await page.locator('#designPreview path').count(),5,await page.innerText('#designNotes'));
  assert(await page.isDisabled('#designApply'));
  await click('designConfirm');
  await page.fill('#design-axis','96');
  assert(await page.isDisabled('#designApply'));
  assert.equal(await page.locator('#designPreview path').count(),0);
  await click('designClose');assert.equal(await state(),initial);
  await click('designOpen');
  await page.setViewportSize({width:360,height:760});
  assert(await page.evaluate(()=>$('designDialog').scrollWidth<=$('designDialog').clientWidth+2));
  await page.setViewportSize({width:1366,height:850});
  await click('design-front');await click('design-arm');
  assert.equal(await page.locator('#designPreview path').count(),2);
  await click('design-cut');await click('design-arm');
  await page.fill('#design-sleeve','0');await page.fill('#design-volume','25');
  assert.equal(await page.locator('#designPreview path').count(),1);
  assert.match(await page.innerText('#designNotes'),/Boca 265 mm para 212 mm/);
  await click('designConfirm');
  await page.evaluate(()=>{materialRevision++});
  await click('designApply');
  assert.match(await page.innerText('#designNotes'),/Cambió la base/);
  assert.equal(await state(),initial);
  await click('designClose');await click('designOpen');
  await click('designConfirm');await click('designApply');
  const saved=await state();
  assert.equal(JSON.parse(saved).format,'HilvanDXF9');
  assert.equal(await page.evaluate(()=>scene.length),10);
  const vector=()=>page.evaluate(()=>vectorExport(scene));
  const art=await vector();
  await click('undo');assert.equal(await state(),initial);
  await click('redo');assert.equal(await vector(),art);
  await page.reload();
  await page.locator('#load').setInputFiles({name:'campera.json',mimeType:'application/json',buffer:Buffer.from(saved)});
  await page.waitForFunction(()=>!!params?.pieceSet);
  assert.equal(await state(),saved);assert.equal(await vector(),art);
  assert.equal(await page.evaluate(()=>readDxf(exportPattern()).paths.length),10);
  assert.deepEqual(errors,[]);
  console.log('OK diseño por foto · indicios, revisión, cancelación, recorte, frunce, manga, historial y reapertura')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
