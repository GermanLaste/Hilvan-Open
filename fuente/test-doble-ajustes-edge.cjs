// Verificar las once uniones antes de los dos recortes sobre una misma campera.
const {chromium}=require('playwright-core');
const path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href);
  await page.click('#homeJacket');
  const summary=await page.evaluate(()=>{
   const source=pattern.source;
   const check=(ok,label)=>{if(!ok)throw Error(label)};
   const load=data=>{
    confirmProject();
    check(openPattern(data.source,data.layer,copy(data)),'Apertura de copia')
   };
   const state=()=>JSON.stringify(saveState());
   let count=0,maxGap=0;
   for(const [i,pair] of seamFit.options().entries())for(const n of [-5,5])
    for(const side of ['derecha','izquierda'])for(const first of [true,false]){
     confirmProject();openPattern(source);
     ops=seamFit.propose(seamFit.options(),i,n).edits;draw();
     const label=[pair.title,n,side,first].join(' · ');
     for(const sleeve of [first,!first]){
      const prior=state();
      const {saved}=sleeve?sleeveCut.candidate({side,a:.25,b:.75,d1:80,d2:65}):jacketPilot.proposal(null,[45,57,true]).split;
      check(state()===prior,label+' · vista previa');
      load(saved);
      if(sleeve===first){
       opFor(scene[0].name,['all',0,2,1]);draw()
      }else{
       const final=state();
       revert(false);check(state()===prior,label+' · historial');
       revert(true);check(state()===final,label+' · rehacer')
      }
     }
     const pairs=pattern.sleeve.pairs;
     check(scene.length===11&&pairs.length===15,label+' · piezas o pares');
     for(const p of pairs)maxGap=Math.max(maxGap,Math.abs(p.base)*mm);
     check(maxGap<.003,label+' · largo');
     count++
    }
   // Una marca intermedia sobre la parte que pasa al panel de manga.
   confirmProject();openPattern(source);
   const name=scene[3].name;
   for(const t of [.7,.5/.7,.3/.5])opFor(name,['cut',8,t,0]);
   draw();
   walkBook=[{name:'Panel',edges:[{name,start:9,end:11,via:10},{name:scene[4].name,start:0,end:2,via:1}]}];
   load(sleeveCut.candidate({side:'derecha',a:.25,b:.75,d1:80,d2:65}).saved);
   const measured=()=>walkBook[0].edges.map(e=>{
    const ns=scene.find(p=>p.name===e.name).nodes;
    return [walkLength(ns,e.start,e.via)*mm,walkLength(ns,e.via,e.end)*mm]
   }).flat();
   const lengths=measured();
   load(jacketPilot.proposal(null,[45,57,true]).split.saved);
   check(walkBook[0].edges[0].name==='Panel de manga','Falta la marca del panel');
   measured().forEach((length,i)=>check(Math.abs(length-lengths[i])<.001,'Marca desplazada'));
   const final=state();
   for(const mutate of [s=>s.mm*=2,s=>s.sleeve.origin.mm*=2,s=>s.sleeve.request.a=.1,s=>s.sleeve.origin.format='HilvanDXF6']){
    const bad=copy(saveState());
    mutate(bad);
    let rejected=false;
    try{openPattern(bad.source,bad.layer,bad)}catch{rejected=true}
    check(rejected&&state()===final,'Archivo incompatible')
   }
   return {count,maxGap}
  });
  assert.equal(summary.count,88);
  assert.deepEqual(errors,[]);
  console.log('OK',browser.version(),summary.count,'dobles, marca insertada y cuatro rechazos. Diferencia máxima (mm)',summary.maxGap)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
