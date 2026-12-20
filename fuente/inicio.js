// Controles en memoria. No abren la biblioteca, no guardan archivos ni modifican la mesa.
function startupCheck(){
 const warning=document.getElementById('startupWarning');
 let stage='la interfaz';
 const verify=ok=>{if(!ok)throw Error(stage)};
 try{
  verify(typeof $('load').onchange==='function'&&typeof $('guide').onclick==='function'&&typeof $('editCad').onclick==='function');
  stage='el catálogo';
  verify(catalogEntries.length===123&&catalogEntries.every(e=>e.parts.length>0));
  const boxy=catalogEntries.find(e=>e.name==='Remera boxy');
  verify(boxy&&boxy.parts.length===4);
  stage='los ajustes de forma';
  const short=catalogEntries.find(e=>e.name==='Bermuda');
  verify(garmentChanges(short,{legWidth:3,waist:null}).changes.legWidth===3);
  stage='la comparación de fotos';
  const shirt={family:'REMERAS',ratio:.8,bodies:[[0,0],[1,0]],sleeve:'short'};
  const query={family:'upper',ratio:.84,sleeve:'short'};
  verify(lotRanking([{...shirt,ratio:.6},shirt],query)[0]===shirt&&lotProposal(shirt,query).tuning.h0===2);
  stage='el reconocimiento por forma';
  const anonymous=folderDescription('OTROS','1.ads',boxy.parts.map(p=>({...p,label:'Pieza'})));
  verify(anonymous.byShape&&anonymous.family==='REMERAS'&&anonymous.sleeve==='short');
  stage='el intercambio DXF';
  let cm;
  for(const [unit,code] of [['cm',5],['mm',4]]){
   const model=readDxf(drawDxf(boxy.parts,1,unit));
   verify(model.units===code&&model.paths.filter(p=>p.closed).length===4);
   if(unit==='cm')cm=model.bounds;
   else verify(model.bounds.every((value,i)=>Math.abs(value-10*cm[i])<0.01))
  }
  stage='el lector ADS';
  verify([...adsCmProfiles].every(key=>typeof key==='string'&&/^[0-9a-f]{24}$/.test(key)));
  const bytes=startupAdsBytes(142);
  const model=adsReader.read(bytes,'Control.ads').model;
  verify(model?.parts.length===1&&model.scale===0);
  let rejected=false;
  try{adsReader.read(bytes.subarray(0,-2),'Incompleto.ads')}catch{rejected=true}
  verify(rejected);
  stage='la recuperación de contornos ADS';
  const restored=preparePattern(JSON.parse(JSON.stringify(model.source)));
  const nodes=restored.parts[0].nodes;
  verify(nodes.length===4&&Math.abs(nodes[0].r[0]-164)<1e-7);
  stage='la edición de curvas';
  const x=nodes[0].r[0];
  operate(nodes,['r',0,3,0]);
  verify(nodes[0].r[0]===x+3&&model.parts[0].nodes[0].r[0]===x);
  warning.hidden=true
 }catch{
  warning.textContent='Hilván detectó un problema en '+stage+'. Antes de editar o exportar, cerrá la aplicación y volvé a abrirla desde la carpeta completa.';
  warning.hidden=false
 }
}
// Archivo sintético con una curva cúbica y tres rectas. Ningún dato del taller.
function startupAdsBytes(prefix,gap=0){
 const d=new Uint8Array(8192),v=new DataView(d.buffer);
 const int=(i,x)=>v.setUint32(i,x,true),short=(i,x)=>v.setUint16(i,x,true);
 const pair=(i,x,y)=>{v.setFloat64(i,x,true);v.setFloat64(i+8,y,true)};
 const jpg=[255,216,255,192,0,17,8,0,1,0,1,3,1,17,0,2,17,0,3,17,0,
  ...[0,16].flatMap(t=>[255,196,0,20,t,1,...Array(16).fill(0)]),
  255,218,0,12,3,1,0,2,0,3,0,0,63,0,3,255,217];
 int(0,10);
 [100,192,202+jpg.length,310,330,350,400,1900,1962,d.length-8].forEach((x,k)=>{int(4+8*k,k+1);int(8+8*k,x+16)});
 int(d.length-8,1);
 int(196,jpg.length);d.set(jpg,200);short(401,prefix);
 const first=400+prefix;
 short(first+6,3);short(first+8,3);short(first+18,4);short(first+20,2);
 [[0,0],[20,-20],[80,-20],[100,0]].forEach(([x,y],i)=>pair(first+22+16*i,x,y));
 let cursor=first+102;
 for(const [x,y,X,Y] of [[100,0,100,60],[100,60,0,60],[0,60,gap,0]]){
  int(cursor,4);int(cursor+4,cursor+46-(prefix-116));pair(cursor+14,x,y);pair(cursor+30,X,Y);cursor+=46
 }
 short(cursor+8,4);d.set([66,65,83,69],cursor+10);
 int(1912,1);int(1926,1);int(1940,1);int(1944,2);d.set([65,66],1948);
 int(1950,1);int(1954,4);d.set([66,65,83,69],1958);
 d.fill(1,2200,2232);
 const bytes=new Uint8Array(148+d.length*2),out=new DataView(bytes.buffer);
 bytes.set([67,65,68,90,32,118,115,55,46,56,32,26]);out.setUint32(16,128,true);
 d.forEach((x,i)=>out.setUint16(148+2*i,(Math.floor(127.5*i)&65535)^x));
 return bytes
}
// En la plantilla los scripts se cargan por separado. La biblioteca usa foto-lote.js.
$('homeJacket').onclick=()=>{
 const entry=catalogEntries.find(e=>e.name===trackName);
 if(entry)openPreset(entry);
 else browseCatalog('campera')
};
boot(/*RESULT*/null);
startupCheck();
shelf();
startLocalLibrary();
