// Solo bases incluidas y modificaciones en memoria. No se envía el boceto.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'plantilla.html'))).href);
  const result=await page.evaluate(()=>{
   const check=(ok,text)=>{if(!ok)throw Error(text)};
   function open(name){
    confirmProject();
    check(openPattern(presetSource(catalogEntries.find(e=>e.name===name))),name)
   }
   function sketch(model=productModel()){
    const src=productArt(productProfile(model,model.kind),'#5083bc');
    check(!/NaN|Infinity|undefined/.test(src),'Coordenadas no válidas');
    const doc=new DOMParser().parseFromString(src,'image/svg+xml');
    const g=doc.querySelector('[data-product-sleeves]');
    check(g&&g.querySelector('g'),model.base?.name||'Manga dividida');
    return {d:g.querySelector('path').getAttribute('d'),all:g.outerHTML,cut:doc.querySelector('[data-product-cut="manga"]')}
   }
   for(const name of ['Remera de equipo','Remera raglán de vóley','Remera de manga larga de montaña']){
    open(name);
    const base=sketch();
    params.tuning={arm:10};
    check(sketch().d!==base.d,name+' largo');
    params.tuning={wrist:10};
    check(sketch().d!==base.d,name+' boca');
    const before=JSON.stringify(saveState()),model=productModel(),original=sketch(model);
    const trim=model.parts.find(p=>/puño/i.test(p.label));
    const ns=copy(trim.nodes),bounds=box(points(ns));
    trim.nodes=ns;
    for(const n of ns)n.p[1]+=(n.p[1]-bounds.y)*.3;
    const altered=sketch(model);
    check(altered.d===original.d&&altered.all!==original.all,name+' alto del puño');
    for(const n of ns)n.p[0]+=(n.p[0]-bounds.x)*.2;
    check(sketch(model).all!==altered.all,name+' ancho del puño');
    check(before===JSON.stringify(saveState()),name+' conservación de la mesa')
   }
   for(const side of ['derecha','izquierda']){
    open('Campera raglán con paneles');
    const {saved}=sleeveCut.candidate({side,a:.25,b:.75,d1:80,d2:65});
    confirmProject();
    check(openPattern(saved.source,saved.layer,saved),side);
    const split=sketch();
    check(split.cut?.querySelector('path'),side+' recorte');
    const model=productModel(),main=model.parts.find(p=>p.label==='Manga principal');
    const moved=copy(main.nodes);
    main.nodes=moved;
    const crown=moved.reduce((a,n)=>n.p[1]<a.p[1]?n:a);
    crown.p[1]-=8;
    check(sketch(model).d!==split.d,side+' copa')
   }
   return '3 remeras, largo, boca, alto y ancho de puño, ambos recortes y cambio de copa'
  });
  assert.deepEqual(errors,[]);
  console.log(result)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
