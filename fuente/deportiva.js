// Borradores propios en mm. Cada recorte conserva los puntos del borde con el que se une.
function sportLegs({length,rise,hip,hem,panel=0,waist=100,phone=false,lining=false}){
 const backWidth=18;
 const lower=length-rise;
 const ankle=Math.min(panel,hem*.32);
 const side=panel?(ankle-panel)/2:(hip-hem)*.48;
 const leg=[[panel?-8:16,0],[panel?-3:6,rise*.24],[0,rise*.55],[0,rise],
  [side*.4,rise+lower*.4],[side*.72,rise+lower*.68],[side,length]]
  .map(([x,y])=>[x+panel/2,y]);
 const parts=[false,true].map(back=>{
  const w=hip+(back?backWidth:-backWidth);
  const extension=back?77:43;
  const crotch=w+extension;
  // Repartir el ruedo según la diferencia de tiro mantiene idénticas las dos entrepiernas.
  const end=leg.at(-1)[0]+hem-ankle+(back?backWidth:-backWidth)+extension-60;
  const curve=patternPart('',`M ${leg[0][0]} 0 Q ${w*.53} 7 ${w-8} ${back?-28:11}
   C ${w+4} ${rise*.55} ${w-18} ${rise-6} ${crotch} ${rise}
   Q ${end+(crotch-end)*.37} ${rise+lower*.37} ${end} ${length}`);
  const name=lining?(back?'Calza trasera':'Calza delantera'):(back?'Trasero':'Delantero');
  return {label:name+' x2',vertices:[...curve.vertices,...leg.slice(1).reverse()]}
 });
 if(panel){
  // El bolsillo toma un tramo del panel, incluso cuando el costado cambia de dirección.
  const strip=(label,curve)=>({label,vertices:curve.concat(curve.map(([x,y])=>[-x,y]).reverse())});
  parts.push(strip('Panel lateral x2',leg));
  if(phone)parts.push(strip('Bolsillo celular x2',leg.slice(1,4)))
 }
 if(!lining)parts.push(band('Pretina',Math.round(hip*3.6),waist));
 return parts
}
function zipPockets(){
 return [patternPart('Fondo bolsillo x4','M 0 0 Q 70 -14 150 0 L 158 168 Q 146 225 52 223 Q 0 216 0 178'),
  band('Vista cierre x4',165,32)]
}
function sportBra(crossed){
 const result=[];
 for(const back of [false,true]){
  const neckline=crossed?
   (back?'M 0 142 Q 89 144 135 116 L 154 118':'M 0 100 Q 74 100 119 48 L 139 53'):
   (back?'M 0 52 Q 58 55 85 0 L 126 10':'M 0 118 Q 73 119 85 0 L 126 10');
  const top=patternPart('',neckline+' Q 139 144 147 169').vertices;
  const seam=patternPart('',back?'M 147 169 Q 112 212 124 316':'M 147 169 C 104 217 142 245 124 316').vertices;
  const half=[...top.slice(0,-1),...seam,[0,316]];
  result.push({label:back?'Espalda':'Delantero',vertices:half.concat(half.slice(1,-1).reverse().map(([x,y])=>[-x,y]))});
  const outer=patternPart('','M 147 169 Q 173 195 202 192 Q 184 260 184 316').vertices;
  result.push({label:back?'Costado espalda x2':'Costado frente x2',vertices:outer.concat(seam.slice(1).reverse())})
 }
 if(crossed)result.push(band('Bretel cruzado x2',412,42));
 result.push(band('Bajo busto',676,82));return result
}
function sportTank(){
 return [
  symmetric('Delantero','M 0 157 Q 85 155 99 0 L 147 15 C 132 109 146 240 237 251 Q 189 425 254 637 Q 169 662 0 662'),
  symmetric('Espalda nadadora','M 0 49 Q 75 55 99 0 L 147 15 C 15 148 101 246 237 251 Q 189 425 254 637 Q 169 662 0 662'),
  band('Vivo sisa x2',645,34),band('Vivo escote',468,34)]
}
function raglanTee(){
 const seam='C 136 83 207 191 268 219';
 const parts=[false,true].map(back=>symmetric(back?'Espalda':'Delantero',
  `M 0 ${back?24:92} Q 81 ${back?24:92} 90 0 ${seam} Q 250 481 278 684 Q 176 702 0 702`));
 const half=patternPart('','M 90 0 '+seam).vertices.map(([x,y])=>[x-49,y]);
 half.push([175,356]);
 parts.push({label:'Manga raglán x2',vertices:half.concat(half.slice().reverse().map(([x,y])=>[-x,y]))});
 parts.push(band('Tira cuello',532,40));return parts
}
function sportShell(hood){
 const parts=draftTop({width:604,shoulder:237,arm:264,sleeve:628,cuff:106,front:!hood,hood,depth:82,length:724});
 if(hood)parts.push(band('Vista abertura x2',285,44),
  symmetric('Bolsillo canguro','M 0 0 L 114 0 Q 135 99 214 136 L 214 212 L 0 212'));
 else parts.push(band('Cuello alto',484,166),band('Tapacierre',742,58),...zipPockets());
 return parts
}
// Borrador sin talle. Cada borde compartido se genera una sola vez.
const trackName='Campera raglán con paneles';
function trackJacket(t={}){
 const factor=k=>1+(t[k]||0)/100;
 const width=302*factor('chest'),hem=296*factor('flare'),height=630*factor('bodyLength');
 const curve=path=>patternPart('',path).vertices;
 const front=curve('M 0 76 Q 76 76 90 0'),back=curve('M 0 24 Q 76 24 90 0');
 const seam=curve('M 90 0 C 138 66 '+(width-54)+' 207 '+width+' 252');
 const join=(a,b)=>a.concat(b.slice(1));
 const outside=curve('M '+width+' 252 Q '+width+' 435 '+hem+' '+height);
 const [sx,sy]=seam[5];
 const panel=84*factor('panel'),mid=width-panel;
 const inset=curve('M '+sx+' '+sy+' C '+(sx-85)+' 256 '+(mid+20)+' 311 '+mid+' 378 C '+(mid-26)+' 460 '+(hem-panel-20)+' '+(height-90)+' '+(hem-panel)+' '+height);
 const side=join(seam.slice(5),outside);
 const half=join(join(back,seam),outside);
 const mirror=points=>points.slice().reverse().map(([x,y])=>[-x,y]);
 const sleeve=seam.map(([x,y])=>[x-54,y]);
 sleeve.push([110,728*factor('arm')]);
 const collar=2*(pathLength(front)+pathLength(back)+72);
 return [
  {label:'Delantero x2',vertices:[...join(join(front,seam.slice(0,6)),inset),[0,height]]},
  {label:'Espalda',vertices:half.concat(mirror(half.slice(1)))},
  {label:'Panel lateral delantero x2',vertices:side.concat(inset.slice(1).reverse())},
  {label:'Manga raglán x2',vertices:sleeve.concat(mirror(sleeve))},
  band('Cuello alto',collar,156*factor('collar')),
  band('Banda de cintura',4*hem*.9,104),band('Puño x2',196,114),
  band('Tapacierre',height-76+52+78*factor('collar'),48)
 ]
}
function sportsPresets(){
 const legs=sportLegs;
 return [
  ['Short doble con calza',()=>[
   ...legs({length:354,rise:267,hip:289,hem:314,waist:105}),
   ...legs({length:425,rise:241,hip:231,hem:202,lining:true}),...zipPockets()],
   'Dos capas · Calza interna visible · Bolsillos con cierre · Cordón'],
  ['Short con panel lateral',()=>[...legs({length:365,rise:254,hip:268,hem:288,panel:68}),band('Vivo de ruedo x2',576,32)],
   'Running · Franja de contraste y vivo en el ruedo'],
  ['Bermuda de entrenamiento',()=>[...legs({length:508,rise:279,hip:292,hem:262}),...zipPockets()],
   'Pierna recta · Pretina elástica · Bolsillos con cierre'],
  ['Bermuda de básquet',()=>legs({length:606,rise:315,hip:321,hem:323,panel:92,waist:110}),
   'Holgada hasta la rodilla · Franja lateral ancha'],
  ['Calza ciclista con bolsillo',()=>legs({length:474,rise:244,hip:224,hem:173,panel:96,waist:188,phone:true}),
   'Biker · Cintura alta · Bolsillo para celular en cada lateral'],
  ['Calza larga con recortes',()=>legs({length:919,rise:249,hip:223,hem:106,panel:89,waist:184,phone:true}),
   'Hasta el tobillo · Cintura alta y bolsillo lateral'],
  ['Calza capri',()=>legs({length:689,rise:244,hip:220,hem:143,waist:174}),
   'Pescadora · Bajo la rodilla · Pretina ancha para doblar'],
  ['Jogger con franja',()=>[...legs({length:948,rise:304,hip:295,hem:145,panel:55}),band('Puño tobillo x2',244,118),...zipPockets()],
   'Pierna angosta · Panel lateral · Puño y bolsillos con cierre'],
  ['Pantalón deportivo recto',()=>[...legs({length:1038,rise:296,hip:289,hem:226}),...zipPockets()],
   'Pierna suelta sin puño · Bolsillos con cierre'],
  ['Top con recortes',()=>sportBra(false),'Costados anatómicos en frente y espalda · Banda bajo busto'],
  ['Top de espalda cruzada',()=>sportBra(true),'Breteles cruzados · Recortes de contraste y banda bajo busto'],
  ['Musculosa nadadora',sportTank,'Espalda cavada · Sisas con vivo · Ruedo curvo'],
  ['Remera raglán deportiva',raglanTee,'Manga corta desde el escote · Ruedo curvo'],
  ['Remera térmica de manga larga',()=>[...draftTop({width:468,arm:211,shoulder:193,waist:40,sleeve:558,cuff:87,length:666,neck:78,depth:65}),band('Puño x2',153,123)],
   'Silueta entallada · Cuello redondo y puños'],
  ['Buzo rompeviento',()=>sportShell(true),'Medio cierre · Capucha y bolsillo canguro'],
  ['Campera de entrenamiento',()=>sportShell(false),'Cuello alto · Cierre entero con tapacierre y bolsillos'],
  [trackName,trackJacket,'Cuello alto · Cierre entero · Manga raglán · Panel lateral curvo · Banda de cintura y puños']
 ].map(row=>['Deportiva',...row])
}

