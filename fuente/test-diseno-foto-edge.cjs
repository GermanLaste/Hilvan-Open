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
  const {url,blank,hint,negative,uneven}=await page.evaluate(()=>{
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
   const url=canvas.toDataURL(),hint=scan();
   // Dos tonos del mismo fondo y un recorte continuo. La lectura de
   // campera sigue exigiendo fondo liso. Por pieza admite la variación.
   c.fillStyle='#ad8c70';c.fillRect(0,0,200,400);
   c.fillStyle='#71503b';c.fillRect(200,0,200,400);
   c.fillStyle='#2b6697';c.fillRect(72,36,256,328);
   c.fillStyle='#122b4e';c.fillRect(72,165,256,4);
   const uneven=photoDesign.inspect(c.getImageData(0,0,400,400).data,400,400,true);
   // Cuello angosto, cuerpo recto y cierre central sobre fondo variable.
   c.fillStyle='#ad8c70';c.fillRect(0,0,200,400);
   c.fillStyle='#71503b';c.fillRect(200,0,200,400);
   c.fillStyle='#2b6697';c.fillRect(140,16,120,112);c.fillRect(65,128,270,235);
   c.fillStyle='#061d2e';c.fillRect(198,16,4,347);
   const hood=photoDesign.inspect(c.getImageData(0,0,400,400).data,400,400,true);
   if(!hood||hood.across.flare||hood.along.level)throw Error('Cuello o cierre confundidos con vuelo o recorte');
   return {url,blank,hint,uneven,negative:photoDesign.read({rasgos:'Sin frunces verticales en el delantero. Posible recorte superior.'})}
  });
  const extra=await page.evaluate(()=>{
   const c=document.createElement('canvas');c.width=c.height=350;
   const ctx=c.getContext('2d');
   ctx.fillStyle='#ddd';ctx.fillRect(0,0,350,350);
   ctx.fillStyle='#668fb0';ctx.beginPath();ctx.moveTo(109,28);ctx.lineTo(241,28);ctx.lineTo(306,314);ctx.lineTo(44,314);ctx.fill();
   ctx.fillStyle='#28252c';ctx.fillRect(108,57,134,3);
   for(let x=110;x<240;x+=8)ctx.fillRect(x,38,2,18);
   const scan=()=>photoDesign.inspect(ctx.getImageData(0,0,350,350).data,350,350,true,true);
   const belt=scan().belt;
   for(let x=110;x<240;x+=8)ctx.fillRect(x,56,2,250);
   const print=scan().belt;
   return {belt,print,loose:photoDesign.read({rasgos:'Blusa de mangas globo.'}),
    cut:photoDesign.read({rasgos:'Corte horizontal, sin frunce.'}),negative:photoDesign.read({rasgos:'Sin fruncimiento.'})}
  });
  assert(extra.belt.gathered&&extra.belt.flare&&extra.belt.level>=7&&extra.belt.level<=13,JSON.stringify(extra));
  assert(!extra.print.gathered&&extra.loose.volume&&extra.cut.divide&&!extra.cut.pleat&&!extra.negative);
  assert(uneven?.complex&&Math.abs(uneven.across.level-40)<3&&!uneven.along.level);
  assert(!blank.axis&&!blank.sleeve&&!blank.level&&!blank.volume&&!negative);
  assert(hint.axis>48&&hint.axis<75&&hint.volume&&hint.sleeve&&hint.level>19&&hint.level<30,JSON.stringify(hint));
  await page.locator('#file').setInputFiles({name:'ensayo.png',mimeType:'image/png',buffer:Buffer.from(url.split(',')[1],'base64')});
  await click('identifyPhoto');await page.waitForSelector('#photoIntro #copy');
  const posed={prenda:'Campera',visible:true,toma:'puesta',rasgos:'Cierre central, cuello alto, ruedo ajustado, manga amplia.',
   dudas:'Verificar bolsillo y espalda.',manga:'larga',espalda:null,detalles:['Cuello alto','Cierre'],
   proporcion:.61,silueta:[94,97,100],zona:[100,100,600,700],ajustes:{mangaCuerpo:.8,ruedoMedio:.9}};
  await page.fill('#answer',JSON.stringify(posed));
  assert.match(await page.innerText('#summary'),/Solo construcción visible/);
  assert(await page.evaluate(()=>{
   const q=review().answer.query;
   return q.uncertain&&!q.flat&&!q.ratio&&!q.widths&&!q.apparentRatio&&!q.armRatio&&!q.hemRatio&&!q.design&&
    q.tags.includes('Cierre')&&photoCatalog('Campera').every(e=>!Object.keys(catalogProposal(e.base,q).changes).length)
  }));
  await click('editAnswer');
  await page.locator('#answer').fill(JSON.stringify({
   prenda:'Campera',visible:true,toma:'plana',rasgos:'Cierre central, recorte superior y frunces verticales en delantero y mangas.',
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
  assert.equal(await page.isVisible('#designSignals'),false);
  assert.equal(await page.isVisible('#design-axis'),false);
  assert.match(await page.textContent('#designSignals'),/Lectura.*frunce delantero/);
  assert.match(await page.innerText('#designEffect'),/frente se divide en 4 piezas.*manga/);
  assert.match(await page.innerText('#designBeforeLabel'),/Delantero.*Manga/i);
  assert.equal(await page.locator('#designBefore path').count(),2);
  assert(await page.evaluate(()=>{
   const before=$('designBefore').getScreenCTM(),after=$('designPreview').getScreenCTM();
   return before.a===after.a&&before.d===after.d&&$('designApply').getBoundingClientRect().bottom<=innerHeight
  }));
  assert.equal(await page.locator('#designPreview path').count(),5,await page.innerText('#designNotes'));
  assert(await page.isDisabled('#designApply'));
  await click('design-cut');
  assert(!await page.isChecked('#design-front'));
  assert.equal(await page.locator('#designBefore path').count(),1);
  await click('design-front');
  assert(await page.isChecked('#design-cut'));
  await click('designConfirm');
  await page.click('#designTune summary');
  await page.fill('#design-axis','96');
  assert(await page.isDisabled('#designApply'));
  assert(await page.isDisabled('#designConfirm'));
  assert.match(await page.innerText('#designEffect'),/frunce delantero/);
  assert.equal(await page.locator('#designBefore path').count(),0);
  assert.equal(await page.locator('#designPreview path').count(),0);
  await click('designClose');assert.equal(await state(),initial);
  assert.equal(await page.locator('#designCuff,#designAdd').count(),0);
  await click('reviewOpen');
  const add=title=>page.getByRole('button',{name:'Agregar · '+title,exact:true});
  assert(await add('Puño de manga').isVisible());
  await add('Puño de manga').click();await click('partConfirm');
  assert.equal(await page.locator('#reviewRows .change').filter({hasText:'Puño x2'}).count(),0);
  await click('reviewClose');await click('undo');assert.equal(await state(),initial);
  await click('reviewOpen');
  await page.locator('#reviewSettings summary').click();
  await page.fill('#reviewDetails','Puños, Bolsillo canguro, Cierre, Recorte, Manga amplia, Puño de tobillo, Fondo de bolsillo, Vista de cierre');
  await click('reviewRun');
  assert(await page.evaluate(()=>document.activeElement.getAttribute('aria-haspopup')==='dialog'));
  for(const title of ['Fondo de bolsillo','Vista de cierre']){
   assert(await page.getByRole('button',{name:'Ver pieza · '+title,exact:true}).isVisible());
   assert.equal(await add(title).count(),0)
  }
  await page.locator('#reviewFilters button[value=pending]').click();
  assert.equal(await page.locator('#reviewRows button[aria-haspopup=dialog]').count(),3);
  await add('Bolsillo canguro').click();
  assert.equal(await page.locator('#partCards button').count(),3);
  assert(!await page.isVisible('#partSearch'));
  await page.keyboard.press('Escape');assert.equal(await state(),initial);
  assert(await add('Bolsillo canguro').evaluate(b=>document.activeElement===b));
  await add('Puños').click();
  assert(!await page.isVisible('#partCards'));
  await page.setViewportSize({width:360,height:760});
  assert(await page.evaluate(()=>['reviewDialog','partGallery'].every(id=>$(id).scrollWidth<=$(id).clientWidth+2)));
  await page.setViewportSize({width:1366,height:850});
  assert.equal(await page.innerText('#partChoice'),'Puño x2');
  assert.match(await page.innerText('#cuffMouth'),/212 mm/);
  assert.equal(await page.inputValue('#partWidth'),'212');
  await page.fill('#cuffPercent','0');assert(await page.isDisabled('#cuffUse'));
  await page.fill('#cuffPercent','90');await click('cuffUse');
  assert.equal(await page.inputValue('#partWidth'),'190.8');
  await click('partConfirm');
  const cuff=await state();assert.equal(JSON.parse(cuff).pieceSet.added[0].label,'Puño x2');
  assert.equal(await add('Puños').count(),0);
  assert(await add('Puño de tobillo').isVisible());
  await add('Puño de tobillo').click();
  assert(!await page.isVisible('#cuffGuide'));await click('partClose');
  assert.match(await page.innerText('#reviewAdded'),/Puño x2/);
  assert.equal(await page.locator('#reviewFilters button[aria-pressed=true]').getAttribute('value'),'pending');
  await page.locator('#reviewAdded button').click();
  assert(!await page.isVisible('#reviewDialog'));
  await click('undo');assert.equal(await state(),initial);
  await click('redo');assert.equal(await state(),cuff);await click('undo');
  console.log('OK revisión de piezas, cancelación y puño con proporción elegida sobre la boca de manga');

  await click('designOpen');
  await page.setViewportSize({width:360,height:760});
  assert(await page.evaluate(()=>$('designDialog').scrollWidth<=$('designDialog').clientWidth+2));
  await page.setViewportSize({width:1366,height:850});
  await click('design-front');await click('design-arm');
  assert.equal(await page.locator('#designPreview path').count(),2);
  await click('design-cut');
  assert.match(await page.innerText('#designEffect'),/Elegí un cambio/);
  assert(!await page.isVisible('#designCompare'));
  await click('design-arm');
  await page.click('#designTune summary');
  await page.fill('#design-sleeve','0');await page.fill('#design-volume','25');
  assert.equal(await page.locator('#designPreview path').count(),1);
  assert.match(await page.innerText('#designEffect'),/ensancha un 25 %/);
  await page.click('#designDetails summary');
  assert.match(await page.innerText('#designNotes'),/Boca 265 mm para 212 mm/);
  await click('designConfirm');
  await page.evaluate(()=>{materialRevision++});
  await click('designApply');
  assert.match(await page.innerText('#designEffect'),/Cambió la base/);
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
  // Segunda operación sobre una pieza recién creada y una tercera sobre
  // otro paño. Las demás piezas y la fuente se deben mantener.
  await click('designOpen');
  const select=(id,value)=>page.selectOption('#'+id,value);
  assert(!await page.isVisible('#designMode'));
  assert.equal(await page.inputValue('#designMode'),'panel');
  await select('designTarget','Detalle 2');
  await select('designAction','gather');await select('designDirection','vertical');
  await page.fill('#designPosition','45');await page.fill('#designExtra','30');
  assert.match(await page.innerText('#designEffect'),/derecha lleva un 30 %/);
  const values=await page.evaluate(()=>{
   const p=currentShapes().find(p=>p.name==='Detalle 2'),b=box(points(p.nodes));
   const visible=[...$('designPreview').children].map(path=>path.getBBox());
   return [visible[0].width/b.w,visible[1].height/b.h]
  });
  assert(Math.abs(values[0]-.45)<.001&&Math.abs(values[1]-1.30)<.001,JSON.stringify(values));
  await page.setViewportSize({width:360,height:740});
  assert(await page.evaluate(()=>$('designDialog').scrollWidth<=$('designDialog').clientWidth+2));
  await page.setViewportSize({width:1366,height:850});
  assert.equal(await page.locator('#designPreview path').count(),2,await page.innerText('#designNotes'));
  await click('designConfirm');await click('designApply');
  const second=await state();
  assert.deepEqual(JSON.parse(second).pieceSet.added.map(p=>p.id),[1,3,4,5,6,7]);
  await click('undo');assert.equal(await state(),saved);
  await click('redo');assert.equal(await state(),second);
  await click('designOpen');await select('designAction','flare');
  await select('designTarget','Detalle 7');await select('designDirection','horizontal');
  assert(!await page.isVisible('#designPosition'));
  assert.match(await page.innerText('#designEffect'),/ancho aumenta poco a poco/);
  await click('designConfirm');await click('designApply');
  const third=await state(),drawing=await vector();
  assert.equal(JSON.parse(third).pieceSet.added.at(-1).id,8);
  await page.reload();
  await page.locator('#load').setInputFiles({name:'paneles.json',mimeType:'application/json',buffer:Buffer.from(third)});
  await page.waitForFunction(()=>!!params?.pieceSet);
  assert.equal(await state(),third);assert.equal(await vector(),drawing);
  assert.equal(await page.evaluate(()=>readDxf(exportPattern()).paths.length),11);
  const check=await page.evaluate(()=>{
   const rectangle={closed:true,name:'A',label:'Paño',nodes:[[0,0],[120,0],[120,160],[0,160]].map(p=>({p}))};
   const original=JSON.stringify(rectangle);
   const changes={target:'A',level:25,action:'gather',gain:50,vertical:false,first:false};
   const sizes=opts=>photoDesign.panelPlan([rectangle],{...changes,...opts},1).items.map(i=>{
    const b=box(points(i.nodes));return [b.w,b.h]
   });
   const samples=[sizes({}),sizes({vertical:true,first:true}),sizes({action:'cut'}),sizes({action:'volume',vertical:true}),sizes({action:'flare'})];
   const invalid=[{level:0},{gain:101},{gain:NaN},{target:'Q'}].every(opts=>{
    try{sizes(opts);return false}catch{return true}
   });
   const ok=invalid&&JSON.stringify(rectangle)===original&&
    photoDesign.read({rasgos:'Falda con frunce en cintura.'}).pleat&&
    photoDesign.read({rasgos:'Pantalón con recorte vertical.'}).vertical&&
    photoDesign.read({rasgos:'Vestido evasé.'}).flare&&
    !photoDesign.read({rasgos:'Posible volumen por sombra.'});
   return {ok,samples}
  });
  assert(check.ok);
  assert.deepEqual(check.samples,[[[120,40],[180,120]],[[30,240],[90,160]],[[120,40],[120,120]],[[120,240]],[[180,160]]]);
  console.log('OK por pieza · corte, frunce, amplitud, giro de eje, paneles sucesivos, móvil, JSON y DXF');
  await page.reload();
  const skirt=await page.evaluate(()=>{
   const canvas=document.createElement('canvas');canvas.width=canvas.height=400;
   const c=canvas.getContext('2d');c.fillStyle='#eee';c.fillRect(0,0,400,400);
   c.fillStyle='#557596';c.beginPath();c.moveTo(124,55);c.lineTo(276,55);c.lineTo(354,340);c.lineTo(46,340);c.fill();c.clip();
   c.fillStyle='#223956';c.fillRect(20,176,360,4);
   for(let x=55;x<352;x+=18)c.fillRect(x,180,4,160);
   return canvas.toDataURL()
  });
  await page.locator('#file').setInputFiles({name:'falda.png',mimeType:'image/png',buffer:Buffer.from(skirt.split(',')[1],'base64')});
  await click('identifyPhoto');await page.waitForSelector('#photoIntro #copy');
  await page.locator('#answer').fill(JSON.stringify({prenda:'Falda',visible:true,
   rasgos:'Falda con recorte horizontal y frunces en el delantero.',dudas:'Espalda oculta.',espalda:null,
   detalles:[],proporcion:.92,silueta:[62,80,100],ajustes:{ruedoMedio:null}}));
  await page.locator('#matches button').first().click();
  await page.waitForSelector('#designDialog[open]');
  assert.equal(await page.inputValue('#designAction'),'gather');
  const signals=await page.evaluate(()=>photoDesign.photo(true));
  assert(signals.across.flare&&signals.along.folds&&!signals.along.level);
  assert.equal(await page.inputValue('#designPosition'),String(signals.across.level));
  const fraction=await page.evaluate(()=>$('designPreview').firstChild.getBBox().height/
   box(points(currentShapes().find(p=>p.name===$('designTarget').value).nodes)).h);
  assert(Math.abs(fraction-.42)<.01);
  await click('designConfirm');await click('designApply');
  assert.equal(JSON.parse(await state()).pieceSet.added.length,2);
  console.log('OK falda · lectura, línea, sombras, proporción, vuelo y aplicación');
  if(process.argv.includes('--catalogo')){
   const total=await page.evaluate(()=>catalogEntries.length);
   for(let i=0;i<total;i++){
    const result=await page.evaluate(i=>{
     const entry=catalogEntries[i],image=currentPhoto;
     confirmProject();
     if(!openPattern(presetSource(entry),'',null,image))throw Error(entry.name);
     const src=JSON.stringify(saveState()),parts=currentShapes();
     const candidates=parts.filter(p=>p.closed&&!p.localPocket)
      .sort((a,b)=>reviewOutline(b.nodes).area-reviewOutline(a.nodes).area);
     // Un entrante puede impedir una división al 50 %. Buscar otro tramo
     // válido sin forzar un recorte que atraviese más de dos bordes.
     function solve(action){
      let error;
      for(const p of candidates)for(const level of [50,35,65]){
       try{
        const plan=photoDesign.panelPlan(parts,{action,target:p.name,level,gain:25,vertical:false,first:false},mm);
        pieceKit.checkTransform(plan);
        return plan
       }catch(e){error=e}
      }
      throw Error(entry.name+' · '+action+' · '+error?.message)
     }
     const plans=['gather','cut','volume','flare'].map(solve);
     if(src!==JSON.stringify(saveState()))throw Error(entry.name+' · mutación previa');
     pieceKit.transform(plans[0]);
     const json=JSON.stringify(saveState()),drawing=vectorExport(scene),saved=JSON.parse(json);
     confirmProject();
     return {name:entry.name,ok:openPattern(saved.source,saved.layer,saved)&&
      JSON.stringify(saveState())===json&&vectorExport(scene)===drawing}
    },i);
    assert(result.ok,result.name)
   }
   console.log('OK por pieza · cuatro operaciones y reapertura en '+total+' bases')
  }
  assert.deepEqual(errors,[]);
  console.log('OK diseño por foto · indicios, revisión, cancelación, recorte, frunce, manga, historial y reapertura')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
