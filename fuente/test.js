const fs=require("fs"),vm=require("vm"),assert=require("assert");
const sources=process.argv[2]==='--fuentes';
const html=fs.readFileSync(sources?__dirname+'/plantilla.html':process.argv[2]||'./Hilvan/Hilvan.html','utf8');
function sourceScript(){
 const local=html.split('<!-- Fuentes locales -->')[1];
 assert(local,'Falta la entrada local de Hilván');
 const files=Array.from(local.matchAll(/<script src="([\w-]+\.js)"><\/script>/g),m=>m[1]);
 assert(files[0]==='motor.js'&&files.at(-1)==='inicio.js'&&new Set(files).size===files.length,'Revisá el orden y los duplicados de la lista de fuentes');
 assert(html.includes('href="mesa.css"')&&fs.readFileSync(__dirname+'/mesa.css','utf8').includes('#pieceDrawing svg'),'Faltan los estilos locales');
 // Image en la mesa simulada sólo necesita tres referencias distintas.
 const photos=['AAAA','BBBB','CCCC'].map(data=>'data:image/png;base64,'+data);
 return ['const photos='+JSON.stringify(photos)+';',...files.map(name=>fs.readFileSync(__dirname+'/'+name,'utf8'))].join('\n');
}
if(!sources){
 assert(html.includes('#pieceDrawing svg')&&!html.includes('href="mesa.css"'),'Faltan los estilos de la mesa autónoma');
 assert(html.includes('download="Hilvan-extension.zip" href="data:application/zip;base64,UEsDB'),'Falta la extensión opcional en la mesa autónoma');
}
const script=sources?sourceScript():html.split('<script>')[1].split('</script>')[0];
function el(){let kids={};return {dataset:{},setAttribute(){},addEventListener(){},focus(){},setPointerCapture(){},releasePointerCapture(){},hasPointerCapture(){return true},getBoundingClientRect(){return {left:0,top:0}},classList:{toggle(){},contains(){return false}},value:'-1',children:[],append(n){this.children.push(n)},replaceChildren(){this.children=[]},querySelector(k){return kids[k]??=el()},close(){},showModal(){},style:{setProperty(){}}}}
const ids=Array.from(html.split('<script>')[0].matchAll(/\bid="([^"]+)"/g),x=>x[1]);
assert.equal(ids.length,new Set(ids).size);
// Los campos por eje se generan juntos. Exigir la fábrica, además de probar el DOM en Edge.
const generatedIds=new Set();
for(const prefix of ['xy','moveBy']){
 assert(script.includes(`id="${prefix}'+i+'"`),prefix);
 for(const axis of [0,1])generatedIds.add(prefix+axis)
}
for(const [,id] of script.matchAll(/\$\('([\w]+)'\)/g)){
 assert(ids.includes(id)||script.includes('id="'+id+'"')||script.includes(".id='"+id+"'")||generatedIds.has(id),id)
}
assert(!html.split('</header>')[0].includes('ChatGPT'));
assert(html.includes('Guía visual de Hilván 0.24'));
assert(!html.includes('photoLotData')&&!html.includes('const localAdsCm='),'Datos privados incrustados');
const dialogIds=Array.from(html.matchAll(/<dialog\b[^>]*\bid="([^"]+)"/g),m=>m[1]);
function testDesk(){
 const els={},events={};
 const document={querySelectorAll(q){return q==='dialog[open]'?dialogIds.map(id=>els[id]).filter(e=>e?.open):[]},getElementById(id){return els[id]??=el()},createElement:el};
 for(const k of ['modes','examples'])document.getElementById(k).children=[el(),el(),el()];
 class Image {set src(v){this.onload()}}
 class FileReader {readAsDataURL(file){this.result=file.data;this.onload()}}
 const c=vm.createContext({setTimeout,clearTimeout,document,Image,FileReader,Blob,navigator:{},window:{addEventListener(type,listener){
  const prior=events[type];events[type]=prior?e=>{prior(e);return listener(e)}:listener
 }},events,confirm:()=>true,console,assert,atob,btoa,TextDecoder,own:process.argv.includes('propias'),simulated:process.argv.includes('nube')});
 vm.runInContext(script,c);
 assert.equal(els.startupWarning?.hidden,true,'Falta el control automático de inicio');
 return c
}
// Cada caso usa una mesa nueva. La integración posterior comparte estado y se corre completa.
const cases=new Map();
function caso(name,body){
 assert(!cases.has(name),'Caso repetido · '+name);
 cases.set(name,body)
}
caso('sewformer',`{
 const piece=()=>({
  vertices:[[0,0],[12,0],[12,20],[0,20]],
  edges:[{endpoints:[0,1],curvature:[.5,.25]},{endpoints:[1,2]},{endpoints:[2,3]},{endpoints:[3,0]}]
 });
 const data=()=>({
  properties:{curvature_coords:'relative',units_in_meter:100},
  pattern:{panel_order:['top_back','top_front'],panels:{top_front:piece(),top_back:piece()},
   stitches:[[{panel:'top_front',edge:1},{panel:'top_back',edge:3}]]}
 });
 const before=JSON.stringify([params,ops,mm,pattern,dirty,currentPhoto]);
 const {parts,seams}=sewFormer.read(data());
 assert.equal(parts[0].name,'top_back');assert.equal(seams[0][0].part,parts[1]);
 assert.deepEqual(curve(parts[0].nodes,0,.5),[6,-1.5]);
 assert.equal(lengthOf(parts[0].nodes,3),20);
 const empty=data();empty.pattern.stitches=[];
 assert.equal(sewFormer.read(empty).seams.length,0);
 for(const change of [
  (p,d)=>d.properties.curvature_coords='absolute',
  p=>p.panel_order.reverse().pop(),p=>p.panel_order[0]='top_front',
  p=>p.stitches[0][1].edge=4,p=>p.stitches[0][1].panel='constructor',
  p=>p.stitches.push(p.stitches[0]),p=>p.stitches=null,
  (p,d,f)=>f.edges[3].endpoints[1]=1,(p,d,f)=>f.vertices[1][0]=Infinity,
  (p,d,f)=>f.vertices[1]=[0,0],(p,d,f)=>f.vertices[1]=[12,30],
  (p,d,f)=>f.edges[0].curvature=[.5,5],(p,d,f)=>f.edges[0].curvature=[-1,0],
  (p,d,f)=>f.edges[0].curvature=[null,0],(p,d,f)=>f.vertices.push([1,4])
 ]){
  const d=data();change(d.pattern,d,d.pattern.panels.top_front);
  assert.throws(()=>sewFormer.read(d))
 }
 assert.equal(before,JSON.stringify([params,ops,mm,pattern,dirty,currentPhoto]));
 console.log('OK SewFormer · curvas, pares, rechazo de contornos y uniones inválidos, edición intacta')
}`);
caso('cuello',`{
 const entry=catalogEntries.find(e=>e.name===trackName),source=presetSource(entry);
 const tuning={bodyLength:-2,chest:2,flare:-1};
 const old={format:'HilvanDXF4',garment:trackName,source,layer:'1',ops:{},
  mm:preparePattern(source).scale,tuning,photo:''};
 const reopen=(saved=old)=>assert(openPattern(saved.source,saved.layer,saved));
 const field=(id,value)=>{$(id).value=String(value);$(id).oninput()};
 const goal=(height=83,heightTolerance=.5,zip=676,zipTolerance=.2)=>{
  field('collarHeight',height);field('collarTolerance',heightTolerance);
  field('zipLength',zip);field('zipTolerance',zipTolerance)
 };
 const click=id=>$(id).onclick();
 const number=(actual,expected)=>assert(Math.abs(actual-expected)<1e-7,[actual,expected]);
 const state=()=>JSON.stringify(saveState());
 const snapshot=()=>JSON.stringify(currentShapes());
 const rejected=(message)=>{
  const saved=state(),drawing=snapshot(),history=before.length;
  click('collarPropose');assert($('collarAccept').hidden);
  assert.match($('collarResult').textContent,message);
  assert.equal(state(),saved);assert.equal(snapshot(),drawing);assert.equal(before.length,history)
 };
 reopen();
 const current=collarGeometry(params.tuning);
 number(current.height,78);number(current.zip,671.4);
 click('reviewOpen');goal();
 const saved=state(),drawing=snapshot();
 click('collarPropose');assert(!$('collarAccept').hidden);
 assert.match($('collarResult').textContent,/82,68.*165,36.*676,08/);
 click('collarCancel');assert.equal(state(),saved);assert.equal(snapshot(),drawing);assert.equal(before.length,0);
 click('collarPropose');click('collarAccept');
 assert.equal(before.length,1);assert.deepEqual(params.tuning,{...tuning,collar:6});
 const applied=collarGeometry(params.tuning);
 number(applied.height,82.68);number(applied.strip,165.36);number(applied.zip,676.08);
 assert.match($('collarShape').textContent,/Dentro de la tolerancia/);
 const first=state();
 assert.deepEqual(JSON.parse(first).collarGoals,{height:83,heightTolerance:.5,zip:676,zipTolerance:.2});
 click('collarPropose');click('collarAccept');
 assert.equal(state(),first);assert.equal(before.length,1);
 revert(false);assert.equal(state(),saved);assert.equal(snapshot(),drawing);
 revert(true);assert.equal(state(),first);
 reopen(JSON.parse(first));click('reviewOpen');
 assert.equal(currentPhoto,'');assert.equal(+$('collarHeight').value,83);
 assert.match($('collarResult').textContent,/82,68.*676,08/);
 field('zipLength','676,9');field('zipTolerance','0,1');
 click('collarPropose');click('collarAccept');assert.equal(params.tuning.collar,7);
 number(collarGeometry(params.tuning).zip,676.86);
 goal(90,0,'','');rejected(/85,80.*4,20/);
 goal(83,'',676,.2);rejected(/tolerancia/);
 goal(83,.5,676,'');rejected(/tolerancia/);
 goal(83,.5,676,.2);$('protectCollar').checked=true;rejected(/protegido.*Tapacierre/);
 $('protectCollar').checked=false;
 const tied=proposeCollar({height:78.39,heightTolerance:.39},false);assert.equal(tied.k,1);
 reopen();assert.equal(proposeCollar({height:78.39,heightTolerance:.39},false).k,0);
 assert.equal(proposeCollar({height:78.78,heightTolerance:0},false).k,1);
 for(const modify of [
  ()=>{mm=0},()=>{mm*=1.01},()=>{$('editLayer').value='otra'},
  ()=>{opFor(pattern.parts[4].name,['p',0,1,0])},
  ()=>{params.tuning.bodyLength=-1},()=>{$('collarHeight').value='84'},
  ()=>{reopen({...old,source:{...source}})}
 ]){
  reopen();click('reviewOpen');goal();click('collarPropose');
  const apply=$('collarAccept').onclick;assert(apply);
  modify();const mixed=state();apply();
  assert.equal(state(),mixed);assert.match($('collarResult').textContent,/Volvé a calcular/)
 }
 reopen({...old,mm:0});click('reviewOpen');goal();rejected(/escala nominal/);
 reopen();opFor(pattern.parts[4].name,['p',0,1,0]);click('reviewOpen');goal();rejected(/retoque/);
 reopen();params.tuning['h'+pattern.shape.groups.get(pattern.parts[5].group).id]=1;
 click('reviewOpen');goal();rejected(/retoque/);
 reopen({...old,photo:photos[0]});
 opFor(pattern.parts[4].name,['all',0,3,0]);opFor(pattern.parts[3].name,['p',0,1,0]);
 click('reviewOpen');goal();click('collarPropose');click('collarAccept');
 assert.equal(currentPhoto,photos[0]);assert.equal(params.tuning.collar,6);assert.equal(Object.keys(ops).length,2);
 const other=presetSource(catalogEntries.find(e=>e.name==='Campera de entrenamiento'));
 assert(openPattern({...other,name:source.name}));click('reviewOpen');
 assert($('collarFields').hidden);rejected(/trazado original/);
 const bare={format:'HilvanDXF1',source,layer:'1',ops:{},mm:old.mm,photo:''};
 reopen(bare);click('reviewOpen');goal(78,0,'','');click('collarPropose');click('collarAccept');
 const zero=JSON.parse(state());
 assert.equal(zero.format,'HilvanDXF1');assert(!zero.tuning);assert.deepEqual(zero.collarGoals,{height:78,heightTolerance:0});
 reopen(zero);number(collarGeometry(params.tuning).height,78);
 const beforeInvalid=state();
 for(const collarGoals of [null,{height:'78',heightTolerance:0},{height:78,heightTolerance:-1},
  {height:78,heightTolerance:0,approval:true},{height:78,heightTolerance:0,zip:676}]){
  assert.throws(()=>openPattern(source,'1',{...bare,collarGoals}),/tolerancia/);
  assert.equal(state(),beforeInvalid)
 }
 console.log('OK D82 · cuello-tapacierre, geometría, compatibilidad, objetivos, protecciones e historial');
}`);
caso('foto',`{
 const reading={prenda:'Campera',visible:true,rasgos:'Campera con cierre, cuello alto, panel lateral y manga raglán.',
  proporcion:.90,silueta:[95,100,94],detalles:['Raglán','Panel lateral','Cuello alto','Cierre'],manga:'larga'};
 const enter=()=>{$('answer').value=JSON.stringify(reading);return $('answer').oninput()};
 const start=index=>{
  clear();displayPhoto('');reference(photos[index]);toggleReading(true);
  $('garment').value='Campera';$('garment').onchange()
 };
 const recommend=()=>$('matches').children.find(button=>button.className==='recommended');
 start(0);
 const preview=presetPreview,calculate=catalogProposal;
 let thumbnails=0,plans=0;
 presetPreview=parts=>{thumbnails++;return preview(parts)};
 catalogProposal=(...args)=>{plans++;return calculate(...args)};
 const first=enter(),card=recommend(),children=$('matches').children.slice();
 assert.equal(first.answer.entry.name,trackName);
 assert.equal(thumbnails,3);assert.equal(plans,1);
 assert(card);review();
 assert.equal(thumbnails,3);assert.equal(plans,2);
 assert($('matches').children.every((el,i)=>children[i]===el));
 $('answer').value='{';card.onclick();
 assert(!params&&$('apply').disabled&&$('error').textContent);
 enter();const previous=recommend();
 start(1);enter();previous.onclick();assert(!params);
 recommend().onclick();
 assert.equal(currentPhoto,photos[1]);assert.deepEqual(params.tuning,first.answer.changes);
 const geometry=JSON.stringify(currentShapes()),source=pattern.source.name;
 assert.equal(before.length,1);revert(false);assert.deepEqual(params.tuning,{});
 revert(true);assert.equal(JSON.stringify(currentShapes()),geometry);
 start(1);enter();$('apply').onclick();
 assert.equal(pattern.source.name,source);assert.equal(JSON.stringify(currentShapes()),geometry);
 console.log('OK D83 · una grilla final, propuestas reutilizadas, lectura vigente y geometría de tarjeta');
}`);
caso('detalles',`{
 clear();displayPhoto('');
 const item={tipo:'bolsillo_aplicado',vista:'frente',zona:'pecho',caja:[620,240,840,480],estado:'visible'};
 const reading={prenda:'Remera',visible:true,rasgos:'Remera azul',manga:'corta',proporcion:.98,
  silueta:[97,100,99],elementos:[item]};
 const answer=obj=>{$('answer').value=JSON.stringify(obj);return $('answer').oninput()?.answer};
 const boxy=catalogEntries.find(e=>e.name==='Remera boxy');
 assert(openPattern(presetSource(boxy),'',null,photos[0]));
 params.tuning={sleeve:2};opFor(scene[1].name,['all',0,2,1]);draw();
 $('garment').value=autoTarget;toggleReading(true);
 const snapshot=()=>JSON.stringify([saveState(),vectorExport(scene),before.length]);
 const prior=snapshot();
 for(const rasgos of ['Frente incompleto','Vista posterior','De perfil','Delantero oculto','Prenda espejada']){
  const result=answer({...reading,rasgos});
  assert(!result.query.flat,rasgos);assert.deepEqual(result.changes,{})
 }
 assert(!answer({...reading,elementos:[item,item]}));assert($('error').textContent);
 const result=answer(reading);
 assert(result.query.flat&&result.same);assert.deepEqual(result.changes,{});
 $('readingType').value='Buzo';assert(!review().query.flat);
 $('readingType').value='Pantalón';assert(!review().query?.elements);
 answer({...reading,rasgos:'Frente incompleto'});$('apply').onclick();
 assert.match($('status').textContent,/Bolsillo pendiente/);
 assert.equal(snapshot(),prior)
 console.log('OK detalles · frente ambiguo, duplicados, cambio de prenda y protección de la copia');
}`);
// Recorrido de referencia de AGENTS.md. Medir sobre el dibujo actual, no sobre
// las longitudes de catálogo que conserva seamFit.options().
caso('referencia',`{
 const cuff='Boca de manga y puño';
 const snapshot=()=>JSON.stringify([saveState(),vectorExport(scene)]);
 const measure=title=>{
  const pair=seamFit.options().find(p=>p.title===title);
  assert(pair,title);
  return [pair.A,pair.B].map(edges=>edges.reduce((sum,e)=>{
   const part=scene.find(p=>p.name===e.part.name);
   return sum+walkLength(part.nodes,e.start,e.end)*mm*(e.weight||1)
  },0))
 };
 function adjust(title,percent){
  const prior=snapshot(),lengths=measure(title);
  openReview();
  $('seamChoice').value=String(seamFit.options().findIndex(p=>p.title===title));
  $('seamChoice').onchange();
  $('seamAmount').value=String(percent);
  $('seamAmount').onkeydown({key:'Enter',preventDefault(){}});
  assert(!$('seamApply').hidden,$('seamResult').textContent);
  assert.equal(snapshot(),prior,'La propuesta modificó la copia');
  $('seamApply').onclick();
  measure(title).forEach((n,i)=>assert(Math.abs(n-lengths[i]*(1+percent/100))<.001,title))
 }
 for(const [name,neck] of [['Camisa de vestir',['Escote, pie y cuello','Pie y cuello']],['Buzo con capucha',['Escote y capucha']]]){
  assert(openPattern(presetSource(catalogEntries.find(e=>e.name===name))));
  adjust(neck[0],7);
  const first=snapshot(),expected=neck.flatMap(measure);
  const checkNeck=()=>neck.flatMap(measure).forEach((n,i)=>assert(Math.abs(n-expected[i])<.001,name+' · recorrido de cuello'));
  adjust(cuff,5);checkNeck();
  const second=snapshot(),saved=JSON.parse(second)[0];
  revert(false);assert.equal(snapshot(),first);
  revert(true);assert.equal(snapshot(),second);
  assert(openPattern(saved.source,saved.layer,saved));
  assert.equal(snapshot(),second);checkNeck()
 }
 console.log('OK referencia · camisa y buzo, cuello +7 %, puño +5 %, recorridos, historial, JSON y SVG');
}`);
caso('seleccion',`{
 clear();displayPhoto('');connectorLot=[];originals=[];
 const profiles=photoCatalog('Campera');
 const track=profiles.find(e=>e.name===trackName);
 const training=profiles.find(e=>e.name==='Campera de entrenamiento');
 const pair=[track,training];
 const fixed={family:'CAMPERAS',garment:'Campera',visual:true,tags:[],ratio:.87,sleeve:'long',observedSleeve:'long'};
 const score=(shape,q)=>Math.sqrt(shapeError(shape,q));
 const exhaustiveShapes=new Map(pair.map(e=>{
  const model=photoModel(e.base),candidates=[];
  for(let bodyLength=-3;bodyLength<=3;bodyLength++)for(let chest=-3;chest<=3;chest++)for(let flare=-3;flare<=3;flare++){
   const t={bodyLength,chest,flare};
   const parts=model.parts.map(p=>tunedPart(p,t,model.shape));
   const front=assembleFront(e.family,parts.map((p,i)=>describeLotPiece(p,i,true)),parts,true,null,!!e.silhouette.band);
   assert(front);candidates.push(front)
  }
  assert.equal(candidates.length,343);
  return [e,candidates]
 }));
 for(const hem of [.88,.91,.94]){
  const q={...fixed,widths:[.89,1,hem]};
  const exhaustive=pair.map(e=>({e,error:Math.min(...exhaustiveShapes.get(e).map(s=>score(s,q)))}))
   .sort((a,b)=>a.error-b.error);
  assert.equal(lotCandidate(pair,q,null).entry,track);
  const compared=compareReachableJackets(pair,q,catalogProposal);
  assert.equal(compared.winner,training);
  assert.equal(compared.winner,exhaustive[0].e);
  assert(Math.abs(compared.rows.get(training).error-exhaustive[0].error)<1e-8);
 }
 const forTrack={...fixed,ratio:track.silhouette.ratio,widths:track.silhouette.widths,
  tags:['Raglán','Panel lateral','Cierre','Cuello alto','Bolsillo']};
 const compared=compareReachableJackets(profiles,forTrack,catalogProposal);
 assert.equal(compared.winner,track);
 assert.match(compared.rows.get(track).note,/confirmar si hay bolsillo/);
 assert.match(compared.rows.get(training).note,/Falta confirmar/);
 const short=profiles.find(e=>e.name==='Campera corta');
 assert.match(compared.rows.get(short).note,/incompatible/);
 assert(compareReachableJackets([track,{...track}],forTrack,catalogProposal).tie);
 assert(!compareReachableJackets(profiles,{...forTrack,widths:null},catalogProposal).winner);
 assert(!compareReachableJackets(profiles,{...forTrack,worn:true},catalogProposal).winner);
 const testParts=layoutPreset(()=>[band('Delantero',305,500),band('Espalda',305,500),
  band('Manga',150,350),band('Bolsillo',140,120)]);
 const saved={name:'Campera Guardada de ensayo.dxf',text:drawDxf(testParts,1)};
 const adsShapes=testParts.map(p=>({label:p.label==='Manga'?'Manga larga':p.label,
  nodes:p.nodes.map(n=>({p:[n.p[0],-n.p[1]]}))}));
 const adsSource={name:'Campera de ensayo.ads',text:'HilvanADS1\\n'+JSON.stringify({version:'7.8',sizes:1,shapes:adsShapes})};
 const adsModel=preparePattern(adsSource),key=adsGeometryKey(adsSource.text);
 const ads={...lotDescription('CAMPERAS','Campera de ensayo',adsModel.parts),key,name:adsSource.name,
  path:'Adultos/Campera de ensayo.ads',sizes:['M'],version:'7.8'};
 assert(ads.silhouette);setPhotoLot({name:'Ficticio',entries:[ads],drawings:{[key]:adsSource.text}});
 originals=[saved];
 const [own]=savedPhotoEntries('CAMPERAS');
 assert(own.silhouette);
 const ownGoal={...fixed,ratio:own.silhouette.ratio,widths:own.silhouette.widths,tags:['Bolsillo']};
 const mixed=compareReachableJackets(profiles.concat(own,ads),ownGoal,catalogProposal);
 assert.equal(mixed.rows.size,profiles.length+2);
 assert.equal(mixed.winner,own);
 assert.match(mixed.rows.get(ads).note,/Escala sin confirmar/);
 assert.match(mixed.rows.get(own).note,/boca y fondo/);
 const read=()=>{
  $('answer').value=JSON.stringify({prenda:'Campera',visible:true,rasgos:'Campera recta con bolsillo.',
   proporcion:ownGoal.ratio,silueta:ownGoal.widths.map(v=>Math.round(v*100)),manga:'larga',detalles:['Bolsillo']});
  return $('answer').oninput()
 };
 reference(photos[0]);toggleReading(true);$('garment').value='Campera';$('garment').onchange();
 const result=read();
 assert.equal(result.match.entry.saved,saved);
 assert.equal($('matches').children.length,3);
 $('apply').onclick();
 assert.equal(pattern.source.text,saved.text);
 assert.equal(currentPhoto,photos[0]);
 const geometry=JSON.stringify(currentShapes());
 assert(openPattern(presetSource(track.base),'',null,photos[0]));
 params.tuning.chest=2;
 params.collarGoals={height:83,heightTolerance:.5,zip:676,zipTolerance:.2};
 opFor(pattern.parts[0].name,['p',0,1,0]);draw();
 const beforeState=JSON.stringify(saveState()),history=before.length;
 toggleReading(true);$('garment').value='Campera';$('garment').onchange();read();
 assert.match($('summary').textContent,/conserva la copia de la mesa/);
 $('apply').onclick();
 assert.equal(JSON.stringify(saveState()),beforeState);
 assert.equal(before.length,history);
 assert.notEqual(JSON.stringify(currentShapes()),geometry);
 const hood=garmentBases('Campera').find(e=>e.name==='Campera raglán con capucha');
 assert(openPattern(presetSource(hood),'',null,photos[0]));
 const hoodRead=()=>{
  toggleReading(true);$('garment').value='Campera';$('garment').onchange();
  $('answer').value=JSON.stringify({prenda:'Campera',visible:true,rasgos:'Campera de ensayo.',
   proporcion:.87,silueta:[89,100,94],manga:'larga',detalles:[]});
  return $('answer').oninput()
 };
 const opened=pattern;
 const proposed=hoodRead();
 assert.equal(proposed.answer.entry,hood);
 assert.equal($('apply').textContent,'Aplicar ajustes a mi copia');
 assert.deepEqual(proposed.answer.changes,{chest:-2,flare:-2});
 assert.deepEqual(params.tuning,{});
 $('apply').onclick();
 assert.equal(pattern,opened);assert.deepEqual(params.tuning,{chest:-2,flare:-2});
 assert.equal(currentPhoto,photos[0]);assert.equal(before.length,1);
 revert(false);assert.deepEqual(params.tuning,{});
 revert(true);assert.deepEqual(params.tuning,{chest:-2,flare:-2});
 hoodRead();assert.equal($('apply').textContent,'Seguir con mi copia');
 for(const factor of [0,opened.scale*1.1]){
  assert(openPattern(presetSource(hood),'',null,photos[0]));
  mm=factor;draw();
  hoodRead();assert.equal($('apply').textContent,'Seguir con mi copia');
  $('apply').onclick();assert.deepEqual(params.tuning,{})
 }
 console.log('OK D84 · referencia exhaustiva, requisitos, empate, tres orígenes y copia protegida');
}`);
caso('tramos',`{
 const strip=(n,y)=>[0,'LWPOLYLINE',8,1,90,5,70,1,10,0,20,y,10,n,20,y,10,200,20,y,10,200,20,y+40,10,0,20,y+40];
 const source={name:'Tramos.dxf',text:[0,'SECTION',2,'HEADER',9,'$INSUNITS',70,4,0,'ENDSEC',0,'SECTION',2,'ENTITIES',...strip(100,0),...strip(105,60),0,'ENDSEC',0,'EOF'].join(String.fromCharCode(10))};
 assert(openPattern(source));setTool('seam');
 $('displayUnit').value='mm';$('displayUnit').onchange();
 const geometry=JSON.stringify(scene);
 chooseWalk(scene[0],0,2);chooseWalk(scene[1],0,2);
 const controls=i=>$('walkRows').children[i].children[3].children;
 const markVia=(i,n)=>{const select=controls(i)[0].children[0];select.value=n;select.onchange()};
 const result=i=>$('walkIntervals').children[i+2].children.map(c=>c.textContent);
 markVia(0,'1');markVia(1,'1');
 assert.deepEqual(result(0),['1','100','105','+5']);assert.deepEqual(result(1),['2','100','95','-5']);
 assert.equal($('walkDelta').textContent,'Diferencia ≈ 0 mm');
 assert.equal(JSON.stringify(scene),geometry);
 const saved=copy(saveState());
 const reviewTramos=(expected='0',margin='0')=>reviewPattern({...reviewDefaults(),expected,margin}).rows.filter(r=>r.action?.tool==='seam');
 const tramos=()=>reviewTramos().find(r=>r.action.intervals);
 const alert=tramos();
 assert(alert,'Falta el control por tramos');
 assert.equal(alert.level,'warn');assert.match(alert.title,/compensan/);
 assert.match(alert.body,/Tramo 1 .*A − B = -5 mm/);assert.match(alert.body,/Tramo 2 .*A − B = [+]5 mm/);
 assert.match(alert.body,/total.*0 mm/i);
 assert.match(alert.body,/ya estaban en la base/);
 assert(alert.body.includes('Base A − B = -5 mm · Cambio = 0 mm'));
 assert.equal(reviewTramos('0','10').find(r=>r.action.intervals).level,'warn');
 assert.equal(reviewTramos('','').find(r=>r.action.intervals).level,'warn');
 assert.equal(reviewTramos().find(r=>!r.action.intervals).level,'info');
 assert.equal(reviewTramos('2','1').find(r=>!r.action.intervals).level,'warn');
 assert.deepEqual(saveState(),saved);
 controls(1)[1].onclick();assert.equal(result(0)[3],'-5');
 assert.match(tramos().body,/Tramo 1 .*A − B = [+]5 mm/);
 revert(false);assert.deepEqual(saveState(),saved);revert(true);
 const reversed=copy(saveState());
 assert(openPattern(source,reversed.layer,reversed));assert.deepEqual(saveState(),reversed);
 assert.deepEqual(result(0),['1','100','95','-5']);
 const bad=copy(saved);
 for(const via of [0,2,3,-1,1.5,'1',null]){
  bad.walks[0].via=via;assert.throws(()=>openPattern(source,bad.layer,bad),/extremos/);
  assert.deepEqual(saveState(),reversed)
 }
 remember(lastSnap());opFor(scene[0].name,['cut',0,.5,0]);draw();
 assert.equal(walks[0].via,2);assert.equal(result(1)[3],'+5');
 const cut=copy(saveState());assert(openPattern(source,cut.layer,cut));assert.deepEqual(saveState(),cut);
 $('displayUnit').value='cm';$('displayUnit').onchange();assert.equal(result(0)[3],'-0,5');
 $('walkRows').children[1].children[2].children[1].onclick();
 assert(!('via' in walks[1])&&!('backward' in walks[1]));
 assert.equal(tramos().level,'pending');
 assert(openPattern(source,saved.layer,{...saved,mm:0}));
 assert.match($('walkIntervals').children[0].textContent,/u sin escala/);
 $('compareMeasures').onclick();assert.match($('measureContext').textContent,/u · falta calibrar/);$('closeMeasures').onclick();
 assert.equal(tramos().level,'warn');assert(!tramos().body.includes('mm'));assert.match(tramos().body,/ u/);
 assert(openPattern(source,saved.layer,saved));
 remember(lastSnap());opFor(scene[1].name,['p',1,-5/mm,0]);draw();
 assert.equal(tramos().level,'info');
 assert(tramos().body.includes('Base A − B = -5 mm · Cambio = +5 mm'));
 assert(tramos().body.includes('Base A − B = +5 mm · Cambio = -5 mm'));
 opFor(scene[1].name,['p',2,3/mm,0]);draw();
 assert.equal(tramos().level,'warn');assert(!tramos().title.includes('compensan'));
 assert.match(tramos().body,/Tramo 2 .*A − B = -3 mm/);
 assert(openPattern(source,saved.layer,saved));
 opFor(scene[0].name,['bend',0,0,0]);opFor(scene[0].name,['r',0,0,40]);draw();
 const curveAlert=tramos();assert.equal(curveAlert.level,'warn');assert.match(curveAlert.body,/A − B = -4,4/);
 opFor(scene[0].name,['cut',0,.45,0]);draw();
 assert.equal(tramos().body,curveAlert.body);
 const displaced=copy(saveState());
 assert(openPattern(source,displaced.layer,displaced));assert.equal(tramos().body,curveAlert.body);
 const noMatch=copy(scene);noMatch[0].nodes[0].edge=999;
 assert.equal(originalWalkIntervals(noMatch),null);
 assert(openPattern(source,saved.layer,saved));
 opFor(scene[1].name,['all',0,10,20]);draw();assert.equal(tramos().body,alert.body);
 opFor(scene[1].name,['cut',0,.5,0]);opFor(scene[1].name,['cut',1,.5,0]);draw();
 assert.equal(tramos().body,alert.body);
 setWalkVia(1,1);
 assert(tramos().body.includes('Base A − B = +47,5 mm · Cambio = 0 mm'));
 opFor(scene[1].name,['p',1,2/mm,0]);draw();
 assert(tramos().body.includes('Base A − B = +47,5 mm · Cambio = -2 mm'));
 const equal=copy(saved);equal.source.text=equal.source.text.replace('105','100');
 equal.ops[scene[1].name]=[['p',1,5/mm,0]];
 assert(openPattern(equal.source,equal.layer,equal));
 assert(tramos().body.includes('aparecieron al editar'));
 assert(tramos().body.includes('Base A − B = 0 mm · Cambio = -5 mm'));
 $('clearWalk').onclick();assert($('walkIntervals').hidden);
 const wrap={name:scene[0].name,start:4,via:0,end:1};
 assert.deepEqual(checkedWalks([wrap,null],scene,{}),[wrap,null]);
 console.log('OK D87 · tramos, signos, sentido, historial, reapertura, inserción, escala y validación');
 console.log('OK D88 · diferencias compensadas, sentido, escala, curva y criterio del total independiente');
 console.log('OK D89 · referencia original, edición, traslación, inserciones, reapertura y correspondencia dudosa');
}`);
caso('campera',`{
 const entry=catalogEntries.find(e=>e.name===trackName),src=presetSource(entry);
 const load=()=>assert(openPattern(src)),click=id=>$(id).onclick();
 load();
 const q=jacketPilot.sample(),state=()=>JSON.stringify(saveState());
 const initial=state(),propose=(levels=[45,57,true])=>jacketPilot.proposal(q,levels);
 const seam=()=>autoStitches.compare(pattern.parts,patternShapes(ops),pattern.shape.preset)[0];
 const preview=propose(),out=preview.split.saved;
 assert.equal(state(),initial);assert.deepEqual(preview.tuning,{chest:-3,flare:-3,bodyLength:-3});
 const profile=catalogProfile(entry,'CAMPERAS');
 const actualError=shapeError(reachableFront(profile,preview.parts,true),q);
 assert(actualError<shapeError(projectedCatalog(profile,catalogProposal(entry,q).changes),q));
 assert.equal(preparePattern(out.source).parts.length,10);
 const nine=propose([45,57]).split.saved;
 assert.equal(preparePattern(nine.source).parts.length,9);
 assert.equal(out.photo,'');assert(!out.tuning);
 assert.throws(()=>propose([20,45]),/alturas/);
 assert.throws(()=>propose([88,32,true]),/costado|cruce/);
 const alternative=levels=>jacketPilot.proposal(q,levels,{allowFrontOnly:true});
 assert.throws(()=>propose([60,45,true]),/costado/);
 const short=alternative([60,45,true]).split;
 assert(short.alternative&&!short.extra);
 assert.deepEqual(short.saved,propose([60,45,false]).split.saved);
 assert(!alternative([45,57,true]).split.alternative);
 assert.throws(()=>alternative([31,60,true]),/alturas/);
 assert.throws(()=>alternative([60,NaN,true]),/alturas/);
 const nearby=levels=>jacketPilot.proposal(q,levels,{allowFrontOnly:true,allowNearby:true}).split;
 for(const left of [80,88]){
  const trial=nearby([left,32,true]),v=trial.nearby;
  assert(v&&v.left===left&&v.right===32&&v.level>32&&v.level<33);
  assert(!trial.extra&&trial.alternative);
  assert.deepEqual(trial.saved,propose([left,v.level,false]).split.saved);
  assert.deepEqual(trial.saved,nearby([left,32,false]).saved);
  assert.equal(trial.saved.photo,'');
 }
 assert(!nearby([60,45,true]).nearby);
 assert(!nearby([45,57,true]).nearby);
 assert.throws(()=>nearby([80,31,true]),/alturas/);
 click('reviewOpen');
 $('jacketCut').checked=$('jacketExtend').checked=true;
 $('jacketLeft').value='60';$('jacketRight').value='45';click('jacketPreview');
 assert(!$('jacketAlternative').hidden&&$('jacketSave').disabled&&$('jacketReference').hidden);
 $('jacketLeft').value='80';$('jacketRight').value='32';click('jacketPreview');
 assert($('jacketDetail').hidden);
 params.tuning={bodyLength:-2,chest:-3,flare:-3};click('jacketPreview');
 assert(!$('jacketDetail').hidden&&$('jacketSave').disabled&&!$('jacketConfirm').checked);
 assert.match($('jacketAltTitle').textContent,/Diagonal cercana/);
 assert.equal($('jacketRight').value,'32');
 $('jacketConfirm').checked=true;$('jacketConfirm').onchange();
 $('jacketLeft').value='88';$('jacketLeft').oninput();
 assert(!$('jacketConfirm').checked&&$('jacketDetail').hidden&&!$('jacketSave').onclick);
 $('jacketRight').value='90';$('jacketRight').oninput();click('jacketPreview');
 assert($('jacketAlternative').hidden&&$('jacketSave').hidden&&!$('jacketSave').onclick);
 click('reviewClose');load();
 const oldScale=mm;mm=0;assert.throws(()=>propose(),/escala/);mm=oldScale;
 assert.equal(state(),initial);
 const name=scene[0].name,panel=scene[2].name;
 opFor(name,['p',21,5/mm,0]);draw();
 const prior=state(),beforePair=seam();
 assert(Math.abs(beforePair.a-beforePair.b)*mm>1);
 jacketPilot.rememberReading(q);click('reviewOpen');
 const example=()=>{
  $('jacketCut').checked=$('jacketExtend').checked=true;
  $('jacketLeft').value='45';$('jacketRight').value='57';click('jacketPreview')
 };
 example();
 assert(!$('jacketApply').hidden&&!$('jacketSave').hidden);
 assert.equal(state(),prior);assert.match($('jacketResult').textContent,/8 → 10 piezas/);
 $('jacketLeft').value='51';click('jacketApply');assert.equal(state(),prior);
 example();click('jacketApply');
 assert.deepEqual(params.tuning,preview.tuning);assert.equal(ops[panel][0][1],20);
 const afterPair=seam();assert(Math.abs(afterPair.a-afterPair.b)*mm<.001);
 const corrected=state();assert(!propose().changed);
 revert(false);assert.equal(state(),prior);revert(true);assert.equal(state(),corrected);
 const fixed=JSON.parse(corrected);assert(openPattern(src,fixed.layer,fixed));assert.equal(state(),corrected);
 opFor(panel,['p',20,-2/mm,0]);assert.throws(()=>propose(),/dos lados/);
 load();opFor(panel,['p',22,0,3/mm]);assert.equal(propose().edits[name][0][1],19);
 load();opFor(name,['p',18,13/mm,0]);assert.throws(()=>propose(),/12 mm/);
 load();opFor(name,['cut',13,.4,0]);assert.throws(()=>propose(),/retoques/);
 load();params.tuning={chest:1,collar:3};params.collarGoals={height:80,heightTolerance:1};
 const protectedPlan=propose();assert.equal(protectedPlan.tuning.chest,1);assert.equal(protectedPlan.tuning.collar,3);assert(!protectedPlan.tuning.bodyLength);
 load();assert(openPattern(out.source,out.layer,out));
 assert(!jacketPilot.eligible());assert.deepEqual(saveState(),out);
 const [a,b]=walks.map((w,i)=>walkLength(scene[i].nodes,w.start,w.end));
 assert(Math.abs(a-b)*mm<.001);assert.equal(scene.length,10);
 assert.equal(reviewPattern(reviewDefaults()).rows.find(r=>r.action?.intervals).level,'info');
 const generatedRows=()=>reviewPattern(reviewDefaults()).rows.filter(r=>r.action?.pair?.generated);
 assert.equal(generatedRows().length,12);
 assert(generatedRows().every(r=>r.level==='suggest'));
 assert.equal(jacketPilot.cutPairs({...pattern,source:{...out.source,text:out.source.text+' '}}).length,0);
 const cutRow=()=>generatedRows().find(r=>r.title==='Recorte nuevo · panel');
 const segment=cutRow().action.pair.B[0];
 assert.equal(segment.via,1);
 const [u,v]=segment.part.nodes.map(k=>k.p);
 opFor(segment.part.name,['p',1,(u[0]-v[0])/5,(u[1]-v[1])/5]);
 const shifted=cutRow();
 assert(Math.abs(shifted.action.pair.change)*mm<.001);
 assert.equal(shifted.level,'warn');
 assert(shifted.body.includes('Diferencia por tramo'));
 assert(openPattern(out.source,out.layer,out));
 opFor(segment.part.name,['cut',0,.5,0]);
 assert.equal(cutRow().action.pair.B[0].via,2);
 opFor(segment.part.name,['p',2,0,5/mm]);
 assert.equal(cutRow().level,'warn');
 assert.deepEqual(walks,out.walks);
 assert(openPattern(nine.source,nine.layer,nine));
 assert.equal(generatedRows().length,9);
 assert.throws(()=>propose(),/catálogo/);
 click('reviewOpen');assert($('jacketReview').hidden);click('reviewClose');
 const pixels=new Uint8ClampedArray(200*200*4);
 const scan={rect:[0,0,1,1],ratio:1,widths:[1,1,1],family:'REMERAS',sleeve:'long'};
 const line=()=>jacketPilot.detectLine(pixels,200,200,scan);
 assert.equal(line(),null);
 for(let y=0;y<200;y++)for(let x=0;x<200;x++){
  pixels.set([y>90+.35*Math.abs(x-100)?180:20,60,60,255],(y*200+x)*4)
 }
 assert.deepEqual(line(),[45,57]);scan.uncertain=true;assert.equal(line(),null);
 scan.uncertain=false;
 for(let i=0;i<pixels.length;i+=4)if(i/4%200<100)pixels[i]=20;
 assert.equal(line(),null);
 console.log('OK D90 · campera, detección simétrica, corrección reversible, protección y reapertura del recorte');
 console.log('OK D91 · uniones del recorte, marcas, inserción y alerta al editar');
}`);
caso('silueta',`{
 const w=320,h=320,image=new Uint8ClampedArray(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const t=(y-30)/250,u=Math.abs(x-160);
  const width=109*(t<.12?.32+4.6*t:t<.35?.88:t<.6?.89+.11*(t-.35)/.25:1-.06*(t-.6)/.3);
  let color=[242,243,244];
  if(t>=0&&t<1){
   if(t>.08&&t<.96&&u<Math.min(153,62+420*t)&&u>Math.min(120,37+t*310))color=[44,68,99];
   if(u<=width)color=u<2?[222,221,216]:t>=.45+.12*u/76.3?[22,55,88]:[52,163,160]
  }
  image.set([...color,255],4*(y*w+x))
 }
 const original=image.slice();
 assert.equal(lotPhotoShape(image,w,h),null);
 const shape=jacketPilot.jacketShape(image,w,h);
 assert.deepEqual(jacketPilot.detectLine(image,w,h,shape),[45,57]);
 assert.deepEqual(image,original);
 const src=presetSource(catalogEntries.find(e=>e.name===trackName));
 assert(openPattern(src,'',null,'data:image/png;base64,AAAA'));
 const create=document.createElement;
 document.createElement=tag=>tag==='canvas'?{getContext:()=>({drawImage(){},getImageData:()=>({data:image})})}:create(tag);
 Object.assign($('picture'),{complete:true,naturalWidth:w,naturalHeight:h});
 const click=id=>$(id).onclick(),save=$('jacketSave'),accept=$('jacketConfirm');
 let data=null;
 download=body=>{data=JSON.parse(body)};
 const initial=JSON.stringify(saveState());
 click('reviewOpen');click('jacketDetect');
 assert(!$('jacketChoice').hidden,$('jacketResult').textContent);
 assert($('jacketAlternative').hidden);
 $('jacketLeft').value='60';$('jacketRight').value='45';$('jacketExtend').checked=true;
 click('jacketPreview');
 assert(!$('jacketAlternative').hidden&&save.disabled&&!accept.checked);
 assert.match($('jacketConsent').textContent,/9 piezas/);
 click('jacketSave');assert(!data);
 accept.checked=true;accept.onchange();click('jacketSave');
 assert.equal(preparePattern(data.source).parts.length,9);
 assert.equal(JSON.stringify(saveState()),initial);data=null;
 click('jacketDetect');assert($('jacketAlternative').hidden&&!accept.checked);
 assert(save.disabled&&!accept.checked);click('jacketSave');assert(!data);
 click('jacketToggle');assert.equal($('jacketToggle').textContent,'Mostrar línea');
 accept.checked=true;accept.onchange();assert(!save.disabled);
 $('jacketExtend').checked=false;$('jacketExtend').oninput();
 assert(save.hidden&&!accept.checked&&!save.onclick);
 click('jacketPreview');assert(save.disabled);
 accept.checked=true;accept.onchange();click('jacketSave');
 assert.equal(preparePattern(data.source).parts.length,9);assert.equal(data.photo,'');
 click('jacketDetect');assert(save.disabled&&!accept.checked);
 click('jacketSkip');assert(save.hidden&&!save.onclick&&$('jacketChoice').hidden);
 assert(!$('jacketCut').checked&&!$('jacketApply').hidden);
 assert.equal(JSON.stringify(saveState()),initial);
 click('jacketApply');assert.equal(scene.length,8);
 // En B la entrada manual debe poder usarse sin la lectura anterior.
 deskB=true;
 jacketPilot.open();
 click('jacketManual');
 $('jacketLeft').value='45';$('jacketRight').value='57';$('jacketExtend').checked=true;
 const prior=JSON.stringify(saveState());
 click('jacketPreview');
 assert.match($('jacketPath').textContent,/Entrada manual.*Cierre 45,00.*Panel 57,00.*Costado.*sin foto/s);
 assert(save.disabled&&$('jacketOpen').disabled);
 data=null;click('jacketSave');assert(!data);
 click('jacketPrint');assert(save.hidden);assert.match($('jacketResult').textContent,/estampa/);
 click('jacketPreview');click('jacketUnsure');assert.match($('jacketResult').textContent,/pendiente/);
 assert.equal(JSON.stringify(saveState()),prior);
 deskB=false;
 image.fill(255);assert.equal(jacketPilot.jacketShape(image,w,h),null);
 console.log('OK D92 · cierre claro, píxeles originales y fondo sin prenda');
 console.log('OK D93 · referencia, elección de recorte, reinicio, copia y ajuste sin dividir');
 console.log('OK D94 · alternativa automática de nueve piezas, consentimiento y bloqueos');
 console.log('OK D95 · diagonal más cercana por el panel, cierre fijo y elección renovada');
}`);
caso('paneles',`{
 const click=id=>$(id).onclick(),state=()=>JSON.stringify(saveState());
 const load=e=>assert(openPattern(presetSource(e)));
 let tested=0;
 for(const entry of catalogEntries){
  const original=preparePattern(presetSource(entry));
  if(!original.parts.some(p=>/^(Panel lateral|Costado frente)/.test(p.label)))continue;
  load(entry);tested++;
  assert.equal(panelRepair.proposal().changes.length,0);
  const panel=scene.find(p=>/^(Panel lateral|Costado frente)/.test(p.label));
  const i=panel.nodes.length===14?2:panel.nodes.length===25?20:21;
  opFor(panel.name,['all',0,2,3]);opFor(panel.name,['p',i,4/mm,1/mm]);draw();
  const prior=state(),plan=panelRepair.proposal();
  assert.equal(state(),prior);assert(plan.changes.length>0);
  if(entry.name==='Calza ciclista con bolsillo'||entry.name==='Top con recortes')assert.equal(plan.changes.length,2);
  click('reviewOpen');assert(!$('panelReview').hidden);click('panelPreview');
  assert(!$('panelApply').hidden,$('panelResult').textContent);
  assert.equal(state(),prior);click('panelApply');
  assert.equal(panelRepair.proposal().changes.length,0);
  assert.equal(reachableJacketIssue(pattern,pattern.parts,scene),'');
  const after=state();assert.notEqual(after,prior);click('undo');assert.equal(state(),prior);
  click('redo');assert.equal(state(),after);
  const saved=saveState();assert(openPattern(saved.source,saved.layer,saved));
  assert.equal(panelRepair.proposal().changes.length,0);
 }
 assert.equal(tested,17);
 const entry=catalogEntries.find(e=>e.name==='Calza ciclista con bolsillo');
 load(entry);const name=scene[2].name;
 const move=(i,dx)=>opFor(name,['p',i,dx/mm,0]);
 move(2,13);assert.throws(()=>panelRepair.proposal(),/12 mm/);
 load(entry);move(1,3);assert.throws(()=>panelRepair.proposal(),/extremo/);
 load(entry);move(2,4);opFor(scene[0].name,['p',29,-3/mm,0]);
 assert.throws(()=>panelRepair.proposal(),/distintos/);
 load(entry);move(2,4);click('reviewOpen');click('panelPreview');move(2,1);
 const changed=state();click('panelApply');assert.equal(state(),changed);assert($('panelApply').hidden);
 click('reviewClose');load(entry);opFor(name,['cut',2,.5,0]);assert.throws(()=>panelRepair.proposal(),/extremos/);
 load(entry);mm=0;assert.throws(()=>panelRepair.proposal(),/escala/);
 console.log('OK D96 · 17 bases, paneles, espejos, bolsillos, conflictos, historial y reapertura');
}`);
caso('mesa',`{
 const click=id=>$(id).onclick();
 click('homeJacket');assert.equal(scene.length,8);assert(!$('simpleDesk').hidden);
 assert.match($('simpleTitle').textContent,/Sin recorte nuevo/);
 click('simplePieces');assert.equal($('editor').dataset.page,'pieces');
 click('simpleCheck');click('simplePanel');assert.equal($('reviewDialog').dataset.task,'panelReview');
 click('reviewAll');assert(!$('reviewDialog').dataset.task);click('reviewClose');
 click('simpleShape');click('simpleCut');assert.equal($('jacketRight').value,'');assert.equal($('jacketLeft').value,'');
 click('reviewClose');click('deskLayout');assert($('simpleDesk').hidden);
 click('deskLayout');assert(!$('simpleDesk').hidden);assert.equal(scene.length,8);
 console.log('OK D97 · Práctica, vista simple, revisión por tarea y recorte sin alturas precargadas');
}`);
caso('manga',`{
 const click=id=>$(id).onclick();
 const set=(id,value)=>{$(id).value=String(value);$(id).oninput()};
 const stage=(side='derecha',a=25,b=75,d=80)=>{
  set('sleeveSide',side);set('sleeveStart',a);set('sleeveEnd',b);
  set('sleeveDepthA',d);set('sleeveDepthB',d)
 };
 click('homeJacket');params.tuning={bodyLength:-2,flare:-3};draw();
 const base=copy(saveState()),snapshot=()=>JSON.stringify(saveState());
 const beforeSplit=snapshot();
 assert.match($('simpleHelp').textContent,/panel del torso.*manga/);
 const nine=jacketPilot.proposal(null,[45,57,false]).split.saved;
 const ten=jacketPilot.proposal(null,[45,57,true]).split.saved;
 for(const [data,words] of [[nine,/Se separó el delantero/],[ten,/delantero y el panel/]]){
  assert(openPattern(data.source,data.layer,data));assert.match($('simpleHelp').textContent,words)
 }
 assert(openPattern({...nine.source,name:'Sin procedencia.dxf'}));assert.match($('simpleHelp').textContent,/sin comprobar/);
 assert(openPattern(base.source,base.layer,base));
 click('simpleSleeve');stage();
 assert(!$('sleeveReview').hidden);click('sleevePreview');
 assert.equal(snapshot(),beforeSplit);assert(!$('sleeveComparison').hidden);assert($('sleeveApply').hidden);
 click('sleevePrint');assert.equal(snapshot(),beforeSplit);
 click('sleevePreview');click('sleevePanel');set('sleeveEnd',74);click('sleeveApply');assert.equal(snapshot(),beforeSplit);
 stage();click('sleevePreview');click('sleeveUnsure');assert.equal(snapshot(),beforeSplit);
 stage('derecha',25,25+80/476*100,20);click('sleevePreview');
 assert(!$('sleeveAlternative').hidden);click('sleeveAlternative');assert.equal($('sleeveDepthA').value,'21.5');
 stage('derecha',25,25+80/476*100,14);click('sleevePreview');assert($('sleeveComparison').hidden);
 stage('derecha',90,93);click('sleevePreview');assert($('sleeveComparison').hidden);
 stage();click('sleevePreview');click('sleevePanel');click('sleeveApply');
 assert.equal(scene.length,9);assert.equal(saveState().format,'HilvanDXF5');
 assert.equal(currentPhoto,'');assert.match($('simpleTitle').textContent,/recorte de manga/);
 const saved=copy(saveState());
 assert.equal(pattern.sleeve.pairs.filter(p=>p.cut).length,1);
 assert.equal(pattern.sleeve.pairs.filter(p=>p.title.startsWith('Cierre de manga')).length,3);
 assert(!sleeveCut.eligible());
 assert(scene.every(s=>!reviewCrossing(reviewOutline(s.nodes).lines)));
 const review=()=>reviewPattern(reviewDefaults()).rows.find(r=>r.title==='Recorte nuevo · manga');
 assert.equal(review().level,'suggest');
 revert(false);assert.equal(snapshot(),beforeSplit);revert(true);assert.deepEqual(saveState(),saved);
 assert(openPattern(saved.source,saved.layer,JSON.parse(JSON.stringify(saved))));
 const seam=walks[1];
 remember(lastSnap());opFor(seam.name,['p',seam.via,5/mm,0]);draw();
 assert.equal(review().level,'warn');
 revert(false);assert.equal(review().level,'suggest');
 assert.throws(()=>openPattern(saved.source,saved.layer,{...saved,mm:0}),/recorte/);
 assert.deepEqual(saveState(),saved);
 revert(false);assert.equal(scene.length,8);revert(true);assert.deepEqual(saveState(),saved);
 assert(openPattern(base.source,base.layer,base));
 for(const side of ['derecha','izquierda'])for(let i=0;i<33;i++){
  const q={side,a:.19+i*.002,b:.75+i*.002,d1:46+i,d2:80-i*.5};
  const {plan,saved:trial}=sleeveCut.candidate(q);
  assert(Math.abs(plan.areas[0]-238878.9128625)<.01);
  assert(Math.abs(plan.areas[1]+plan.areas[2]-plan.areas[0])<1e-8);
  assert(openPattern(trial.source,trial.layer,copy(trial)));
  assert.deepEqual(saveState(),trial);assert.equal(review().level,'suggest');
  const [u,v]=measuredWalkIntervals(scene);
  assert(Math.abs(u.difference*mm)<.001&&Math.abs(v.difference*mm)<.001);
  assert(scene.slice(3,5).every(p=>p.nodes.filter(n=>n.r).length===2));
  assert(openPattern(base.source,base.layer,base));
 }
 const anchors=[[100,20],[100,260],[20,260],[20,20]],a=.25,b=.75;
 const seamY=([x,y])=>{
  const t=((y-20)/240-a)/(b-a);
  return x>100-80*.25*4*t*(1-t)?55:185
 };
 assert(sleeveDesk.candidateTrace(anchors,a,b,seamY));
 assert(!sleeveDesk.candidateTrace(anchors,a,b,()=>55));
 assert(!sleeveDesk.candidateTrace([anchors[0],anchors[2],anchors[1],anchors[3]],a,b,seamY));
 assert(!sleeveDesk.candidateTrace(anchors,a,b,p=>p[1]>110&&p[1]<175?125:seamY(p)));
 console.log('OK D98 · recorte de manga, intención, dos bordes, 66 reaperturas, historial y ayuda visual local');
}`);
caso('ajustes',`{
 const names=['Camisa de vestir','Chomba polo','Camisa boxy','Camisa amplia','Camisa manga corta','Remera clásica','Buzo con capucha','Pantalón de vestir','Buzo raglán de medio cierre','Pantalón palazzo con franja'];
 for(const name of names){
  const entry=catalogEntries.find(e=>e.name===name),source=presetSource(entry);
  assert(openPattern(source));
  const linked=pattern.shape.linked;
  assert(linked,name);
  const {rule}=linked,start=linked.inspect(scene),before=JSON.stringify(saveState()),original=vectorExport(currentShapes(true));
  assert.equal(typeof garmentOption(entry).controles[rule.key],'string');
  const row=pattern.panel.rows.find(r=>r.key===rule.key);
  assert(row,name);row.input.value='7';row.input.oninput();row.input.onchange();
  const edited=linked.inspect(scene),state=copy(saveState());
  if(name.startsWith('Camisa')||name==='Chomba polo'){
   assert.equal(edited.checks.length,2);
   assert(Math.abs(edited.checks[1].b-start.checks[1].b)*mm>.5);
   const collar=scene.find(p=>p.label==='Cuello');
   remember(lastSnap());opFor(collar.name,['p',8,9/mm,0]);draw();
   assert(reviewPattern(reviewDefaults()).rows.some(r=>r.title==='Ajuste conjunto · Pie y cuello'&&r.level==='warn'));
   revert(false);assert.deepEqual(saveState(),state)
  }
  assert(Math.abs(edited.a-start.a)*mm>.5,name+' · abertura');
  assert(Math.abs(edited.b-start.b)*mm>.5,name+' · terminación');
  assert(Math.abs(edited.difference)*mm<.001,name+' · proporción');
  const visual=vectorExport(scene);
  const review=()=>reviewPattern(reviewDefaults()).rows.find(r=>r.title==='Ajuste conjunto · '+rule.title);
  assert.equal(review().level,'info');
  revert(false);assert.equal(JSON.stringify(saveState()),before);
  revert(true);assert.deepEqual(saveState(),state);assert.equal(vectorExport(scene),visual);
  assert(openPattern(state.source,state.layer,JSON.parse(JSON.stringify(state))));
  assert.deepEqual(saveState(),state);assert.equal(vectorExport(scene),visual);
  assert.equal(vectorExport(currentShapes(true)),original);
  const part=scene.find(p=>p.name===rule.follower[0].name),i=rule.follower[0].j;
  opFor(part.name,['p',i,9/mm,0]);draw();
  assert.equal(review().level,'warn',name+' · retoque en el borde');
  assert(openPattern(state.source,state.layer,state));
  assert.equal(review().level,'info');
 }
 let supported=0,trials=0;
 for(const entry of catalogEntries){
  const model=photoModel(entry),link=model.shape.linked;
  if(!link)continue;
  supported++;
  const previous=link.inspect(model.parts);
  for(const v of [-10,-5,5,10]){
   const t={[link.rule.key]:v},parts=model.parts.map(p=>tunedPart(p,t,model.shape));
   const now=link.inspect(parts);
   assert(now.checks.every(c=>Math.abs(c.difference)*model.scale<.001),entry.name);
   assert(Math.abs(now.difference)*model.scale<.001,entry.name+' · proporción');
   assert(Math.sign(now.a-previous.a)===Math.sign(v),entry.name+' · dirección');
   assert(parts.every(p=>{const q=reviewOutline(p.nodes);return !reviewCrossing(q.lines)&&q.empty<0&&q.area>0}),entry.name+' · contorno '+v);
   trials++
  }
 }
 assert.equal(supported,catalogEntries.length);
 const bomber=catalogEntries.find(e=>e.name==='Campera raglán de cuello bajo');
 assert(openPattern(presetSource(bomber)));
 const pairs=seamFit.options();
 assert.equal(pairs.length,13);
 assert(!scene.some(p=>/capucha|cuello alto/i.test(p.label)));
 for(const v of [-10,10]){
  params.tuning={bodyLength:v,chest:-v,flare:v,arm:v,collar:-v,bandHeight:v,cuffHeight:-v,pocketDepth:v,neckOpening:v};
  draw();
  const parts=new Map(scene.map(p=>[p.name,p]));
  const measure=edges=>edges.reduce((n,e)=>n+(e.weight||1)*walkLength(parts.get(e.part.name).nodes,e.start,e.end)*mm,0);
  for(const pair of pairs)assert(Math.abs(measure(pair.A)-measure(pair.B))<.01,pair.title+' · '+v);
  const state=copy(saveState()),svg=vectorExport(scene);
  assert.equal(state.format,'HilvanDXF4');
  assert(openPattern(state.source,state.layer,state));
  assert.equal(vectorExport(scene),svg)
 }
 console.log('OK D99 · '+supported+' bases con ajuste conjunto, '+trials+' variantes y diez reaperturas con historial');
}`);
caso('costuras',`{
 let count=0,cuffs=0;
 for(const entry of catalogEntries){
  assert(openPattern(presetSource(entry)));
  const pairs=seamFit.options();
  assert(pairs.length,entry.name);
  const original=JSON.stringify(saveState());
  for(const [i,pair] of pairs.entries()){
   const plan=seamFit.propose(pairs,i,5);
   assert(plan.result.length&&plan.maxError<.001,pair.title);
   const byName=new Map(patternShapes(plan.edits).map(p=>[p.name,p]));
   const sum=list=>list.reduce((n,e)=>n+(e.weight||1)*walkLength(byName.get(e.part.name).nodes,e.start,e.end),0);
   for(const p of pairs)assert(Math.abs(sum(p.A)*p.ratio-sum(p.B))*mm<.001,entry.name+' '+p.title);
   const desired=pair.A.reduce((n,e)=>n+e.len,0)*1.05;
   assert(Math.abs(sum(pair.A)-desired)*mm<.001,pair.title);
   if(pair.title==='Boca de manga y puño'){
    assert.equal(plan.result.length,2);
    assert(plan.result.some(p=>/puño/i.test(p.label)));
    assert(plan.result.some(p=>/Manga/.test(p.label)));
    cuffs++
   }
   count++
  }
  assert.equal(JSON.stringify(saveState()),original)
 }
 assert(cuffs>=20);
 $('startLesson').onclick();assert.equal($('lessonProgress').textContent,'Paso 1 de 3');
 const clean=JSON.stringify(saveState());
 $('lessonNext').onclick();assert(!$('lessonReview').hidden);
 $('seamGrow').onclick();assert.equal(JSON.stringify(saveState()),clean);
 $('seamApply').onclick();assert.equal($('lessonProgress').textContent,'Paso 3 de 3');
 assert.notEqual(JSON.stringify(saveState()),clean);revert(false);assert.equal(JSON.stringify(saveState()),clean);
 $('lessonEnd').onclick();assert($('lessonPanel').hidden);
 const lower=catalogEntries.find(e=>e.name==='Bermuda');
 assert(!Object.hasOwn(garmentOption(lower).controles,'waist'));
 assert.deepEqual(garmentChanges(lower,{waist:4}).changes,{waistLinked:4});
 assert.deepEqual(garmentChanges(lower,{waistLinked:0},{waist:3}).changes,{waistLinked:0});
 assert.throws(()=>garmentChanges(lower,{waist:2,waistLinked:4}));
 for(const name of ['Camisa de vestir','Buzo con capucha']){
  assert(openPattern(presetSource(catalogEntries.find(e=>e.name===name))));
  params.tuning={neckOpening:7};draw();
  const before=JSON.stringify(saveState()),neck=pattern.shape.linked.inspect(scene);
  $('simpleCheck').onclick();$('simpleSeams').onclick();
  assert.equal($('reviewDialog').dataset.task,'seamFit');
  $('seamGrow').onclick();
  assert.equal($('seamAmount').value,'5');assert(!$('seamChanges').hidden);
  assert.equal($('seamMeasures').children.length,2);
  assert.match($('seamRelation').textContent,/B[/]A.*de la base/);
  assert.match($('seamDetails').textContent,/Cambian .*Sin cambio .*Fijadas .*A .*→/s);
  const keep=piece;
  piece=scene.find(p=>p.name!==keep).name;
  $('seamApply').onclick();
  assert($('seamApply').disabled);
  assert.match($('seamResult').textContent,/pieza o borde/);
  piece=keep;assert.equal(JSON.stringify(saveState()),before);
  $('seamGrow').onclick();
  $('seamAmount').oninput();assert($('seamChanges').hidden);
  $('seamAmount').value='7';$('seamAmount').onkeydown({key:'Enter',preventDefault(){}});
  assert(!$('seamApply').hidden,$('seamResult').textContent);
  $('seamApply').onclick();
  const state=copy(saveState()),drawing=vectorExport(scene);
  assert(pattern.shape.linked.inspect(scene).checks.every((c,i)=>
   Math.abs(c.a-neck.checks[i].a)*mm<.001&&Math.abs(c.b-neck.checks[i].b)*mm<.001));
  revert(false);assert.equal(JSON.stringify(saveState()),before);
  revert(true);assert.equal(vectorExport(scene),drawing);
  assert(openPattern(state.source,state.layer,state));assert.equal(vectorExport(scene),drawing);
  const list=seamFit.options();
  assert.throws(()=>seamFit.propose(list,0,11));
  assert.throws(()=>seamFit.propose(list,0,NaN));
  openReview();$('seamAmount').value='5';$('seamAmount').onkeydown({key:'Enter',preventDefault(){}});
  params.tuning.neckOpening=6;$('seamApply').onclick();
  assert($('seamApply').hidden)
 }
 console.log('OK D101 · '+count+' relaciones en '+catalogEntries.length+' bases y '+cuffs+' puños, historial y reapertura')
}`);
caso('punos',`{
 const title='Boca de manga y puño',setups=[
  {amounts:[-5,-1,1,5],modes:['control','manga','.37','opuesto'],markAt:.37,expected:[208,208,0]},
  {amounts:[-3,3],modes:['control','manga','traslado','.13','.83','dos','lados','movido'],markAt:.13,expected:[156,208,52]}
 ];
 const snapshot=()=>JSON.stringify([saveState(),vectorExport(scene),before,after,piece,idx,mark]);
 const indexOf=list=>list.findIndex(p=>p.title===title);
 const bases=catalogEntries.filter(entry=>indexOf(seamFit.network(photoModel(entry)))>=0);
 assert.equal(bases.length,26);
 let half=0;
 for(const {amounts,modes,markAt,expected} of setups){
  const counts=[0,0,0];
  for(const entry of bases)for(const percent of amounts)for(const type of modes){
   assert(openPattern(presetSource(entry)));
   const pairs=seamFit.options(),i=indexOf(pairs),pair=pairs[i];
   const {part,start}=pair.B[0],op=arg=>opFor(part.name,arg);
   const opposite=(start+2)%4;
   if(type==='manga')opFor(pair.A[0].part.name,['cut',pair.A[0].start,markAt,0]);
   if(type==='traslado')op(['all',0,1/mm,3/mm]);
   if(type==='opuesto')op(['cut',opposite,.37,0]);
   if(type==='lados')op(['cut',opposite,.83,0]);
   if(type==='dos')op(['cut',start,.83,0]);
   if(type==='dos')op(['cut',start,.13/.83,0]);
   if(type.startsWith('.'))op(['cut',start,Number(type),0]);
   if(['lados','movido'].includes(type))op(['cut',start,.13,0]);
   if(type==='movido')op(['p',start+1,0,3/mm]);
   draw();
   const saved=snapshot(),trial=()=>seamFit.propose(pairs,i,percent);
   if(['control','manga','traslado'].includes(type)){
    const options=type==='manga'?{policies:{[pair.A[0].part.name+' · 1']:'fraction'}}:undefined;
    const plan=seamFit.propose(pairs,i,percent,options),ns=plan.result.find(p=>p.name===part.name).nodes;
    const width=dist(ns[start].p,ns[(start+1)%4].p)*mm;
    assert(Math.abs(plan.lengths[1]-plan.lengths[0]*pair.ratio)<.001);
    assert(Math.abs(plan.lengths[1]-width*pair.B.length)<.001);
    if(part.label.startsWith('Medio puño')){assert.equal(pair.B.length,2);half++}
    counts[0]++
   }else if(type==='movido'){
    assert.throws(trial,/manualmente.*Se conserva/);counts[2]++
   }else{
    const message=entry.name==='Camisa de vestir'&&type==='.37'&&percent===5?
     /deforma.*262,50 mm.*250,17 mm/:/deforma.*Borde de unión.*Borde opuesto/;
    assert.throws(trial,message);counts[1]++
   }
   assert.equal(snapshot(),saved,entry.name+' '+type)
  }
  assert.deepEqual(counts,expected)
 }
 assert(half>0);
 let anchored=0;
 for(const entry of bases)for(const percent of [-5,5])for(const order of [0,1]){
  assert(openPattern(presetSource(entry)));
  const pairs=seamFit.options(),index=indexOf(pairs),{part,start}=pairs[index].B[0];
  const old=lengthOf(part.nodes,start)*mm,t=20/old;
  const cut=(edge,value)=>opFor(part.name,['cut',edge,value,0]);
  if(order){cut(start,t);cut(start+1,(.7-t)/(1-t))}
  else{cut(start,.7);cut(start,t/.7)}
  draw();
  const prior=snapshot(),policies={[part.name+' · 1']:order?'start':'fractionEnd',[part.name+' · 2']:order?'fractionEnd':'start'};
  assert.throws(()=>seamFit.propose(pairs,index,percent,{policies,locked:[part.name]}));
  const plan=seamFit.propose(pairs,index,percent,{policies});
  assert.equal(snapshot(),prior);
  const ns=plan.result.find(p=>p.name===part.name).nodes,lo=ns[start].p,hi=ns[start+3].p;
  assert(Math.abs(dist(lo,hi)*mm-old*(1+percent/100))<.001);
  assert(Math.abs(dist(lo,ns[start+1].p)*mm-20)<.001);
  assert(Math.abs(dist(hi,ns[start+2].p)*mm-.3*dist(lo,hi)*mm)<.001);
  remember(lastSnap());ops=plan.edits;draw();
  const applied=snapshot(),saved=copy(saveState());
  revert(false);assert.equal(JSON.stringify(saveState()),JSON.stringify(JSON.parse(prior)[0]));
  revert(true);assert.equal(JSON.stringify(saveState()),JSON.stringify(JSON.parse(applied)[0]));
  assert(openPattern(saved.source,saved.layer,saved));assert.equal(JSON.stringify(saveState()),JSON.stringify(saved));
  assert(!seamFit.propose(seamFit.options(),index,0,{policies:{[part.name+' · '+(ops[part.name].length-1)]:'fractionEnd',
   [part.name+' · '+ops[part.name].length]:'start'}}).result.length);
  anchored++
 }
 assert.equal(anchored,104);
 for(const direction of [1,-1])for(const type of ['simple','varios','cizalla','fuera','pérdida','orden']){
  const raw=[[0,0,0],[45,0,0],[250,0,1],[250,120,2],[0,120,3]];
  if(type!=='simple')raw.splice(2,0,[165,0,0]);
  const prior=raw.map(([x,y,edge])=>({p:[direction*x,y],edge}));
  const next=prior.map(v=>({...v,p:plus(v.p,[4,12])}));
  if(type==='cizalla')next.filter(v=>v.edge>=2).forEach(v=>v.p[0]+=15);
  if(type==='fuera')next[1].p[1]+=2;
  if(type==='pérdida')next.splice(1,1);
  if(type==='orden')[next[1],next[2]]=[next[2],next[1]];
  const result=seamFit.cuffChange(prior,next,1,0,250);
  assert.equal(result.valid,['simple','varios'].includes(type));
  if(type==='cizalla')assert.deepEqual(result.widths,[250,250])
 }
 const source=presetSource(bases.find(entry=>entry.name==='Camisa de vestir')),apply=$('seamApply');
 const calculate=()=>{
  seamFit.open();$('seamChoice').value=String(indexOf(seamFit.options()));
  $('seamGrow').onclick();assert(!apply.hidden&&!apply.disabled);
  return apply.onclick
 };
 const fresh=()=>assert(openPattern(source));
 for(const change of [
  ()=>{$('seamChoice').value='1';$('seamChoice').onchange()},
  ()=>{$('seamAmount').value='3';$('seamAmount').oninput()},
  ()=>{piece=scene.find(p=>p.name!==piece).name},()=>{idx++},()=>{handle='r'},()=>{seamIndex++},
  ()=>{remember(lastSnap());revert(false)},()=>{scene[0].nodes[0].p[0]+=.1},
  ()=>{mm*=2},()=>{pattern.scale*=2},()=>{$('editLayer').value=deskLayer()?'':'1'},
  ()=>{pattern.source={...pattern.source,name:'Copia.dxf'}},
  ()=>{opFor(scene[0].name,['all',0,1,1]);draw()},
  ()=>{walks[0]={name:scene[0].name,start:0,end:1}},
  ()=>{walkBook.push({name:'Ejemplo',edges:[{name:scene[0].name,start:0,end:1},{name:scene[1].name,start:0,end:1}]})}
 ]){
  fresh();const commit=calculate();
  change();const changed=snapshot();
  commit();
  assert(apply.hidden&&apply.disabled);assert.equal(snapshot(),changed)
 }
 fresh();const unedited=snapshot(),commit=calculate();
 commit();const edited=saveState(),vector=vectorExport(scene);
 assert.equal(before.length,1);
 commit();assert.equal(before.length,1);
 revert(false);
 assert.equal(JSON.stringify([saveState(),vectorExport(scene)]),JSON.stringify(JSON.parse(unedited).slice(0,2)));
 revert(true);assert.equal(vectorExport(scene),vector);
 assert(openPattern(edited.source,edited.layer,edited));
 assert.equal(vectorExport(scene),vector);assert.equal(JSON.stringify(saveState()),JSON.stringify(edited));
 console.log('OK D107 · dos bancos de 416 puños, 12 figuras, medio puño, propuestas vencidas, historial y reapertura')
}`);
// Dos piezas iguales con nombres ficticios. La referencia de una no sirve en la otra.
const rect=y=>[0,'LWPOLYLINE',8,'Manga_TallerFicticio',90,4,70,1,10,0,20,y,10,100,20,y,10,100,20,y+40,10,0,20,y+40];
const example=JSON.stringify({name:'ClienteFicticio.dxf',text:[0,'SECTION',2,'HEADER',9,'$INSUNITS',70,4,
 0,'ENDSEC',0,'SECTION',2,'ENTITIES',...rect(0),...rect(60),0,'ENDSEC',0,'EOF'].join('\n')});
