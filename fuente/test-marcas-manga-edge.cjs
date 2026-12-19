// División sobre marcas insertadas, ajustes previos y reconstrucción de la copia.
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');

(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:920}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href);
  await page.click('#homeJacket');
  const result=await page.evaluate(()=>{
   const source=pattern.source;
   const fresh=()=>{confirmProject();openPattern(source)};
   const check=(valid,note)=>{if(!valid)throw Error(note)};
   const options=seamFit.options();
   let count=0,maxGap=0;
   for(const [i,pair] of options.entries())for(const percent of [-10,-5,5,10])for(const side of ['derecha','izquierda']){
    fresh();
    ops=seamFit.propose(seamFit.options(),i,percent).edits;
    draw();
    const sleeve=scene[3],index=side==='derecha'?8:10;
    // Crear tres puntos en el tramo exterior del panel, a 30, 50 y 70 %.
    for(const t of [.7,.5/.7,.3/.5])opFor(sleeve.name,['cut',index,t,0]);
    opFor(scene[1].name,['cut',9,.5,0]);
    draw();
    const edge={name:sleeve.name,start:index+1,end:index+3,via:index+2,backward:true};
    const rear={name:scene[1].name,start:9,end:11,via:10};
    walkBook=[{name:'Panel y marca de espalda',edges:[edge,rear]}];
    const lengths=()=>walkBook[0].edges.flatMap(e=>{
     const ns=scene.find(p=>p.name===e.name).nodes;
     return [walkLength(ns,e.start,e.via)*mm,walkLength(ns,e.via,e.end)*mm]
    });
    const prior=lengths(),original=JSON.stringify(saveState());
    const context=[pair.title,percent,side].join(' · ');
    const {saved,plan}=sleeveCut.candidate({side,a:.25,b:.75,d1:80,d2:65});
    check(Math.abs(plan.areas[0]-plan.areas[1]-plan.areas[2])<.001,context+' · área');
    check(JSON.stringify(saveState())===original,context+' · vista previa');
    const file=copy(saved);
    confirmProject();
    check(openPattern(file.source,file.layer,file),context+' · apertura');
    check(walkBook[0]?.edges[0].name==='Panel de manga'&&walkBook[0].edges[0].backward,context+' · marca');
    lengths().forEach((v,j)=>check(Math.abs(v-prior[j])<.001,context+' · tramo'));
    const pairs=pattern.sleeve.pairs.filter(p=>p.equal);
    check(pairs.length>=4&&pairs.some(p=>p.cut),context+' · pares');
    maxGap=Math.max(maxGap,...pairs.map(p=>Math.abs(p.base)*mm));
    check(maxGap<.001,context+' · largo');
    const recut=JSON.stringify(saveState());
    revert(false);check(JSON.stringify(saveState())===original,context+' · deshacer');
    revert(true);check(JSON.stringify(saveState())===recut,context+' · rehacer');
    count++
   }
   const invalid=copy(saveState()),before=JSON.stringify(saveState());
   invalid.sleeve.origin.walkBook[0].edges[0].via=999;
   let rejected=false;
   try{openPattern(invalid.source,invalid.layer,invalid)}catch(e){rejected=/extremos/.test(e.message)}
   check(rejected&&JSON.stringify(saveState())===before,'Origen inválido');
   return {count,maxGap}
  });
  assert.equal(result.count,88);
  assert.deepEqual(errors,[]);
  console.log('OK ·',browser.version(),result.count,'casos de manga con marcas · diferencia máxima en mm',result.maxGap)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
