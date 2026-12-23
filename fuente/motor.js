const demos=[
 {name:'Entallada',fit:12,shoulder:18,length:48,sleeve:20,neck:44,hem:5,yoke:0},
 {name:'Recta',fit:48,shoulder:33,length:58,sleeve:37,neck:38,hem:7,yoke:0},
 {name:'Amplia',fit:84,shoulder:84,length:52,sleeve:52,neck:32,hem:2,yoke:0}
];
let catalog=demos;
const fields=['fit','shoulder','length','sleeve','neck','hem','yoke'];
const labels=['Amplitud','Caída de hombro','Largo del cuerpo','Largo de manga','Escote delantero','Curva del ruedo','Canesú trasero'];
const weights=[4,5,1,1,.6,.4,0];
function check(a){
 if(!a || !['frente','espalda','ambas'].includes(a.view))throw Error('Falta una vista válida.');
 if(a.supported===false)throw Error('La foto no muestra una remera compatible. Probá otra vista.');
 let o={view:a.view};
 for(const k of fields){
  const v=a[k];if(v!=null&&(!Number.isInteger(v)||v<0||v>100))throw Error('Valor fuera de rango en '+k);
  o[k]=v==null ? null:v;
 }
 if(o.view==='espalda')o.neck=null;
 if(o.view==='frente')o.yoke=null;
 if(o.fit==null&&o.shoulder==null)throw Error('No se distingue ni el calce ni el hombro. Probá una foto más clara.');
 if(o.yoke!=null&&![0,100].includes(o.yoke))throw Error('Canesú debe ser 0, 100 o null.');
 return o;
}
function checkedAnalysis(a){
 if(a?.supported===false)throw Error('Prenda o vista incompatible. El molde sigue intacto.');
 const keys=['supported','view',...fields];
 if(a?.supported!==true||Object.keys(a).length!==keys.length||keys.some(k=>!Object.hasOwn(a,k)))throw Error('Se necesitan los nueve campos de la consigna, sin datos adicionales.');
 if(a.yoke!==null&&![0,100].includes(a.yoke))throw Error('Canesú inválido.');
 return check(a)
}
function ranking(a){
 const list=catalog.map((b,i)=>{
  let dist=0,w=0;
  fields.forEach((k,j)=>{if(a[k]!=null){dist+=Math.abs(a[k]-b[k])*weights[j];w+=weights[j]}});
  return {id:i,d:dist/w};
 });
 return list.sort((a,b)=>a.d-b.d);
}
function adapt(a,i){
 const b=catalog[i];
 let p=Object.fromEntries(fields.map(k=>[k,b[k]]));
 for(const k of fields) if(a[k]!=null&&!(b.ops&&k==='yoke')) p[k]=k==='yoke'?a[k]:Math.round(.78*a[k]+.22*p[k]);
 return p;
}
// Borradores nuevos sin embebido. Misma longitud de referencia para copa y sisas.
// Conservar el trazado anterior al recuperar un JSON anterior a 0.3.
const widths=new Map();
function sleeveWidth(sh,w,arm,cap){
 const key=[sh,w,arm,cap].join('/');
 if(widths.has(key))return widths.get(key);
 const sisa=lengthOf([{p:[sh,24],r:[sh-15,52]},{p:[w,arm],l:[w-22,arm-6]}],0);
 let lo=0,hi=2*sisa;
 for(let j=0;j<22;j++){
  const x=(lo+hi)/2;
  const half=lengthOf([{p:[-x,cap],r:[-x*.5,cap]},{p:[0,0],l:[-x*.65,0]}],0);
  if(half<sisa)lo=x;else hi=x
 }
 if(widths.size>=300)widths.clear();
 widths.set(key,(lo+hi)/2);return widths.get(key)
}
function shapes(p,legacy=false){
 const w=89+.36*p.fit,h=276+.73*p.length,sh=74+.4*p.shoulder,arm=98+.16*p.fit;
 const neck=legacy?34+.06*p.neck:35,depth=22+.53*p.neck,waist=w-Math.max(0,(60-p.fit)*.29);
 const hem=h-p.hem*.26,cap=68-.18*p.shoulder,sl=cap+22+1.35*p.sleeve;
 const edge=legacy?107+.16*p.fit:sleeveWidth(sh,w,arm,cap);
 const tags=[];
 const add=(name,path,x,y,ty)=>tags.push({name,path,x,y,ty});
 for(const back of [false,true]){
  const n=back?35:neck,d=back?11:depth;
  const right='M '+(-n)+' 0 C '+(-n+3)+' '+d*1.32+' '+(n-3)+' '+d*1.32+' '+n+' 0 L '+sh+' 24 C '+(sh-15)+' 52 '+(w-22)+' '+(arm-6)+' '+w+' '+arm;
  const bottom=' C '+waist+' '+(arm+70)+' '+waist+' '+(h-70)+' '+w+' '+hem+' Q 0 '+(2*h-hem)+' '+(-w)+' '+hem+' C '+(-waist)+' '+(h-70)+' '+(-waist)+' '+(arm+70)+' '+(-w)+' '+arm;
  const left=' C '+(-w+22)+' '+(arm-6)+' '+(-sh+15)+' 52 '+(-sh)+' 24 Z';
  if(back&&p.yoke===100){
   add('Canesú',right+' Q 0 '+(arm-40)+' '+(-w)+' '+arm+left,439,54,58);
   add('Espalda','M '+(-w)+' '+arm+' Q 0 '+(arm-40)+' '+w+' '+arm+bottom+' Z',439,75,arm+99);
  }else add(back?'Espalda':'Delantero',right+bottom+left,back?439:151,54,arm+99);
 }
 const end=edge-6-.12*p.sleeve;
 add('Manga × 2','M '+(-edge)+' '+cap+' C '+(-edge*.5)+' '+cap+' '+(-edge*.65)+' 0 0 0 S '+(edge*.5)+' '+cap+' '+edge+' '+cap+' L '+end+' '+sl+' L '+(-end)+' '+sl+' Z',732,131,cap+13);
 return tags;
}
// Coordenadas de la mesa. Cada nodo conserva dos tiradores independientes.
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const plus=(a,d)=>[a[0]+d[0],a[1]+d[1]];
const minus=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const round=n=>+n.toFixed(4), clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const pieceNames=['Delantero','Espalda','Manga × 2','Canesú','Espalda inferior'];
function outline(s){
 const parts=s.path.trim().split(/\s+/), nodes=[];
 let j=0;
 const read=()=>[+parts[j++]+s.x,+parts[j++]+s.y];
 while(j<parts.length){
  const cmd=parts[j++],a=nodes.at(-1),b={};
  if(cmd==='Z')break;
  if(cmd==='M'||cmd==='L')b.p=read();
  else if(cmd==='C'||cmd==='S'){
   a.r=cmd==='C'?read():mix(a.p,a.l,-1);b.l=read();b.p=read()
  }else if(cmd==='Q'){
   const q=read();b.p=read();a.r=mix(a.p,q,2/3);b.l=mix(b.p,q,2/3)
  }else throw Error('Tramo no reconocido');
  b.edge=nodes.length;nodes.push(b)
 }
 return {name:s.name==='Espalda'&&s.y===75?'Espalda inferior':s.name,nodes}
}
const next=(ns,i)=>ns[(i+1)%ns.length];
function curve(ns,i,t){
 const a=ns[i],b=next(ns,i);
 if(!a.r)return mix(a.p,b.p,t);
 const ab=mix(a.p,a.r,t),bc=mix(a.r,b.l,t),cd=mix(b.l,b.p,t);
 return mix(mix(ab,bc,t),mix(bc,cd,t),t)
}
function split(ns,i,t){
 const a=ns[i],b=next(ns,i),node={p:curve(ns,i,t),edge:a.edge};
 if(a.r){
  const bc=mix(a.r,b.l,t);
  a.r=mix(a.p,a.r,t);b.l=mix(b.l,b.p,t);
  node.l=mix(a.r,bc,t);node.r=mix(bc,b.l,t);
 }
 ns.splice(i+1,0,node);
}
function operate(ns,op){
 const [kind,i,x,y]=op,a=ns[i];
 if(!a)throw Error('Punto inválido');
 if(kind==='cut'){split(ns,i,x);return}
 if(kind==='line'||kind==='bend'){
  const b=next(ns,i);
  if(kind==='line'){delete a.r;delete b.l}
  else {a.r=mix(a.p,b.p,1/3);b.l=mix(a.p,b.p,2/3)}
  return
 }
 if(kind==='all'||kind==='p'){
  for(const b of kind==='all'?ns:[a])for(const k of ['p','l','r'])if(b[k])b[k]=plus(b[k],[x,y])
 }else if(['l','r'].includes(kind)&&a[kind])a[kind]=plus(a[kind],[x,y]);
 else throw Error('Tirador inválido')
}
// Reconstruir t sobre la recta madre aunque se subdivida un tramo ya insertado.
function straightInsertions(nodes,edits){
 const ranges=nodes.map((_,edge)=>({edge,lo:0,hi:1}));
 const marks=[];
 for(const [operation,[kind,index,fraction]] of edits.entries()){
  if(kind==='all')continue;
  const {edge,lo,hi}=ranges[index];
  if(kind!=='cut'||nodes[edge].r||next(nodes,edge).l)
   throw Error('Guardá tus retoques y deshacelos antes del segundo recorte. Solo se trasladan inserciones en rectas.');
  const t=lo+(hi-lo)*fraction;
  ranges.splice(index,1,{edge,lo,hi:t},{edge,lo:t,hi});
  marks.push({operation,edge,t})
 }
 return marks
}
function build(p,ops={},legacy=false){
 return shapes(p,legacy).map(outline).map(piece=>{
  for(const op of ops[piece.name]||[])operate(piece.nodes,op);
  return piece
 })
}
function segment(ns,i){
 const a=ns[i],b=next(ns,i),f=p=>p.map(round).join(' ');
 return (a.r?'C '+f(a.r)+' '+f(b.l)+' ':'L ')+f(b.p)
}
function contour(ns){return 'M '+ns[0].p.map(round).join(' ')+' '+ns.map((_,i)=>segment(ns,i)).join(' ')+' Z'}
function poly(ns,i,steps=32){
 const n=ns[i].r?steps:1;
 return Array.from({length:n},(_,j)=>curve(ns,i,j/n))
}
function lengthOf(ns,i){
 const v=poly(ns,i,64);v.push(next(ns,i).p);
 return v.slice(1).reduce((s,p,j)=>s+dist(p,v[j]),0)
}
function box(pts){
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys);
 return {x,y,w:Math.max(...xs)-x,h:Math.max(...ys)-y}
}
function points(ns){return ns.flatMap((_,i)=>poly(ns,i))}
function nearest(ns,p){
 let near={d:Infinity};
 ns.forEach((a,i)=>{
  let u=a.p,count=a.r?90:1;
  for(let j=1;j<=count;j++){
   const v=curve(ns,i,j/count),ab=minus(v,u),k=minus(p,u);
   const m=clamp((k[0]*ab[0]+k[1]*ab[1])/(ab[0]**2+ab[1]**2||1),0,1);
   const d=dist(mix(u,v,m),p);
   if(d<near.d)near={i,t:(j-1+m)/count,d};
   u=v
  }
 });return near
}
function checkedOps(input,imported=null){
 const clean={};if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Formato');
 for(const name of Object.keys(input)){
  const original=imported?.find(p=>p.name===name);
  if(!(imported?original:pieceNames.includes(name))||!Array.isArray(input[name])||input[name].length>2000)throw Error('Pieza inválida');
  const allowYoke=name==='Espalda inferior'||name==='Canesú';
  const ns=original?copy(original.nodes):build({...demos[1],yoke:allowYoke?100:0}).find(p=>p.name===name).nodes;
  for(const op of input[name]){
   if(!Array.isArray(op)||op.length!==4||!['p','r','l','all','cut','bend','line'].includes(op[0])||!Number.isSafeInteger(op[1])||!op.slice(2).every(x=>Number.isFinite(x)&&Math.abs(x)<=10000))throw Error('Operación inválida');
   if(op[0]==='cut'&&(op[2]<=0||op[2]>=1||ns.length>=(imported?10000:120)))throw Error('Inserción inválida');
   operate(ns,op)
  }
  clean[name]=input[name]
 }
 return clean
}
function vectorExport(pieces,publication,mmPerUnit=0){
 const b=box(pieces.flatMap(p=>points(p.nodes)));
 const description=publication?'<desc>'+creditLines(publication).join(' · ')+'</desc>':'';
 const size=mmPerUnit?' width="'+round((b.w+20)*mmPerUnit)+'mm" height="'+round((b.h+20)*mmPerUnit)+'mm"':'';
 return '<svg xmlns="http://www.w3.org/2000/svg"'+size+' viewBox="'+[b.x-10,b.y-10,b.w+20,b.h+20].join(' ')+'"><title>Hilván · Borrador de referencia · No cortar</title>'+description+pieces.map((p,i)=>'<path id="pieza-'+(i+1)+'" fill="none" stroke="#162f3d" stroke-width="0.65" d="'+contour(p.nodes)+'"><title>'+p.name+'</title></path>').join('')+'</svg>'
}
// El cálculo de la mesa sigue en mm. Convertir al escribir conserva la precisión
// del DXF en mm incluso en lectores que ignoran la unidad de la cabecera.
function dxfFormat(unit){
 if(unit!=='mm'&&unit!=='cm'&&unit!=='unitless')throw Error('Unidad DXF desconocida.');
 const cm=unit==='cm';
 return {
  header:[0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1009',9,'$INSUNITS',70,unit==='unitless'?0:cm?5:4,0,'ENDSEC'],
  coord:cm?v=>+(round(v)/10).toFixed(5):round
 }
}
const teeLayers=['DELANTERO','ESPALDA','MANGA_X2','CANESU','ESPALDA_INF'];
function dxfGuide(pieces,mm,unit='mm'){
 if(!Number.isFinite(mm)||mm<=0)throw Error('Definí la escala antes de exportar.');
 const {header,coord}=dxfFormat(unit);
 const layers=teeLayers;
 const group=[...header,0,'SECTION',2,'TABLES',0,'TABLE',2,'LAYER',70,pieces.length];
 for(const p of pieces)group.push(0,'LAYER',2,layers[pieceNames.indexOf(p.name)],70,0,62,7,6,'CONTINUOUS');
 group.push(0,'ENDTAB',0,'ENDSEC',0,'SECTION',2,'ENTITIES');
 const b=box(pieces.flatMap(p=>points(p.nodes)));
 for(const p of pieces){
  const layer=layers[pieceNames.indexOf(p.name)];
  group.push(0,'POLYLINE',8,layer,66,1,10,0,20,0,30,0,70,1);
  for(const v of points(p.nodes))group.push(0,'VERTEX',8,layer,10,coord((v[0]-b.x)*mm),20,coord((b.y+b.h-v[1])*mm),30,0,70,0);
  group.push(0,'SEQEND',8,layer)
 }
 group.push(0,'ENDSEC',0,'EOF');return group.join('\r\n')+'\r\n'
}
// Los subtramos conservan la identidad del borde original al insertar un punto.
function seams(scene){
 const edge=(name,...ids)=>{
  const ns=scene.find(p=>p.name===name).nodes;
  const parts=ns.flatMap((node,i)=>ids.includes(node.edge)?[i]:[]);
  return {name,len:parts.reduce((a,i)=>a+lengthOf(ns,i),0),
   path:parts.map(i=>'M '+ns[i].p.join(' ')+' '+segment(ns,i)).join(' ')};
 };
 const split=scene.some(s=>s.name==='Canesú'),f='Delantero',b=split?'Canesú':'Espalda',low=split?'Espalda inferior':b;
 const pairs=[
  ['Hombro derecho',edge(f,1),edge(b,1)],
  ['Hombro izquierdo',edge(f,7),edge(b,split?5:7)],
  ['Costado derecho',edge(f,3),edge(low,split?1:3)],
  ['Costado izquierdo',edge(f,5),edge(low,split?3:5)]
 ];
 if(split)pairs.unshift(['Unión de canesú',edge(b,3),edge(low,0)]);
 for(const side of [0,1]){
  const front=edge(f,side?6:2),back=edge(b,side?(split?4:6):2);
  pairs.push(['Copa y sisas · '+(side?'izq.':'der.'),edge('Manga × 2',0,1),
   {name:'Sisas',path:front.path+' '+back.path,len:front.len+back.len}]);
 }
 return pairs;
}

/* Una base no incluye fotografías ni la lectura del trabajo anterior. */
function nativeBase(d,label){
 if(!d||!['HilvanBase1','Hilvan3','Hilvan4'].includes(d.format)||d.legacy!==false)throw Error('Elegí bases o ediciones de Hilván con trazado actual.');
 const name=String(d.format==='HilvanBase1'?d.name||'':label||'').replace(/\.json$/i,'').trim();
 if(!name||name.length>48||/[\x00-\x1f]/.test(name))throw Error('Usá nombres de 1 a 48 caracteres.');
 const p=check({...d.params,view:'ambas'});
 if(fields.some(k=>p[k]==null))throw Error('Faltan índices de forma.');
 if(!validScale(d.mm))throw Error('Escala inválida.');
 const ops=checkedOps(d.ops);
 return {name,...Object.fromEntries(fields.map(k=>[k,p[k]])),ops,mm:d.mm}
}
function validScale(v){return Number.isFinite(v)&&(v===0||(v>=.0001&&v<=1000))}
function baseFile(name,p,ops,mm){
 return {format:'HilvanBase1',legacy:false,name,params:Object.fromEntries(fields.map(k=>[k,p[k]])),ops,mm}
}
function nativeList(list){
 if(!Array.isArray(list)||!list.length||list.length>30)throw Error('Elegí entre 1 y 30 bases.');
 const bases=list.map(({data,label})=>nativeBase(data,label));
 if(new Set(bases.map(b=>b.name.toLowerCase())).size!==bases.length)throw Error('Hay nombres de base repetidos.');
 return bases
}