caso('ficha-ia',`{
 const source=${example};
 assert(openPattern(source,'',null,photos[0]));
 assert.equal(currentPhoto,photos[0]);assert.equal(scene.length,2);
 piece=scene[0].name;
 const snapshot=()=>JSON.stringify([saveState(),vectorExport(scene),before.length,after.length]);
 const original=snapshot(),sheet=aiSheet();
 assert.equal(sheet.format,'HilvanFicha1');assert(!Object.hasOwn(sheet,'pedido'));
 assert.equal(sheet.vertices.length,4);assert.equal(sheet.unidad,'mm');
 $('openAI').onclick();
 $('aiTask').value='Mover el punto 1 cinco mm';$('aiTask').oninput();
 const compact=aiBody();
 assert.equal(JSON.parse(compact).pedido,$('aiTask').value);
 for(const text of [JSON.stringify(sheet),compact]){
  assert.doesNotMatch(text,/ClienteFicticio|TallerFicticio|data:image|SECTION/);
  assert(!text.includes(scene[1].name))
 }
 const response={...sheet.formatoDeRespuesta,cambios:[{punto:1,dx:3,dy:-4}]};
 const answer=JSON.stringify(response);
 // Incluso si el último valor sería válido, el original no es inequívoco.
 assert.throws(()=>aiProposal(answer.replace('"dx":3','"dx":40,"dx":3')));
 assert.throws(()=>aiProposal(answer.replace('"unidad":"mm"','"unidad":"cm","unidad":"mm"')));
 assert.equal(snapshot(),original);
 for(const extra of [{unidad:'cm'},{foto:photos[0]},{cambios:[...response.cambios,...response.cambios]}])
  assert.throws(()=>aiProposal(JSON.stringify({...response,...extra})));
 const preview=()=>{$('aiText').value=answer;$('aiReview').onclick();assert(!$('aiCheck').hidden)};
 preview();assert.equal(snapshot(),original);
 piece=scene[1].name;$('aiApply').onclick();
 assert.match($('aiError').textContent,/no coincide/);
 piece=scene[0].name;assert.equal(snapshot(),original);
 preview();$('aiApply').onclick();
 assert.equal(before.length,1);assert.throws(()=>aiProposal(answer),/no coincide/);
 const applied=snapshot();assert.notEqual(applied,original);
 revert(false);assert.deepEqual(JSON.parse(snapshot()).slice(0,2),JSON.parse(original).slice(0,2));
 revert(true);assert.equal(snapshot(),applied);
 console.log('OK ficha IA · privacidad, propuesta en otra pieza, confirmación e historial')
}`);
caso('escala',`{
 const source=${example};
 const plain={...source,text:source.text.replace('$INSUNITS','$NOUNITS')};
 assert(openPattern(plain,'',null,photos[1]));
 assert.equal(mm,0);assert.equal(aiSheet().unidad,'u');assert(!aiSheet().formatoDeRespuesta);
 assert.throws(()=>aiProposal('{}'),/escala/);
 for(const unit of ['mm','cm'])assert.throws(()=>exportGuide(unit),/escala/);
 const unscaled=copy(saveState());
 assert(openPattern(unscaled.source,unscaled.layer,unscaled));
 assert.equal(mm,0);assert.equal(currentPhoto,photos[1]);
 assert(openPattern(source));
 const saved=copy(saveState()),state=()=>JSON.stringify([saveState(),vectorExport(scene),before,after]);
 const prior=state();
 for(const unit of ['mm','cm']){
  const guide=preparePattern({name:'Guia.dxf',text:exportGuide(unit)});
  assert.equal(guide.units,unit);assert.equal(guide.parts.length,2);
  for(const part of guide.parts){
   const b=box(points(part.nodes));
   assert(Math.abs(b.w*guide.scale-100)<.001&&Math.abs(b.h*guide.scale-40)<.001)
  }
 }
 for(const change of [{mm:-1},{mm:'1'},{layer:'ausente'},{ops:{ausente:[]}}]){
  const bad={...saved,...change};
  assert.throws(()=>openPattern(bad.source,bad.layer,bad),/escala|capa|Pieza/);
  assert.equal(state(),prior)
 }
 console.log('OK escala · foto sin unidad, reapertura, DXF en mm y cm y copia inválida')
}`);
function runCases(){
 const quick=['cuello','foto','detalles','referencia','ficha-ia','escala'];
 const names=[...cases.keys()];
 const [mode,...requested]=process.argv.slice(3);
 const invalid=(mode==='--caso'&&!requested.length)||
  (mode==='--caso'||mode==='--rapido')&&requested.some(name=>!cases.has(name));
 if(mode==='--listar'||invalid){
  if(invalid)console.error('Elegí casos válidos. No se ejecutó ninguna prueba.');
  console.log('Casos de mesa · '+names.join(', '));
  process.exit(invalid?1:0)
 }
 // Conservar los cortes históricos de las corridas por entrega.
 const stops={d82:'cuello',d83:'detalles',d84:'seleccion',d89:'tramos',d91:'campera',
  d96:'paneles',d97:'mesa',d98:'manga',d99:'ajustes',d101:'punos',
  d95:'punos',d94:'punos',d93:'punos',d92:'punos',d90:'punos',d88:'punos',d87:'punos'};
 const selected=mode==='--caso'?new Set(requested):mode==='--rapido'?new Set([...quick,...requested]):
  process.argv.includes('--rapido')?quick:names;
 for(const name of selected){
  const start=Date.now();
  try{vm.runInContext(cases.get(name),testDesk(),{filename:'caso-'+name+'.js'})}
  catch(error){
   console.error('Para repetir en las fuentes · node fuente/test-rapido.cjs --caso '+name);
   throw error
  }
  console.log('  '+name+' · '+(Date.now()-start)+' ms');
  if(mode!=='--caso'&&Object.keys(stops).some(flag=>stops[flag]===name&&process.argv.includes(flag)))process.exit(0)
 }
 if(selected!==names)process.exit(0)
}
runCases();
const c=testDesk();
vm.runInContext(`{
 assert([...adsCmProfiles].every(k=>typeof k==='string'&&/^[0-9a-f]{24}$/.test(k)),'Perfil ADS mal empaquetado');
 const beforeStart=JSON.stringify([params,ops,mm,currentPhoto,dirty,pattern?.source,originals]);
 const normal=adsReader.read;
 try{
  adsReader.read=()=>{throw Error('fallo simulado')};
  startupCheck();
  assert(!$('startupWarning').hidden&&$('startupWarning').textContent.includes('ADS'));
 }finally{adsReader.read=normal}
 const exportDxf=drawDxf;
 try{
  drawDxf=(parts,scale,unit)=>exportDxf(parts,unit==='cm'?10*scale:scale,unit);
  startupCheck();
  assert(!$('startupWarning').hidden&&$('startupWarning').textContent.includes('DXF'));
 }finally{drawDxf=exportDxf}
 startupCheck();
 assert($('startupWarning').hidden);
 assert.equal(JSON.stringify([params,ops,mm,currentPhoto,dirty,pattern?.source,originals]),beforeStart)
}`,c);
console.log('OK inicio · lectura, avisos de fallos simulados en ADS y DXF y estado intacto');
vm.runInContext(`{
 const w=120,h=120,image=new Uint8ClampedArray(w*h*4).fill(255);
 const rect=(x,y,a,b)=>{for(let j=y;j<y+b;j++)for(let i=x;i<x+a;i++)image.fill(12,(j*w+i)*4,(j*w+i)*4+3)};
 assert.equal(lotPhotoShape(image,w,h),null);
 rect(30,20,60,80);rect(12,20,96,25);
 assert.equal(sleeveOutline(image,w,h),'');
 const shortPhoto=image.slice();
 rect(12,45,13,40);rect(95,45,13,40);
 assert.equal(sleeveOutline(image,w,h),'larga');
 rect(12,85,13,35);
 assert.equal(sleeveOutline(image,w,h),'');
 image.set(shortPhoto);
 const q=lotPhotoShape(image,w,h);
 assert(lotTorso(image,w,h)?.worn);
 const continued=image.slice();
 rect(30,100,60,20);
 assert(!lotTorso(image,w,h));
 image.set(continued);
 assert.equal(q.family,'REMERAS');assert.equal(q.sleeve,'short');assert.equal(q.ratio,.75);
 assert.deepEqual(q.widths,[1,1,1]);
 const e={family:'REMERAS',path:'Prueba',sizes:['M'],ratio:.8,sleeve:'short',tags:['Puño'],bodies:[[0,0],[1,1]],arm:[2,0],armRatio:.36};
 const entries=[{...e,ratio:.62},{...e,family:'BUZOS'},{...e,sleeve:'long'},e];
 assert.deepEqual(lotRanking(entries,{...q,size:'M',feature:'Puño',search:'prUe'}),[e,entries[0]]);
 assert.equal(lotRanking(entries,{...q,size:'X'}).length,0);
 assert.equal(lotRanking(entries,{...q,family:'upper'}).length,3);
 assert.equal(lotSize('TALLE XXL'),'2XL');
 const p=lotProposal(e,q);
 const scan={...q,automatic:true,visual:true};
 const initial=photoSuggestions(scan,'');
 assert(initial.entries.length>0&&initial.query.family==='upper');
 assert(!photoSuggestions(scan,'Pantalón'));
 assert.equal(lotProposal(e,initial.query).sleeve,0);
 assert.equal(lotProposal(e,initial.query).width,-3);
 assert(!lotProposal(e,{...initial.query,worn:true}).usable);
 assert.deepEqual(catalogProposal(initial.entries[0],{...initial.query,worn:true}).changes,{});
 const folder=photoLot;
 try{
  const candidate={...e,silhouette:{ratio:.78,widths:[1,1,1]}};
  photoLot={entries:[candidate,{...candidate}]};
  const tied=photoSuggestions(scan,'');
  assert.equal(tied.own.length,2);assert(!tied.best&&tied.entries.length===4);
 }finally{photoLot=folder}
 assert.deepEqual(p.tuning,{h0:-3,w0:3,w1:-3,h1:3,w2:-2});
 assert(!lotProposal(e,{ratio:.4}).usable&&!lotProposal({...e,bodies:[]},q).usable);
 assert(!lotProposal(e,{}).usable);
 const read=lotReading({fit:null,length:80,sleeve:null});
 const tee={...e,ratio:.63};
 assert.equal(lotProposal(tee,read).width,0);
 assert.equal(lotProposal(tee,read).length,4);
 assert.equal(lotProposal(tee,read).sleeve,0);
 const wide=lotReading({fit:52,length:null,sleeve:null});
 assert.equal(lotProposal(tee,wide).width,3);assert.equal(lotProposal(tee,wide).length,0);
 assert(!lotProposal({...tee,family:'PANTALONES'},wide).usable);
 const coat=garmentLotQuery('Buzo',.84);
 const hoodie={...entries[1],ratio:.82,tags:['Capucha'],sleeve:'long'};
 const matchQuery={...coat,sleeve:'long',tags:['Capucha']};
 const plain={...hoodie,ratio:.84,tags:[]};
 assert.equal(lotRanking([plain,hoodie,e],matchQuery)[0],hoodie);
 assert.equal(lotCandidate([plain,hoodie],matchQuery,plain).entry,hoodie);
 assert(lotCandidate([hoodie],matchQuery,plain).preferred);
 assert(!lotCandidate([hoodie],matchQuery,{...hoodie,ratio:.84}).preferred);
 assert(!lotCandidate([hoodie],matchQuery,plain,true).preferred);
 assert(!lotCandidate([hoodie],{...matchQuery,ratio:null},plain));
 const visual={...matchQuery,visual:true};
 assert(!lotCandidate([hoodie],visual,{...hoodie,ratio:.84}).preferred);
 assert(lotCandidate([hoodie],visual,{...hoodie,ratio:.75}).preferred);
 assert(!lotCandidate([hoodie],visual,plain,true).preferred);
 assert(!lotCandidate([hoodie,{...hoodie}],visual,null));
 assert(!lotCandidate([plain],visual,null));assert.equal(lotRanking([plain],visual)[0],plain);
  {
   const child={...hoodie,path:'BUZOS/NIÑOS/Modelo.ads',sizes:['S','M','L','XL']};
   const adult={...hoodie,path:'BUZOS/Modelo.ads',sizes:['TALLE S','M','L','XL']};
   const unknown={...hoodie,path:'BUZOS/Modelo.ads',sizes:['M']};
   assert.equal(lotAudience(child).group,'child');
   assert.equal(lotAudience(adult).group,'adult');assert(lotAudience(adult).estimated);
   assert.equal(lotAudience(unknown).group,'unknown');
   for(const path of ['KIDS.ads','campera-júnior.ads','niña_2.ads','buzo kids16.ads'])
    assert.equal(lotAudience({path}).group,'child',path);
   for(const path of ['DOMINIC.ads','ADULTOS/KIDS.ads','MENSAJERO.ads'])
    assert.equal(lotAudience({path}).group,'unknown',path);
   assert.equal(lotAudience({path:'CHOMBAS HOMBRES/A.ads'}).group,'adult');
   assert.equal(lotAudience({sizes:['12','14','16','18']}).group,'child');
   assert.equal(lotAudience({sizes:['1','2','3','4']}).group,'unknown');
   const old=photoLot;
   try{
    photoLot={entries:[child,adult,unknown]};
    assert.deepEqual(comparisonEntries('adult'),[adult]);
    assert.deepEqual(comparisonEntries('child'),[child]);
    assert.deepEqual(comparisonEntries('unknown'),[unknown]);
    assert.equal(lotCandidate(comparisonEntries('adult'),visual,null).entry,adult);
   }finally{photoLot=old}
  }
 assert.equal(visualQuery('Buzo',{proporcion:'0,84',manga:'Manga larga'}).ratio,.84);
 assert.equal(visualQuery('Buzo',{proporcion:999}).ratio,null);
 assert.equal(lotRatio({...matchQuery,observedSleeve:'long',sleeve:'short'}),null);
 for(const bad of [{ratio:.3},{family:'CAMISAS'},{unidentified:true},{sleeve:'short'}])
  assert(!lotCandidate([{...hoodie,...bad}],matchQuery,plain));
 const complete=lotReading({fit:52,length:55,sleeve:null});
 assert.equal(wide.ratio,null);
 assert(!lotCandidate([{...tee,ratio:complete.ratio}],wide,null));
 assert(!lotCandidate([{...tee,tags:['Capucha']}],complete,null));
 assert(lotCandidate([{...tee,ratio:complete.ratio}],complete,null).preferred);
 assert(lotReading({fit:0,length:0,sleeve:null}).ratio>0);
 const ref=lotCatalogProfile(garmentBases('Camisa').find(x=>x.name==='Camisa de vestir'),'CAMISAS');
 assert(ref.ratio>.6&&ref.ratio<.9&&ref.sleeve==='long');
 assert.equal(coat.family,'BUZOS');
 assert.equal(lotRanking(entries,coat)[0],entries[1]);
 assert.deepEqual(lotProposal(entries[1],coat).tuning,{h0:2,w0:-2,w1:2,h1:-2});
 assert(!lotProposal(e,{...coat,family:'REMERAS'}).usable);
 assert(!lotProposal(entries[1],garmentLotQuery('Buzo',null)).usable);
 assert.equal(garmentLotQuery('Bata',.84).family,'BATAS');
 assert(garmentGroups.every(([label])=>garmentLotFamily(label)));
 for(const [label,family] of Object.entries(folderGarments)){
  assert.equal(garmentLotQuery(label,.8).family,family);
  assert.equal(garmentPrompt(label,'',true),garmentPrompt(label,''));
 }
 // Los controles automáticos tienen un rasgo de entrada para su familia.
 // La foto de campera no informa el alto de banda ni la profundidad interior de la bolsa.
 for(const [label] of garmentGroups){
  const keys=photoShape.prompt(label).split('). ').pop().trim().slice(0,-1).split(' ');
  const shapeFacts=photoShape.relevant(Object.fromEntries(keys.map(k=>[k,1])),label,'long',[]);
  for(const entry of garmentBases(label)){
   const actual={},profile={tags:[],sleeve:'long'};
   photoShape.suggestions({shapeFacts,shapeFlat:true,sleeve:'long',garment:label,tags:[],backVisible:true},entry,profile,{},actual,{});
   for(const key of Object.keys(garmentOption(entry).controles)){
    if(key==='jointFit'||label==='Campera'&&['bandHeight','pocketDepth'].includes(key))assert(!Object.hasOwn(actual,key));
    else assert.equal(actual[key],2,entry.name+' · '+key)
   }
  }
 }
 for(const [type,key] of [['Pantalón','tiro'],['Falda / pollera','vuelo'],['Camisa','hombro'],['Bolso','fuelle'],['Gorro','copa'],['Delantal','pechera']]){
  assert(garmentPrompt(type,'').includes(key),type);
  assert(Object.hasOwn(photoShape.relevant({[key]:1},type,'',[]),key))
 }
 assert.throws(()=>photoShape.read({hombro:20}));
 assert.throws(()=>photoShape.read({otro:0}));
 assert.deepEqual(photoShape.relevant({hombro:1,manga:1,tiro:-1},'Campera','long',['Raglán']),{manga:1});
 for(const [label,field,key] of [['Pantalón','tiro','rise'],['Falda / pollera','vuelo','flare'],
  ['Gorro','copa','crown'],['Bolso','manija','handle'],['Delantal','pechera','bib'],['Camisa','puño','cuff'],
  ['Campera','panel','panel'],['Vestido','cintura','midriff'],[teeTarget,'hombro','shoulder']]){
  const entry=garmentBases(label).find(e=>Object.hasOwn(garmentOption(e).controles,key));
  assert(entry,label);
  const profile={tags:[],sleeve:'long'},query={shapeFacts:{[field]:1},shapeFlat:true,sleeve:'long',tags:[]};
  const run=(q,current={})=>{const result={};photoShape.suggestions(q,entry,profile,current,result,{});return result};
  assert.equal(run(query)[key],2,field);
  assert.deepEqual(run({...query,shapeFlat:false}),{});
  assert.deepEqual(run(query,{[key]:-1}),{});
 }
 const catalogPrompt=garmentPrompt('Pantalón','',true);
 assert.equal(catalogPrompt.split('"legWidth"').length,2);
 // Guardas de tamaño en caracteres. La lista de bases sigue completa y sin duplicados.
 for(const text of [garmentPrompt(autoTarget,''),catalogPrompt])assert(text.includes('"paneles":[]')&&text.includes('curva'));
 assert.equal(readPhotoPanels([['manga','H',26,33,2,'costura']])[0].curve,2);
 for(const row of [['otra','H',21,31,0,'borde'],['delantero','V',0,35,48,'textura'],['cuerpo','H',0,'1',3,'borde']])
  assert.throws(()=>readPhotoPanels([row]));
 assert(garmentPrompt(autoTarget,'').length<2350&&garmentPrompt(teeTarget,'').length<1100);
 for(const [label] of garmentGroups.slice(1)){
  const entries=garmentBases(label);
  if(!entries.length)continue;
  const text=garmentPrompt(label,'',true);
  const {comunes,grupos}=JSON.parse(text.split('Grupos: ')[1]);
  assert.equal(grupos.flatMap(g=>g.bases).length,entries.length);
  for(const entry of entries){
   const option=garmentOption(entry);
   const matches=grupos.filter(g=>g.bases.some(b=>b[0]===entry.name));
   assert.equal(matches.length,1,entry.name);
   const g=matches[0];
   assert.equal(g.unidad,option.unidad);
   assert.deepEqual({...comunes,...g.controles},option.controles);
   const row=g.bases.find(b=>b[0]===entry.name);
   assert.deepEqual(row.slice(0,4),[entry.name,option.estilo,option.detalle||'',option.piezas]);
   const shape=lotCatalogProfile(entry,garmentLotFamily(label)).silhouette;
   assert.deepEqual(row[4],shape?.widths?[+shape.ratio.toFixed(3),...shape.widths.map(w=>Math.round(w*100))]:null);
  }
 }
 assert(catalogPrompt.includes('Pantalón Paco')&&catalogPrompt.length<3000+240*garmentBases('Pantalón').filter(e=>e.design).length);
 assert(garmentPrompt('Bolso','').includes('manijas'));
 assert(!garmentPrompt('Bolso','').includes('Canesú'));
 for(const [label] of [...garmentGroups.slice(1),...Object.entries(folderGarments)]){
  const family=garmentLotFamily(label);
  const prompt=garmentPrompt(label,'');
  for(const field of ['prenda','visible','rasgos','dudas','proporcion','detalles','silueta','zona','ajustes','ruedoMedio'])
   assert(prompt.includes('"'+field+'"'),label+' · '+field);
  assert(!/Grupos:|"base"|"controles"|"piezas"|data:image/i.test(prompt),label);
  assert.equal(prompt.includes('"manga"'),lotUpper(family));
  assert.equal(prompt.includes('"mangaCuerpo"'),lotUpper(family));
  assert(prompt.includes('"toma"')&&prompt.includes('puesta')&&prompt.includes('plana'));
  if(family==='ENTERITOS'){
   assert(prompt.includes('Incluso en plana')&&!prompt.includes('manga extendida/largo torso'));
  }else assert(prompt.includes('Solo sin proporcion')&&prompt.includes('solo sin silueta'));
  if(!family)continue;
  const saved=photoLot;
  try{
   photoLot={entries:[{family,path:'privado.ads'}]};
   assert.equal(garmentPrompt(label,''),prompt);
   assert(!garmentPrompt(label,'',true).includes('privado.ads'));
   photoLot.entries[0].family='OTROS';
   assert.equal(garmentPrompt(label,''),prompt);
  }finally{photoLot=saved}
 }
 assert.equal(garmentLotQuery('Musculosa / top',.7).sleeve,'none');
 for(const [prenda] of garmentGroups.slice(1)){
  const query=garmentLotQuery(prenda,.84);
  if(!query)continue;
  const item={...e,family:query.family,sleeve:query.sleeve,tags:[query.feature].filter(Boolean)};
  assert(lotProposal(item,query).usable,prenda);
  assert(!lotProposal(item,{...query,family:'all'}).usable);
  if(query.sleeve||query.feature)assert(!lotProposal(item,{...query,sleeve:'',feature:''}).usable)
 }
 rect(12,45,12,46);rect(96,45,12,46);
 assert.equal(lotPhotoShape(image,w,h).sleeve,'long');
 assert.deepEqual(lotPhotoShape(image,w,h).widths,[1,1,1]);
 // Los puños pueden pasar el ruedo. El alto del torso termina entre ellos.
 rect(12,91,12,15);rect(96,91,12,15);
 const cuffs=lotPhotoShape(image,w,h);
 assert.equal(cuffs.ratio,.75);assert.equal(cuffs.rect[3],80/h);
 // Manga larga unida al pecho hasta la mitad. Solo se ven el medio y el ruedo.
 rect(12,45,96,18);rect(27,86,66,14);
 const covered=lotPhotoShape(image,w,h);
 assert.equal(covered.widths,null);assert.equal(covered.hemRatio,1.1);
 // Una manga pegada a un costado no debe sumarse al ancho del cuerpo.
 rect(24,63,6,23);
 const overlap=lotPhotoShape(image,w,h);
 assert(overlap.uncertain);assert(!overlap.widths&&!overlap.hemRatio);
 // Con manga corta, buscar una franja cercana libre justo bajo la sisa.
 image.set(continued);rect(12,45,96,6);
 const short=lotPhotoShape(image,w,h);
 assert.equal(short.sleeve,'short');assert.deepEqual(short.widths,[1,1,1]);
 // Un hueco pequeño en la referencia no corta el torso por la mitad.
 for(let j=67;j<=69;j++)image.fill(255,4*(j*w+58),4*(j*w+62));
 assert.deepEqual(lotPhotoShape(image,w,h).widths,[1,1,1]);
 for(let j=64;j<=72;j++)image.fill(255,4*(j*w+58),4*(j*w+62));
 const hole=lotPhotoShape(image,w,h);
 assert(!hole.widths&&!hole.hemRatio);
 rect(0,20,20,10);assert.equal(lotPhotoShape(image,w,h),null);
 image.fill(255);rect(35,10,50,30);rect(35,40,20,70);rect(65,40,20,70);
 assert.equal(lotPhotoShape(image,w,h).family,'PANTALONES');
 assert.deepEqual(lotPhotoShape(image,w,h).widths,[1,1,1]);
}`,c);
console.log('OK foto lote · siluetas, filtros, orden, ejes, límites y casos sin referencia');
vm.runInContext('('+function(){
 const trapeze=(label,w,h,b=w)=>({label,closed:true,nodes:[[0,0],[w,0],[(w+b)/2,h],[(w-b)/2,h]].map(p=>({p}))});
 const body=trapeze('Delantero',60,100),side=trapeze('Costadillo',20,80),band=trapeze('Cintura',130,20);
 const profile=(parts,f='BUZOS')=>lotDescription(f,'Prueba',parts,true);
 const pieces=[body,side,band,trapeze('Cintura partida',65,20),trapeze('Forro costadillo',20,80)];
 const before=JSON.stringify(pieces),e=profile(pieces),s=e.silhouette;
 assert.equal(JSON.stringify(pieces),before);
 assert.equal(s.outline.length,32);assert.equal(s.ratio,80/110);assert.equal(s.outline[0],60/110);
 assert.deepEqual(profile(pieces.slice().reverse()).silhouette,s);
 assert.equal(profile([body,{...side,label:'Costadillo delantero'},{...side,label:'Costadillo trasero'}]).silhouette.ratio,1);
 assert.equal(profile([body,side,side]).silhouette,null);
 assert.equal(profile([body,body]).silhouette,null);
 const stack=[trapeze('Faja del (3)',60,40),trapeze('Canesú del (1)',55,20,60),trapeze('Faja (2)',60,40)];
 assert.equal(profile(stack).silhouette.ratio,.6);
 assert.equal(profile(stack).silhouette.joins.length,2);
 assert.equal(profile(stack.slice(0,2)).silhouette,null);
 assert.equal(profile([...stack.slice(0,2),trapeze('Faja (2)',30,40)]).silhouette,null);
 assert.equal(profile([body,trapeze('Delantero - S',40,100)]).silhouette.ratio,.6);
 assert.equal(profile([{...body,closed:false}]).silhouette,null);
 assert.equal(profile([{...body,label:'Delantero derecho'},trapeze('Delantero izquierdo',40,100)]).silhouette.ratio,1);
 assert.equal(profile([trapeze('Delantero al doblez',30,100)]).silhouette.ratio,.6);
 assert.equal(profile([trapeze('Delantero x2',30,100)],'BOXER').silhouette.ratio,.6);
 assert.equal(profile([body],'CAMISOLAS').silhouette.ratio,.6);
 const q=visualQuery('Buzo',{proporcion:80/110,detalles:['Panel lateral']});
 assert(!lotProposal(e,q).usable);
 const simple=profile([body,{...body,label:'Espalda'},band]);
 assert(!lotProposal(simple,visualQuery('Buzo',{proporcion:.58})).usable);
 const photo=visualQuery('Buzo',{proporcion:.6,silueta:[100,100,100],detalles:['Puño']});
 const far={...simple,key:'A',ratio:.87,tags:['Puño'],silhouette:{ratio:.87,widths:[1,1,1]}};
 const closer={...far,key:'B',ratio:.78,silhouette:{ratio:.78,widths:[1,.96,.95]}};
 assert.equal(lotRanking([far,closer],photo)[0],closer);
 assert.equal(lotRanking([far,closer],{...photo,uncertain:true})[0],far);
 assert(!lotCandidate([far,closer],photo,null));
 const detailed={...photo,tags:['Puño','Bolsillo','Banda de cintura']};
 const distant={...far,tags:detailed.tags};
 assert.equal(lotRanking([distant],detailed)[0],distant);
 assert(!lotCandidate([distant],detailed,null));
 const similar={...distant,ratio:.62,silhouette:{...distant.silhouette,ratio:.62}};
 assert.equal(lotCandidate([distant,similar],detailed,null).entry,similar);
 // Dos bases cercanas, con lecturas independientes del mismo frente.
 const view={...detailed,sleeve:'long',observedSleeve:'long'};
 const front={...similar,ratio:.6,sleeve:'long',path:'Adultos/A.ads',silhouette:{ratio:.6,widths:[1,1,1]}};
 const other={...front,key:'B',path:'Adultos/B.ads',silhouette:{ratio:.6,widths:[1,.96,.98]}};
 const scan={family:'REMERAS',ratio:.601,widths:[1,.99,.99],sleeve:'long'};
 const choose=(a=front,b=other,v=view,s=scan)=>lotCandidate([a,b],v,null,false,s);
 assert(!lotCandidate([front,other],view,null));
 assert.equal(choose()?.entry,front);
 assert(choose().closeChoice);
 assert.deepEqual(choose().proposal.tuning,{});
 assert(!choose(front,other,view,{...scan,ratio:.61}));
 assert(!choose(front,other,{...view,ratio:.61}));
 const arm={arm:[2,0],armRatio:.8};
 assert(!choose({...front,...arm},{...other,...arm},{...view,armRatio:.84}));
 assert.equal(choose(other,front)?.entry,front);
 assert(!choose(front,{...front,key:'C'}));
 assert(!choose(front,{...other,silhouette:{ratio:.6,widths:[1,.99,1]}}));
 for(const bad of [{worn:true},{uncertain:true},{family:'PANTALONES'},{sleeve:'short'},{widths:null},
  {ratio:.68},{widths:other.silhouette.widths}])assert(!choose(front,other,view,{...scan,...bad}));
 for(const bad of [{partial:true},{byShape:true},{path:'A.ads'},{bodies:[]}])
  assert(!choose({...front,...bad},{...other,...bad}));
 assert(!choose(front,other,{...view,uncertain:true}));
 assert(!lotCandidate([front,other],view,null,true,scan));
 assert(!lotProposal(closer,photo).usable);
 const target=simple.silhouette.ratio*.986;
 const fine=lotProposal(simple,{...photo,ratio:target});
 assert.equal(Math.abs(fine.width)+Math.abs(fine.length),1);
 assert(Math.abs(60*(1+fine.width/100)/(110+fine.length)-target)<.003);
 assert.deepEqual(lotProposal(simple,{...photo,ratio:simple.silhouette.ratio*.995}).tuning,{});
 assert.deepEqual(lotProposal(simple,{...photo,ratio:target,worn:true}).tuning,{});
 assert.equal(lotRanking([{...e,silhouette:null},e],q)[0],e);
 const straight=profile([body],'POLLERAS'),flare=profile([trapeze('Delantero',30,100,60)],'POLLERAS');
 const query=visualQuery('Falda / pollera',{proporcion:.6,silueta:[70,83,100]});
 assert.equal(lotRanking([straight,flare],query)[0],flare);
 assert.equal(lotRanking([flare,straight],{...query,widths:[1,1,1]})[0],straight);
 for(const bad of [[1,2],[0,0,0],[null,90,100],[101,100,80],'ancha',{},[]])assert.equal(relativeWidths(bad),null);
 for(const item of catalogEntries){
  const label=garmentGroups.find(([,re])=>re.test(item.name))[0];
  const p=lotCatalogProfile(item,garmentLotFamily(label)).silhouette;
  const query={family:garmentLotFamily(label),ratio:p.ratio*1.05,visual:true};
  const {changes,projection}=catalogProposal(item,query);
  assert(Object.values(changes).every(n=>Math.abs(n)<=3),item.name);
  // En la calza larga, al acortar entra otra sección del tiro en la
  // medición de cadera. El ajuste anterior empeoraba la proporción.
  if(item.name==='Calza larga')assert.deepEqual(changes,{});
  else assert(Object.keys(changes).length&&Math.abs(Math.log(projection.ratio/query.ratio))<Math.log(1.05),item.name);
  assert.deepEqual(catalogProposal(item,query,changes).changes,{});
  assert.deepEqual(catalogProposal(item,{...query,ratio:p.ratio*1.5}).changes,{});
  assert(p&&p.widths.length===3&&p.outline.every(w=>w>0&&Number.isFinite(w)),item.name);
  assert(!/NaN|Infinity/.test(silhouetteDrawing(p)),item.name)
 }
 console.log('OK frente estimado · paneles, mitades, cintura, piernas, '+catalogEntries.length+' perfiles, escala relativa y orden según la foto')
}.toString()+')()',c);
vm.runInContext('('+function(){
 const obs={rasgos:'Cuello redondo, cuerpo amplio, hombro caído, mangas voluminosas recogidas y banda de cintura.',detalles:['Puño']};
 const q=visualQuery('Buzo',obs);
 assert(q.tags.includes('Cuello redondo')&&q.tags.includes('Hombro caído')&&q.tags.includes('Manga amplia'));
 assert.deepEqual(visibleTraits('BUZOS',{rasgos:'No se distingue el cuello redondo. Sin hombro caído.'}),[]);
 assert.deepEqual(visibleTraits('BUZOS',{prenda:'Buzo con capucha',rasgos:'Manga raglán. Puños ocultos. Posible cuello alto.'}),['Capucha','Raglán']);
 assert(garmentPrompt('Campera','',true).includes('Cuello bajo si'));
 assert.deepEqual(visibleTraits('CAMPERAS',{rasgos:'Cuello corto, cierre frontal.'}),['Cuello bajo','Cierre']);
 assert.deepEqual(visibleTraits('CAMPERAS',{rasgos:'Cuello bajo o alto.'}),[]);
 assert.deepEqual(visibleTraits('CAMPERAS',{rasgos:'Cuello alto, cierre frontal. Sin capucha.'}),['Cuello alto','Cierre']);
 assert.equal(detectedGarment('Remera raglán','Manga larga'),'Remera de manga larga');
 const zip={prenda:'Campera',rasgos:'Cierre frontal',detalles:['Capucha','Puño','Banda de cintura']};
 assert.equal(upperReading(zip).label,'Buzo');
 assert.equal(upperReading({...zip,rasgos:'Cierre frontal. Exterior acolchado.'}).label,'Campera');
 assert.equal(upperReading({...zip,detalles:['Capucha']}).label,'Campera');
 assert.equal(upperReading({...zip,detalles:['Capucha']}).other,'Buzo');
 assert.equal(upperReading({...zip,detalles:['Puño']}).other,undefined);
 assert.equal(upperReading({prenda:'Remera',rasgos:'Mangas largas'}).label,'Remera de manga larga');
 assert(upperReading({prenda:'Remera',rasgos:'Mangas largas recogidas'}).pending);
 assert.equal(upperReading({prenda:'Remera',rasgos:'Manga larga',manga:'corta'}).label,teeTarget);
 const base={family:'BUZOS',sleeve:'long',ratio:.97,tags:['Puño','Banda de cintura'],bodies:[[0,0],[1,0]],
  inferred:['Cuello redondo','Hombro caído','Manga amplia','Cuerpo amplio']};
 const hood={...base,ratio:.72,tags:['Capucha','Banda de cintura','Puño'],inferred:base.inferred.slice(1)};
 const slim={...base,ratio:.72,inferred:['Cuello redondo']};
 for(const ratio of [null,.69,.72,.74,.83]){
  const marked={...q,ratio};
  assert.equal(lotRanking([hood,slim,base],marked)[0],base);
  assert.equal(lotCandidate([hood,slim,base],marked,null).entry,base);
  assert(!lotCandidate([hood],marked,null));
  assert(!lotProposal(hood,marked).usable);
  assert(!lotCandidate([base,{...base}],marked,null))
 }
 assert(!lotProposal(base,q).usable);
 assert(!lotProposal({...base,partial:true},{...q,ratio:.95}).usable);
 assert(traitSummary(hood,q).includes('Revisar en el molde'));
 for(const [label] of [...garmentGroups,...Object.entries(folderGarments)]){
  const family=garmentLotFamily(label),tags=traitNames(family).slice(0,2);
  const query=visualQuery(label,{proporcion:.8,detalles:tags});
  const known={family,tags,ratio:.94,sleeve:query.sleeve,bodies:[[0,0],[1,0]]};
  if(query.feature)known.tags=[...tags,query.feature];
  const plain={...known,tags:query.feature?[query.feature]:[],ratio:.8};
  assert.equal(lotRanking([plain,known],query)[0],known,label);
  for(const entry of garmentBases(label)){
   const p=lotCatalogProfile(entry,family);
   assert(Number.isFinite(lotScore(p,query,.8)),entry.name)
  }
 }
 for(const [label,tag] of [['Buzo','Capucha'],['Pantalón','Pasacintos'],['Bermuda','Panel lateral'],
  ['Short','Calza interior'],['Camisa','Cuello camisero'],['Saco','Solapa'],['Bata','Cinturón'],
  ['Delantal','Tiras'],['Gorro','Gajos'],['Bolso','Manijas'],['Musculosa / top','Breteles']]){
  assert(garmentBases(label).some(e=>lotCatalogProfile(e,garmentLotFamily(label)).tags.includes(tag)),tag)
 }
 // La geometría sola confundía tiras de escote, aberturas y mangas de abrigos largos.
 const profile=name=>{
  const item=catalogEntries.find(e=>e.name===name);
  const label=garmentGroups.find(([,re])=>re.test(name))[0];
  return lotCatalogProfile(item,garmentLotFamily(label))
 };
 for(const name of ['Remera de fútbol en V','Remera raglán de vóley','Blusa escote en V','Vestido largo']){
  const p=profile(name);
  assert(p.tags.includes('Escote en V')&&!p.inferred.includes('Cuello redondo'),name);
  assert(!lotCandidate([p],{family:p.family,visual:true,ratio:p.silhouette.ratio,tags:['Cuello redondo']},null))
 }
 const round=profile('Remera de equipo'),v=profile('Remera de fútbol en V');
 assert(round.tags.includes('Cuello redondo'));
 assert.equal(lotRanking([round,v],visualQuery(teeTarget,{proporcion:round.silhouette.ratio,detalles:['Escote en V']}))[0],v);
 for(const name of ['Campera con cierre','Buzo rompeviento']){
  const p=profile(name);
  assert(p.tags.includes('Cierre')&&!p.inferred.includes('Frente cerrado'),name)
 }
 for(const name of ['Top con recortes','Calza pescadora con canesú'])assert(profile(name).tags.includes('Recorte'),name);
 assert(!profile('Remera de running entallada').tags.includes('Banda de cintura'));
 assert(!profile('Pantalón deportivo recto').tags.includes('Puño de tobillo'));
 for(const name of ['Saco sastrero','Bata','Tapado largo'])assert.equal(profile(name).sleeve,'long',name);
 assert.equal(profile('Saco sastrero').arm,null);
 assert(!profile('Buzo Hugo').inferred.includes('Manga amplia'));
 assert.equal(profile('Remera raglán de ciclismo').sleeve,'short');
 assert(Math.abs(profile('Remera de manga larga').silhouette.sleeve.length-.839)<.001);
 for(const {name} of catalogEntries){
  const p=profile(name);
  assert(!compareTraits(p,{tags:p.tags.concat(p.inferred)}).conflicts.length,name);
  assert(p.tags.every(t=>traitNames(p.family).includes(t)&&!p.inferred.includes(t)),name)
 }
 console.log('OK construcción · 26 categorías, '+catalogEntries.length+' bases, rasgos, conflictos, empate y estabilidad al marcar')
}.toString()+')()',c);
vm.runInContext(`{
 const cases=[
  ['Remera clásica','REMERAS','short'],['Musculosa básica','REMERAS','none'],['Camisa de vestir','CAMISAS','long'],
  ['Buzo con capucha','BUZOS','long'],['Campera con cierre','CAMPERAS','long'],['Vestido recto','VESTIDOS','none'],
  ['Jean recto','PANTALONES',''],['Bermuda','BERMUDAS',''],['Short de running','SHORTS',''],
  ['Calza larga','CALZAS',''],['Falda tubo','POLLERAS',''],['Chomba polo','CHOMBAS','short'],
  ['Chaleco de vestir','CHALECOS',''],['Chaleco acolchado','CHALECOS','']
 ];
 for(const [name,family,sleeve] of cases){
  const parts=catalogEntries.find(e=>e.name===name).parts,original=JSON.stringify(parts);
  const first=folderDescription('OTROS','000.ads',parts.map(p=>({...p,label:'pieza'})));
  assert(first.byShape&&first.family===family&&first.sleeve===sleeve,name);
  assert(first.bodies.length===2&&first.bodies[0][0]!==first.bodies[1][0]);
  const anonymous=parts.slice().reverse().map((part,i)=>{
   const nodes=part.nodes.map(({p:[x,y]})=>({p:[y*.37+210,x*.37-100]})).reverse();
   nodes.push(nodes.shift());
   return {nodes,label:'P'+i,closed:true}
  });
  const other=folderDescription('OTROS','998.ads',anonymous);
  assert(other.byShape&&other.family===family&&other.sleeve===sleeve,name);
  assert(Math.abs(other.ratio-first.ratio)<.00001&&other.vertical!==first.vertical,name);
  assert.equal(JSON.stringify(parts),original);
  const q={family,sleeve,ratio:first.ratio};
  assert.equal(lotCandidate([other],q,null).entry,other);
  assert(!lotCandidate([other],q,first,true).preferred);
 }
 const blank=catalogEntries.find(e=>e.name==='Remera clásica').parts.map(p=>({...p,label:'XX'}));
 // Una tira larga y angosta no alcanza para suponer una pretina de buzo.
 for(const i of [3,6,9]){
  const tee=layoutPreset(()=>draftTop({width:520+10*i,length:625,shoulder:210+4*i,sleeve:185,
   neck:85,waist:6}).concat(band('Tira',710,42)));
  const inferred=inferGarment(tee.map(({nodes,closed})=>({nodes,closed})));
  assert.equal(inferred?.family,'REMERAS');
  assert.equal(inferred.sleeve,'short');
  assert.equal(inferred.arm[0],2);
  assert.deepEqual(inferred.bodies.map(p=>p[0]).sort(),[0,1])
 }
 const views=blank.map(contourMeasures).filter(Boolean).map(contourProfile).filter(Boolean).map(p=>profileViews(p)[0]);
 const [front,back,arm]=views;
 assert(torsoPair({a:front,b:back,split:false}));
 assert(!torsoPair({a:front,b:back,split:true}));
 const extra=layoutPreset(()=>[band('x',670,45),band('y',790,155)]).map(contourMeasures);
 const pieces={a:front,b:back,s:arm};
 const strips=extra.map((m,i)=>({...m,i:i+3}));
 assert(!garmentDetails([strips[0]],pieces).waist);
 assert(garmentDetails(strips,pieces).waist);
 assert.equal(folderDescription('OTROS','pantalón.ads',blank).family,'REMERAS');
 const legs=catalogEntries.find(e=>e.name==='Jean recto').parts;
 assert.equal(folderDescription('OTROS','remera.ads',legs).family,'PANTALONES');
 assert.equal(folderDescription('OTROS','remera.ads',legs.map(p=>({...p,label:'xx'}))).family,'PANTALONES');
 assert.equal(folderDescription('CHOMBAS','remera.ads',blank).family,'CHOMBAS');
 assert.equal(lotCategory('Sin datos/Remera.ads',true),'OTROS');
 assert.equal(lotCategory('Pantalones/Remera.ads',true),'PANTALONES');
 assert.equal(folderDescription('OTROS','a.ads',blank.slice(0,1)).family,'OTROS');
 assert(!inferGarment(blank.map(p=>({...p,closed:false}))));
 const rectangle={closed:true,nodes:[[0,0],[45,0],[45,100],[0,100]].map(p=>({p}))};
 assert(!inferGarment([rectangle,rectangle,rectangle]));
 const named=catalogEntries.find(e=>e.name==='Remera clásica').parts;
 assert.deepEqual(folderDescription('REMERAS','clásica.ads',named),lotDescription('REMERAS','clásica.ads',named));
}`,c);
console.log('OK geometría · 14 prendas sin rótulos, giro, reflejo, escala, orden, escote, tiras, ambigüedad y original intacto');
vm.runInContext("if(photos.every(s=>s.startsWith('data:image/png')))assert.equal($('demoStartLabel').textContent,'Ver ejemplos de remeras')",c);
if(process.argv.includes('dxfs')){
 vm.runInContext('assert.equal(pattern.source.name,"LocalQA.dxf");assert(dxfFit);assert.equal(scene.length,3);assert(currentPhoto);assert.equal(mode,"both");assert.equal(observation.length,66);assert.equal(dxfFit.amounts.length,1.8)',c);
 console.log('OK entrega DXF · foto simulada, selección local y copia superpuesta');
}
vm.runInContext('('+function(){
 if(own){assert.equal(catalog.length,1);assert.equal(catalog[selected].name,'PrivadaQA');assert.equal(mm,2);assert.equal(params.neck,35);useCatalog(demos)}
 if(simulated){
  assert.equal(preferred,-1);assert.equal(selected,1);assert.equal(selected,ranking(observation)[0].id);
  assert($('desc').textContent.includes('Comparación local'));assert($('picture').src.startsWith('data:image/jpeg'));
  boot({attrs:{supported:true,...observation},photo:currentPhoto,base:1,reason:'Prueba OK',advice:'Simulado'});
  assert.equal(preferred,1);assert.equal(selected,1);assert($('desc').textContent.includes('Prueba OK Simulado'))
 }
 const versions=[];
 for(let i=0;i<3;i++){
 $('examples').children[i].onclick();assert.equal(selected,i);assert.equal($('controls').children.length,7);
 const orig=$('preview').innerHTML;versions.push(orig);assert.equal(scene.length,i===2?4:3);assert(!/NaN|Infinity|undefined/.test(orig));
 $('modes').children[1].onclick();assert($('preview').innerHTML.includes('stroke="var(--base-stroke)"'));$('modes').children[2].onclick();
 assert.notEqual(orig,$('preview').innerHTML);$('reset').onclick();assert.equal($('preview').innerHTML,orig);
 $('base').value=String((i+1)%3);$('base').onchange();assert.notEqual($('preview').innerHTML,orig);
 }
 assert.equal(new Set(versions).size,3);
 assert.throws(()=>check({view:'frente',fit:101}));
 assert.throws(()=>check({view:'espalda',neck:1}));
 assert.throws(()=>check({supported:false,view:'frente',fit:1}));
 let obs=check({view:'espalda',fit:45,neck:90});assert.equal(adapt(obs,1).neck,catalog[1].neck);
 for(let i=0;i<3;i++)for(let v of [0,25,50,75,100])for(let y of [0,100]){
 const p=Object.fromEntries(fields.map(k=>[k,v]));p.yoke=y;const draft=build(p);
 for(const [name,a,b] of seams(draft))assert(Math.abs(a.len-b.len)<.001,name);
 const r=vectorExport(draft);assert(!/NaN|undefined|Infinity/.test(r));assert.equal((r.match(/ Z"/g)||[]).length,y===100?4:3);
 }
 sample(2);
 {
  const key=(k,extra={})=>events.keydown({key:k,target:{},preventDefault(){},...extra});
  mm=.0001;
  key('ArrowRight',{shiftKey:true});
  assert(!before.length&&!dirty&&!ops[piece]);readState(copy(saveState()));
  const save=$('save'),click=save.click;let saves=0;
  save.click=()=>saves++;
  key('s',{ctrlKey:true,target:{tagName:'INPUT',type:'range'}});
  assert.equal(saves,1);save.click=click;
  ops[piece]=Array.from({length:1999},()=>['p',0,0,0]);
  assert(!translatePoint(piece,'p',0,[1,1],{i:1,k:'p'}));
  assert.equal(ops[piece].length,1999);assert(!before.length&&!dirty);
  assert(translatePoint(piece,'p',0,[1,1],null));assert.equal(ops[piece].length,2000);
  assert(!translatePoint(piece,'p',0,[1,1],null));assert.equal(before.length,1);
  readState(copy(saveState()));revert(false);assert.equal(ops[piece].length,1999)
 }
 sample(2);
 mirror=true;
 const pair=mirrorTarget();assert.equal(pair.i,1);
 const prev=copy(selectedShape().nodes);
 translatePoint(piece,'p',0,[4,9],pair);draw();
 assert.equal(selectedShape().nodes[1].p[0],prev[1].p[0]-4);assert.equal(selectedShape().nodes[1].p[1],prev[1].p[1]+9);
 mirror=false;sample(2);
 const original=vectorExport(scene);
 function ev(pt,data={}){return {button:0,clientX:pt[0]*frame.u+frame.sx,clientY:pt[1]*frame.u+frame.sy,target:{dataset:data},preventDefault(){},pointerId:1}}
 const initial=selectedShape().nodes[0].p;
 const moving=plus(initial,[20,11]);
 stage.onpointerdown(ev(initial,{piece:'0',type:'p',index:'0'}));stage.onpointermove(ev(moving));
 stage.onpointerup({pointerId:2});assert(drag);
 stage.onpointercancel({pointerId:1});assert(!drag);assert.equal(vectorExport(scene),original);assert(!before.length);
 stage.onpointerdown(ev(initial,{piece:"0",type:'p',index:'0'}));stage.onpointermove(ev(moving));stage.onpointerup();
 assert(dist(selectedShape().nodes[0].p,moving)<1e-7);
 revert(false);assert.equal(vectorExport(scene),original);revert(true);
 const a=selectedShape().nodes[0].r,b=plus(a,[-13,8]);
 stage.onpointerdown(ev(a,{piece:'0',type:'r',index:'0'}));stage.onpointermove(ev(b));stage.onpointerup();
 assert(dist(selectedShape().nodes[0].r,b)<1e-7);
 const originalPts=selectedShape().nodes;
 const q=curve(originalPts,0,.42);
 setTool('add');stage.onpointerdown(ev(q,{piece:'0'}));assert.equal(selectedShape().nodes.length,originalPts.length+1);
 const ns=copy(originalPts);split(ns,0,.42);
 for(let j=0;j<101;j++){
  const t=j/100;
  assert(dist(curve(originalPts,0,t),t<=.42?curve(ns,0,t/.42):curve(ns,1,(t-.42)/.58))<1e-6)
 }
 setTool('move');stage.onpointerdown(ev([450,300],{piece:'4'}));stage.onpointermove(ev([461,310]));stage.onpointerup();
 assert(ops['Espalda inferior'].length===1);
 setTool('measure');stage.onpointerdown(ev([100,200]));stage.onpointerdown(ev([200,200]));$('real').valueAsNumber=25;$('cal').onclick();assert(Math.abs(mm-2.5)<1e-6);
 const dxf=dxfGuide(scene,mm);assert.equal(dxf.split('POLYLINE').length,5);assert(dxf.endsWith('EOF\r\n'));assert.throws(()=>dxfGuide(scene,0));
 const state=JSON.parse(JSON.stringify(saveState())),back=readState(state);
 assert.equal(vectorExport(build(back.p,back.edits)),vectorExport(scene));assert.equal(back.factor,mm);
 assert.equal(back.classic,false);
 const earlier=readState({...state,format:'Hilvan2'});assert(earlier.classic);
 assert.notEqual(vectorExport(build(earlier.p,earlier.edits,earlier.classic)),vectorExport(scene));
 const old=readState({...state,format:'Hilvan1'});assert.equal(old.factor,0);
 assert.throws(()=>readState({...state,ops:{Delantero:[['cut',90,2,0]]}}));
 const body=vectorExport(scene);$('base').value='0';$('base').onchange();assert.equal(mm,0);revert(false);assert.equal(body,vectorExport(scene));assert.equal(mm,back.factor);
 console.log('OK edición: arrastre de vértices, tiradores, división exacta, mover pieza, medir y calibrar, historial, JSON v1/v2/v3, DXF y SVG');
 const photo=$('picture').src;
 reference(photos[0]);assert(comparison);assert.equal(body,vectorExport(scene));assert.equal(mm,back.factor);
 $('photoMore').onclick();assert(photoZoom>1);$('photoFit').onclick();assert.equal(photoZoom,1);
 revert(false);assert.equal($('picture').src,photo);assert(!comparison);revert(true);assert(comparison);
 $('base').value='0';changeBase();mm=2;opFor('Delantero',['p',0,6,8]);draw();
 const edited=vectorExport(scene);
 $('garment').value=teeTarget;
 for(const bad of [{...samples[0],extra:'x'},{...samples[0],supported:'true'},{...samples[0],neck:-8},{...samples[0],yoke:1},{...samples[0],fit:0.5},{...samples[0],supported:false},{...samples[0],length:undefined},{...samples[0],fit:null,shoulder:null}]){
  $('answer').value=JSON.stringify(bad);$('apply').onclick();assert($('apply').disabled);assert.equal(edited,vectorExport(scene));assert.equal(mm,2);
 }
 assert.throws(()=>parseAnalysis('hola '+JSON.stringify(samples[0])));
 assert.throws(()=>parseAnalysis('{"fit":13,'+JSON.stringify(samples[0]).slice(1)));
 $('answer').value=JSON.stringify(samples[2]);review();assert(!$('apply').disabled);assert.equal(edited,vectorExport(scene));$('apply').onclick();
 assert.equal(selected,0);assert.equal(mm,0);assert(!comparison);assert(dirty);
 revert(false);assert.equal(edited,vectorExport(scene));assert.equal(mm,2);assert(comparison);
 revert(true);assert.equal(selected,0);assert.equal(mm,0);
 sample(2);setTool('seam');assert.equal(seams(scene).length,7);
 const dif=()=>{const [,a,b]=seams(scene)[0];return Math.abs(a.len-b.len)};
 assert(dif()<1e-6);opFor('Canesú',['cut',3,.32,0]);draw();assert(dif()<.005);
 opFor('Canesú',['p',4,0,30]);draw();assert(dif()>.1);
 for(const [title,a,b] of seams(scene)){assert(a.len>0&&b.len>0);assert(a.path.includes('M '));assert(b.path.includes('M '))}
 $('joinPair').value='6';$('joinPair').onchange();assert(!/NaN|Infinity|undefined/.test(stage.innerHTML));
 sample(0);assert.equal(seams(scene).length,6);$('focusPiece').onclick();assert(zoom>1);$('fit').onclick();
 console.log('OK referencia independiente, lectura estricta, base fijada, historial, recorridos y zoom');
 clear();assert($('export').disabled);
 $('garment').value=teeTarget;
 $('answer').value='{"supported":true,"view":"frente","fit":45,"shoulder":41,"length":65,"sleeve":26,"neck":49,"hem":3,"yoke":null}';$('apply').onclick();assert.equal(selected,1);assert(!$('export').disabled);
 console.log('OK: selector, estados, fotos, base fija, superposición, JSON, zonas ocultas, 30 combinaciones de contornos'+(simulated?' y entrega de API simulada':''));
}.toString()+')()',c);
vm.runInContext('('+checkCatalogSeams.toString()+')()',c);
vm.runInContext('('+checkAutoSeams.toString()+')()',c);
vm.runInContext('('+checkPatternReview.toString()+')()',c);
vm.runInContext('('+asyncChecks.toString()+')()',c).catch(e=>{console.error(e);process.exitCode=1});
async function asyncChecks(){
 sample(2);
 const initial=vectorExport(scene);
 const chooseFile=(id,f)=>$(id).onchange({target:{files:[f]}});
 {
  const intact=JSON.stringify(saveState());
  for(const text of ['null','[]','{','{"format":"Hilvan4"}']){
   await chooseFile('load',{name:'incompleto.json',size:text.length,text:async()=>text});
   assert($('alert').textContent.startsWith('No se pudo abrir.')&&!$('alert').textContent.includes('Cannot'));
   assert.equal(JSON.stringify(saveState()),intact)
  }
 }
 await chooseFile('file',{size:80,data:photos[1]});assert.equal($('picture').src,photos[1]);assert(comparison);
 assert.equal(initial,vectorExport(scene));assert($('dialog').hidden);
 await chooseFile('file',{size:80,data:'data:image/svg+xml;base64,QQ=='});assert.equal($('picture').src,photos[1]);
 const prior=saveState();
 sample(0);await chooseFile('load',{size:80,text:async()=>JSON.stringify(prior)});
 assert(comparison);assert.equal(initial,vectorExport(scene));
 const v2={...prior,format:'Hilvan2'};
 await chooseFile('load',{size:80,text:async()=>JSON.stringify(v2)});
 assert(legacy);assert.equal(vectorExport(scene),vectorExport(build(prior.params,prior.ops,true)));
 assert.notEqual(initial,vectorExport(scene));
 const restored=saveState();assert(readState(restored).classic);
 const delayed=chooseFile('file',{size:80,data:photos[0]});sample(2);await delayed;assert.equal($('picture').src,photos[2]);
 $('chat').onclick();assert(!$('dialog').hidden);$('close').onclick();assert($('dialog').hidden);
 sample(2);
 for(const factor of [0,2.5]){
  sample(2);mm=factor;draw();
  $('openAI').onclick();assert.equal($('aiReply').disabled,!factor);
  $('closeAI').onclick();
  const sheet=aiSheet();
  assert.equal(sheet.unidad,factor?'mm':'u');
  assert.equal(!!sheet.formatoDeRespuesta,!!factor);
  assert(sheet.vertices.some(v=>v.salida)&&sheet.vertices.some(v=>v.entrada));
  assert(!JSON.stringify(sheet).includes('data:image'));
  if(!factor)assert.throws(()=>aiProposal('{}'),/escala/);
  else{
   const change=aiProposal(JSON.stringify({...sheet.formatoDeRespuesta,cambios:[{punto:3,dx:5,dy:0}]}));
   assert.deepEqual(change.nodes[2].r,plus(change.part.nodes[2].r,[2,0]));
  }
  const right=()=>{setTool('seam');const i=seams(scene).findIndex(([n])=>n==='Copa y sisas · der.');
   assert(i>=0);$('joinPair').value=String(i);$('joinPair').onchange();
   const [,a,b]=seams(scene)[i];return unitText(Math.abs(a.len-b.len))};
  const beforePhoto=right(),original=vectorExport(scene);
  await chooseFile('file',{size:80,data:photos[1]});assert.equal(currentPhoto,photos[1]);assert.equal(vectorExport(scene),original);assert.equal(mm,factor);
  const afterPhoto=right();assert.equal(beforePhoto,afterPhoto);
  setTool('point');const grip=scene.find(p=>p.name==='Delantero').nodes[2].r;
  const event={button:0,clientX:frame.sx+grip[0]*frame.u,clientY:frame.sy+grip[1]*frame.u,target:{dataset:{piece:'0',type:'r',index:'2'}},preventDefault(){},pointerId:42};
  stage.onpointerdown(event);stage.onpointermove({...event,clientX:event.clientX-20*frame.u});stage.onpointerup();
  const edited=right(),form=vectorExport(scene);assert.notEqual(edited,beforePhoto);
  const json=JSON.stringify(saveState());sample(0);
  await chooseFile('load',{size:json.length,text:async()=>json});
  const afterLoad=right();assert.equal(afterLoad,edited);assert.equal(vectorExport(scene),form);assert.equal(mm,factor);assert.equal(selected,2);assert.equal(currentPhoto,photos[1]);
  console.log('D02 simulada',beforePhoto,afterPhoto,edited,afterLoad)
 }
 sample(2);
 const lot=[baseFile('Recta',demos[1],{},1),baseFile('Amplia',demos[2],{Delantero:[['r',2,-14,2]]},2.5)];
 const batch=nativeList(lot.map(data=>({data})));
 assert.throws(()=>nativeList([lot[0],lot[0]].map(data=>({data}))));
 for(const bad of [{mm:-1},{ops:{Delantero:[['p',999,1,2]]}},{legacy:true},{params:{}}])assert.throws(()=>nativeBase({...lot[0],...bad}));
 replaceCatalog(batch);assert.equal(selected,1);assert.equal(mm,2.5);
 assert.equal(params.yoke,0);assert.equal(params.neck,32);
 assert.equal(ops.Delantero[0][2],-14);
 const ref=vectorExport(build(batch[1],batch[1].ops));
 assert.notEqual(vectorExport(scene),ref);
 $('modes').children[2].onclick();assert.equal(vectorExport(scene),ref);
 $('modes').children[0].onclick();opFor('Delantero',['r',2,-9,0]);draw();
 assert.equal(batch[1].ops.Delantero.length,1);
 const draft=vectorExport(scene),saved=saveState();assert.equal(saved.format,'Hilvan4');
 assert(!JSON.stringify(saved.source).includes('photo'));
 await chooseFile('load',{size:1024,text:async()=>JSON.stringify(saved)});
 assert.equal(vectorExport(scene),draft);assert.equal(mm,2.5);assert.equal(catalog.length,1);
 $('modes').children[2].onclick();assert.equal(vectorExport(scene),ref);
 replaceCatalog(demos);assert.equal(catalog,demos);revert(false);assert.equal(catalog[0].name,'Amplia');
 assert.equal(vectorExport(scene),draft);assert.equal(mm,2.5);
 console.log('OK bases locales, ranking, copia editable, escala, rechazo de lote, original y JSON v4');

 const originalDraft=JSON.stringify(saveState());
 async function checkDxfButtons(){
  const previous=download,files=[],before=JSON.stringify(saveState());
  download=(raw,type,name)=>files.push({raw,type,name});
  try{
   for(const id of ['dxfCm','dxf']){
    $('openExports').onclick();
    assert(!$(id).disabled);
    assert($('exportSize').textContent.endsWith(' '+viewUnit));
    await $(id).onclick();
   }
  }finally{download=previous}
  assert.equal(files.length,2);
  assert(files[0].name.endsWith('-audaces-cm.dxf'));
  assert(files[1].name.endsWith('-guia-mm.dxf'));
  compareDxfUnits(files[1].raw,files[0].raw);
  assert.equal(JSON.stringify(saveState()),before);
  return files[0].raw
 }
 await checkDxfButtons();
 $('cadOpen').onclick();
 assert($('cadDrawing').innerHTML.includes('<svg'));assert($('cadInfo').textContent.includes('3 cerrados'));
 assert($('cadInfo').textContent.includes('Unidad cm'));
 const raw=dxfGuide(build(demos[2]),1);
 const m=readDxf(raw);assert.equal(m.paths.length,3);assert.equal(m.units,4);
 function compareDxfUnits(metric,centimeters){
  const a=readDxf(metric),b=readDxf(centimeters);
  assert.equal(a.units,4);assert.equal(b.units,5);
  assert.equal(a.paths.length,b.paths.length);
  a.paths.forEach((p,i)=>{
   const q=b.paths[i];
   assert.equal(p.layer,q.layer);assert.equal(p.closed,q.closed);assert.deepEqual(p.group,q.group);
   assert.equal(p.pts.length,q.pts.length);
   p.pts.forEach(([x,y],j)=>assert(dist([x,y],q.pts[j].map(v=>10*v))<1e-7));
  });
 }
 compareDxfUnits(raw,dxfGuide(build(demos[2]),1,'cm'));
 assert.throws(()=>dxfGuide(scene,0,'cm'),/escala/);
 assert.throws(()=>dxfGuide(scene,1,'otra'),/Unidad/);
 assert.equal((cadSvg(m,'DELANTERO').match(/<path /g)||[]).length,1);
 assert.throws(()=>readDxf(raw.slice(0,-7)));assert.throws(()=>readDxf('AutoCAD Binary DXF\0'));
 const doc=(body,blocks=[])=>[0,'SECTION',2,'HEADER',9,'$INSUNITS',70,4,0,'ENDSEC',...blocks,0,'SECTION',2,'ENTITIES',...body,0,'ENDSEC',0,'EOF'].join('\n');
 const poly=[0,'LWPOLYLINE',8,'<texto>',90,4,70,1,10,0,20,0,10,100,20,0,10,100,20,40,10,0,20,40];
 const rect=readDxf(doc(poly));assert.deepEqual(rect.bounds,[0,0,100,40]);assert.equal(rect.units,4);assert(!cadSvg(rect).includes('<texto>'));
 assert.throws(()=>readDxf(doc(poly.slice(0,-2))));
 const b=[0,'SECTION',2,'BLOCKS',0,'BLOCK',2,'A',10,0,20,0,...poly,0,'ENDBLK',0,'ENDSEC'];
 const ins=readDxf(doc([0,'INSERT',2,'A',10,15,20,5,41,2,42,3],b));assert.deepEqual(ins.bounds,[15,5,215,125]);
 assert.throws(()=>readDxf(doc([0,'INSERT',2,'missing',10,0,20,0])));
 const arcs=readDxf(doc([0,'CIRCLE',10,0,20,0,40,10,0,'ARC',10,0,20,0,40,10,50,0,51,90,0,'LINE',10,0,20,0,11,2,21,2,0,'SPLINE']));
 assert.equal(arcs.omitted[0],'SPLINE');assert.equal(arcs.paths.length,3);assert.equal(arcs.paths[0].closed,true);
 const bulge=readDxf(doc([0,'LWPOLYLINE',90,2,10,0,20,0,42,1,10,100,20,0]));assert(Math.abs(bulge.bounds[1]+50)<1e-5);
 assert.throws(()=>readDxf(doc([...poly,210,1])));
 const marks=[0,'POINT',8,4,10,200,20,50,30,3,0,'POINT',10,0,20,0];
 const marked=doc([...marks,...poly,0,'TEXT',1,'Prueba']);
 const preview=readDxf(marked);
 assert.deepEqual(preview.paths,rect.paths);
 assert.deepEqual(preview.bounds,rect.bounds);
 assert.deepEqual(preview.omitted,['POINT','TEXT']);
 await chooseFile('cadInput',{name:'marcas.dxf',size:marked.length,text:async()=>marked});
 assert($('cadWarning').textContent.includes('2 puntos sueltos (1 con altura)'));
 assert($('cadInfo').textContent.includes('1 cerrado'));
 const mixed=doc([...poly,0,'LINE',8,'HILO',10,0,20,0,11,2,21,2]);
 await chooseFile('cadInput',{name:'capas.dxf',size:mixed.length,text:async()=>mixed});
 assert(!$('editCad').hidden);
 $('cadLayer').value='HILO';$('cadLayer').onchange();
 assert($('editCad').hidden,'Una capa abierta no debe llevar a la mesa otra capa');
 assert($('cadInfo').textContent.includes('0 cerrados'));
 assert.equal(($('cadDrawing').innerHTML.match(/<path /g)||[]).length,1);
 $('cadLayer').value='<texto>';$('cadLayer').onchange();
 assert(!$('editCad').hidden);assert($('cadInfo').textContent.includes('1 cerrado'));
 $('cadLayer').value='';$('cadLayer').onchange();
 assert($('cadInfo').textContent.includes('2 trazos'));
 assert.throws(()=>readDxf(doc([...marks,...poly,38,3])),/fuera del plano/);
 const raised=[0,'POLYLINE',70,1,0,'VERTEX',10,0,20,0,30,3,0,'VERTEX',10,1,20,0,0,'SEQEND'];
 assert.throws(()=>readDxf(doc([...marks,...raised])),/fuera del plano/);
 const h=Uint8Array.from('CADZ vs7.8 \x1a00000000',ch=>ch.charCodeAt(0));
 assert.equal(adsHeader(h),'7.8');assert.throws(()=>adsHeader(new Uint8Array(20)));
 await chooseFile('cadInput',{name:'prueba.ads',size:1000,slice:()=>({arrayBuffer:async()=>h.buffer})});
 assert(!$('cadPair').hidden);assert($('cadDrawing').textContent.includes('identificado'));
 await chooseFile('cadLink',{name:'copia.dxf',size:raw.length,text:async()=>raw});
 assert($('cadPath').textContent.includes('copia.dxf'));assert($('cadInfo').textContent.includes('3 cerrados'));
 await chooseFile('cadLink',{name:'malo.dxf',size:4,text:async()=>'malo'});
 assert($('cadPath').textContent.includes('copia.dxf'));assert($('cadWarning').textContent.includes('vínculo anterior'));
 const adsCopy=folder=>({name:'base.ads',webkitRelativePath:folder+'/base.ads',size:20,slice:()=>({arrayBuffer:async()=>h.buffer})});
 await $('cadFolder').onchange({target:{files:[adsCopy('A'),adsCopy('B')]}});
 const cadRow=i=>$('cadFiles').children[i];
 assert(cadRow(0).children[1].textContent.includes('A/base.ads'));
 assert(cadRow(1).children[1].textContent.includes('B/base.ads'));
 assert($('cadWarning').textContent.includes('mismo nombre'));
 await chooseFile('cadLink',{name:'base.dxf',size:raw.length,text:async()=>raw});
 assert($('cadPath').textContent.includes('A/base.ads')&&$('cadPath').textContent.includes('base.dxf'));
 assert(cadRow(0).children[0].textContent.includes('DXF'));
 await cadRow(1).onclick();
 assert($('cadDrawing').textContent.includes('identificado')&&$('editCad').hidden);
 assert(!$('cadPath').textContent.includes('base.dxf'));
 await cadRow(0).onclick();assert(!$('editCad').hidden);
 await $('cadInput').onchange({target:{files:[{...adsCopy('A'),webkitRelativePath:''},{...adsCopy('B'),webkitRelativePath:''}]}});
 assert($('cadWarning').textContent.includes('Elegir carpeta'));
 $('cadClose').onclick();assert.equal(originalDraft,JSON.stringify(saveState()));
 const outer=poly.slice(),inner=poly.slice();
 outer[3]='1';inner[3]='14';
 const blocks=[0,'SECTION',2,'BLOCKS',0,'BLOCK',2,'Manga',10,0,20,0,...outer,...inner,
  0,'LINE',8,'7',10,5,20,5,11,15,21,5,...marks,0,'ENDBLK',0,'ENDSEC'];
 const rawPattern=doc([0,'INSERT',2,'Manga',10,0,20,0,0,'INSERT',2,'Manga',10,140,20,0],blocks);
 const file={name:'Prueba.dxf',size:rawPattern.length,text:async()=>rawPattern};
 const photoFile=i=>({size:80,data:photos[i]});
 async function transfer(type,files,target={},types=['Files']){
  const data={types,files};
  const e={target,clipboardData:data,dataTransfer:data,preventDefault(){this.defaultPrevented=true}};
  await events[type](e);
  return !!e.defaultPrevented
 }
 $('homeButton').onclick();
 assert(!await transfer('paste',[]));
 assert(!await transfer('paste',[photoFile(1)],{matches:()=>true}));
 assert(!await transfer('paste',[photoFile(1)],{isContentEditable:true}));
 $('exports').open=true;
 assert(!await transfer('paste',[photoFile(1)]));
 assert(await transfer('drop',[photoFile(1)]));
 $('exports').open=false;
 assert.equal(currentPhoto,'');
 assert(await transfer('paste',[photoFile(0)]));
 assert.equal(currentPhoto,photos[0]);assert(!$('editor').hidden);assert(!$('dialog').hidden);assert.equal($('prompt').value,garmentPrompt(autoTarget,'',true));
 await chooseFile('load',file);
 assert.equal(saveState().photo,photos[0]);assert(dirty);
 const withPhoto=copy(saveState());
 assert(await transfer('drop',[photoFile(1),photoFile(2)]));
 assert($('alert').textContent.includes('una sola'));
 assert(await transfer('drop',[],{},['text/uri-list']));
 assert($('alert').textContent.includes('Copiar imagen'));
 await transfer('paste',[{size:8*1024*1024+1}]);
 assert($('alert').textContent.includes('8 MB'));
 assert.deepEqual(saveState(),withPhoto);
 assert(await transfer('drop',[photoFile(1)]));
 assert($('alert').hidden);assert.deepEqual(saveState(),{...withPhoto,photo:photos[1]});
 revert(false);assert.deepEqual(saveState(),withPhoto);
 revert(true);assert.equal(currentPhoto,photos[1]);
 setTool('seam');pickWalkPoint(scene[0],0);
 const started=copy(walkStart);
 await transfer('paste',[photoFile(0)]);
 assert(started);assert.deepEqual(walkStart,started);assert.equal(tool,'seam');
 assert.equal(currentPhoto,photos[0]);
 $('homeButton').onclick();
 assert(await transfer('drop',[photoFile(2)]));
 openPreset(catalogEntries[0]);assert.equal(currentPhoto,photos[2]);assert(dirty);
 $('showPiece').onclick();
 assert(await transfer('paste',[photoFile(0)]));
 assert(!$('photoBox').hidden);assert.equal(currentPhoto,photos[0]);
 $('homeButton').onclick();await transfer('paste',[photoFile(2)]);
 await chooseFile('load',{size:500,text:async()=>JSON.stringify(withPhoto)});
 assert.deepEqual(saveState(),withPhoto);assert(!dirty);
 console.log('OK eventos simulados · pegar y soltar, campos, archivos inválidos, primer molde, historial y reapertura');
 {
 for(const entry of catalogEntries)assert.equal(garmentGroups.filter(([,rx])=>rx.test(entry.name)).length,1,entry.name);
 for(const [label] of garmentGroups)assert(garmentBases(label).length,label);
 $('homeButton').onclick();await transfer('paste',[photoFile(2)]);
 $('manualPhoto').onclick();$('pickGarment').value='Bermuda';$('pickGarment').onchange();
 assert($('dialog').hidden);assert.equal($('matches').children.length,4);
 $('matches').children.find(b=>b.children[0].textContent==='Bermuda de entrenamiento').onclick();
 assert(pattern.source.name.startsWith('Bermuda de entrenamiento'));assert.equal(currentPhoto,photos[2]);
 const snapshotBusqueda=JSON.stringify([params,ops,mm,dirty,tool]);
 assert.equal(commandMatches('costura')[0].name,'Uniones');
 assert(commandMatches('ajustar uniones').some(c=>!c.reason));
 assert(commandMatches('cintura y pretina').some(c=>!c.reason));
 assert.equal(commandMatches(' RÚEDO ')[0].name,'Largo');
 assert(commandMatches('escala').some(c=>c.name==='Escala del lote ADS'&&c.reason));
 assert(commandMatches('audaces').some(c=>c.name==='Exportar copia'&&!c.reason));
 $('commandQuery').value='costura';renderCommands();
 assert.equal($('commandResults').children[0].children[0].textContent,'Uniones');
 assert.equal(JSON.stringify([params,ops,mm,dirty,tool]),snapshotBusqueda);
 slide(0,4);slide(3,3);slide(4,-4);
 const sportsDxf=await checkDxfButtons();
 assert.equal(readDxf(sportsDxf).paths.length,5);
 assert.equal($('exportRows').children.length,5);
 assert.equal($('exportRows').children[2].children[1].textContent,'105,10 × 9,60');
 assert($('exportResult').textContent.includes('Descargas'));assert(dirty);
 $('modes').children[2].onclick();$('openExports').onclick();
 assert($('exportTitle').textContent.includes('cambios'));
 window.showSaveFilePicker=async()=>{throw {name:'AbortError'}};
 await $('dxfCm').onclick();assert($('exportResult').textContent.includes('cancelada'));assert(!$('dxfCm').disabled);
 window.showSaveFilePicker=async()=>({name:'edicion.dxf',createWritable:async()=>({
  write:async text=>assert.equal(text,sportsDxf),close:async()=>{}
 })});
 await $('dxfCm').onclick();assert($('exportResult').textContent.includes('centímetros guardado'));assert(dirty);
 let dialogCount=0,svgFile='';
 window.showSaveFilePicker=async({suggestedName})=>{
  dialogCount++;assert(suggestedName.endsWith('.svg'));
  return {name:suggestedName,createWritable:async()=>({write:async s=>{svgFile=s},close:async()=>{}})}
 };
 const writingSvg=$('export').onclick();
 assert($('dxfCm').disabled&&$('export').disabled);await $('dxf').onclick();await writingSvg;
 assert.equal(dialogCount,1);assert(!$('dxfCm').disabled&&!$('export').disabled);
 assert($('exportResult').textContent.includes('SVG guardado'));
 const sizeSvg=svgFile.match(/width="([\d.]+)mm" height="([\d.]+)mm" viewBox="([^"]+)"/);
 assert(sizeSvg);
 const boundsSvg=sizeSvg[3].split(' ').map(Number);
 for(const n of [1,2])assert(Math.abs(+sizeSvg[n]-boundsSvg[n+1]*mm)<.001);
 window.showSaveFilePicker=async()=>({name:pattern.source.name});
 await $('dxfCm').onclick();assert($('exportResult').textContent.includes('original'));
 window.showSaveFilePicker=async()=>{throw Error('Escritura denegada')};
 await $('export').onclick();assert($('exportResult').textContent.includes('No se pudo guardar'));
 assert(!exportBusy&&dirty);
 delete window.showSaveFilePicker;$('modes').children[0].onclick();
 console.log('OK exportar bermuda · cinco piezas, edición, medidas en cm, descarga, cancelar y reintentar');
 const firstBermuda=copy(saveState()),otherBermuda=garmentBases('Bermuda')[0];
 $('catalogPanel').open=true;$('catalogOpen').onclick();assert(!$('keepRefRow').hidden&&$('keepRef').checked);
 const keepChanges=confirm;confirm=()=>false;
 openPreset(otherBermuda);assert.deepEqual(saveState(),firstBermuda);
 confirm=keepChanges;openPreset(otherBermuda);assert.equal(currentPhoto,photos[2]);assert.equal(pattern.source.name,presetName(otherBermuda));
 $('catalogOpen').onclick();$('keepRef').checked=false;openPreset(garmentBases('Bermuda')[1]);
 assert.equal(currentPhoto,'');$('catalogPanel').open=false;
 console.log('OK catálogo con foto · cancelar, conservar o quitar al cambiar de base');
 $('homeButton').onclick();await transfer('paste',[photoFile(2)]);
 assert.equal($('garment').value,autoTarget);assert($('prompt').value);assert($('apply').disabled);
 const target=label=>{$('garment').value=label;$('garment').onchange()};
 const answer=obj=>{$('answer').value=JSON.stringify(obj);$('answer').oninput()};
 {
  target('Buzo');
  const entries=garmentBases('Buzo'),boxy=entries.find(e=>e.name==='Buzo boxy');
  const prompt=$('prompt').value;
  assert(entries.every(e=>prompt.includes(e.name))&&prompt.includes('Grupos:'));
  const catalog=garmentPrompt('Buzo','',true);
  assert(entries.every(e=>catalog.split(JSON.stringify(e.name)).length===2));
  const reading={prenda:'Buzo',visible:true,base:'Buzo oversize cuello redondo',
   rasgos:'Cuerpo ancho y hombro caído.',dudas:'Espalda oculta.',ajustes:{chest:2}};
  const menu=$('readingBase');
  {
   const observed={prenda:'Buzo',visible:true,rasgos:'Cuerpo amplio',dudas:'Espalda oculta',proporcion:null,detalles:['puño'],manga:null};
   target(autoTarget);assert($('prompt').value.includes('Buzo boxy'));
   assert($('prompt').value.includes('"chest"')&&$('prompt').value.length<60000);
   assert.equal(chatRequest('photo'),$('prompt').value.split(String.fromCharCode(10)).join(' '));
   assert.throws(()=>reviewChatJSON('photo','{}'));
   reviewChatJSON('photo',JSON.stringify({...observed,prenda:'Sudadera ancha'}));
   assert.throws(()=>reviewChatJSON('photo','{}'),/Ya hay/);
   assert.equal($('readingType').value,'Buzo');
   const autoShape={...observed,proporcion:1.12,manga:'larga',ajustes:{mangaCuerpo:null,ruedoMedio:1}};
   answer({prenda:'Remera raglán',rasgos:'Manga larga.',visible:true,manga:'larga',proporcion:.75});
   assert.equal(review().answer.entry.name,'Remera de manga larga de montaña');
   assert.equal(detectedGarment('Remera','corta',['Raglán']),'Remera raglán');
   const synthetic={prenda:'Campera',rasgos:'Campera con puños.',visible:true,manga:'larga',proporcion:1.01,
    silueta:[88,100,100],detalles:['Cuello camisero','Puño','Banda de cintura'],ajustes:{mangaCuerpo:.88}};
   answer(synthetic);
   const jacket=review().answer;
   assert.equal(jacket.entry.name,'Campera corta');
   assert(jacket.changes.arm>0&&jacket.changes.chest<0&&jacket.changes.bodyLength>0);
   assert($('summary').textContent.includes('→ copia')&&!pattern);
   assert.equal($('matches').children[0].className,'recommended');
   $('matches').children[0].onclick();
   assert.deepEqual(params.tuning,jacket.changes);
   assert(reviewCriteria.details.includes('Cuello camisero'));
   assert.equal($('changeRows').children.length,scene.length);
   assert($('changeRows').children[0].children[1].textContent.startsWith('-'));
   revert(false);assert.deepEqual(params.tuning,{});
   $('homeButton').onclick();await transfer('paste',[photoFile(2)]);target(autoTarget);
   console.log('OK selección visual · raglán larga, campera, tarjeta, ajustes por pieza y criterios de revisión');
   const goal=visualQuery('Buzo',{...autoShape,ajustes:{mangaCuerpo:.81}});
   const fit=catalogProposal(boxy,goal),base=catalogProfile(boxy,goal.family);
   assert(fit.changes.arm>0&&fit.changes.arm<=7);
   assert(shapeError(fit.projection,goal)<shapeError(projectedCatalog(base,{chest:2,bodyLength:-2,arm:5}),goal));
   assert(!catalogProposal(boxy,visualQuery('Buzo',{...autoShape,manga:null,ajustes:{mangaCuerpo:.81}})).changes.arm);
   const wind=entries.find(e=>e.name==='Buzo rompeviento');
   const minimal={prenda:'Buzo',visible:true,rasgos:'Cuerpo amplio',proporcion:1.12,silueta:[88,100,95]};
   const extra={...minimal,zona:[100,0,800,900],ajustes:{ruedoMedio:.95}};
   assert.deepEqual(catalogProposal(wind,visualQuery('Buzo',minimal)).changes,catalogProposal(wind,visualQuery('Buzo',extra)).changes);
   assert.equal(catalogProposal(wind,visualQuery('Buzo',{ajustes:{ruedoMedio:.95}})).changes.flare,-3);
   assert.deepEqual(catalogProposal(wind,{...goal,uncertain:true}).changes,{});
   for(const ajustes of [{chest:4},{mangaCuerpo:99},{ruedoMedio:'2'},[]]){
    answer({...autoShape,ajustes});assert($('apply').disabled&&$('error').textContent)
   }
   $('answer').value='';reviewChatJSON('photo',JSON.stringify(autoShape));$('visualBase').value=boxy.name;$('visualBase').onchange();
   assert.equal(review().answer.changes.chest,2);
   assert($('summary').textContent.includes('Ajustes de forma')&&!params);
   $('apply').onclick();
   assert.equal(params.tuning.chest,2);assert.equal(params.tuning.bodyLength,-3);
   assert.equal(mode,'both');assert.equal(currentPhoto,photos[2]);
   const tweaked=copy(saveState());
   assert.notEqual(vectorExport(scene),vectorExport(currentShapes(true)));
   revert(false);assert.deepEqual(params.tuning,{});
   revert(true);assert.deepEqual(saveState(),tweaked);
   openPattern(tweaked.source,tweaked.layer,tweaked);assert.deepEqual(saveState(),tweaked);
   $('homeButton').onclick();await transfer('paste',[photoFile(2)]);target(autoTarget);
   $('picture').naturalWidth=200;$('picture').naturalHeight=300;
   answer({...observed,zona:[200,100,800,600]});
   assert.equal(review().answer.query.apparentRatio,.8);assert(!review().answer.query.ratio);
   answer(observed);
   console.log('OK foto sin marcas · selección, límites, cambio real, deshacer, rehacer, reapertura y zona sin escala');
   assert.equal(review().answer.query.family,'BUZOS');
   assert.deepEqual(review().answer.query.tags,['Puño','Cuerpo amplio']);
   assert($('apply').disabled&&!$('error').textContent);
   answer({...observed,proporcion:.92,silueta:[90,100,95]});
   assert.deepEqual(review().answer.query.widths,[.9,1,.95]);
   $('readingType').value='Pantalón';$('readingType').onchange();assert.equal(review().answer.query.ratio,null);
   assert(!review().answer.query.widths);
   answer({...observed,prenda:'Prenda de abrigo'});assert($('apply').disabled&&!$('readingTypeBox').hidden);
   $('readingType').value='Buzo';$('readingType').onchange();assert.equal(review().answer.query.family,'BUZOS');
   $('visualBase').value=boxy.name;$('visualBase').onchange();assert.equal(review().answer.entry,boxy);
   answer({...observed,visible:false});assert($('apply').disabled&&$('visualCatalog').hidden);
   target('Buzo');
   const kept=originals;
   originals=[{...presetSource(entries.find(e=>e.name==='Buzo con capucha')),name:'Buzo prueba.dxf'},
    {...presetSource(boxy),name:'Buzo local.dxf'}];
   answer({...observed,rasgos:'Prenda lisa.',detalles:[],silueta:[87,100,100]});
   assert.equal(readingSources[0].name,'Buzo local.dxf');
   answer({...observed,detalles:['Cuello redondo','Puño']});
   assert.equal(readingSources[0].name,'Buzo local.dxf');
   assert(!$('readingOriginals').hidden&&!$('prompt').value.includes('Buzo local.dxf'));
   const menuOwn=$('readingOriginal');menuOwn.value='0';menuOwn.onchange();$('openReadingOriginal').onclick();
   assert.equal(pattern.source.name,'Buzo local.dxf');assert.equal(currentPhoto,photos[2]);assert.deepEqual(params.tuning,{});
   originals=kept;
   $('homeButton').onclick();await transfer('paste',[photoFile(2)]);target('Buzo');
   const bytes=startupAdsBytes(142);
   const lot=await scanLotFiles([{name:'001.ads',webkitRelativePath:'BUZOS/001.ads',size:bytes.length,arrayBuffer:async()=>bytes.buffer}]);
   assert.equal(lot.entries[0].family,'BUZOS');assert.equal(lot.entries[0].path,'001.ads');
   const item=lot.entries[0];
   Object.assign(item,{ratio:.84,unidentified:false,sleeve:'long',tags:['Puño']});
   answer(observed);setPhotoLot(lot);
   assert.equal($('answer').value,JSON.stringify(observed));assert.equal($('prompt').value,prompt);
   assert(!$('lotAnswer').hidden&&$('apply').disabled&&$('lotSuggestion').hidden);
   assert(!$('workshopChoice').hidden);
   $('preferWorkshop').checked=true;$('preferWorkshop').onchange();
   assert.equal($('matches').children[0].className,'folderMatch');
   assert($('apply').disabled,'Priorizar el taller no confirma una base dudosa');
   $('preferWorkshop').checked=false;$('preferWorkshop').onchange();
   assert.equal($('matches').children.length,3);assert(!$('visualCatalog').hidden);
   // Un ADS sin construcción compatible no debe ocultar una alternativa
   // clara del catálogo. No extender el margen sin perfil y manga explícita.
   const longTop={...observed,rasgos:'Buzo recto con puños',proporcion:.61,silueta:[99,100,99],
    detalles:['Cuello redondo','Puño','Banda de cintura','Frente cerrado'],manga:'larga',ajustes:{mangaCuerpo:.85}};
   answer(longTop);
   const fallback=review();
   assert(!fallback.match&&fallback.answer.entry.name==='Buzo de entrenamiento');
   assert.equal($('matches').children[0].className,'recommended');
   assert(fallback.answer.changes.bodyLength>0&&fallback.answer.changes.chest<0);
   assert($('summary').textContent.includes('Aproximación parcial')&&$('apply').textContent.includes('catálogo'));
   for(const change of [{manga:null},{silueta:null},{detalles:['Puño']},{proporcion:.48},{silueta:[35,85,100]}]){
    const q=visualQuery('Buzo',{...longTop,...change});
    assert.deepEqual(catalogProposal(fallback.answer.entry,q).changes,{})
   }
   // La misma carpeta ya está vinculada cuando llega la próxima lectura.
   target('Buzo');assert.equal($('matches').children.length,entries.length+1);
   answer(observed);assert.equal($('matches').children.length,3);
   // Con más canguros disponibles la banda identifica la alternativa del catálogo.
   item.tags=['Puño','Cuerpo amplio','Banda de cintura'];
   answer({...observed,detalles:item.tags,proporcion:.84,manga:'larga'});
   assert(!review().match.preferred&&$('matches').children[0].className==='recommended');
   Object.assign(item,{partial:false,bodies:[[0,0]]});
   assert(review().match.preferred);
   assert.equal($('matches').children.length,3);assert.equal($('matches').children[0].className,'folderMatch');
   assert.equal(review().match.entry,item);assert(!$('apply').disabled&&!$('lotSuggestion').hidden);
   const modal=$('lotPhotoDialog');
   modal.showModal=function(){this.open=true};modal.close=function(){this.open=false};
   $('lotAnswer').onclick();$('lpImage').onload();
   const trait=name=>[...$('lpTraitOptions').children].find(b=>b.value===name);
   assert(trait('Puño').activeTrait);
   trait('Cuello redondo').onclick();assert($('lpConstruction').textContent.includes('Cuello redondo'));
   trait('Cuello alto').onclick();assert(!trait('Cuello redondo').activeTrait);
   $('lpReset').onclick();assert(!trait('Cuello alto').activeTrait&&trait('Puño').activeTrait);
   const img=$('lpImage'),previousBounds=img.getBoundingClientRect;
   img.getBoundingClientRect=()=>({left:0,top:0,width:200,height:300});
   const corner=(clientX,clientY)=>img.onclick({clientX,clientY});
   corner(33,51);corner(113,162);assert($('lpRead').textContent.endsWith('0,72'));
   corner(14,22);$('lpFamily').value='PANTALONES';$('lpFamily').onchange();assert(!lotCorner);
   corner(33,51);corner(123,251);
   assert($('lpRead').textContent.endsWith('0,45'));assert.equal(lotQuery.family,'PANTALONES');
   assert(!lotQuery.tags&&!lotQuery.widths);
   $('lpReset').onclick();assert(trait('Puño').activeTrait);img.getBoundingClientRect=previousBounds;
   const scan=lotScan;
   for(const input of [lotReading({fit:55,length:60,sleeve:32,yoke:100}),
    {family:'REMERAS',ratio:.8,rect:[.1,.1,.5,.6],widths:[1,1,1]}]){
    lotScan=lotQuery=input;
    assert(!samePhotoRegion('PANTALONES'));
    if(input.rect)assert(samePhotoRegion('BUZOS')&&samePhotoRegion('upper'));
    $('lpFamily').value='BUZOS';$('lpFamily').onchange();
    if(input.reading)assert($('lpResults').textContent.includes('sin proporción'))
   }
   lotScan=scan;lotRead();
   $('lpClose').onclick();
   $('apply').onclick();assert.equal(pattern.source.name,'001.ads');assert.equal(currentPhoto,photos[2]);
   assert.deepEqual(params.tuning,{});setPhotoLot(null);
   assert($('lpDetail').hidden&&$('lpTraits').hidden&&!$('lpTraitOptions').children.length&&$('lpBase').disabled);
   $('homeButton').onclick();await transfer('paste',[photoFile(2)]);target('Buzo');
   console.log('OK lectura visual · detección, corrección, DXF propio, carpeta directa, comparación tardía y copia ADS con foto')
   const shortJacket={prenda:'Campera',visible:true,rasgos:'Corta a la cintura, cuerpo amplio. Ruedo levemente ajustado.',
    proporcion:.45,detalles:['Cuello alto','Cierre','Puño','Bolsillo'],manga:'larga',zona:[300,90,700,920]};
   const bases=garmentBases('Campera');
   const personal={...presetSource(bases.find(e=>e.name==='Campera corta')),name:'Campera local.dxf'};
   originals=[personal];target(autoTarget);answer(shortJacket);
   const choice=review().answer;
   assert.equal(choice.entry.name,trackName);
   assert.equal(choice.query.ratio,null);assert.equal(choice.query.discardedRatio,.45);
   assert.deepEqual(choice.changes,{bodyLength:-2,chest:2,flare:-1});
   assert($('summary').textContent.includes('Se descartó 0,45')&&$('summary').textContent.includes('Guardados 1'));
   assert(!$('prompt').value.includes(personal.name));
   assert.equal(visualQuery('Campera',{...shortJacket,rasgos:'Posible cuerpo amplio. No se ve el ruedo.'}).ratio,.45);
   assert.equal(visualQuery('Campera',{...shortJacket,proporcion:.89}).ratio,.89);
   Object.assign(item,{family:'CAMPERAS',tags:['Cierre','Puño'],sleeve:'long'});
   setPhotoLot(lot);
   assert.equal(review().answer.entry.name,trackName);
   assert($('summary').textContent.includes('Catálogo '+photoCatalog('Campera').length+' · Carpeta ADS 1 · Guardados 1'));
   assert.equal($('matches').children[0].className,'recommended');
   assert.equal($('matches').children.length,3);
   $('lotAnswer').onclick();$('lpImage').onload();
   assert.equal(lotPick.e.base.name,trackName);
   assert($('lpCalibration').hidden&&!$('lpApply').disabled);
   $('lpApply').onclick();assert(!modal.open);assert.equal(pattern.source.name,presetName(choice.entry));
   assert.deepEqual(params.tuning,choice.changes);assert.equal(currentPhoto,photos[2]);
   revert(false);assert.deepEqual(params.tuning,{});
   originals=kept;setPhotoLot(null);
   $('homeButton').onclick();await transfer('paste',[photoFile(2)]);target('Buzo');
   console.log('OK comparación conjunta · campera, proporción contradictoria, ajustes por diseño, originales, ADS y catálogo')
  }
  const withParts='Buzo boxy. Delantero y espalda, manga x2, tira cuello, cintura y puño x2. Ejemplo de prueba.';
  answer({...reading,base:withParts,ajustes:null});
  assert($('readingFallback').hidden&&!$('apply').disabled);
  assert.equal(review().answer.entry,boxy);assert.deepEqual(review().answer.changes,{});
  for(const base of [withParts+' Buzo Hugo.',withParts.replace('manga x2','capucha'),'Buzo boxy. Otra alternativa.']){
   answer({...reading,base,ajustes:null});assert(!$('readingFallback').hidden&&$('apply').disabled)
  }
  answer({...reading,base:withParts});assert(!$('readingFallback').hidden&&$('apply').disabled);
  for(const base of ['  BUZO   Boxy  ','buzo-boxy','Buzo boxy.dxf',presetName(boxy),{nombre:'Buzo Boxy'}]){
   answer({...reading,base});
   assert($('readingFallback').hidden&&!$('apply').disabled);
   assert.equal(review().answer.entry,boxy);
   assert.deepEqual(review().answer.changes,{chest:2});assert(!pattern)
  }
  for(const invalid of [{base:{nombre:'Buzo boxy',extra:1}},{base:{nombre:null}},{prenda:'Campera'},
    {visible:false},{base:'Buzo boxy',ajustes:{chest:11}},{base:'Buzo boxy',ajustes:{hood:1}}]){
   answer({...reading,...invalid});assert($('readingFallback').hidden&&$('apply').disabled);assert(!pattern)
  }
  assert(!matchGarmentBase([{name:'A-b'},{name:'A b'}],'a B'));
  answer(reading);
  assert(!$('readingFallback').hidden&&$('apply').disabled&&!pattern);
  assert.equal(menu.children.length,entries.length+1);
  assert($('readingMismatch').textContent.includes(reading.base));
  menu.value='Remera boxy';menu.onchange();assert($('apply').disabled);
  menu.value=boxy.name;menu.onchange();assert(!$('apply').disabled&&!pattern);
  assert.deepEqual(review().answer.changes,{});
  answer({...reading,base:'Remera boxy'});assert($('apply').disabled&&!menu.value);
  answer({...reading,proporcion:null,detalles:['Puño'],manga:'larga'});
  menu.value=boxy.name;menu.onchange();assert.equal(review().answer.query.sleeve,'long');
  $('apply').onclick();assert.equal(pattern.source.name,presetName(boxy));assert.deepEqual(params.tuning,{});
  assert.equal(currentPhoto,photos[2]);
  $('homeButton').onclick();await transfer('paste',[photoFile(2)]);
  console.log('OK buzo · nombres equivalentes, lista de piezas, ambigüedad, elección explícita, foto y apertura sin trasladar ajustes')
 }
 {
  target('Campera');
  const jacket={prenda:'Campera',visible:true,base:'Campera de entrenamiento',
   rasgos:'Largo a la cintura, terminación inferior ajustada.',dudas:'Bolsillos sin confirmar.',
   ajustes:null,proporcion:null,detalles:['Cierre','Panel lateral','Recorte','Banda de cintura','Cuello alto','Raglán','Puño'],manga:'larga'};
  const copied={...jacket,toma:'puesta',base:[jacket.base,'Deportiva','Cuello alto · Cierre entero con tapacierre y bolsillos'],
   detalles:['Bolsillo','Cierre','Banda de cintura','Cuello alto','Puño']};
  assert.deepEqual(parsePhotoResponse('1. '+JSON.stringify(copied)).obj,copied);
  assert.throws(()=>parsePhotoResponse('1. {} 2. {}'));
  answer(copied);
  assert.equal(review().answer.entry.name,jacket.base);
  assert.deepEqual(review().answer.changes,{});
  answer({...copied,base:[jacket.base,'Campera corta']});
  assert($('apply').disabled&&$('error').textContent.includes('fila'));
  answer({...copied,base:promptGroups('Campera').grupos.flatMap(g=>g.bases).find(row=>row[0]===jacket.base)});
  assert.equal(review().answer.entry.name,jacket.base);
  for(const toma of ['puesta','parcial',null]){
   answer({...jacket,toma,proporcion:.84,ajustes:{bodyLength:3}});
   const guarded=review().answer;
   assert.deepEqual(guarded.changes,{});assert.equal(guarded.query.ratio,null);
   assert($('summary').textContent.includes('Solo construcción visible'));
   answer({...jacket,toma});assert.deepEqual(review().answer.changes,{})
  }
  answer({...jacket,toma:'plana',ajustes:{bodyLength:1}});
  assert.deepEqual(review().answer.changes,{bodyLength:1});
  answer(jacket);
  const plan=review().answer;
  assert.equal(plan.entry.name,trackName);
  assert.deepEqual(plan.changes,{bodyLength:-2,flare:-3});
  assert($('summary').textContent.includes('Propuesta de diseño')&&!$('visualCatalog').hidden);
  $('visualBase').value=jacket.base;$('visualBase').onchange();
  assert.equal(review().answer.entry.name,jacket.base);
  answer({...jacket,ajustes:{bodyLength:1}});assert.equal(review().answer.entry.name,jacket.base);
  assert.deepEqual(review().answer.changes,{bodyLength:1});
  answer({...jacket,rasgos:'No se distingue el largo a la cintura. Posible ruedo ajustado.'});
  assert.deepEqual(review().answer.changes,{});
  answer({...jacket,manga:'corta'});assert.equal(review().answer.entry.name,jacket.base);
  answer({...jacket,base:trackName,proporcion:.90,rasgos:'Cuerpo recto.'});
  assert(Object.keys(review().answer.changes).length);
  target(autoTarget);
  const {base,ajustes,...observed}=jacket;answer(observed);
  assert.deepEqual(review().answer.changes,plan.changes);
  target('Campera');answer(jacket);$('apply').onclick();
  const saved=copy(saveState());
  assert.equal(saved.garment,trackName);assert.equal(saved.photo,photos[2]);
  assert.deepEqual(saved.tuning,plan.changes);
  revert(false);assert.deepEqual(params.tuning,{});revert(true);assert.deepEqual(saveState(),saved);
  openPattern(saved.source,saved.layer,saved);assert.deepEqual(saveState(),saved);
  $('homeButton').onclick();await transfer('paste',[photoFile(2)]);
  console.log('OK campera · selección, ajustes nulos, alternativa manual, manga intacta y copia recuperable')
 }
 target('Bermuda');
 $('garmentDetail').value='negra de la izquierda';$('garmentDetail').oninput({target:$('garmentDetail')});
 const instruction=$('prompt').value;
 assert(instruction.includes('negra de la izquierda')&&instruction.includes('Bermuda amplia'));
 assert(!/remera|hombro|sleeve|shoulder|data:image/i.test(instruction));
 assert($('photoChoices').hidden&&$('reuseReading').hidden);
 const analysis={prenda:'Bermuda',visible:true,base:'Bermuda amplia',rasgos:'Pierna ancha',dudas:'Cintura oculta'};
 for(const invalid of [samples[1],{...analysis,prenda:'Short'},{...analysis,base:'Remera boxy'},{...analysis,visible:false},{...analysis,extra:1},{...analysis,rasgos:[]},{...analysis,base:null}]){
  answer(invalid);assert($('apply').disabled);assert(!pattern)
 }
 answer(analysis);assert(!$('apply').disabled);assert(!pattern);
 assert(instruction.includes('"proporcion"'));
 assert($('prompt').value.includes('Bermuda amplia')&&$('prompt').value.includes('"legWidth"'));
 assert.equal($('answer').value,JSON.stringify(analysis));assert(!$('apply').disabled);
 assert.equal($('prompt').value,instruction);
 $('garmentDetail').value='azul';$('garmentDetail').oninput({target:$('garmentDetail')});
 assert($('apply').disabled);assert.equal($('answer').value,'');
 target(teeTarget);assert($('prompt').value.includes('shoulder'));answer(samples[1]);assert(!$('apply').disabled);
 target('Bermuda');assert($('apply').disabled);assert.equal($('answer').value,'');
 answer(analysis);$('apply').onclick();assert(pattern.source.name.startsWith('Bermuda amplia'));
 assert(pattern.pieceMode&&!$('pieceSizing').hidden);
 assert.equal(currentPhoto,photos[2]);assert(!dxfFit);assert.deepEqual(ops,{});
 $('chat').onclick();assert.equal($('garment').value,'Bermuda');
 const unchanged=copy(saveState());answer(analysis);$('apply').onclick();assert.deepEqual(saveState(),unchanged);
 {
  const proposal={...analysis,rasgos:'Boca: ancha',ajustes:{legWidth:3,waist:null,legLength:-2},proporcion:.91};
  $('chat').onclick();
  answer({...proposal,ajustes:null});assert(!$('apply').disabled);assert.deepEqual(saveState(),unchanged);
  answer({...proposal,detalles:['Bolsillo','Puño']});assert(!$('apply').disabled);
  answer({...proposal,ajustes:{legWidth:null}});assert(!$('apply').disabled);assert.deepEqual(saveState(),unchanged);
  for(const ajustes of [[],true,1,'3',{legWidth:'3'},{legWidth:1.5},{rise:11},{sleeve:null},{h0:1},{constructor:1}]){
   answer({...proposal,ajustes});assert($('apply').disabled);assert($('error').textContent)
  }
  for(const bad of [{base:null},{proporcion:0},{proporcion:'1'},{proporcion:2.41},{extra:false},{visible:false},
     {detalles:'Bolsillo'},{detalles:['Bolsillo','Bolsillo']},{detalles:['Capucha']},{manga:'larga'}]){
   answer({...proposal,...bad});assert($('apply').disabled)
  }
  for(const key of ['legWidth','visible']){
   $('answer').value=JSON.stringify(proposal).replace('"'+key+'":','"'+key+'":1,"'+key+'":');
   review();assert($('apply').disabled)
  }
  assert.deepEqual(saveState(),unchanged);
  $('shapeScope').onclick();params.tuning={waist:5,w0:2};mm=1.25;
  opFor(scene[0].name,['all',0,3,1]);draw();
  const old=copy(saveState());
  answer(proposal);assert.deepEqual(saveState(),old);
  assert($('summary').textContent.includes('Ancho de pierna')&&$('summary').textContent.includes('+3 %'));
  $('apply').onclick();assert(pattern.pieceMode&&deskPage==='shape'&&!$('pieceSizing').hidden);
  assert.deepEqual(pattern.panel.rows.map(r=>r.key),['w0','h0']);
  assert.deepEqual(params.tuning,{waist:5,w0:2,legWidth:3,legLength:-2});
  assert.equal(mm,old.mm);assert.deepEqual(ops,old.ops);
  const done=copy(saveState()),count=before.length;
  $('chat').onclick();answer(proposal);$('apply').onclick();
  assert.equal(before.length,count);assert.deepEqual(saveState(),done);
  revert(false);assert.deepEqual(saveState(),old);revert(true);assert.deepEqual(saveState(),done);
  $('chat').onclick();answer({...proposal,ajustes:{legWidth:0}});$('apply').onclick();
  assert.deepEqual(params.tuning,{waist:5,w0:2,legLength:-2});
  $('chat').onclick();answer({...proposal,base:'Bermuda'});
  const keep=copy(saveState());confirm=()=>false;$('apply').onclick();confirm=()=>true;
  assert.deepEqual(saveState(),keep);
  toggleReading(false)
 }
 await transfer('paste',[photoFile(0)]);assert.equal($('garmentDetail').value,'');assert(!$('answer').value);
 target('Short');
 assert($('prompt').value.includes('Short doble con calza')&&$('prompt').value.includes('Calza interna visible'));
 assert(!$('prompt').value.includes('Bermuda de básquet'));
 answer({prenda:'Short',visible:true,base:'Short doble con calza',rasgos:'Asoma otra capa.',dudas:'Bolsillo oculto'});
 assert($('summary').textContent.includes('En el molde')&&$('summary').textContent.includes('En la foto'));
 $('apply').onclick();
 assert.equal(currentPhoto,photos[0]);assert.equal(scene.length,7);assert(!dxfFit);
 assert(scene.some(part=>part.label==='Calza trasera x2'));
 console.log('OK prendas · elección y pista, lectura incompatible, cambio de objetivo y apertura sin adaptación');
 let tested=0,sliders=0;
 for(const [prenda] of garmentGroups.slice(1)){
  target(prenda);
  assert.equal($('prompt').value,garmentPrompt(prenda,'',true));
  const prompt=garmentPrompt(prenda,'',true);
  assert(prompt.includes('"ajustes"')&&!prompt.includes('data:image'));
  for(const entry of garmentBases(prenda)){
   const model=preparePattern(presetSource(entry)),shape=shapeProfile(model);
   const controls=Object.keys(garmentOption(entry).controles);
   const ajustes=Object.fromEntries(controls.map((k,i)=>[k,i%2?2:-3]));
   assert(controls.every(k=>prompt.includes('"'+k+'"')),entry.name);
   assert(prompt.includes(JSON.stringify(entry.parts.map(p=>p.label))),entry.name);
   $('chat').onclick();target(prenda);
   answer({prenda,visible:true,base:entry.name,rasgos:'Prueba',dudas:null,ajustes});
   assert(!$('apply').disabled,entry.name+' '+$('error').textContent);
   assert.equal($('summary').textContent.includes('→ -3 %'),!shape.tee);
   $('apply').onclick();assert.deepEqual(params.tuning,ajustes,entry.name);
   assert.equal(currentPhoto,photos[0]);
   const edited=vectorExport(scene),saved=copy(saveState());
   assert.equal(saved.format,shape.tee?'HilvanDXF3':'HilvanDXF4');
   assert.notEqual(edited,vectorExport(currentShapes(true)));
   revert(false);assert.deepEqual(params.tuning,{});revert(true);assert.equal(vectorExport(scene),edited);
   openPattern(saved.source,saved.layer,saved);assert.equal(vectorExport(scene),edited);
   sliders+=controls.length;tested++
  }
 }
 assert.equal(tested,113);assert.equal(sliders,624);
 console.log('OK forma · 23 categorías, '+tested+' bases, '+sliders+' controles, JSON anterior, confirmación, deshacer y reapertura');
 }
 await shelfQueue;
 assert.equal(originals.length,0,'Probar bases y reabrir ediciones no debe agregar guardados');
 await chooseFile('load',file);
 await shelfQueue;
 assert.equal(originals.length,0,'Abrir un archivo no debe guardarlo');
 assert.equal(scene.length,2);assert.equal(deskLayer(),'1');assert.equal(currentPhoto,'');
 assert($('emptyPhoto').hidden===false);
 assert.equal($('refTitle').textContent,'Manga');
 assert.equal($('metricWidth').textContent,'10,00 cm');assert.equal($('metricHeight').textContent,'4,00 cm');
 assert(!$('originalHint').hidden);
 slide(1,10);assert.equal($('heightChange').textContent,'+0,40');
 assert.equal($('widthChange').textContent,'');
 $('modes').children[2].onclick();assert.equal($('metricHeight').textContent,'4,00 cm');
 const measurementState=copy(saveState());$('compareMeasures').onclick();
 assert.equal($('measureRows').children.length,2);
 assert.equal($('measureRows').children[0].children[2].textContent,'10,00 × 4,40');
 assert.equal($('measureRows').children[0].children[4].textContent,'+0,40');
 assert.deepEqual(saveState(),measurementState);$('closeMeasures').onclick();
 assert.equal($('heightChange').textContent,'');
 $('modes').children[1].onclick();assert.equal($('metricHeight').textContent,'4,40 cm');
 revert(false);assert.equal($('heightChange').textContent,'');
 console.log('OK mesa · cotas máximas, diferencia, original, superposición y deshacer');
 assert.equal($('pointCount').textContent,'4 puntos');
 assert(!dirty);assert.equal(unit(),'cm');
 assert.equal($('outlineSize').textContent,'Perímetro ≈ 28 cm');
 const unitState=copy(saveState()),unitDxf=exportPattern('cm');
 $('displayUnit').value='mm';$('displayUnit').onchange();
 assert.deepEqual(saveState(),unitState);assert.equal(exportPattern('cm'),unitDxf);assert(!dirty);
 assert.equal($('metricWidth').textContent,'100,00 mm');
 assert.equal($('outlineSize').textContent,'Perímetro ≈ 280 mm');
 assert($('pieceDrawing').innerHTML.includes('100 mm'));
 assert.equal($('partsList').children[0].children[2].textContent,'100 × 40');
 const cmGuide=await checkDxfButtons();
 assert.equal($('exportSize').textContent,'Manga · 100,00 × 40,00 mm');
 assert($('exportCount').textContent.endsWith('en mm'));
 const cmBox=box(readDxf(cmGuide).paths[0].pts);
 assert.equal(cmBox.w,10);assert.equal(cmBox.h,4);
 const reopened=preparePattern({name:'cm.dxf',text:cmGuide});
 assert.equal(reopened.units,'cm');
 assert(Math.abs(box(reopened.parts[0].nodes.map(n=>n.p)).w*reopened.scale-100)<1e-6);
 console.log('OK exportación DXF · Audaces cm, alternativa mm, nombres, medidas y reapertura');
 assert($('refActions').hidden);assert($('refModes').hidden);
 assert.equal(pattern.parts.length,6);
 assert.equal(unitText(dist(scene[0].nodes[0].p,scene[0].nodes[1].p)),'100 mm');
 assert($('homeMain').hidden&&$('mainShortcut').hidden&&!$('pinPattern').disabled);
 $('pinPattern').onclick();await shelfQueue;assert.equal(primary,file.name);
 assert.equal(originals.length,1);assert(!$('homeMain').hidden&&$('saveOriginal').hidden);
 {
  const prior=copy(saveState()),original=pattern.source;
  for(const name of ['Prueba A.dxf','Prueba B.dxf','Otro.dxf']){
   openPattern({name,text:rawPattern});
   assert(!$('saveOriginal').hidden);
   $('saveOriginal').onclick();$('saveOriginal').onclick();await shelfQueue;
   assert($('saveOriginal').hidden)
  }
  assert.equal(originals.length,4);assert.equal(primary,file.name);
  const desk=copy(saveState());
  $('shelfSearch').value='Prueba';$('shelfSearch').oninput();
  assert(!$('shelfCleanup').hidden&&$('shelfCleanup').textContent.includes('(2)'));
  confirm=()=>false;$('shelfCleanup').onclick();await shelfQueue;
  assert.equal(originals.length,4);
  confirm=()=>true;$('shelfCleanup').onclick();await shelfQueue;
  assert.equal(originals.length,2);assert.equal(primary,file.name);assert(activeOriginal());
  $('shelfSearch').value='';$('shelfSearch').oninput();
  $('shelfCleanup').onclick();await shelfQueue;
  assert.equal(originals.length,1);assert.equal(primary,file.name);assert(!activeOriginal());
  assert($('shelfCleanup').hidden&&!$('saveOriginal').hidden);
  assert.deepEqual(saveState(),desk);
  $('shelfAll').onclick();openPattern(original);await shelfQueue;
  assert.deepEqual(saveState(),prior);
  console.log('OK guardados · apertura sin altas, guardado manual, filtro, cancelar, limpieza y principal protegido')
 }
 const first=scene[0].name;
 setTool('seam');
 const pick=(piece,index)=>stage.onpointerdown({button:0,preventDefault(){},clientX:0,clientY:0,target:{dataset:{piece,index,type:'p'}}});
 pick(0,0);pick(1,1);assert(!walks[0]);assert(walkStart);
 pick(0,1);pick(1,0);pick(1,3);
 assert.equal(walks[1].start,3);assert.equal(walks[1].end,0);
 assert.equal($('walkDelta').textContent,'Diferencia ≈ 60 mm · A es más largo');
 assert(dirty);assert.equal($('saveStatus').textContent,'Cambios sin guardar');
 const originalDownload=download;
 download=()=>{};
 await saveDesign();assert(dirty);assert(!$('confirmDownload').hidden);
 const waitingFile=pendingProject;
 window.showSaveFilePicker=async()=>{throw {name:'AbortError'}};
 await saveDesign();assert.equal(pendingProject,waitingFile);assert.equal(saveNotice,'download');
 assert.match($('saveStatus').textContent,/cancelado.*Verificá/);
 delete window.showSaveFilePicker;
 $('clearWalk').onclick();$('confirmDownload').onclick();assert(dirty);
 assert($('confirmDownload').hidden);revert(false);
 await saveDesign();$('confirmDownload').onclick();assert(!dirty);
 assert.equal($('saveStatus').textContent,'Edición guardada');
 download=originalDownload;
 $('clearWalk').onclick();assert(dirty);revert(false);assert(!dirty);
 revert(true);assert(dirty);
 window.showSaveFilePicker=async()=>{throw {name:'AbortError'}};
 await saveDesign();assert(dirty);
 assert.match($('saveStatus').textContent,/cancelado.*Cambios sin guardar/);
 revert(false);assert(!dirty);
 let written='';
 window.showSaveFilePicker=async()=>({name:'prueba.json',createWritable:async()=>({
  write:async body=>{written=body},close:async()=>{}
 })});
 await saveDesign();assert(!dirty);assert.equal(written,JSON.stringify(saveState()));
 const saving=saveDesign();$('clearWalk').onclick();await saving;assert(dirty);revert(false);
 delete window.showSaveFilePicker;
 console.log('OK guardado simulado · cancelación, descarga, confirmación y cambios posteriores');
 const edges=copy(saveState());
 $('openExports').onclick();
 assert(!document.querySelectorAll('dialog[open]').includes($('aiTools')));
 $('closeExports').onclick();
 $('aiTools').showModal=function(){this.open=true};
 $('aiTools').close=function(){this.open=false};
 $('openAI').onclick();assert($('aiTools').open);
 let aiFile;
 download=(body,type,name)=>{aiFile={body,type,name}};
 await $('aiSave').onclick();download=originalDownload;
 assert.equal(aiFile.name,'Hilvan-ficha-IA.json');assert.equal(aiFile.type,'application/json');
 const sheet=JSON.parse(aiFile.body);
 assert.equal(sheet.format,'HilvanFicha1');assert.equal(sheet.rolSegunRotulo,'manga');
 assert.equal(sheet.medidas.anchoMax,100);assert.equal(sheet.medidas.altoMax,40);
 assert.equal(sheet.vertices.length,4);assert(!aiFile.body.includes(file.name));
 $('openAI').onclick();
 let clip='';
 navigator.clipboard={writeText:async text=>{clip=text}};
 await $('aiCopy').onclick();assert.equal(clip,aiFile.body);
 assert.throws(()=>chatRequest('piece'),/Escribí/);
 $('aiTask').value='Alargá 5 mm desde el ruedo';$('aiTask').oninput();
 await $('aiCopy').onclick();
 const compact=JSON.parse(clip);
 assert.equal(compact.filas,true);
 assert(compact.geometria.includes('[punto,x,y,entrada?,salida?]'));
 assert.deepEqual(compact,{...sheet,pedido:$('aiTask').value,filas:true,geometria:compact.geometria,
  vertices:sheet.vertices.map(v=>[v.punto,...v.xy])});
 assert.deepEqual(aiRow({punto:1,xy:[0,0],salida:[1,-2]}),[1,0,0,null,[1,-2]]);
 assert.deepEqual(aiRow({punto:2,xy:[80,0],entrada:[78.25,-2]}),[2,80,0,[78.25,-2]]);
 assert.deepEqual(aiRow({punto:3,xy:[80,40],entrada:[1,2],salida:[3,4]}),[3,80,40,[1,2],[3,4]]);
 assert.equal(chatRequest('piece'),clip);
 download=(body,type,name)=>{aiFile={body,type,name}};
 await $('aiSave').onclick();download=originalDownload;
 assert.deepEqual(JSON.parse(aiFile.body),{...sheet,pedido:$('aiTask').value});
 $('openAI').onclick();
 assert(!clip.includes(file.name)&&!clip.includes('data:image')&&!clip.includes('SECTION'));
 $('aiManual').select=function(){this.selected=true};
 navigator.clipboard.writeText=async()=>{throw Error('denegado')};
 await $('aiCopy').onclick();
 assert(!$('aiManual').hidden&&$('aiManual').selected);assert.equal($('aiManual').value,clip);
 $('closeAI').onclick();
 assert.deepEqual(saveState(),edges);assert(!dirty);
 const shift={punto:1,dx:3,dy:-4};
 const response={...sheet.formatoDeRespuesta,cambios:[shift]},answer=JSON.stringify(response);
 $('openAI').onclick();
 assert.throws(()=>reviewChatJSON('piece',JSON.stringify({...response,ref:'otra'})),/no coincide/);
 assert(!$('aiText').value&&$('aiCheck').hidden);
 reviewChatJSON('piece',answer);
 assert(!$('aiCheck').hidden&&!$('aiForm').hidden&&$('aiText').value===answer);
 assert.deepEqual(saveState(),edges);
 $('aiCancel').onclick();$('closeAI').onclick();
 for(const wrong of [{ref:'otra'},{unidad:'cm'},{foto:true},{cambios:[]},{cambios:[shift,shift]},
  {cambios:[{...shift,punto:5}]},{cambios:[{...shift,dx:'3'}]},{cambios:[{...shift,dy:30}]},
  {cambios:[{...shift,op:'cut'}]},{cambios:Array(25).fill(shift)}]){
  assert.throws(()=>aiProposal(JSON.stringify({...response,...wrong})));
 }
 {
  // Invertir los extremos de un lado de 40 mm cruza los lados largos.
  const crossed=JSON.stringify({...response,cambios:[{punto:1,dx:0,dy:-25},{punto:4,dx:0,dy:25}]});
  assert.throws(()=>aiProposal(crossed),/cruza/);
  $('openAI').onclick();$('aiReply').onclick();$('aiText').value=crossed;$('aiReview').onclick();
  assert($('aiCheck').hidden&&$('aiError').textContent.includes('cruza'));
  $('aiApply').onclick();$('closeAI').onclick();assert.deepEqual(saveState(),edges);
  const contour=pts=>pts.map(p=>({p}));
  const square=contour([[0,0],[10,0],[10,10],[0,10]]);
  const moved=copy(square);operate(moved,['p',0,14,6]);
  assert.throws(()=>checkAIContour(moved,[1]),/cruza/);
  checkAIContour(square,[1,2,3,4]);
  checkAIContour(contour([[0,0],[4,0],[10,0],[10,10],[0,10]]),[2]);
  assert.throws(()=>checkAIContour(contour([[0,0],[10,0],[4,0],[10,10],[0,10]]),[2]),/cruza/);
  // El cruce entre los lados 1 y 3 ya existía, lejos del punto 6.
  checkAIContour(contour([[0,0],[10,10],[10,0],[0,10],[-5,10],[-6,5],[-5,0]]),[6]);
  square[0].r=[3,15];square[1].l=[7,15];
  for(const point of [1,3])assert.throws(()=>checkAIContour(square,[point]),/cruza/);
  square[0].r=[15,-12];square[1].l=[-5,-12];
  assert.throws(()=>checkAIContour(square,[1]),/cruza/);
  console.log('OK ficha IA · cruces nuevos, curvas, pliegues, adyacencias y estado intacto')
 }
 assert.deepEqual(aiProposal('```json\n'+answer+'\n```').changes,response.cambios);
 $('openAI').onclick();assert.equal($('aiTask').value,'Alargá 5 mm desde el ruedo');$('aiReply').onclick();
 $('aiText').value=answer;$('aiReview').onclick();assert(!$('aiCheck').hidden);
 assert($('aiWalks').textContent.includes('Diferencia · 60 →'));
 assert.deepEqual(saveState(),edges);
 $('aiCancel').onclick();$('aiApply').onclick();assert.deepEqual(saveState(),edges);
 $('aiText').value=answer;$('aiReview').onclick();$('aiText').value='{}';$('aiText').oninput();
 $('aiApply').onclick();assert.deepEqual(saveState(),edges);
 const unchanged=copy(patternShapes(ops));
 $('aiText').value=answer;$('aiReview').onclick();$('aiApply').onclick();
 assert.deepEqual(patternShapes(ops).filter(p=>p.name!==piece),unchanged.filter(p=>p.name!==piece));
 assert.equal(num(dist(selectedShape().nodes[0].p,unchanged.find(p=>p.name===piece).nodes[0].p)),5);
 assert.throws(()=>aiProposal(answer),/coincide/);
 const changed=copy(saveState());assert.deepEqual(changed.walks,edges.walks);
 revert(false);assert.deepEqual(saveState(),edges);revert(true);assert.deepEqual(saveState(),changed);
 assert(openPattern(changed.source,changed.layer,changed));assert.deepEqual(saveState(),changed);
 console.log('OK ficha IA · privacidad, escala, curvas, vista previa, rechazo, capas, deshacer y reapertura');
 assert(openPattern(edges.source,edges.layer,edges));assert.deepEqual(walks,edges.walks);
 assert.equal(tool,'seam');assert(!$('walkPanel').hidden);
 const bad=copy(edges);bad.walks[0].end=4;
 assert.throws(()=>openPattern(bad.source,bad.layer,bad),/extremos/);
 assert.deepEqual(saveState(),edges);
 remember(lastSnap());opFor(first,['cut',0,.5,0]);draw();
 assert.equal(walks[0].end,2);assert.equal(unitText(walkLength(scene[0].nodes,0,2)),'100 mm');
 revert(false);assert.deepEqual(saveState(),edges);revert(true);
 opFor(first,['bend',0,0,0]);opFor(first,['r',0,0,40]);draw();
 assert(num(walkLength(scene[0].nodes,0,2))>100);
 $('displayUnit').value='cm';$('displayUnit').onchange();
 const bent=copy(saveState());
 assert(openPattern(bent.source,bent.layer,bent));assert.deepEqual(saveState(),bent);
 assert(openPattern(bent.source,bent.layer,{...bent,mm:0}));
 assert($('walkDelta').textContent.includes(' u '));assert($('dxf').disabled);
 $('openExports').onclick();assert($('dxfCm').disabled);
 assert($('exportSize').textContent.includes('Falta la escala'));
 assert(!$('export').disabled&&$('exportList').hidden);
 let noScaleSvg;
 const svgDownload=download;download=(data,type)=>{assert.equal(type,'image/svg+xml');noScaleSvg=data};
 await $('export').onclick();download=svgDownload;
 assert(noScaleSvg.includes('<svg')&&!noScaleSvg.includes('mm" height="'));assert($('dxfCm').disabled);
 console.log('OK SVG · con y sin escala, cancelación, fallos, protección del original y bloqueo de doble guardado');
 assert.throws(()=>exportPattern('cm'),/escala/);
 $('closeExports').onclick();
 assert(openPattern(bent.source,bent.layer,bent));
 $('editLayer').value='14';$('editLayer').onchange();assert($('walkDelta').textContent.includes('cm'));
 $('backOriginal').onclick();assert(!saveState().walks);
 revert(false);assert.deepEqual(walks,bent.walks);
 $('clearWalk').onclick();assert(!saveState().walks);
 openPattern(edges.source);
 console.log('OK recorridos DXF · cierre, sentido, curvas, inserción, capas, recuperación y rechazo de extremos inválidos');
 opFor(first,['all',0,13,25]);
 const moved=patternShapes(ops);
 for(const [i,part] of moved.entries()){
  const p=pattern.parts[i].nodes[0].p;
  assert.deepEqual(part.nodes[0].p,i<3?plus(p,[13,25]):p)
 }
 opFor(first,['p',1,6,9]);draw();
 assert.deepEqual(patternShapes(ops)[1],moved[1]);
 const guide=readDxf(exportPattern());
 compareDxfUnits(exportPattern(),exportPattern('cm'));
 assert.equal(guide.paths.length,6);assert.equal(guide.units,4);
 assert.equal(guide.paths.filter(p=>p.closed).length,4);
 const result=JSON.stringify(saveState());
 $('backOriginal').onclick();assert.deepEqual(ops,{});revert(false);
 assert.equal(JSON.stringify(saveState()),result);
 await chooseFile('load',{name:'sin cerrar.dxf',size:80,text:async()=>doc([0,'LINE',10,0,20,0,11,1,21,1])});
 assert.equal(JSON.stringify(saveState()),result);
 await chooseFile('file',{size:80,data:photos[0]});assert.equal(currentPhoto,photos[0]);
 $('removePhoto').onclick();assert.equal(currentPhoto,'');revert(false);assert.equal(currentPhoto,photos[0]);
 $('mainShortcut').onclick();assert.equal(currentPhoto,'');assert.deepEqual(ops,{});
 await chooseFile('load',{name:'recuperada.json',size:result.length,text:async()=>result});
 assert.equal(JSON.stringify(saveState()),result);
 $('editLayer').value='14';$('editLayer').onchange();assert.equal(scene[0].layer,'14');
 assert.equal(scene[0].nodes[1].p[0],moved[1].nodes[1].p[0]);
 sample(1);assert.equal(pattern,null);assert.equal(scene.length,3);
 console.log('OK DXF editable, bloques repetidos, capas, foto opcional, original, principal y recuperación');
 const uniqueNames=new Set();
 const sports=catalogEntries.filter(entry=>entry.detail);
 assert.equal(sports.length,68);
 function verifyTrainingBottom(entry,lines,match){
  const find=label=>lines[entry.parts.findIndex(p=>p.label===label)];
  const [front,back]=lines,panel=find('Panel lateral x2'),yoke=find('Canesú trasero x2');
  const edge=v=>[v[0],...v.slice(25).reverse()];
  const side=edge(front);
  match(front.slice(16,25),yoke?back.slice(6,15):back.slice(16,25));
  if(yoke){
   match(yoke.slice(10),[...back.slice(20),back[0]]);
   match(side.slice(0,2),[yoke[0],yoke.at(-1)]);
   match(side.slice(1),back.slice(15,21))
  }else match(side,edge(back));
  if(panel){
   match(side,panel.slice(0,7));
   match(side,panel.slice(7));
   const pouch=find('Bolsillo lateral x2')||find('Fondo bolsillo x2');
   if(pouch){
    match(panel.slice(1,4),pouch.slice(0,3));
    match(panel.slice(10,13),pouch.slice(3));
    const facing=find('Vista cierre x2');
    if(facing)match(pouch.slice(0,3),facing.slice(0,2))
   }
  }
  const inside=find('Calza delantera x2'),reverse=find('Calza trasera x2');
  if(inside){
   match(inside.slice(16,25),reverse.slice(16,25));
   match(edge(inside),edge(reverse))
  }
  const strip=find('Vivo de ruedo x2');
  if(strip)assert(Math.abs(pathLength(front.slice(24,34))+pathLength(back.slice(24,34))-pathLength(strip.slice(0,2)))<.001,entry.name);
  const buttons=find('Vista botonera x4'),slit=find('Vista botamanga x4');
  if(buttons)match(side,buttons.slice(0,7));
  if(slit)match(side.slice(-2),slit.slice(0,2))
 }
 function verifyTrainingTorso(entry,lines,match){
  const [front,back]=lines;
  const part=label=>lines[entry.parts.findIndex(p=>p.label.startsWith(label))];
  const size=(v,expected)=>assert(Math.abs(v-expected)<.01,entry.name+' · largo de terminación');
  const width=line=>dist(line[0],line[1]);
  if(/^(Top |Musculosa )/.test(entry.name)){
   match(front.slice(8,10),back.slice(8,10));
   match(front.slice(17,26),back.slice(17,26));
   const arm=v=>pathLength(v.slice(9,18)),neck=v=>2*pathLength(v.slice(0,9));
   size(width(part('Vivo sisa')),arm(front)+arm(back));
   if(part('Bretel')){
    size(width(part('Vivo escote frente')),neck(front));
    size(width(part('Vivo escote espalda')),neck(back));
    size(dist(part('Bretel')[1],part('Bretel')[2]),2*dist(front[8],front[9]))
   }else size(width(part('Vivo')),neck(front)+neck(back));
   if(part('Bajo busto'))size(width(part('Bajo busto')),4*dist(front[25],front[33]));
  }else if(/^(Campera |Buzo )/.test(entry.name)){
   const sleeve=part('Manga'),panel=part('Panel lateral');
   const raglan=back.slice(8,17);
   match(raglan,sleeve.slice(0,9));
   match(raglan,sleeve.slice(11));
   if(panel){
    match(front.slice(13,30),[...panel.slice(12),panel[0]]);
    match(back.slice(16,25),panel.slice(3,12));
    size(pathLength(raglan),pathLength(front.slice(8,14))+pathLength(panel.slice(0,4)))
   }else{
    match(raglan,front.slice(8,17));
    match(front.slice(16,25),back.slice(16,25))
   }
   const neck=2*(pathLength(front.slice(0,9))+pathLength(back.slice(0,9))+dist(sleeve[0],sleeve.at(-1)));
   const hood=part('Lateral capucha'),center=part('Gajo central');
   if(hood){
    size(width(center),pathLength(hood.slice(0,17)));
    size(2*dist(hood[0],hood.at(-1))+dist(center[1],center[2]),neck)
   }else if(part('Cuello bajo')){
    const collar=part('Cuello bajo'),band=part('Banda de cintura'),pocket=part('Bolsillo lateral x4');
    size(width(collar),neck);
    size(width(part('Tapacierre')),dist(front[25],front[0])+(dist(collar[1],collar[2])+dist(band[1],band[2]))/2);
    match(pocket.slice(0,5),front.slice(19,24));
    match(pocket.slice(0,5),back.slice(19,24))
   }else size(width(part('Cuello alto')),neck);
   size(width(part('Puño')),dist(sleeve[9],sleeve[10]));
   if(part('Banda de cintura'))size(width(part('Banda de cintura')),(panel?2:4)*dist(back[24],back[25]))
  }
 }
 function verifyTrainingShirt(entry,lines,match){
  const [front,back,sleeve,neck,yoke]=lines,o=entry.design.shirt;
  const a=(o.v?1:8)+(o.raglan?0:1),b=o.raglan?8:9;
  const start=o.yoke?11:b+8;
  match(front.slice(a+8,a+17),back.slice(start,start+9));
  const top=o.yoke?yoke:back;
  const near=(a,b)=>assert(Math.abs(a-b)<.002,entry.name+' · unión '+a+' / '+b);
  if(o.yoke)match(top.slice(b+5,b+14),back.slice(0,9));
  if(!o.raglan)match(front.slice(a-1,a+1),top.slice(b-1,b+1));
  const rear=o.yoke?pathLength(top.slice(b,b+6))+pathLength(back.slice(8,12)):pathLength(back.slice(b,b+9));
  match(front.slice(a,a+9),sleeve.slice(0,9));
  near(rear,pathLength(o.raglan?sleeve.slice(11):sleeve.slice(8,17)));
  const neckLength=2*(pathLength(front.slice(0,o.v?2:9))+pathLength(top.slice(0,9))+(o.raglan?dist(sleeve[0],sleeve.at(-1)):0));
  near(neckLength*(o.zip?1:.9),dist(neck[0],neck[1]));
  if(o.raglan)match(sleeve.slice(8,10),sleeve.slice(10,12));
  else near(dist(sleeve[0],sleeve[18]),dist(sleeve[16],sleeve[17]))
 }
 function verifyContours(entry,lines){
  // Los contornos nuevos no deben cruzarse ni tocar un segmento no adyacente.
  const side=([x,y],[u,v],[a,b])=>(u-x)*(b-y)-(v-y)*(a-x);
  for(const pts of lines)for(let i=0;i<pts.length;i++)for(let j=i+2;j<pts.length;j++){
   if(i===0&&j===pts.length-1)continue;
   const a=pts[i],b=pts[i+1],c=pts[j],d=pts[(j+1)%pts.length];
   if([0,1].some(k=>Math.max(a[k],b[k])<Math.min(c[k],d[k])||Math.max(c[k],d[k])<Math.min(a[k],b[k])))continue;
   assert(side(a,b,c)*side(a,b,d)>0||side(c,d,a)*side(c,d,b)>0,entry.name+' · cruce '+i+' / '+j)
  }
  if(!entry.detail)return;
  const match=(a,b)=>assert(Math.abs(pathLength(a)-pathLength(b))<.001,entry.name+' · recorrido');
  if(entry.design){
   if(entry.design.shirt)return verifyTrainingShirt(entry,lines,match);
   if(entry.design.controls.legLength)return verifyTrainingBottom(entry,lines,match);
   return verifyTrainingTorso(entry,lines,match)
  }
  if(entry.parts[1].label==='Trasero x2'){
   match(lines[0].slice(16,25),lines[1].slice(16,25));
   if(entry.parts[3]?.label==='Calza delantera x2')match(lines[3].slice(16,25),lines[4].slice(16,25));
   const sideOf=pts=>[...pts.slice(-6),pts[0]];
   match(sideOf(lines[0]),sideOf(lines[1]));
   if(entry.parts[2].label==='Panel lateral x2'){
    match(sideOf(lines[0]),lines[2].slice(0,7));
    match(sideOf(lines[1]),lines[2].slice(7));
    if(entry.parts[3].label==='Bolsillo celular x2')match(lines[2].slice(1,4),lines[3].slice(0,3))
   }
  }
  if(entry.name.startsWith('Top '))for(const i of [0,2]){
   match(lines[i].slice(17,26),[...lines[i+1].slice(-8),lines[i+1][0]])
  }
  if(entry.name.startsWith('Remera raglán'))for(const i of [0,1])match(lines[i].slice(8,17),lines[2].slice(0,9));
  if(entry.name===trackName){
   const [front,back,panel,sleeve]=lines;
   match(front.slice(13,30),[...panel.slice(12),panel[0]]);
   match(back.slice(16,25),panel.slice(3,12));
   match(back.slice(8,17),sleeve.slice(0,9));
   const frontSeam=pathLength(front.slice(8,14))+pathLength(panel.slice(0,4));
   assert(Math.abs(frontSeam-pathLength(sleeve.slice(11)))<.001);
   const neck=2*(pathLength(front.slice(0,9))+pathLength(back.slice(0,9))+dist(sleeve[0],sleeve.at(-1)));
   assert(Math.abs(neck-dist(lines[4][0],lines[4][1]))<.01)
  }
 }
 for(const entry of sports){
  const label=garmentGroups.find(([,rx])=>rx.test(entry.name))[0];
  if(label!==teeTarget)assert(garmentPrompt(label,'',true).includes(entry.name),entry.name);
  else assert(garmentBases(label).includes(entry)&&entry.design.shirt);
  verifyContours(entry,entry.parts.map(p=>p.nodes.map(n=>n.p)))
 }
 $('homeSearch').value='bermuda';$('homeSearch').oninput();
 assert.equal($('sampleDrawing').children.length,3);assert($('sampleCount').textContent.includes('3 de 4'));
 $('searchCatalog').onclick();assert.equal($('presetSearch').value,'bermuda');
 $('homeSearch').value='pantalón inexistente';$('homeSearch').oninput();
 assert.equal($('sampleDrawing').children.length,0);
 $('homeSearch').value='';$('homeSearch').oninput();
 assert.equal($('sampleDrawing').children.length,3);
 $('presetSearch').value='bolsillo celular';category='Deportiva';showPresets();
 assert.equal($('presetGrid').children.length,5);
 $('presetSearch').value='medio cierre capucha';showPresets();assert.equal($('presetGrid').children.length,1);
 $('presetSearch').value='';showPresets();assert.equal($('presetGrid').children.length,75);
 $('sportType').value='Remera';$('sportExtra').value='Celular';$('sportExtra').onchange();
 assert.equal($('presetGrid').children.length,12);
 $('presetGrid').children[0].children[0].onclick();
 assert.equal(scene.at(-2).label,'Bolsillo celular');
 assert($('shapeHint').textContent.includes('54 × 70 cm'));
 slide(0,5);
 assert($('shapeHint').textContent.includes('54 × 73,5 cm'));
 const extraSave=copy(saveState()),extraView=vectorExport(scene);
 assert.equal(extraSave.format,'HilvanDXF4');
 openPattern(extraSave.source,extraSave.layer,extraSave);
 assert.equal(vectorExport(scene),extraView);
 assert.throws(()=>openPattern({...extraSave.source,name:extraSave.source.name.replace('Celular','Llaves')},'',extraSave));
 $('sportType').value=$('sportExtra').value='';
 let variants=0;
 for(const entry of sports.filter(e=>e.design)){
  for(const extra of sportExtras){
   const item=withSportExtra(entry,extra),src=presetSource(item),m=preparePattern(src);
   assert.deepEqual(m.parts.map(p=>p.label),item.parts.map(p=>p.label),item.name);
   assert.equal(shapeProfile(m).garment.name,item.name);
   assert.deepEqual(item.parts.slice(0,entry.parts.length),entry.parts);
   verifyContours(item,item.parts.map(p=>p.nodes.map(n=>n.p)));
   variants++
  }
 }
 assert.equal(variants,255);
 {
  const stateBefore=JSON.stringify(saveState());
  assert.equal(commandMatches('nano banana')[0].name,'Ver prenda');
  $('showProduct').onclick();
  assert.equal(productState.source,'sketch');
  assert(!$('productInstall').hidden&&!$('productInstall').open);
  assert($('productHow').textContent.includes('sin instalar nada'));
  $('productInstall').open=true;
  assert($('productAccount').textContent.includes('OpenAI'));
  assert(!productAuto());
  assert($('productPrompt').value.includes('Celular'));
  assert(!$('productPrompt').value.includes('.dxf'));
  $('productDetails').value='Costura al tono';$('productDetails').oninput();
  assert($('productPrompt').value.includes('Costura al tono'));
  assert.equal(JSON.stringify(saveState()),stateBefore);
  $('productProvider').value='gemini';$('productProvider').onchange();
  assert.equal($('productLink').href,'https://gemini.google.com/app');
  assert($('productAccount').textContent.includes('Google'));
  assert($('productInstall').hidden&&!$('productInstall').open);
  $('showProduct').dataset.bridge='ready';
  assert(!productAuto());
  $('productProvider').value='chatgpt';$('productProvider').onchange();
  assert.equal($('productLink').href,'https://chatgpt.com/');
  assert(productAuto()&&$('productLaunch').textContent.includes('borrador'));
  assert($('productInstall').hidden&&$('productHow').textContent.includes('Extensión activa'));
  for(const source of ['photo','result']){
   productState.source=source;
   assert(!productAuto())
  }
  productState.source='sketch';
  delete $('showProduct').dataset.bridge;
  const hiddenName='Archivo PRIVADO 112';
  const profile=productProfile({parts:scene.map(p=>({...p,label:p.label+' '+hiddenName}))},'Remera');
  assert.equal(productProfile({parts:[]},'Campera').s,null);
  assert.equal(productProfile({kind:'Remera',parts:scene},'Top').s,null);
  for(const source of ['photo','sketch','result']){
   const text=productPrompt(profile,source,'volume','Frisa','#447788','');
   assert(text.startsWith('Generá una única fotografía')&&text.includes('maniquí invisible'));
   if(source!=='sketch')assert(text.includes('identidad'));
   assert(text.includes('Frisa')&&!text.includes(hiddenName)&&!text.includes('data:'));
   assert.equal(text.includes('#447788'),source==='sketch')
  }
  assert(!productArt(profile,'#447788').includes(hiddenName));
  // Dos pegados que terminan en orden inverso y un cambio de IA durante la copia.
  const initialReader=readImage,create=document.createElement,clipboard=navigator.clipboard;
  const image=$('productImage'),link=$('productLink'),priorClick=link.click;
  productDialog.open=true;
  try{
   let release,encode,opened=0;
   readImage=f=>f.slow?new Promise(resolve=>release=resolve):Promise.resolve(f.data);
   const paste=f=>pasteProduct({clipboardData:{files:[f]},preventDefault(){},stopPropagation(){}});
   const slow=paste({slow:true});
   await paste(photoFile(1));release(photos[0]);await slow;
   assert.equal(productState.result,photos[1]);
   const delayed=paste({slow:true});
   $('productSketch').onclick();release(photos[0]);await delayed;
   assert.equal(productState.source,'sketch');
   Object.assign(image,{complete:true,naturalWidth:1440,naturalHeight:1440});
   document.createElement=tag=>tag==='canvas'?{getContext:()=>({drawImage(){}}),toBlob:fn=>encode=fn}:create(tag);
   link.click=()=>opened++;
   const pending=productPng('open');
   $('productProvider').value='gemini';$('productProvider').onchange();
   encode(new Blob());await pending;
   assert.equal(opened,0);assert.equal($('productStatus').textContent,'');
   navigator.clipboard={writeText:()=>new Promise((_,reject)=>release=reject)};
   const copying=$('productCopyText').onclick();
   $('productDetails').value='Nuevo detalle';$('productDetails').oninput();
   release(Error('demora'));await copying;
   assert($('productPrompt').hidden);
   assert.equal(JSON.stringify(saveState()),stateBefore);
   console.log('OK producto · pegados fuera de orden, cambio de vista, destino y texto durante la copia')
  }finally{
   readImage=initialReader;document.createElement=create;navigator.clipboard=clipboard;link.click=priorClick;
   productDialog.open=false
  }
  $('productImage').removeAttribute=()=>{};
  productDialog.onclose();assert.equal(productState,null);
  assert.equal($('productPrompt').value,'');
  console.log('OK producto · variantes, privacidad, enlaces fijos y edición intacta')
 }
 console.log('OK bolsillos · '+variants+' combinaciones, rótulos, dimensiones en cm y reapertura');
 $('presetSearch').value='';category='Todos';
 console.log('OK deportiva · '+sports.length+' bases con detalles, contornos, recorridos de recortes y búsqueda por detalle');
 for(const entry of catalogEntries){
  const {name,parts,publication}=entry;
  assert(!uniqueNames.has(name));uniqueNames.add(name);
  const source=presetSource(entry);
  assert(openPattern(source));
  assert.equal(scene.length,parts.length);
  const view=productModel(),product=productProfile(view,view.kind);
  assert(view.kind&&product.s,entry.name+' · proyección de producto');
  const svg=productArt(product,'#346e84');
  assert(svg.includes('<svg')&&!/NaN|undefined|Infinity|<image|<script/.test(svg),entry.name);
  if(name==='Remera de equipo'){
   params.tuning={bodyLength:5};
   assert.notEqual(productArt(productProfile(productModel(),view.kind),'#346e84'),svg);
   params.tuning={}
  }
  setTool('seam');chooseWalk(scene[0],0,1);chooseWalk(scene.at(-1),1,2);
  assert($('walkDelta').textContent.includes('cm'));
  if(publication?.number===1){
   assert.equal(scene[0].label,'Delantero x2');
   assert(Math.abs(walkLength(scene[0].nodes,90,91)*mm-239.2474703)<.0001)
  }
  setTool('point');
  assert.equal(currentPhoto,'');
  assert(mm>0);
  for(const part of scene){
   const vertices=part.nodes.map(n=>n.p);
   assert(vertices.every((p,i)=>dist(p,vertices[(i+1)%vertices.length])>.0001),name);
   const bounds=box(vertices);
   assert(bounds.w>0&&bounds.h>0,name)
  }
  const start=scene[0].nodes[0].p;
  opFor(scene[0].name,['p',0,1,2]);draw();
  assert.deepEqual(scene[0].nodes[0].p,plus(start,[1,2]));
  const edit=JSON.parse(JSON.stringify(saveState()));
  assert(openPattern(edit.source,edit.layer,edit));
  assert.deepEqual(walks,edit.walks);
  assert.deepEqual(scene[0].nodes[0].p,plus(start,[1,2]));
  const mmText=exportPattern(),cmText=exportPattern('cm');
  assert.equal(readDxf(mmText).paths.length,parts.length);
  compareDxfUnits(mmText,cmText);
  assert.equal(preparePattern({name:'copia-cm.dxf',text:cmText}).publication,publication);
  assert.equal(pattern.publication,publication);
  const ficha=aiSheet();
  assert.equal(ficha.vertices.length,selectedShape().nodes.length);
  const rows=ficha.vertices.map(aiRow);
  assert(JSON.stringify(rows).length<JSON.stringify(ficha.vertices).length);
  assert.deepEqual(rows.map(([punto,x,y,entrada,salida])=>({punto,xy:[x,y],
   ...(entrada?{entrada}:{}),...(salida?{salida}:{})})),ficha.vertices);
  assert.equal(ficha.medidas.anchoMax,+(box(points(selectedShape().nodes)).w*mm).toFixed(2));
  if(publication){
   assert(ficha.creditos.includes(publication.source));
   assert.equal(scene.length,publication.key?({aaron:4,hugo:10,paco:5})[publication.key]:publication.number===1?9:3);
   assert.equal(preparePattern({name:'copia.dxf',text:exportPattern()}).publication,publication);
   assert(vectorExport(scene,publication).includes(publication.source));
   assert(source.text.includes(publication.license));
   if(publication.key){
    assert(ficha.creditos.includes('Copyright (c) 2022 Joost De Cock'));
    assert(source.text.includes('Permission is hereby granted'));
    const first=parts[0].nodes.map(n=>n.p);
    const reference={hugo:1394.7203,aaron:1680.8075,paco:2612.7534}[publication.key];
    assert(Math.abs(pathLength(first.concat([first[0]]))-reference)<.05);
    for(const [i,p] of pattern.parts.entries()){
     assert.equal(p.label,parts[i].label);
     assert(Math.abs(box(p.nodes.map(n=>n.p)).w*mm-box(parts[i].nodes.map(n=>n.p)).w)<.01)
    }
   }
  }
 }
 await shelfQueue;
 console.log('OK catálogo · '+uniqueNames.size+' moldes editables, JSON y DXF');
 const tee=name=>presetSource(catalogEntries.find(entry=>entry.name===name));
 const straight=tee('Remera clásica'),wide=tee('Remera boxy'),long=tee('Remera manga larga');
 function slide(i,...values){
  const input=$('controls').children[i].querySelector('input');
  for(const v of values){input.value=String(v);input.oninput()}
  input.onchange()
 }
 {
  const rows=$('changeRows'),values=()=>[...rows.children].map(r=>[...r.children].map(v=>v.textContent));
  const changes={bodyLength:-3,chest:2,arm:4};
  applyGarment({source:tee('Campera corta'),changes});
  assert(!$('pieceChanges').hidden&&$('changeUnit').textContent.endsWith('cm'));
  const result=values();
  assert.equal(result.length,scene.length);
  assert.deepEqual(result.slice(0,3),[['Delantero x2','+0,64','-1,64'],['Espalda','+1,29','-1,64'],['Manga x2','0','+2,06']]);
  assert.deepEqual(result[3],['Cuello','0','0']);
  const saved=copy(saveState());
  revert(false);assert(values().every(([,w,h])=>w==='0'&&h==='0'));
  revert(true);assert.deepEqual(values(),result);
  openPattern(saved.source,saved.layer,saved);assert.deepEqual(values(),result);
  rows.children[2].onclick();assert(pattern.pieceMode&&piece===scene[2].name);
  slide(0,4);assert.deepEqual(values()[2],['Manga x2','+1,25','+2,06']);
  $('reset').onclick();assert.deepEqual(values(),result);
  $('modes').children[2].onclick();assert($('pieceChanges').hidden);
  openPattern(wide);slide(4,2);assert.equal(values()[0][1],'Contorno');
  const source=adsReader.read(startupAdsBytes(142),'prueba.ads').model.source;
  openPattern(source);slide(0,3);assert($('changeUnit').textContent.endsWith('%'));
  assert.deepEqual(values()[0],['BASE','+3,00','0']);
  console.log('OK cambios por pieza · medidas, contorno, selección, copia ADS sin escala, restaurar e historial')
 }
 {
  openPattern(wide);
  const initial=copy(saveState());
  const slider=$('controls').children[3].querySelector('input');
  slide(3,1);assert(dirty);assert.equal(adjustmentMeasure('sleeve').current,.25);
  revert(false);assert(!dirty);assert.deepEqual(saveState(),initial);
  revert(true);assert(dirty);confirmProject();revert(false);assert(dirty);
  revert(true);assert(!dirty);
  slider.ondblclick();assert(dirty);assert.deepEqual(saveState(),initial);
  $('lengthForm').hidden=false;$('lengthDelta').value='0,6';
  $('lengthForm').onsubmit({preventDefault(){}});
  assert.equal(params.tuning.sleeve,2.4);assert(Math.abs(adjustmentMeasure('sleeve').current-.6)<1e-8);
  const precise=copy(saveState());assert.equal(precise.precision,1);
  slider.min='-10';slider.max='10';$('controls').children[3].children.at(-1).onclick();assert.equal(params.tuning.sleeve,3.4);
  revert(false);assert.deepEqual(saveState(),precise);
  openPattern(precise.source,precise.layer,precise);assert.deepEqual(saveState(),precise);
  assert.throws(()=>openPattern(precise.source,precise.layer,{...precise,precision:0}));
  assert.throws(()=>openPattern(precise.source,precise.layer,{...precise,tuning:{neck:2.4}}));
  assert(!dirty);reference(photos[0]);assert(dirty);revert(false);assert(!dirty);
  assert.equal($('readPhoto').hidden,true);revert(true);assert.equal($('readThumb').src,photos[0]);
  for(let i=0;i<7;i++)trackProject({name:i+'.json'});
  assert.equal(recentProjects.length,5);$('forgetRecent').onclick();assert.equal(recentProjects.length,0);
  const file={name:'copia.json',text:async()=>JSON.stringify(precise)};
  trackProject(file);await $('recentList').children[0].onclick();
  assert.deepEqual(saveState(),precise);assert(!dirty);
  $('forgetRecent').onclick();
  const categoryBefore=category,queryBefore=$('presetSearch').value;
  category='Todos';$('presetSearch').value='Remera boxy';showPresets();
  $('presetGrid').children[0].children[1].onclick();
  category='Favoritos';$('presetSearch').value='';showPresets();
  assert.equal($('presetGrid').children.length,1);assert(favorites.has('Remera boxy'));
  $('presetGrid').children[0].children[1].onclick();assert(!favorites.size);
  category=categoryBefore;$('presetSearch').value=queryBefore;
  $('textSize').onclick();assert.equal($('textSize').textContent,'A−');$('textSize').onclick();
  console.log('OK 0.24 · manga en cm, deshacer, guardado, precisión, foto y recientes')
 }
 let combinations=0,profiles=0;
 for(const entry of catalogEntries){
  openPattern(presetSource(entry));
  const initial=vectorExport(scene);
  const {tee:shirt,garment}=pattern.shape;
  assert(shirt||garment,entry.name);
  if(garment){
   profiles++;
   const keys=Object.keys(garment.controls);
   const linked=pattern.shape.linked?.rule.key;
   assert.equal($('controls').children.length,keys.length+(linked&&linked!=='waistLinked'?1:0));
   for(const key of keys){
    params.tuning={[key]:10};
    assert.notEqual(vectorExport(currentShapes()),initial,entry.name+' · '+key)
   }
   for(let mask=0;mask<2**keys.length;mask++){
    params.tuning=Object.fromEntries(keys.map((key,i)=>[key,mask&(1<<i)?10:-10]));
    const shapes=currentShapes();
    const lines=shapes.map(p=>p.nodes.map(n=>n.p));
    const bounds=lines.map(box);
    for(const [i,a] of bounds.entries())for(const b of bounds.slice(0,i)){
     assert(a.x+a.w<=b.x+.00001||b.x+b.w<=a.x+.00001||a.y+a.h<=b.y+.00001||b.y+b.h<=a.y+.00001,entry.name+' · piezas superpuestas')
    }
    for(const line of lines)assert(line.every((v,i)=>v.every(Number.isFinite)&&dist(v,line[(i+1)%line.length])>.00001),entry.name);
    verifyContours(entry,lines);
    if(entry.balance){
     const seams=autoStitches.compare(pattern.parts,shapes,entry);
     assert.equal(seams.length,2);
     assert(seams.every(s=>s.equal&&Math.abs(s.a-s.b)*mm<=.01),entry.name+' · costuras al ajustar')
    }
    combinations++
   }
   const saved=copy(saveState()),shape=vectorExport(currentShapes());
   assert.equal(saved.format,'HilvanDXF4');
   compareDxfUnits(exportPattern(),exportPattern('cm'));
   openPattern(saved.source,saved.layer,saved);
   assert.equal(vectorExport(scene),shape);assert.equal(vectorExport(currentShapes(true)),initial);
   $('reset').onclick();assert.equal(vectorExport(scene),initial);
   $('shapeScope').onclick()
  }
  assert.equal($('controls').children.length,shirt?(pattern.shape.linked?7:6):2);
  slide(0,5);assert.notEqual(vectorExport(scene),initial,entry.name);
  assert.equal(vectorExport(currentShapes(true)),initial);
  if(!pattern.shape.tee)assert.deepEqual(scene.filter(p=>p.group!==scene[0].group),currentShapes(true).filter(p=>p.group!==scene[0].group));
  $('reset').onclick();assert.equal(vectorExport(scene),initial)
 }
 console.log('OK prendas · '+profiles+' moldes nuevos y '+combinations+' combinaciones extremas, costuras deportivas y DXF4');
 openPattern(tee('Bermuda de entrenamiento'));
 slide(0,10);
 assert(stage.innerHTML.includes('data-dimension="h"')&&stage.innerHTML.includes('55,88 cm (+5,08)'));
 assert(stage.innerHTML.includes('31,70 cm')&&stage.innerHTML.includes('>cm</text>'));
 const beforeMeasure=vectorExport(currentShapes());
 setTool('measure');assert(!stage.innerHTML.includes('data-dimension='));
 assert.equal(vectorExport(currentShapes()),beforeMeasure);
 const shorts=tee('Bermuda');
 openPattern(shorts);
 const sizes=()=>{
  const [f,b,band,pocket]=currentShapes();
  const dims=p=>box(p.nodes.map(n=>n.p));
  const measure=p=>[p.nodes[24].p[1]-p.nodes[0].p[1],p.nodes[8].p[0]-p.nodes[0].p[0],
   p.nodes[16].p[1]-p.nodes[0].p[1],p.nodes[24].p[0]-p.nodes[25].p[0]].map(n=>round(n*mm));
  return [measure(f),measure(b),[dims(band).w,dims(band).h,dims(pocket).w,dims(pocket).h].map(n=>round(n*mm))]
 };
 const originalSizes=sizes();
 assert.deepEqual(originalSizes[0],[535,232,285,262]);
 for(let i=0;i<5;i++){
  slide(i,2,5,10);
  const expected=copy(originalSizes);
  if(i<4)for(const j of [0,1])expected[j][i]=round(expected[j][i]*1.1);
  if(i===4)expected[2][1]=round(expected[2][1]*1.1);
  if(i===1){
   const waist=parts=>2*(walkLength(parts[0].nodes,0,8)+walkLength(parts[1].nodes,0,8));
   expected[2][0]=round(originalSizes[2][0]*waist(currentShapes())/waist(pattern.parts));
   assert.equal(saveState().tuning.waistLinked,10)
  }
  const actual=sizes();
  // El largo de referencia es el delantero. El ruedo trasero se acomoda
  // para conservar ambos recorridos, sin cambiar el ancho de la boca.
  assert.deepEqual(actual[0],expected[0]);
  assert.deepEqual(actual[1].slice(1),expected[1].slice(1));
  assert.deepEqual(actual[2],expected[2]);
  assert(autoStitches.compare(pattern.parts,currentShapes(),pattern.shape.preset).every(p=>Math.abs(p.a-p.b)*mm<.01));
  $('undo').onclick();assert.deepEqual(sizes(),originalSizes)
 }
 const oldWaist={...copy(saveState()),format:'HilvanDXF4',garment:'Bermuda',tuning:{waist:10}};
 assert(openPattern(shorts,'',oldWaist));
 assert.equal(sizes()[2][0],round(originalSizes[2][0]*1.1));
 assert.deepEqual(saveState().tuning,{waist:10});
 $('reset').onclick();assert.deepEqual(sizes(),originalSizes);
 $('shapeScope').onclick();slide(0,-3);
 const priorEdition=copy(saveState()),priorOutline=vectorExport(scene);
 assert.equal(priorEdition.format,'HilvanDXF3');
 openPattern(shorts,'',priorEdition);
 assert.equal(vectorExport(scene),priorOutline);assert.equal($('controls').children.length,2);
 $('shapeScope').onclick();slide(2,4);reference(photos[1]);
 const combo=copy(saveState()),comboOutline=vectorExport(scene);
 assert.equal(combo.format,'HilvanDXF4');assert.equal(combo.tuning.w0,-3);
 sample(2);await chooseFile('load',{name:'bermuda.json',text:async()=>JSON.stringify(combo)});
 assert.deepEqual(saveState(),combo);assert.equal(vectorExport(scene),comboOutline);
 for(const bad of [{garment:'Short'},{tuning:{rise:11}},{tuning:{shoulder:2}},{format:'HilvanDXF3'},{tuning:{w0:1}}]){
  assert.throws(()=>openPattern(shorts,'',{...combo,...bad}),/Ajustes/);
  assert.deepEqual(saveState(),combo)
 }
 const other={...shorts,text:shorts.text.replaceAll('Delantero','Otro')};
 assert.throws(()=>openPattern(other,'',combo),/Ajustes/);
 $('reset').onclick();assert.equal(vectorExport(scene),priorOutline);
 $('undo').onclick();assert.equal(vectorExport(scene),comboOutline);
 $('backOriginal').onclick();assert.deepEqual(sizes(),originalSizes);
 openPattern(other);assert.equal($('controls').children.length,2);
 console.log('OK bermuda · cinco medidas, pretina, bolsillo, historial, DXF3 y DXF4 con foto');
 openPattern(wide);
 const initialTee=copy(scene),initialText=exportPattern('cm');
 // Boxy del catálogo. Las dos sisas abarcan 8 segmentos cada una y la copa, 16.
 for(const value of [-10,5,10]){
  slide(1,value);
  const armholes=walkLength(scene[0].nodes,9,17)+walkLength(scene[1].nodes,9,17);
  const crown=walkLength(scene[2].nodes,0,16);
  assert(Math.abs(armholes-crown)*mm<.01);
  assert.notEqual(scene[0].nodes[9].p[1],initialTee[0].nodes[9].p[1]);
  $('undo').onclick()
 }
 for(let i=0;i<6;i++){
  slide(i,-10,5,10);assert.equal(before.length,1);
  assert.notDeepEqual(scene,initialTee);assert.deepEqual(scene[3],initialTee[3]);
  if(i===1){assert.notDeepEqual(scene[0],initialTee[0]);assert.notDeepEqual(scene[1],initialTee[1])}
  if(i===3)assert.deepEqual(scene.slice(0,2),initialTee.slice(0,2));
  if(i===4)assert.deepEqual(scene.slice(1),initialTee.slice(1));
  $('undo').onclick();assert.deepEqual(scene,initialTee);
  $('redo').onclick();assert.notDeepEqual(scene,initialTee);
  $('undo').onclick()
 }
 reference(photos[0]);$('modes').children[2].onclick();slide(1,6);
 assert.equal(mode,'new');assert.equal(currentPhoto,photos[0]);
 const tuned=copy(saveState()),tunedText=exportPattern('cm');
 assert.equal(tuned.format,'HilvanDXF3');assert.notEqual(tunedText,initialText);
 $('backOriginal').onclick();assert.equal(exportPattern('cm'),initialText);
 await chooseFile('load',{name:'ajustes.json',text:async()=>JSON.stringify(tuned)});
 assert.equal(exportPattern('cm'),tunedText);assert.equal(currentPhoto,photos[0]);
 assert.equal($('controls').children[1].querySelector('input').value,'6');
 $('modes').children[1].onclick();assert($('preview').innerHTML.includes('stroke="var(--base-stroke)"'));
 assert.equal(vectorExport(currentShapes(true)),vectorExport(initialTee));
 for(const tuning of [{foo:3},{shoulder:11},{fit:1.5},null]){
  assert.throws(()=>openPattern(wide,'',{...tuned,tuning}),/Ajustes/);
  assert.deepEqual(saveState(),tuned)
 }
 openPattern({name:file.name,text:rawPattern});
 const blocksBefore=patternShapes(ops);
 slide(0,8);const blocksAfter=patternShapes(ops);
 for(const [i,p] of blocksAfter.entries()){
  if(i<3)assert.notDeepEqual(p,blocksBefore[i]);
  else assert.deepEqual(p,blocksBefore[i])
 }
 selectPart(scene[1].name);slide(1,-5);$('reset').onclick();
 assert.deepEqual(patternShapes(ops),blocksAfter);
 assert.equal($('controls').children[0].querySelector('input').value,'0');
 console.log('OK ajustes de forma · catálogo completo, hombros, piezas, capas, foto, historial y DXF3');
 $('homeButton').onclick();$('teeStart').onclick();
 assert(!pattern&&!currentPhoto&&!observation);
 assert.equal($('controls').children.length,7);assert.equal(selected,1);
 const originalYoke=params.yoke;
 params.yoke=100;draw();$('compareMeasures').onclick();
 const yokeRow=$('measureRows').children.find(row=>row.children[0].children[0]?.textContent==='Canesú');
 assert.equal($('changeRows').children.find(r=>r.children[0].textContent==='Canesú').children[1].textContent,'Pieza nueva');
 assert.equal(yokeRow.children[1].textContent,'—');assert.equal(yokeRow.children[4].textContent,'—');
 $('closeMeasures').onclick();params.yoke=originalYoke;draw();
 $('scaleAction').onclick();assert.equal(tool,'measure');setTool('point');
 for(let i=0;i<3;i++){
  $('base').value=String(i);$('base').onchange();
  for(const k of fields)assert.equal(params[k],demos[i][k])
 }
 slide(1,43);assert.equal(params.shoulder,43);
 const blank=copy(saveState());
 sample(0);
 await chooseFile('load',{name:'manual.json',text:async()=>JSON.stringify(blank)});
 assert.deepEqual(saveState(),blank);
 reference(photos[1]);assert($('manualReference').hidden);assert(!$('photoBox').hidden);
 $('showPiece').onclick();assert(!$('emptyPhoto').hidden);assert($('photoBox').hidden);
 $('showPhoto').onclick();assert(!$('photoBox').hidden);assert.equal(currentPhoto,photos[1]);
 assert.equal(params.shoulder,43);
 assert(!$('removePhoto').hidden);$('removePhoto').onclick();
 assert(!currentPhoto&&$('manualReference').hidden===false);assert.equal(params.shoulder,43);
 assert(!$('emptyPhoto').hidden);assert.equal($('refTitle').textContent,selectedShape().name);
 assert($('metricWidth').textContent.endsWith(' u'));assert($('pieceDrawing').innerHTML.includes(' u'));
 $('undo').onclick();assert.equal(currentPhoto,photos[1]);
 sample(1);mm=1.25;slide(1,44);
 const dressed=copy(saveState()),contourBeforeRemoval=vectorExport(scene);
 $('removePhoto').onclick();
 const noPhoto=copy(saveState());
 assert.equal(noPhoto.photo,'');assert($('deskRead').disabled&&$('removePhoto').hidden);
 assert.equal($('credit').textContent,'');assert.equal(vectorExport(scene),contourBeforeRemoval);
 $('undo').onclick();assert.deepEqual(saveState(),dressed);
 $('redo').onclick();assert.deepEqual(saveState(),noPhoto);
 sample(0);await chooseFile('load',{name:'sin-foto.json',text:async()=>JSON.stringify(noPhoto)});
 assert.deepEqual(saveState(),noPhoto);assert.equal(vectorExport(scene),contourBeforeRemoval);
 reference(photos[2]);assert(!$('removePhoto').hidden&&!$('refActions').hidden&&$('manualReference').hidden);
 foldReference(true);assert.equal($('foldRef').textContent,'Mostrar');
 assert.equal(currentPhoto,photos[2]);
 foldReference(false);assert.equal($('foldRef').textContent,'Plegar');
 assert.equal(mm,1.25);assert.equal(vectorExport(scene),contourBeforeRemoval);
 console.log('OK quitar foto · remera, ejemplo con lectura, deshacer, JSON sin imagen y reemplazo');
 $('homeButton').onclick();reference(photos[2]);$('teePhoto').onclick();
 assert.equal(currentPhoto,photos[2]);assert(!observation);assert.equal(selected,1);
 slide(1,77);assert.equal(params.shoulder,77);$('undo').onclick();assert.equal(params.shoulder,demos[1].shoulder);
 console.log('OK remera ajustable · tres bases sin ejemplo, foto propia y JSON sin imagen');
 openPattern(wide);selectPart(scene.find(p=>p.label==='Manga x2').name);
 const sleeveSheet=aiSheet();
 assert.equal(sleeveSheet.medidas.anchoMax,316.69);assert.equal(sleeveSheet.medidas.altoMax,250);
 const sleeveReply={...sleeveSheet.formatoDeRespuesta,cambios:[18,19].map(punto=>({punto,dx:0,dy:10}))};
 const sleeveChange=aiProposal(JSON.stringify(sleeveReply));
 assert.equal(aiMeasures(sleeveChange.nodes).altoMax,260);
 assert.equal(aiMeasures(sleeveChange.nodes).anchoMax,316.69);
 assert.deepEqual(sleeveChange.nodes.slice(0,17),sleeveChange.part.nodes.slice(0,17));
 const plain={...wide,text:wide.text.replace('$INSUNITS','$NOUNITS')};
 openPattern(plain);slide(1,3);
 assert(!mm&&$('dxfCm').disabled);assert.throws(()=>exportPattern('cm'),/escala/);
 const pickable=photoCandidates([long,straight,wide,plain,wide,tee('Vestido remera')]).options;
 assert.equal(pickable.length,2);
 assert.equal(photoRank(pickable,samples[2])[0].source,wide);
 assert.equal(photoRank(pickable,samples[1])[0].source,straight);
 const shuffled=photoCandidates([{...wide,name:'A.dxf'},{...straight,name:'B.dxf'}]).options;
 assert.equal(photoRank(shuffled,samples[1])[0].source.name,'B.dxf');
 assert.equal(photoRank(shuffled,samples[2])[0].source.name,'A.dxf');
 {
  const many=Array.from({length:35},(_,i)=>({...straight,name:'Recta '+i+'.dxf'}));
  const sources=[...many,wide,{...wide},plain];
  const found=photoCandidates(sources);
  assert.equal(found.options.length,36);
  assert.equal(photoRank(found.options,samples[2])[0].source,wide);
  assert.equal(photoCandidates([many[0]]).options[0].profile,found.options[0].profile);
  many[0].text=plain.text;
  assert.equal(photoCandidates([many[0]]).options.length,0);
  const big='x'.repeat(13*1024*1024);
  const invalid=[1,2,3].map(i=>({name:i+'.dxf',text:big}));
  const afterLimit=photoCandidates([...invalid,wide]);
  assert.equal(afterLimit.options[0].source,wide);
  assert(afterLimit.problem.includes('12 MB'));
  const previous=originals,lot=connectorLot,frames=[];
  window.requestAnimationFrame=fn=>frames.push(fn);
  originals=[...invalid,...sources];connectorLot=[];
  preparePhotoChoices();
  assert(frames.length);
  assert.throws(()=>photoSelection(samples[2]),/Revisando/);
  while(frames.length)frames.shift()();
  assert.equal(photoSelection(samples[2]).source,wide);
  assert($('photoHint').textContent.includes('35 de 40'));
  assert($('photoHint').textContent.includes('12 MB'));
  $('photoBase').value='1';
  const fixed=photoSelection(samples[2]).source;
  originals=originals.filter(s=>s!==many[1]);
  preparePhotoChoices();
  while(frames.length)frames.shift()();
  assert.equal(photoSelection(samples[2]).source,fixed);
  preparePhotoChoices();
  originals=[wide];
  while(frames.length)frames.shift()();
  assert.equal(photoOptions.length,1);
  originals=sources;
  preparePhotoChoices();
  toggleReading(false);
  while(frames.length)frames.shift()();
  assert.equal(photoOptions.length,0);
  originals=previous;connectorLot=lot;delete window.requestAnimationFrame;
  console.log('OK selección DXF · más de 30, duplicados, caché, límites individuales y cancelación')
 }
 assert.throws(()=>makeDxfFit(preparePattern(plain),{version:1,reading:samples[2]}));
 const unknown=makeDxfFit(preparePattern(wide),{version:1,reading:{...samples[2],fit:null,length:null,sleeve:null}});
 assert.deepEqual(unknown.amounts,{width:0,length:0,sleeve:0});
 const pairedModel=preparePattern(wide),outerSleeve=pairedModel.parts.find(p=>p.label==='Manga x2');
 const innerSleeve=copy(outerSleeve);innerSleeve.layer='14';innerSleeve.name='Interior';
 const sleeveBox=box(innerSleeve.nodes.map(n=>n.p));
 for(const node of innerSleeve.nodes)node.p[1]=sleeveBox.y+(node.p[1]-sleeveBox.y)*.9;
 pairedModel.parts.push(innerSleeve);
 const adjusted=makeDxfFit(pairedModel,{version:1,reading:samples[1]});
 const cuffGap=parts=>{
  const [outer,inner]=parts.filter(p=>p.group===outerSleeve.group).map(p=>Math.max(...p.nodes.map(n=>n.p[1])));
  return outer-inner
 };
 assert(Math.abs(cuffGap(pairedModel.parts)-cuffGap(adjusted.parts))<.00001);
 openPattern(wide);await shelfQueue;
 reference(photos[2]);setTool('seam');chooseWalk(scene[0],0,2);
 opFor(scene[0].name,['cut',0,.5,0]);draw();
 const priorDxf=copy(saveState()),oldDxf=vectorExport(scene);
 $('chat').onclick();$('answer').value=JSON.stringify(samples[2]);$('photoBase').value='0';
 review();assert(!$('apply').disabled);$('apply').onclick();
 assert.equal(mode,'both');assert.equal(currentPhoto,photos[2]);assert(dirty);
 assert.notEqual(vectorExport(scene),oldDxf);
 assert.deepEqual(ops,priorDxf.ops);assert.deepEqual(walks,priorDxf.walks);
 const fitSaved=copy(saveState()),fitSvg=vectorExport(scene);
 const aiFit=JSON.stringify(aiSheet());
 assert(!aiFit.includes('data:image')&&!aiFit.includes(wide.name)&&!aiFit.includes('SECTION'));
 assert.equal(JSON.parse(aiFit).vertices.length,selectedShape().nodes.length);
 assert.equal(fitSaved.format,'HilvanDXF2');
 assert(!$('refModes').hidden);assert(!$('photoBox').hidden);
 $('photoExpand').onclick();assert(photoFocus);
 $('showPiece').onclick();assert(!photoFocus);
 assert($('photoBox').hidden);assert(!$('emptyPhoto').hidden);
 assert.equal($('refTitle').textContent,selectedShape().label);
 assert.equal($('pointCount').textContent,selectedShape().nodes.length+' puntos');
 $('showPhoto').onclick();assert(!$('photoBox').hidden);assert($('emptyPhoto').hidden);
 assert.deepEqual(saveState(),fitSaved);
 console.log('OK panel · siluetas, medidas, foto, ampliación y edición intacta');
 assert.equal(fitSaved.source.text,wide.text);
 assert.deepEqual(currentShapes(true),pattern.parts);
 revert(false);assert.deepEqual(saveState(),priorDxf);revert(true);assert.deepEqual(saveState(),fitSaved);
 $('backOriginal').onclick();assert(!dxfFit);revert(false);assert.equal(vectorExport(scene),fitSvg);
 assert.throws(()=>openPattern(wide,'',{...fitSaved,fit:undefined}));
 assert.throws(()=>openPattern(wide,'',{...fitSaved,fit:{version:1,reading:{...samples[2],fit:101}}}));
 assert.equal(vectorExport(scene),fitSvg);
 const rawFit=JSON.stringify(fitSaved);
 sample(1);await chooseFile('load',{size:rawFit.length,text:async()=>rawFit});
 assert.equal(vectorExport(scene),fitSvg);assert.deepEqual(saveState(),fitSaved);
 const exported=readDxf(exportPattern());
 compareDxfUnits(exportPattern(),exportPattern('cm'));
 assert.equal(exported.units,4);
 assert.equal(exported.paths.length,scene.length);
 assert(Math.abs(box(exported.paths[0].pts).h-box(scene[0].nodes.map(n=>n.p)).h*mm)<.001);
 slide(2,4);
 const combined=copy(saveState()),combinedSvg=vectorExport(scene);
 assert.equal(combined.format,'HilvanDXF3');assert.deepEqual(combined.fit,fitSaved.fit);
 assert.notEqual(combinedSvg,fitSvg);
 sample(0);await chooseFile('load',{name:'ajuste-con-foto.json',text:async()=>JSON.stringify(combined)});
 assert.equal(vectorExport(scene),combinedSvg);assert.deepEqual(saveState(),combined);
 $('reset').onclick();assert.equal(vectorExport(scene),fitSvg);assert.deepEqual(saveState(),fitSaved);
 reference(photos[0]);$('chat').onclick();assert($('reuseReading').hidden);
 assert.equal(vectorExport(scene),fitSvg);
 console.log('OK foto DXF · elección, escala, campos ocultos, retoques, uniones, original, deshacer y reapertura');
 console.log('OK visor local ADS/DXF, vínculo, capas, bloques, arco, curvatura, errores y mesa intacta');
 console.log('OK carga de foto, edición v2 y v3, rechazo de SVG, foto tardía y panel de lectura');
 $('close').onclick();
 let picker=0;$('file').click=()=>picker++;
 $('deskPhoto').onclick();assert.equal(picker,1);
 assert.equal($('deskPhotoLabel').textContent,'Cambiar foto');assert(!$('deskRead').disabled);
 $('showPiece').onclick();$('deskRead').onclick();assert(!inspectingPiece&&!$('dialog').hidden);
 $('deskRead').onclick();assert(!$('dialog').hidden);$('close').onclick();
 const savedDesk=copy(saveState()),previousConfirm=confirm;
 dirty=true;confirm=()=>false;
 $('deskTee').onclick();$('deskExamples').onclick();$('examples').children[2].onclick();
 assert.deepEqual(saveState(),savedDesk);$('closeExamples').onclick();
 confirm=previousConfirm;
 $('deskCad').onclick();assert.deepEqual(saveState(),savedDesk);$('cadPanel').close();
 $('deskTee').onclick();assert.equal(selected,1);assert(!pattern);assert.equal(currentPhoto,photos[0]);
 $('deskExamples').onclick();$('examples').children[2].onclick();assert.equal(selected,2);assert.equal(currentPhoto,photos[2]);
 startTee('');assert($('deskRead').disabled);assert.equal($('deskPhotoLabel').textContent,'Agregar foto');
 assert.equal(commandMatches('ruedo')[0].name,'Curva del ruedo');
 assert(commandMatches('interpretar foto').some(c=>c.name==='Interpretar foto'&&c.reason));
 console.log('OK accesos de mesa · foto, interpretación, remera, ejemplos, cancelación y visor');
 const untouched=copy(saveState()),topics=$('guideTopics'),guidePage=$('guidePage');
 $('guide').onclick();assert.equal(topics.children.length,12);
 for(const b of topics.children){
  b.onclick();assert(guidePage.innerHTML.includes('<svg'));assert(guidePage.innerHTML.includes(b.textContent));
  assert.equal(guidePage.innerHTML.split('<li>').length,4)
 }
 const findGuide=q=>{$('guideSearch').value=q;$('guideSearch').oninput()};
 findGuide('CURVAS vertice');assert(guidePage.innerHTML.includes('Puntos y curvas'));
 findGuide('SAM 2');assert(guidePage.innerHTML.includes('Interpretar foto'));
 findGuide('Avanzado');assert(guidePage.innerHTML.includes('La mesa'));
 findGuide('audaces cm');assert(guidePage.innerHTML.includes('100 mm'));
 findGuide('verifiqué descarga');assert(guidePage.innerHTML.includes('Guardar y exportar'));
 findGuide('<img src=x>');assert(guidePage.innerHTML.includes('Sin resultados'));assert(!guidePage.innerHTML.includes('<img'));
 findGuide('manga puño');assert(guidePage.innerHTML.includes('205,8'));
 findGuide('');$('guideNext').onclick();assert(guidePage.innerHTML.includes('Manga y puño'));
 $('guidePrev').onclick();assert(guidePage.innerHTML.includes('La mesa'));
 findGuide('tiro');assert(guidePage.innerHTML.includes('bermuda'));
 $('guideClose').onclick();$('guide').onclick();
 assert.equal(topics.children.length,12);assert(guidePage.innerHTML.includes('bermuda'));
 $('guideClose').onclick();assert.deepEqual(saveState(),untouched);
 console.log('OK ayuda · doce temas ilustrados, búsqueda, reapertura y edición intacta');
 function syntheticAds(prefix,gap=0){
  const bytes=startupAdsBytes(prefix,gap);
  return {name:'Ensayo.ads',size:bytes.length,slice:(a,b)=>({arrayBuffer:async()=>bytes.slice(a,b).buffer}),arrayBuffer:async()=>bytes.buffer}
 }
 {
  const file={...syntheticAds(142),webkitRelativePath:'Taller/REMERAS/Ensayo.ads'};
  const model=adsReader.read(new Uint8Array(await file.arrayBuffer()),file.name).model;
  const record={path:'REMERAS/Ensayo.ads',key:adsGeometryKey(model.source.text),sizes:['M']};
  const manifest=entries=>({name:'hilvan-lote.json',webkitRelativePath:'Taller/hilvan-lote.json',size:500,
    text:async()=>JSON.stringify({format:'HilvanLote1',entries})});
  const list=manifest([record]);
  assert(!photoLot&&!adsCmProfiles.size);
  await assert.rejects(readPhotoLot([file]),/hilvan-lote/);
  await assert.rejects(readPhotoLot([list]),/Falta/);
  await assert.rejects(readPhotoLot([manifest([record,record]),file]),/repetida/);
  await assert.rejects(readPhotoLot([manifest([{...record,path:'../Ensayo.ads'}]),file]),/ruta/i);
  await assert.rejects(readPhotoLot([manifest([{...record,key:'0'.repeat(24)}]),file]),/coincide/);
  await assert.rejects(readPhotoLot([list,{...file,size:3000000}]),/tamaño/);
  await assert.rejects(readPhotoLot([list,{...file,arrayBuffer:async()=>new ArrayBuffer(8)}]),/Ensayo/);
  await assert.rejects(readPhotoLot([list,file],()=>{},()=>true),/cancelada/);
  const lot=await readPhotoLot([list,file,{webkitRelativePath:'Taller/privado.txt',text(){throw Error('Archivo ajeno')}}]);
  const loose=await scanLotFiles([file,{...file,name:'Buzo verde.ADS',webkitRelativePath:'Taller/Buzo verde.ADS'},
   {...file,webkitRelativePath:'Taller/Varios/Suelto.ads'}, {...file,webkitRelativePath:'Taller/Malo.ads',arrayBuffer:async()=>new ArrayBuffer(9)},
   {...file,webkitRelativePath:'Taller/Pesado.ads',size:9999999},{webkitRelativePath:'Taller/ignorar.txt'}]);
  assert.equal(loose.entries.length,3);
  assert.equal(loose.issues.length,2);
  assert.deepEqual(loose.entries.map(e=>e.family),['REMERAS','BUZOS','OTROS']);
  assert.equal(Object.keys(loose.drawings).length,1);
  assert.equal((await scanLotFiles([])).entries.length,0);
  assert.equal(lotCategory('Biblioteca/Camisas/Prueba.ads'),'CAMISAS');
  assert.equal(lotCategory('Bermuda niño.ads'),'BERMUDAS');
  assert.equal(lotCategory('Chombas/Prueba.ads'),'CHOMBAS');
  await assert.rejects(scanLotFiles([file],()=>{},()=>true),/cancelada/);
  console.log('OK carpeta automática · sueltos, subcarpetas, nombres, omitidos, duplicados, cancelación y carpeta vacía');
  assert(!photoLot&&!adsCmProfiles.size);
  setPhotoLot(lot);
  assert.equal(lotCount(),'1 molde');
  assert.equal(photoLot.entries.length,1);assert.equal(lotDrawing(lot.entries[0]).source.text,model.source.text);
  assert(preparePattern(model.source).estimatedCm);
  const storageId=lotStorageKey;
  {
   await shelfQueue;
   const kept=originals.slice(),star=primary;
   const shelfDialog=$('patterns'),rows=$('patternList');
   shelfDialog.showModal=function(){this.open=true};
   shelfDialog.close=function(){this.open=false};
   const search=text=>{$('shelfSearch').value=text;$('shelfSearch').oninput()};
   const folderRows=()=>rows.children.filter(row=>row.className.includes('folderPattern'));
   const button=row=>row.children.find(el=>el.textContent==='Abrir copia');
   const thumb=row=>row.children.find(el=>el.className==='shelfThumb');
   const zoom=$('shelfZoom');
   zoom.showModal=shelfDialog.showModal;
   zoom.close=function(){this.open=false;this.onclose()};
   $('myPatterns').onclick();await shelfQueue;
   $('shelfFolder').onclick();search('ensayo');assert.equal(folderRows().length,1);
   const initialState=copy(saveState());
   const image=thumb(folderRows()[0]);
   assert(image.innerHTML.includes('<svg')&&image.innerHTML.includes('C '));
   image.onclick();assert(zoom.open);
   assert($('zoomDrawing').innerHTML===image.innerHTML);
   assert($('zoomPrev').disabled&&$('zoomNext').disabled);
   assert.deepEqual(saveState(),initialState);
   const oldOpen=button(folderRows()[0]);
   const many=Array.from({length:43},(_,i)=>{
    const name='Diseño azul '+i+'.ads';
    return {...lot.entries[0],family:'PANTALONES',tags:i===42?['Bolsillo']:[],sizes:[i===42?'M':'XL'],name,path:'Invierno/'+name}
   });
   setPhotoLot({...lot,entries:many});
   assert(shelfMatches('','all')[0].main);
   assert.equal(shelfMatches('','all')[1],many[0]);
   assert(!zoom.open&&!$('zoomDrawing').innerHTML);
   $('shelfFolder').onclick();search('');
   assert.equal(rows.children.length,20);assert.equal(folderRows().length,20);
   assert(folderRows().every(r=>thumb(r).innerHTML.includes('<path')));
   const cat=$('catalogPanel');
   cat.showModal=shelfDialog.showModal;cat.close=shelfDialog.close;
   shelfDialog.close();$('homeCatalog').onclick();
   assert.equal($('presetGrid').children.length,124);
   assert.equal($('catalogLotGrid').children.length,4);
   catalogSavedFilter.onclick();
   assert.equal($('catalogLotGrid').children.length,Math.min(kept.length,20));
   assert(!$('catalogLotGrid').children[0].className.includes('folderPattern'));
   assert(thumb($('catalogLotGrid').children[0]).innerHTML.includes('<svg'));
   $('categories').children[0].onclick();
   $('catalogAllAds').onclick();assert.equal($('catalogLotGrid').children.length,20);
   assert(thumb($('catalogLotGrid').children[0]).innerHTML.includes('<svg'));
   $('catalogLotNext').onclick();assert.equal(catalogLotOffset,20);
   $('presetSearch').value='pantalon talle m';$('presetSearch').oninput();
   assert.equal($('catalogLotGrid').children.length,1);
   assert.equal(catalogLotOffset,0);
   thumb($('catalogLotGrid').children[0]).onclick();assert(zoom.open);
   assert.equal($('zoomName').textContent,many[42].name);
   $('zoomClose').onclick();
   assert.deepEqual(saveState(),initialState);
   $('closeCatalog').onclick();$('myPatterns').onclick();await shelfQueue;
   thumb(folderRows()[19]).onclick();$('zoomNext').onclick();
   assert.equal($('zoomName').textContent,many[20].name);
   $('zoomPrev').onclick();assert.equal($('zoomName').textContent,many[19].name);
   $('zoomClose').onclick();assert(!zoom.open&&shelfDialog.open);
   assert.deepEqual(saveState(),initialState);
   assert(!$('shelfNav').hidden&&$('shelfPrev').disabled);
   $('shelfNext').onclick();$('shelfNext').onclick();
   assert.equal(folderRows().length,3);assert($('shelfNext').disabled);
   search('invierno pantalon diseno talle M bolsillo');assert.equal(folderRows().length,1);
   assert(folderRows()[0].children.find(c=>c.className==='shelfInfo').children[1].textContent.includes('Bolsillo'));
   const open=button(folderRows()[0]);
   assert.equal(folderRows()[0].children.filter(c=>!!c.onclick).length,2);
   search('zzz');assert.equal(folderRows().length,0);assert($('shelfNav').hidden);
   search('azul');assert.equal(folderRows().length,20);assert($('shelfPrev').disabled);
   $('shelfSaved').onclick();assert.equal(folderRows().length,0);
   search('');assert(rows.children.length>0);
   assert(rows.children.every(r=>thumb(r).innerHTML.includes('<svg')));
   assert.equal(shelfDrawing({name:'<script>',text:'inválido'}),'');
   $('shelfAll').onclick();assert.equal(primary,star);
   $('shelfFolder').onclick();search('diseno 42');
   const prior=copy(saveState());oldOpen.onclick();assert.deepEqual(saveState(),prior);
   dirty=true;confirm=()=>false;button(folderRows()[0]).onclick();confirm=()=>true;
   assert.deepEqual(saveState(),prior);assert(shelfDialog.open);
   thumb(folderRows()[0]).onclick();
   confirm=()=>false;$('zoomOpen').onclick();confirm=()=>true;
   // Cancelar el reemplazo conserva la vista ampliada sin apilar la biblioteca debajo.
   assert(zoom.open&&!shelfDialog.open);assert.deepEqual(saveState(),prior);
   $('zoomOpen').onclick();await shelfQueue;assert(!zoom.open);
   assert(!shelfDialog.open&&pattern.ads&&pattern.estimatedCm&&mm===0);
   assert.equal(pattern.source.name,many[42].name);assert($('pinPattern').disabled);
   assert($('saveOriginal').hidden);$('saveOriginal').onclick();$('pinPattern').onclick();await shelfQueue;
   assert.deepEqual(originals,kept);assert.equal(primary,star);
   $('myPatterns').onclick();await shelfQueue;
   setPhotoLot(null);
   assert($('catalogLot').hidden&&!$('catalogLotGrid').children.length);
   assert.equal(folderRows().length,0);assert($('shelfFolder').disabled);
   assert(!pattern.estimatedCm&&pattern.ads);assert.deepEqual(originals,kept);
   const unchanged=copy(saveState());open.onclick();assert.deepEqual(saveState(),unchanged);
   $('closePatterns').onclick();
   console.log('OK Mis moldes · miniaturas, curvas, ampliación, navegación, búsqueda, talles, 43 entradas, cancelar, desvincular y originales intactos')
  }
  setPhotoLot(null);
  assert(!$('lpCards').children.length&&!$('lpSize').children.length&&!$('lpSearch').value);
  assert(!photoLot&&!adsCmProfiles.size&&!lotPick&&!preparePattern(model.source).estimatedCm);
  assert.notEqual(lotStorageKey,storageId);
  console.log('OK carpeta privada · lote completo, faltantes, cambios, cancelación, desvincular y escala aislada')
 }
 for(const prefix of [142,842]){
  const file=syntheticAds(prefix);
  const rawAds=new Uint8Array(await file.arrayBuffer());
  const adsSource=adsReader.read(rawAds,file.name).model.source;
  assert(!preparePattern(adsSource).estimatedCm);
  const cmKey=adsGeometryKey(adsSource.text);
  adsCmProfiles.add(cmKey);
  assert(preparePattern({...adsSource,name:'Otro nombre.ads'}).estimatedCm);
  const other=JSON.parse(adsSource.text.split('\n')[1]);
  other.shapes[0].nodes[1].p[0]+=1;
  assert(!preparePattern({...adsSource,text:'HilvanADS1\n'+JSON.stringify(other)}).estimatedCm);
  for(const missing of [1,2,4,8,16,18,128]){
   assert.throws(()=>adsReader.read(rawAds.slice(0,-missing),file.name),undefined,'ADS incompleto aceptado: '+missing+' bytes ausentes')
  }
  const damaged=rawAds.slice();damaged[damaged.length-1]^=1;
  assert.throws(()=>adsReader.read(damaged,file.name));
  const extra=new Uint8Array(rawAds.length+2);extra.set(rawAds);
  assert.throws(()=>adsReader.read(extra,file.name));
  const unsupported=rawAds.slice();unsupported[9]=57;
  assert.throws(()=>adsReader.read(unsupported,file.name));
  await chooseFile('load',file);
  assert(!$('editCad').hidden,$('cadWarning').textContent);
  assert($('cadInfo').textContent.includes('cm estimados'));
  $('editCad').onclick();
  assert(pattern.ads);assert.equal(scene.length,1);assert.equal(scene[0].label,'BASE');
  assert.equal(mm,0);assert($('dxf').disabled);assert.throws(()=>exportPattern(),/escala/);
  assert.equal(unit(),'cm');assert.equal(num(820),100);
  assert($('scale').textContent.includes('ESTIMADOS'));
  assert.equal($('partsList').children[0].children[2].textContent,'100 × 75');
  assert.equal(aiSheet().unidad,'u');assert.equal(aiSheet().medidas.anchoMax,820);
  // Calibrar por error sobre una pieza ensanchada y volver a cero no valida el origen.
  slide(0,10);
  const enlarged=box(points(scene[0].nodes)).w;
  assert(Math.abs(enlarged-902)<1e-6);
  setTool('measure');mark=[[0,0],[enlarged,0]];inspector();
  $('real').valueAsNumber=100;$('cal').onclick();resetTuning();
  assert.equal(num(820),90.91);assert(!canShareScale());
  $('lotButton').onclick();assert($('lotApply').hidden&&$('lotGuide').textContent.includes('individual'));
  $('lotClose').onclick();
  $('undo').onclick();assert(!canShareScale());$('redo').onclick();assert(!canShareScale());
  const unsafe=copy(saveState());
  assert(!unsafe.calibration);openPattern(unsafe.source,unsafe.layer,unsafe);
  assert(!canShareScale());assert.equal(num(820),90.91);
  openPattern(adsSource);
  setTool('measure');mark=[[0,0],[82,0]];inspector();
  assert($('inspector').innerHTML.includes('10 cm'));
  $('real').valueAsNumber=12;$('cal').onclick();
  assert.equal(num(82),12);assert.equal(unit(),'cm');assert.equal(mm,120/82);
  assert.equal(aiSheet().unidad,'mm');assert.equal(aiSheet().medidas.anchoMax,1200);
  assert.equal(box(readDxf(exportPattern('cm')).paths[0].pts).w,120);
  assert($('scale').textContent.includes('CALIBRADO'));
  const calibrated=copy(saveState());openPattern(calibrated.source,calibrated.layer,calibrated);
  assert.equal(num(82),12);assert.equal(mm,120/82);
  assert(canShareScale());
  slide(0,5);assert(!canShareScale());
  setTool('measure');mark=[[0,0],[82,0]];inspector();
  $('real').valueAsNumber=12;$('cal').onclick();
  $('undo').onclick();$('undo').onclick();assert(canShareScale());
  $('redo').onclick();$('redo').onclick();resetTuning();assert(!canShareScale());
  for(const saved of [{...calibrated,calibration:undefined},{...calibrated,mm:1},
     {...calibrated,calibration:{original:'otro',mm:calibrated.mm}}]){
   openPattern(saved.source,saved.layer,saved);assert.equal(mm,saved.mm);assert(!canShareScale())
  }
  openPattern(calibrated.source,calibrated.layer,calibrated);assert(canShareScale());
  // La escala del lote corrige unidades originales, incluso si cambia el ajuste al lienzo.
  const scaled=JSON.parse(adsSource.text.split('\n')[1]);
  scaled.shapes[0].nodes.forEach(node=>Object.values(node).forEach(p=>{p[0]*=2;p[1]*=2}));
  const twice={name:'Doble.ads',text:'HilvanADS1\n'+JSON.stringify(scaled)};
  scaled.version='7.4';
  const older={name:'Anterior.ads',text:'HilvanADS1\n'+JSON.stringify(scaled)};
  const twins=[twice,older].map(s=>adsGeometryKey(s.text));
  twins.forEach(k=>adsCmProfiles.add(k));
  const store=new Map();
  window.localStorage={setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)??null,removeItem:k=>store.delete(k)};
  $('lotButton').onclick();assert($('lotApply').disabled);
  $('lotScope').value='version';$('lotChecked').checked=true;$('lotChecked').onchange();$('lotApply').onclick();
  assert.equal(store.size,1);assert(Math.abs(loadLotScale().factor-12)<1e-10);
  openPattern(older);assert.equal(dxfScale(),0);
  $('scaleGroup').onclick();assert($('lotCurrent').textContent.includes('no se aplica'));$('lotClose').onclick();
  assert($('metricWidth').textContent.endsWith('cm est.'));
  openPattern(twice);assert.equal(num(820),240);assert.equal(mm,0);
  $('scaleGroup').onclick();assert($('lotCurrent').textContent.includes('En uso en esta copia'));$('lotClose').onclick();
  assert.equal($('metricWidth').textContent,'240,00 cm');
  $('compareMeasures').onclick();assert($('measureContext').textContent.includes('lote'));$('closeMeasures').onclick();
  saveNotice='download';showSaveState();assert($('saveStatus').textContent.includes('no incluye la escala'));
  $('confirmDownload').onclick();assert($('saveStatus').textContent.includes('no incluye la escala'));
  assert.equal(saveState().mm,0);assert.equal(aiSheet().unidad,'u');assert(!$('dxfCm').disabled);
  assert.equal(box(readDxf(exportPattern('cm')).paths[0].pts).w,240);
  assert.equal(box(readDxf(exportPattern('mm')).paths[0].pts).w,2400);
  const cmGuide=exportPattern('cm');
  assert.throws(()=>checkGuide(cmGuide,currentShapes(),dxfScale(),'mm'),/unidad/);
  assert.throws(()=>checkGuide(cmGuide,currentShapes(),dxfScale()*1.1,'cm'),/contornos/);
  assert.throws(()=>checkGuide(cmGuide,[],dxfScale(),'cm'),/contornos/);
  $('openExports').onclick();
  assert($('exportHint').textContent.includes('lote'));assert($('exportSize').textContent.includes('240,00'));
  $('closeExports').onclick();
  openPattern(adsSource,'',{...calibrated,mm:1});assert.equal(dxfScale(),1);
  $('scaleGroup').onclick();assert($('lotCurrent').textContent.includes('individual'));$('lotClose').onclick();
  assert.equal($('scaleAction').textContent,'Escala individual');
  openPattern(adsSource,'',calibrated);
  $('lotButton').onclick();$('lotScope').value='all';$('lotChecked').checked=true;$('lotChecked').onchange();$('lotApply').onclick();
  openPattern(older);assert.equal(num(820),240);assert(!$('dxf').disabled);
  const unlisted={name:file.name,text:'HilvanADS1\n'+JSON.stringify(other)};
  openPattern(unlisted);assert.equal(dxfScale(),0);assert.equal(unit(),'u');
  openPattern(older);$('lotButton').onclick();$('lotClear').onclick();
  assert.equal(store.size,0);assert.equal(num(820),200);assert($('dxfCm').disabled);
  store.set(lotStorageKey,'{"factor":-4}');assert.equal(loadLotScale(),null);
  delete window.localStorage;
  openPattern(adsSource,'',calibrated);
  $('lotButton').onclick();$('lotChecked').checked=true;$('lotChecked').onchange();$('lotApply').onclick();
  assert(lotTemporary);openPattern(twice);assert.equal(num(820),240);
  $('lotClear').onclick();assert.equal(dxfScale(),0);
  twins.forEach(k=>adsCmProfiles.delete(k));
  openPattern(adsSource);
  setTool('point');$('xy0').valueAsNumber=1;$('xy1').valueAsNumber=num(scene[0].nodes[0].p[1]);
  $('goXY').onclick();assert.equal(num(scene[0].nodes[0].p[0]),1);
  $('undo').onclick();assert.equal(num(scene[0].nodes[0].p[0]),0);
  const base=copy(scene[0].nodes);
  assert.equal(base.length,4);assert(Math.abs(base[0].r[0]-164)<1e-7);
  assert(Math.abs(base[1].l[0]-656)<1e-7);
  slide(0,5);
  assert.equal(num(box(points(scene[0].nodes)).w),105);
  assert(Math.abs(scene[0].nodes[0].r[0]-(410-246*1.05))<1e-7);
  remember(lastSnap());opFor(piece,['r',0,3,2]);draw();
  const changed=vectorExport(scene),state=copy(saveState());
  assert.equal(state.format,'HilvanADS1');
  $('undo').onclick();assert.notEqual(vectorExport(scene),changed);
  $('redo').onclick();assert.equal(vectorExport(scene),changed);
  $('homeButton').onclick();
  await chooseFile('load',{name:'Ensayo.json',text:async()=>JSON.stringify(state)});
  assert.deepEqual(saveState(),state);assert.equal(vectorExport(scene),changed);
  assert.equal(unit(),'cm');assert.equal(mm,0);assert($('dxfCm').disabled);
  adsCmProfiles.delete(cmKey);
  assert(!preparePattern(state.source).estimatedCm);
  const broken=JSON.parse(state.source.text.split('\n')[1]);delete broken.shapes[0].nodes[0].r;
  assert.throws(()=>preparePattern({name:file.name,text:'HilvanADS1\n'+JSON.stringify(broken)}));
  await chooseFile('cadInput',syntheticAds(prefix,10));
  assert($('editCad').hidden);assert($('cadWarning').textContent.includes('Solo vista'));
  await chooseFile('cadInput',{...file,arrayBuffer:async()=>damaged.buffer});
  assert($('editCad').hidden&&$('cadDrawing').textContent.includes('identificado'));
  // Terminar de leer un ADS anterior no debe desplazar al último seleccionado.
  let finish,start;
  const started=new Promise(resolve=>{start=resolve});
  const slow={...file,name:'anterior.ads',arrayBuffer:()=>new Promise(resolve=>{finish=resolve;start()})};
  const pending=chooseFile('cadInput',slow);
  await started;
  await chooseFile('cadInput',{...file,name:'actual.ads',arrayBuffer:async()=>damaged.buffer});
  finish(rawAds.buffer);await pending;
  assert.equal($('cadTitle').textContent,'actual.ads');assert($('editCad').hidden);
  $('editCad').onclick();
  assert.equal(vectorExport(scene),changed)
 }
 console.log('OK ADS · cm, escala compartida y local, exclusiones, persistencia, ajustes, IA, DXF, JSON y archivos incompletos');
}
function checkPatternReview(){
 const nodes=pts=>pts.map(p=>({p}));
 const rect=nodes([[0,0],[40,0],[40,30],[0,30]]);
 const cross=reviewCrossing(reviewOutline(nodes([[0,0],[40,30],[40,0],[0,30]])).lines);
 assert(cross&&cross.i!==cross.j);
 assert(!reviewCrossing(reviewOutline(rect).lines));
 assert(reviewMirror(rect,0)&&reviewMirror(rect,1));
 assert.equal(reviewOutline(nodes([[0,0],[1,0],[1,0],[0,1]])).empty,1);
 assert(reviewCrossing(reviewOutline(nodes([[0,0],[3,0],[1,0],[1,1]])).lines));
 assert.throws(()=>reviewValue('-0,5'));
 assert.equal(reviewValue('-0,5',true),-.5);
 assert.throws(()=>reviewValue('3e5'));
 const clean=reviewDefaults();
 startTee('');
 const native=reviewPattern(clean);
 assert.equal(native.rows.filter(r=>r.action?.tool==='seam').length,seams(scene).length);
 const source={name:'Prueba.ads',text:'HilvanADS1\n'+JSON.stringify({version:'7.8',sizes:1,shapes:[{label:'CAPUCHA',nodes:rect}]})};
 assert(openPattern(source));
 const before=JSON.stringify(saveState());
 $('reviewOpen').onclick();
 assert($('reviewBase').disabled&&$('reviewRows').children.length);
 assert.equal(JSON.stringify(saveState()),before);
 $('reviewClose').onclick();
 ops={'Pieza 1':[['all',0,2,1]]};
 assert(!reviewPattern(clean).rows.some(r=>r.level==='change'));
 ops={'Pieza 1':[['p',0,5,1]]};
 const result=reviewPattern({...clean,details:'Capucha, Puño',base:'0'});
 assert(!result.physical&&!result.rows.some(r=>r.level==='warn'));
 assert(result.rows.some(r=>r.body.includes('simetría')));
 assert(result.rows.some(r=>r.title==='Capucha'&&r.level==='info'));
 assert(result.rows.some(r=>r.title==='Puño'&&r.level==='pending'));
 mm=1;
 assert(reviewPattern({...clean,base:'0'}).rows.some(r=>r.level==='warn'));
 ops={};
 const spec={...clean,part:'Pieza 1',goal:'819',limit:'1'};
 const status=settings=>reviewPattern(settings).rows.find(r=>r.title.startsWith('Ficha ·')).level;
 assert.equal(status(spec),'info');
 assert.equal(status({...spec,limit:'0,9'}),'warn');
 assert.equal(status({...spec,axis:'h',goal:'615',limit:'0'}),'info');
 assert.equal(status({...spec,axis:'p',goal:'2870',limit:''}),'pending');
 assert.throws(()=>reviewPattern({...spec,goal:'0'}));
 walks=[{name:'Pieza 1',start:1,end:2},{name:'Pieza 1',start:0,end:1}];
 const pair=(expected,margin)=>reviewPattern({...clean,expected,margin}).rows.find(r=>r.action?.tool==='seam');
 assert.equal(pair('-205','0').level,'info');
 assert.equal(pair('-206','1').level,'info');
 assert.equal(pair('-206','0,99').level,'warn');
 assert.equal(pair('','').level,'pending');
 $('reviewOpen').onclick();$('reviewExpected').value='-205';$('reviewMargin').value='0';$('reviewRun').onclick();
 assert(!$('reviewError').textContent);
 $('reviewClose').onclick();
 walks.reverse();$('reviewOpen').onclick();
 assert.equal($('reviewExpected').value,'');$('reviewClose').onclick();
 clear();
 console.log('OK Revisar molde · geometría, simetría, piezas, escala, navegación y diferencia A − B')
}
function checkAutoSeams(){
 const torso=[{p:[40,0],r:[42,12]},{p:[60,0],l:[58,12]},{p:[85,8],r:[78,20]},{p:[90,35],l:[73,33]},{p:[90,95]},{p:[10,95]},{p:[10,35],r:[27,33]},{p:[15,8],l:[22,20]}];
 const parts=['Delantero','Espalda'].map((label,i)=>({label,nodes:torso.map(v=>Object.fromEntries(Object.entries(v).map(([k,[x,y]])=>[k,i?[200-y,x]:[x,y]])))}));
 const src={name:'Remera.ads',text:'HilvanADS1\n'+JSON.stringify({version:'7.8',sizes:1,shapes:parts})};
 assert(openPattern(src));
 const original=currentShapes(true);
 const pairs=autoStitches.compare(original,original);
 assert.equal(pairs.length,4);
 assert.deepEqual(pairs.map(p=>p.title.split(' ·')[0]),['Costado','Hombro','Costado','Hombro']);
 assert(pairs.every(p=>Math.abs(p.a-p.b)<1e-7));
 const duplicate=[...original,{...original[0],name:'Otro delantero'}];
 assert.equal(autoStitches.compare(duplicate,duplicate).length,0);
 const unknown=original.map(p=>({...p,label:'Pieza'}));
 assert.equal(autoStitches.compare(unknown,unknown).length,0);
 const layers=[original[0],{...original[1],layer:'otra'}];
 assert.equal(autoStitches.compare(layers,layers).length,0);
 const edge=pairs[0].A[0],name=edge.part.name;
 const chosen=[{name,start:1,end:2},null];restoreWalks(copy(chosen));
 const saved=JSON.stringify(saveState());
 $('reviewOpen').onclick();
 assert(!$('reviewError').textContent);
 assert($('seamSummary').textContent.includes('4 comparaciones'));
 assert.equal(JSON.stringify(saveState()),saved);
 $('reviewClose').onclick();
 ops={[name]:[['cut',edge.start,.5,0]]};
 const more=autoStitches.compare(original,currentShapes());
 assert.equal(more.length,4);
 assert(Math.abs(more[0].change)<1e-6);
 assert.equal(more[0].A[0].end,edge.end+1);
 ops={[name]:[['p',edge.start,0,25]]};
 const result=reviewPattern({...reviewDefaults(),base:'1'});
 assert(result.rows.some(r=>r.action?.pair&&r.level==='change'));
 mm=1;
 const alerts=reviewPattern({...reviewDefaults(),base:'1'}).rows.filter(r=>r.action?.pair&&r.level==='warn');
 assert.equal(alerts.length,1);
 assert.equal(alerts[0].title,pairs[0].title);
 assert.deepEqual(walks,chosen);
 assert(seamDiagram(alerts[0].action.pair.A[0],walkColors[0]).includes('<svg'));
 clear();
 console.log('OK costuras sugeridas · giro, duplicados, capas, extremos insertados, escala y par manual intacto')
}
function checkCatalogSeams(){
 clear();
 const missing=[];
 let total=0,known=0,designed=0;
 for(const e of catalogEntries){
  const m=preparePattern(presetSource(e)),profile=shapeProfile(m);
  assert(profile.preset,e.name);
  const pairs=autoStitches.compare(m.parts,m.parts,profile.preset);
  if(!pairs.length)missing.push(e.name);
  for(const p of pairs){
   total++;if(p.catalog)known++;
   if(p.equal){designed++;assert(Math.abs(p.base)*m.scale<=.01,e.name+' · '+p.title)}
  }
 }
 assert.deepEqual(missing,['Delantal','Saco sastrero']);
 assert.equal(total,650);assert.equal(known,643);assert.equal(designed,635);
 const find=name=>catalogEntries.find(e=>e.name===name);
 const get=()=>reviewPattern(reviewDefaults()).rows.filter(r=>r.action?.pair);
 const revised=catalogEntries.filter(e=>e.previous);
 assert.equal(revised.length,15);
 for(const e of revised){
  const old=presetSource(e.previous);
  assert(openPattern(old));
  assert.equal(get().filter(r=>r.action.initialGap&&r.level==='pending').length,2);
  params.tuning={waist:4};
  const saved=copy(saveState()),prior=vectorExport(currentShapes());
  assert(openPattern(saved.source,saved.layer,saved));
  assert.equal(vectorExport(scene),prior);
  assert(!pattern.shape.preset.balance);
  openPreset(e);
  assert(get().every(r=>r.action.pair.equal&&!r.action.initialGap));
  params.tuning={waist:4,w1:5};
  assert(get().some(r=>r.level==='warn'),e.name+' · no ocultar retoques por pieza')
 }
 for(const [name,n] of [['Remera de manga larga',7],['Buzo Hugo',2],['Pantalón Paco',2]]){
  openPreset(find(name));
  assert.equal(get().filter(r=>r.action.initialGap&&r.level==='pending').length,n);
  assert.equal(get().filter(r=>r.body.includes('Posible embebido')).length,name==='Pantalón Paco'?0:2)
 }
 const coat=find('Tapado largo'),other=presetSource(coat);
 other.text+='\r\n';
 assert(!shapeProfile(preparePattern(other)).preset);
 openPreset(coat);
 params.tuning={chest:10};
 assert(!get().some(r=>r.action.mismatch));
 const snap=copy(saveState()),modern=vectorExport(currentShapes());
 assert.equal(snap.armholeFit,1);
 assert(openPattern(snap.source,snap.layer,snap));
 assert.equal(vectorExport(scene),modern);
 delete snap.armholeFit;
 assert(openPattern(snap.source,snap.layer,snap));
 assert(get().some(r=>r.action.mismatch&&r.level==='warn'));
 assert.notEqual(vectorExport(scene),modern);
 assert(!saveState().armholeFit);
 clear();
 console.log('OK bases · recorridos, diferencias de origen, sisa, aviso de desajuste y compatibilidad')
}
