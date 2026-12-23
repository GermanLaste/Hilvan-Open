// Trazados sin talle en mm. Los vivos siguen los recorridos sin descontar
// elasticidad. En los breteles se propone ancho doble para doblar.
function activeTank(o,t={}){
 const f=k=>1+(t[k]||0)/100;
 const w=o.width/2*f(o.top?'bust':'chest'),h=o.height*f(o.top?'topHeight':'bodyLength');
 const hem=o.hem/2*f(o.top?'bust':'flare'),arm=o.arm;
 const width=o.strap?o.strap/2:o.shoulder,drop=o.strap?0:13;
 const binding=32*f('binding'),necks=[],holes=[];
 const parts=[false,true].map(back=>{
  const n=back&&o.anchor?o.anchor:o.neck;
  const depth=back?o.back:o.depth*f('depth');
  const inner=o.square?n:!back&&o.v?n*.5:n*.85;
  const hollow=back&&o.racer;
  const path=`M 0 ${depth} Q ${inner} ${!back&&o.v?depth*.5:depth} ${n} 0
    L ${n+width} ${drop}
    C ${hollow?24:n+width-6} ${arm*.42} ${hollow?48:w-74} ${arm*.93} ${w} ${arm}
    Q ${(w+hem)/2-o.inset} ${(h+arm)/2} ${hem} ${h-o.tail}
    Q ${hem*.62} ${h} 0 ${h}`;
  const p=symmetric(back?(hollow?'Espalda nadadora':'Espalda'):'Delantero',path);
  necks.push(2*pathLength(p.vertices.slice(0,9)));
  holes.push(pathLength(p.vertices.slice(9,18)));
  return p
 });
 if(o.strap){
  parts.push(band(o.anchor?'Bretel cruzado x2':'Bretel recto x2',o.length*f('strap'),o.strap),
   band('Vivo escote frente',necks[0],binding),band('Vivo escote espalda',necks[1],binding))
 }else parts.push(band(o.v?'Vivo escote en V':'Vivo cuello redondo',necks[0]+necks[1],binding));
 parts.push(band('Vivo sisa x2',holes[0]+holes[1],binding));
 if(o.top)parts.push(band('Bajo busto',4*hem,o.band*f('elastic')));
 return parts
}
// El gajo recorre la curva de la coronilla. En la base de la capucha,
// los dos laterales más el ancho del gajo completan el escote.
function activeHood(neck,h){
 const center=86,base=(neck-center)/2;
 const crown=patternPart('Lateral capucha x2',`M 0 0
  C -15 ${-h*.55} 26 ${-h} ${base*.53} ${-h}
  Q ${base+18} ${-h} ${base+26} ${-h*.85}
  Q ${base-15} ${-h*.36} ${base} 0`);
 return [crown,band('Gajo central capucha',pathLength(crown.vertices.slice(0,17)),center)]
}
function activeShell(o,t={}){
 const f=k=>1+(t[k]||0)/100;
 const w=o.width*f('chest'),h=o.height*f('bodyLength'),hem=o.hem*f('flare');
 const arc=path=>patternPart('',path).vertices;
 const mirror=vs=>vs.slice().reverse().map(([x,y])=>[-x,y]);
 const front=arc('M 0 76 Q 76 76 90 0'),back=arc('M 0 24 Q 76 24 90 0');
 const neck=2*(pathLength(front)+pathLength(back)+72);
 const parts=[];
 if(o.panel){
  // Mismos cuatro contornos de la campera con paneles. Cambian las
  // terminaciones y el desarrollo de la capucha.
  parts.push(...trackJacket(t).slice(0,4))
  parts[2].label='Panel lateral del x2'
 }else{
  const seam=arc(`M 90 0 C 135 74 ${w-60} ${o.armhole-48} ${w} ${o.armhole}`);
  const side=arc(`M ${w} ${o.armhole} Q ${(w+hem)/2-o.inset} ${(h+o.armhole)/2} ${hem} ${h}`);
  for(const [i,n] of [front,back].entries()){
   const split=o.zip&&!i;
   const half=[...n,...seam.slice(1),...side.slice(1),[0,h]];
   parts.push({label:i?'Espalda':split?'Delantero x2':'Delantero',
    vertices:split?half:half.concat(mirror(half.slice(1,-1)))})
  }
  const sleeve=seam.map(([x,y])=>[x-54,y]);
  sleeve.push([o.cuff,o.arm*f('arm')]);
  parts.push({label:'Manga raglán x2',vertices:sleeve.concat(mirror(sleeve))})
 }
 const collar=o.hood?0:o.collar*f('collar');
 const waistHeight=o.low?52*f('bandHeight'):52;
 if(o.hood)parts.push(...activeHood(neck,352*f('hood')));
 else parts.push(band(o.low?'Cuello bajo':'Cuello alto',neck,2*collar));
 parts.push(band('Puño elástico x2',2*o.cuff,o.low?98*f('cuffHeight'):98));
 if(o.band)parts.push(band('Banda de cintura',4*hem,2*waistHeight));
 if(o.zip)parts.push(band('Tapacierre',h-76+collar+(o.band?waistHeight:0),46));
 if(o.sidePocket){
  // Las dos caras de cada bolsa copian cuatro tramos del costado, entre
  // las marcas 19 y 23. El fondo queda por encima de la banda del cuerpo.
  const mouth=parts[0].vertices.slice(19,24),[x,y]=mouth[0],[u,v]=mouth.at(-1);
  const depth=o.sidePocket*f('pocketDepth'),bottom=v+(h-v)*.6;
  const bag=arc(`M ${u} ${v} Q ${u-depth*.1} ${bottom} ${u-depth*.68} ${bottom}
   Q ${u-depth} ${bottom} ${u-depth} ${v-30} L ${x-depth} ${y+32} Q ${x-depth} ${y} ${x} ${y}`);
  parts.push({label:'Bolsillo lateral x4',vertices:mouth.concat(bag.slice(1,-1))})
 }
 if(o.panel)parts.push(...zipPockets());
 if(!o.zip&&o.hood)parts.push(symmetric('Bolsillo canguro','M 0 0 L 109 0 Q 133 96 200 124 L 200 196 L 0 196'));
 if(!o.zip&&!o.hood)parts.push(band('Vista de cierre x2',216+collar,48));
 return parts
}
function trainingTorsos(){
 const body={bodyLength:'Largo del cuerpo',chest:'Amplitud',flare:'Ancho de ruedo'};
 const tank=(name,detail,o)=>{
  const controls=o.top?{bust:'Contorno de busto',topHeight:'Alto del top',elastic:'Alto de banda',
   ...o.strap?{strap:'Largo de bretel'}:{depth:'Profundidad de escote'}}:{...body,binding:'Ancho del vivo'};
  return {name,detail,controls,create:t=>activeTank({tail:0,...o},t)}
 };
 const shell=(name,detail,o)=>{
  const controls={...body,arm:'Largo de manga',...o.hood?{hood:'Alto de capucha'}:{collar:'Alto de cuello'}};
  if(o.panel)controls.panel='Ancho de panel';
  if(o.low)Object.assign(controls,{cuffHeight:'Alto de puños',bandHeight:'Alto de banda'});
  if(o.sidePocket)controls.pocketDepth='Profundidad del bolsillo';
  return {name,detail,controls,create:t=>activeShell(o,t)}
 };
 return [
  tank('Top al cuello nadador','Escote cerrado · Espalda cavada · Banda ancha',
   {top:true,width:388,height:305,hem:342,neck:68,depth:48,back:40,shoulder:51,arm:188,inset:12,racer:true,band:108}),
  tank('Top largo en V','Escote en V · Hombro ancho · Banda angosta',
   {top:true,width:402,height:391,hem:358,neck:91,depth:144,back:64,shoulder:54,arm:199,inset:27,v:true,band:60}),
  tank('Top de breteles finos','Breteles cruzados · Espalda baja · Vivos separados',
   {top:true,width:378,height:230,hem:340,neck:104,depth:63,back:86,arm:103,inset:11,strap:28,length:406,anchor:73,band:86}),
  tank('Top de escote cuadrado','Breteles rectos anchos · Vivos separados · Banda alta',
   {top:true,width:402,height:247,hem:352,neck:101,depth:29,back:39,arm:98,inset:16,strap:64,length:300,square:true,band:112}),
  tank('Musculosa de sisa baja','Entrenamiento · Sisa profunda · Cuerpo amplio',
   {width:558,height:732,hem:546,neck:108,depth:153,back:56,shoulder:71,arm:306,inset:10}),
  tank('Musculosa en V','Cintura entallada · Escote en V · Ruedo redondeado',
   {width:454,height:625,hem:490,neck:91,depth:167,back:52,shoulder:58,arm:229,inset:66,v:true,tail:35}),
  tank('Musculosa corta boxy','A la cintura · Hombro ancho · Escote cerrado',
   {width:540,height:455,hem:546,neck:90,depth:76,back:26,shoulder:121,arm:218,inset:6}),
  tank('Musculosa evasé nadadora','Espalda cavada · Ruedo con vuelo y cola curva',
   {width:438,height:680,hem:597,neck:96,depth:149,back:60,shoulder:35,arm:235,inset:31,racer:true,tail:59}),
  shell('Buzo raglán de medio cierre','Cuello alto doblado · Vista de abertura · Puños para elástico',
   {width:287,height:686,hem:279,armhole:244,inset:16,cuff:105,arm:738,collar:91}),
  shell('Buzo canguro corto','Manga raglán · Capucha de tres piezas · Banda de cintura',
   {width:311,height:512,hem:304,armhole:256,inset:0,cuff:114,arm:707,hood:true,band:true}),
  shell('Campera raglán entallada','Cuello alto · Cierre entero · Ruedo liso',
   {width:247,height:608,hem:248,armhole:216,inset:56,cuff:92,arm:702,collar:72,zip:true}),
  shell('Campera raglán con capucha','Gajo central · Recortes laterales · Bolsillos con cierre · Puños para elástico',
   {height:630,hem:296,cuff:110,hood:true,zip:true,panel:true,band:true}),
  shell('Buzo canguro de entrenamiento','Capucha de tres piezas · Puños y banda inferior · Bolsillo canguro',
   {width:303,height:674,hem:291,armhole:254,inset:13,cuff:105,arm:740,hood:true,band:true}),
  shell('Buzo canguro amplio de básquet','Corte amplio · Capucha · Bolsillo canguro · Ruedo recto',
   {width:347,height:719,hem:338,armhole:291,inset:0,cuff:118,arm:782,hood:true}),
  shell('Campera de running de media estación','Manga raglán · Capucha de tres piezas · Cierre entero',
   {width:262,height:654,hem:266,armhole:228,inset:32,cuff:96,arm:723,hood:true,zip:true}),
  tank('Musculosa de básquet','Sisa amplia · Escote en V · Espalda recta',
   {width:589,height:794,hem:596,neck:112,depth:143,back:40,shoulder:86,arm:293,inset:4,v:true}),
  tank('Top de entrenamiento largo','Espalda nadadora · Banda bajo busto · Escote redondo',
   {top:true,width:409,height:405,hem:364,neck:80,depth:92,back:58,shoulder:64,arm:188,inset:23,racer:true,band:92}),
  shell('Campera raglán de cuello bajo','Cuello bajo tipo bomber · Cierre entero · Puños y banda de cintura · Bolsillos laterales en la costura',
   {width:282,height:634,hem:264,armhole:242,inset:12,cuff:102,arm:735,collar:34,low:true,zip:true,band:true,sidePocket:155})
 ]
}