// Propuestas de entrenamiento en mm. Se reconstruyen desde sportLegs sin
// modificar los trazados que identifican las ediciones anteriores.
function trainingLegs(spec,t,lining=false){
 const factor=key=>1+(t[key]||0)/100;
 const {hip,panel=0,knee=0}=spec;
 const length=spec.length*factor('legLength'),rise=spec.rise*factor('rise');
 const hem=spec.hem*factor('legWidth'),waist=spec.waist*factor('bandHeight');
 const parts=sportLegs({length,rise,hip,hem,panel,waist,lining});
 const front=parts[0].vertices,back=parts[1].vertices;
 const outside=v=>[v[0],...v.slice(25).reverse()];
 const ankle=Math.min(panel,hem*.32);
 // Repartir la boca entre los dos paños y la franja. El mismo desplazamiento
 // en ambas entrepiernas mantiene el recorrido sin alterar el ancho de cadera.
 for(const v of [front,back]){
  for(let i=1;i<=16;i++){
   const [x,y]=v[i];
   v[i][0]+=(x-v[0][0])*(factor('waist')-1)*clamp(1-y/(rise*.72),0,1);
   if(i>8)v[i][0]+=(v===front?14:-14)*(i-8)/8
  }
  for(let i=17;i<=24;i++){
   const h=(v[i][1]-rise)/(length-rise);
   v[i][0]+=(v===front?14:-14)+ankle*h/2-knee*4*h*(1-h)
  }
 }
 if(lining)return parts;
 parts.at(-1).vertices.forEach(v=>{v[0]*=factor('waist')});
 const side=outside(front);
 if(spec.yoke){
  // Del primer giro de cadera al centro trasero. El canesú y el paño
  // inferior comparten los ocho tramos de la misma curva.
  const [x,y]=back[30],[u,v]=back[10];
  const cut=patternPart('',`M ${x} ${y} Q ${hip*.56} ${rise*.49} ${u} ${v}`).vertices;
  parts.push({label:'Canesú trasero x2',vertices:back.slice(0,10).concat(cut.slice().reverse())});
  parts[1].vertices=back.slice(10,30).concat(cut.slice(0,-1))
 }
 if(spec.vent){
  // Las dos curvas dejan la abertura sin quitar recorrido al costado cosido.
  const edges=[];
  for(const v of [front,back]){
   const [x,y]=v[25],[u,h]=v[27];
   const arc=patternPart('',`M ${x+spec.vent} ${y} Q ${x} ${y} ${u} ${h}`).vertices;
   v.splice(25,3,...arc);
   edges.push(pathLength(v.slice(24,34)))
  }
  parts.push(band('Vivo de ruedo x2',edges[0]+edges[1],32))
 }
 if(spec.pouch){
  const edge=side.slice(1,4);
  const vertices=edge.concat(edge.map(([x,y])=>[-x,y]).reverse());
  if(spec.pouch==='zip'){
   parts.push({label:'Fondo bolsillo x2',vertices},
    band('Vista cierre x2',pathLength(edge),32))
  }else parts.push({label:'Bolsillo lateral x2',vertices})
 }
 if(spec.inner)parts.push(...trainingLegs(spec.inner,t,true));
 if(spec.zip)parts.push(...zipPockets());
 if(spec.cargo)parts.push(pocket(162,185),patternPart('Tapa de bolsillo x2','M 0 0 L 162 0 L 162 58 L 81 76 L 0 58'));
 if(spec.keys)parts.push(band('Bolsillo de llaves',110,waist/2));
 if(spec.cuff)parts.push(band('Puño de tobillo x2',hem*1.76,spec.cuff));
 if(spec.grip)parts.push(band('Banda de pierna x2',hem*1.9,76));
 if(spec.buttons||spec.slit){
  const edge=spec.buttons?side:side.slice(-2);
  const label=spec.buttons?'Vista botonera x4':'Vista botamanga x4';
  parts.push({label,vertices:edge.concat(edge.slice().reverse().map(([x,y])=>[x+44,y]))})
 }
 return parts
}
function trainingBottoms(){
 const controls={legLength:'Largo',waist:'Cintura',rise:'Tiro',legWidth:'Ancho de pierna',bandHeight:'Alto de pretina'};
 const rows=[
  ['Calza con bolsillo de cierre','Pierna larga · Panel lateral con cierre y canesú curvo',
   {length:915,rise:251,hip:227,hem:111,waist:164,panel:99,pouch:'zip',yoke:true}],
  ['Calza ciclista de cintura alta','Biker · Bolsillo para celular y banda de pierna',
   {length:481,rise:242,hip:226,hem:182,waist:190,panel:97,pouch:'open',grip:true}],
  ['Calza pescadora con canesú','Bajo la rodilla · Recorte curvo y bolsillo de llaves',
   {length:630,rise:243,hip:223,hem:151,waist:160,yoke:true,keys:true}],
  ['Calza capri con panel','Media pantorrilla · Franja y bolsillo para celular',
   {length:704,rise:246,hip:224,hem:142,waist:166,panel:102,pouch:'open'}],
  ['Calza oxford de yoga','Rodilla entallada · Botamanga con vuelo y canesú',
   {length:968,rise:248,hip:225,hem:245,waist:174,knee:84,yoke:true}],
  ['Calza térmica de tobillo','Pierna angosta · Vista para cierre en la botamanga',
   {length:943,rise:262,hip:241,hem:117,waist:94,slit:true}],
  ['Calza corta de vóley','Muslo alto · Recorte trasero y banda ancha de pierna',
   {length:343,rise:229,hip:222,hem:203,waist:132,yoke:true,grip:true}],
  ['Short doble con abertura','Calza interna · Ruedo curvo con vivo y bolsillos con cierre',
   {length:378,rise:259,hip:283,hem:302,waist:96,vent:76,zip:true,
    inner:{length:445,rise:246,hip:228,hem:196}}],
  ['Short de atletismo curvo','Abertura alta · Vivo de ruedo y bolsillo de llaves',
   {length:340,rise:245,hip:271,hem:293,waist:84,vent:93,keys:true}],
  ['Short con calza oculta','Panel lateral · Capa interna más corta',
   {length:429,rise:268,hip:288,hem:297,waist:100,panel:56,
    inner:{length:374,rise:244,hip:235,hem:204}}],
  ['Short de compresión','Cintura alta · Panel para celular y canesú trasero',
   {length:372,rise:234,hip:224,hem:196,waist:180,panel:98,pouch:'open',yoke:true}],
  ['Short cargo de trekking','Pierna amplia · Bolsillos aplicados con tapa y canesú',
   {length:494,rise:289,hip:298,hem:274,waist:108,yoke:true,cargo:true}],
  ['Short de tenis con cierre','Boca recta · Bolsillos con cierre y recorte trasero',
   {length:410,rise:268,hip:283,hem:279,waist:92,zip:true,yoke:true}],
  ['Pantalón ancho con botonera','Botones laterales · Vistas enteras y bolsillos con cierre',
   {length:1032,rise:301,hip:296,hem:296,waist:106,buttons:true,zip:true}],
  ['Pantalón de fútbol con cierre','Panel en contraste · Cierre de botamanga y bolsillos',
   {length:1004,rise:292,hip:279,hem:141,waist:96,panel:63,slit:true,zip:true}],
  ['Jogger cargo con canesú','Puño alto · Bolsillos con tapa y recorte trasero',
   {length:931,rise:304,hip:295,hem:157,waist:116,yoke:true,cargo:true,cuff:142}],
  ['Jogger capri deportivo','Media pierna · Puños y bolsillos con cierre',
   {length:682,rise:281,hip:279,hem:181,waist:105,zip:true,cuff:96}],
  ['Pantalón palazzo con franja','Pierna con vuelo · Panel lateral y canesú',
   {length:1018,rise:297,hip:285,hem:352,waist:152,panel:72,yoke:true}],
  ['Jogger de entrada en calor','Pierna holgada · Puños · Bolsillos con cierre',
   {length:961,rise:309,hip:305,hem:174,waist:112,zip:true,cuff:118}],
  ['Short de running con calza','Abertura de costado · Calza interior · Bolsillo de llaves',
   {length:358,rise:253,hip:277,hem:291,waist:104,vent:68,keys:true,inner:{length:423,rise:239,hip:230,hem:197}}],
  ['Calza de trail con cierre','Panel lateral · Bolsillo con cierre · Pretina alta',
   {length:885,rise:263,hip:238,hem:119,waist:176,panel:103,pouch:'zip'}]
 ];
 return rows.map(([name,detail,spec])=>({name,detail,controls,create:(t={})=>trainingLegs(spec,t)}))
}
