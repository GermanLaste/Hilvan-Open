// Bases geométricas propias. Las coordenadas en mm son ilustrativas, sin talle ni márgenes validados.
function patternPart(label,path){
 const curveNodes=outline({name:label,path,x:0,y:0}).nodes;
 const vertices=curveNodes.flatMap((_,i)=>poly(curveNodes,i,8));
 if(dist(vertices[0],vertices.at(-1))===0)vertices.pop();
 return {label,vertices}
}
function band(label,width,height){
 return patternPart(label,`M 0 0 L ${width} 0 L ${width} ${height} L 0 ${height}`)
}
function symmetric(label,path){
 const half=patternPart(label,path).vertices;
 const other=half.slice(1,-1).reverse().map(([x,y])=>[-x,y]);
 return {label,vertices:half.concat(other)}
}
function pocket(width,height){
 return patternPart('Bolsillo x2',`M 0 0 L ${width} 0 L ${width} ${height-25} L ${width/2} ${height} L 0 ${height-25}`)
}
function pathLength(vertices){
 return vertices.slice(1).reduce((length,v,i)=>length+dist(vertices[i],v),0)
}
function sleevePanel(length,cap,cuff,armholes){
 // Igualar el recorrido total de la copa al de las dos sisas del borrador.
 const crown=edge=>patternPart('Copa',`M ${-edge} ${cap} C ${-edge*.56} ${cap} ${-edge*.58} 0 0 0
  C ${edge*.51} 0 ${edge*.62} ${cap} ${edge} ${cap}`).vertices;
 let low=0,high=armholes/2;
 for(let i=0;i<20;i++){
  const mid=(low+high)/2;
  if(pathLength(crown(mid))<armholes)low=mid;
  else high=mid
 }
 const end=cuff||high-20;
 return {label:'Manga x2',vertices:[...crown(high),[end,length],[-end,length]]}
}
function draftTop({width=520,length=685,shoulder=220,sleeve=215,arm=235,neck=88,depth=87,
 waist=0,flare=0,cuff=0,front=false,v=false,collar=false,hood=false,knit=false,hemCurve=0}={}){
 const half=width/2;
 const hemWidth=half+flare;
 const drop=shoulder>260?62:40;
 const body=[];
 let armholes=0;
 for(const back of [false,true]){
  const split=front&&!back;
  const low=back?22:depth;
  const neckline=v&&!back?`L ${neck} 0`:`Q ${neck-8} ${low} ${neck} 0`;
  const waistY=arm+(length-arm)*.43;
  const inset=back?16:32;
  const armhole=`${shoulder} ${drop} C ${shoulder-inset} ${drop+66} ${half-62} ${arm-26} ${half} ${arm}`;
  armholes+=pathLength(patternPart('Sisa','M '+armhole).vertices);
  const side=`L ${armhole}
   Q ${half-waist} ${waistY} ${half-waist*.62} ${waistY+30}
   Q ${half-waist*.25} ${length-85} ${hemWidth} ${length-hemCurve}`;
  const base=`M 0 ${low} ${neckline} ${side} Q ${hemWidth*.65} ${length} 0 ${length}`;
  if(split)body.push(patternPart('Delantero x2',base));
  else body.push(symmetric(back?'Espalda':'Delantero',base))
 }
 if(sleeve){
  const cap=Math.min(arm*.56,sleeve*.67);
  body.push(sleevePanel(sleeve,cap,cuff,armholes))
 }
 if(hood){
  body.push(patternPart('Capucha x2','M 0 345 Q -30 200 5 85 C 20 10 100 -8 185 0 Q 288 8 291 194 Q 270 258 262 311 Q 135 299 0 345'));
 }else if(collar){
  body.push(patternPart('Cuello','M 0 0 Q 224 34 448 0 L 488 90 Q 244 60 -40 90'));
  body.push(patternPart('Pie de cuello','M 0 0 Q 224 24 448 0 L 452 33 Q 224 56 -4 33'))
 }else if(!front){
  body.push(band('Tira cuello',Math.round(3.8*neck+1.35*depth),knit?62:42))
 }
 if(knit){
  body.push(band('Cintura',Math.round(hemWidth*3.6),115));
  if(sleeve)body.push(band('Puño x2',Math.round((cuff||105)*1.65),120))
 }
 return body
}
// Solo para pants y skirt propios. Igualar recorridos sobre los vértices
// que llegan al DXF. El delantero fija el largo y el trasero conserva cintura,
// tiro y ancho de boca. Los índices no se aplican a retoques manuales.
function trueLowerSeams(kind,front,back){
 const skirt=kind==='skirt';
 const target=(i,j)=>pathLength(j===front.length?front.slice(i).concat([front[0]]):front.slice(i,j+1));
 // Desplazar el ruedo completo, repartiendo la corrección en la curva.
 // En falda se traslada también la cadera y se conserva el vuelo.
 const weight=i=>skirt?clamp((Math.min(i,back.length-i)-8)/8,0,1):
  clamp(Math.min(i-16,33-i)/8,0,1);
 const moved=(i,dx,dy)=>[back[i][0]+weight(i)*dx,back[i][1]+weight(i)*dy];
 let dx=0,dy=0;
 // Derivadas del largo respecto del desplazamiento común del ruedo.
 function residual(start,end){
  let gap=target(start,end),x=0,y=0;
  for(let i=start;i<end;i++){
   const next=(i+1)%back.length;
   const a=moved(i,dx,dy),b=moved(next,dx,dy),len=dist(a,b);
   const rate=(weight(next)-weight(i))/len;
   gap-=len;x+=rate*(b[0]-a[0]);y+=rate*(b[1]-a[1])
  }
  return {gap,x,y}
 }
 for(let n=0;n<10;n++){
  const a=skirt?residual(8,17):residual(16,24);
  const b=skirt?null:residual(25,back.length);
  if(Math.abs(a.gap)<1e-7&&(!b||Math.abs(b.gap)<1e-7))return back.map((_,i)=>moved(i,dx,dy));
  if(skirt)dy+=a.gap/a.y;
  else{
   const det=a.x*b.y-b.x*a.y;
   if(Math.abs(det)<1e-9)break;
   dx+=(a.gap*b.y-b.gap*a.y)/det;
   dy+=(a.x*b.gap-b.x*a.gap)/det
  }
 }
 throw Error('No se pudieron igualar las costuras del trasero.')
}
function pants({length=1020,hip=282,rise=285,leg=196,knee=0,elastic=false,pockets=false}={}){
 const parts=[];
 for(const back of [false,true]){
  const w=hip+(back?14:-14),extension=back?96:53;
  const middle=(w+extension)/2,hem=leg+(back?10:-10);
  const inside=middle-hem/2,outside=middle+hem/2;
  const crotchX=w+extension;
  const kneeY=rise+(length-rise)*.55;
  const baseline=back?-34:14;
  parts.push(patternPart(back?'Trasero x2':'Delantero x2',`M 24 0 Q ${w*.52} 14 ${w-12} ${baseline}
   C ${w+6} ${rise*.58} ${w-28} ${rise-8} ${crotchX} ${rise}
   Q ${outside-knee} ${kneeY} ${outside} ${length} L ${inside} ${length}
   Q ${inside+knee} ${kneeY} 0 ${rise*.62} Q 0 40 24 0`));
 }
 parts[1].balance='pants';
 parts.push(band('Pretina',elastic?hip*3.7:hip*3.35,elastic?100:78));
 if(pockets)parts.push(pocket(160,195));
 return parts
}
function skirt(length,flare,taper=0){
 const parts=[];
 for(const back of [false,true]){
  const waist=back?184:190;
  const hip=back?252:244;
  const bottom=hip+flare-taper;
  parts.push(symmetric(back?'Trasero':'Delantero',`M 0 ${back?9:20} Q 98 16 ${waist} 0
   Q ${hip} 82 ${hip} 190 L ${bottom} ${length-flare*.12} Q ${bottom*.45} ${length} 0 ${length}`))
 }
 parts[1].balance='skirt';
 parts.push(band('Pretina',760,80));return parts
}
function shirt(options){
 return [...draftTop({width:560,length:735,front:true,collar:true,neck:80,sleeve:600,cuff:115,hemCurve:38,...options}),
  band('Cartera',options.length||735,60),pocket(122,145)]
}
function sweatshirt(options){
 return draftTop({width:600,arm:265,shoulder:259,sleeve:575,cuff:117,knit:true,...options})
}
function hoodie(options){
 return [...sweatshirt({hood:true,...options}),symmetric('Bolsillo canguro','M 0 0 L 115 0 Q 120 100 208 144 L 208 220 L 0 220')]
}
function jacket(options){
 return [...draftTop({width:600,length:740,shoulder:238,front:true,sleeve:610,arm:270,cuff:125,...options}),pocket(172,190)]
}
const presets=[
 ['Casual','Remera clásica',()=>draftTop()],
 ['Casual','Remera entallada',()=>draftTop({width:468,waist:45,length:606,shoulder:190,sleeve:165})],
 ['Casual','Musculosa básica',()=>draftTop({sleeve:0,width:460,shoulder:152,neck:105,depth:155})],
 ['Casual','Chomba polo',()=>[...draftTop({collar:true,depth:110}),band('Cartera',170,65)]],
 ['Casual','Camisa manga corta',()=>shirt({sleeve:242,cuff:180})],
 ['Casual','Jean recto',()=>[...pants({leg:205,pockets:true}),band('Pasacinto x5',85,32)]],
 ['Casual','Bermuda',()=>pants({length:535,leg:272,pockets:true})],
 ['Deportiva','Remera técnica',()=>draftTop({width:492,arm:218,shoulder:199,sleeve:185,waist:20,hemCurve:22})],
 ['Deportiva','Top deportivo',()=>[...draftTop({sleeve:0,length:340,arm:184,width:398,waist:33,flare:-32,shoulder:135,neck:95,depth:125}),band('Bajo busto',665,95)]],
 ['Deportiva','Short de running',()=>pants({length:394,hip:264,rise:236,leg:298,elastic:true})],
 ['Deportiva','Calza larga',()=>pants({length:900,hip:210,rise:217,leg:98,knee:26,elastic:true})],
 ['Deportiva','Calza ciclista',()=>pants({length:465,hip:220,rise:225,leg:166,elastic:true})],
 ['Deportiva','Jogger',()=>[...pants({length:975,leg:148,elastic:true,pockets:true}),band('Tobillo x2',224,120)]],
 ['Deportiva','Buzo de entrenamiento',()=>sweatshirt({width:542,length:655,shoulder:220,arm:235})],
 ...sportsPresets(),
 ...[...trainingShirts(),...trainingTorsos(),...trainingBottoms()].map(d=>['Deportiva',d.name,d.create,d.detail,d]),
 ['Elegante','Camisa de vestir',()=>[...shirt({width:537,waist:28,shoulder:215}),band('Puño x2',250,124)]],
 ['Elegante','Pantalón de vestir',()=>[...pants({leg:218,hip:265,rise:272,knee:12}),band('Vista',205,55)]],
 ['Elegante','Chaleco de vestir',()=>draftTop({sleeve:0,front:true,width:486,length:545,waist:30,shoulder:184,depth:258,v:true})],
 ['Elegante','Saco de solapa',()=>[...jacket({width:554,v:true,depth:295,waist:31}),patternPart('Solapa x2','M 0 0 L 85 42 L 62 64 L 105 72 L 0 370')]],
 ['Elegante','Blusa escote en V',()=>draftTop({v:true,depth:174,length:600,flare:40,hemCurve:20,sleeve:382,cuff:152})],
 ['Elegante','Vestido recto',()=>draftTop({length:1030,waist:32,depth:116,width:490,flare:27,shoulder:186,sleeve:0})],
 ['Boxy','Remera boxy',()=>draftTop({width:646,length:601,shoulder:296,arm:276,sleeve:250,neck:96})],
 ['Boxy','Crop top boxy',()=>draftTop({width:575,length:453,shoulder:263,arm:227,sleeve:212})],
 ['Boxy','Buzo boxy',()=>sweatshirt({width:691,length:590,shoulder:312,sleeve:490,arm:290})],
 ['Boxy','Camisa boxy',()=>shirt({width:655,length:590,shoulder:280,arm:265,sleeve:232,cuff:206,hemCurve:0})],
 ['Boxy','Campera corta',()=>jacket({width:645,length:547,shoulder:286,knit:true,collar:true,sleeve:516})],
 ['Oversize','Remera oversize',()=>draftTop({width:702,length:785,arm:302,shoulder:323,sleeve:290,neck:107})],
 ['Oversize','Remera manga larga',()=>draftTop({width:666,length:764,arm:294,shoulder:308,sleeve:569,cuff:126})],
 ['Oversize','Buzo canguro oversize',()=>hoodie({width:724,length:751,shoulder:334,arm:318,sleeve:545})],
 ['Oversize','Camisa amplia',()=>shirt({width:704,length:813,shoulder:309,arm:298,sleeve:543})],
 ['Oversize','Pantalón cargo',()=>[...pants({hip:314,rise:335,leg:278,pockets:true}),band('Tapa x2',178,89),pocket(201,218)]],
 ['Oversize','Bermuda amplia',()=>pants({hip:322,rise:326,length:674,leg:343,elastic:true,pockets:true})],
 ['Abrigo','Buzo con capucha',()=>hoodie({width:610,arm:267})],
 ['Abrigo','Campera con cierre',()=>jacket({knit:true,hood:true,length:693})],
 ['Abrigo','Tapado largo',()=>jacket({collar:true,width:625,length:1120,flare:89})],
 ['Abrigo','Cárdigan',()=>[...jacket({depth:302,v:true,length:789}),band('Vista x2',850,95)]],
 ['Abrigo','Chaleco acolchado',()=>[...jacket({sleeve:0,length:651,shoulder:212}),band('Cuello alto',504,164)]],
 ['Vestidos y faldas','Vestido línea A',()=>draftTop({length:946,width:486,flare:184,shoulder:179,sleeve:156})],
 ['Vestidos y faldas','Vestido largo',()=>draftTop({length:1370,width:452,flare:236,shoulder:153,sleeve:0,depth:164,v:true})],
 ['Vestidos y faldas','Vestido remera',()=>draftTop({length:934,width:572,flare:44,sleeve:219,hemCurve:24})],
 ['Vestidos y faldas','Minifalda',()=>skirt(420,58)],
 ['Vestidos y faldas','Falda tubo',()=>skirt(625,0,36)],
 ['Vestidos y faldas','Falda midi evasé',()=>skirt(809,214)],
 ['Vestidos y faldas','Pollera larga',()=>skirt(984,134)],
 ['Descanso','Remera de pijama',()=>draftTop({width:581,depth:132,length:636,sleeve:182,neck:112})],
 ['Descanso','Pantalón de pijama',()=>pants({length:1010,hip:293,rise:311,leg:246,elastic:true})],
 ['Descanso','Short de pijama',()=>pants({length:362,hip:274,rise:242,leg:312,elastic:true})],
 ['Descanso','Camisón',()=>draftTop({width:540,length:942,neck:124,depth:162,shoulder:180,arm:229,sleeve:0,flare:120})],
 ['Descanso','Bata',()=>[...jacket({length:1080,width:667,depth:348,v:true,cuff:196}),band('Cinto mitad x2',830,110)]],
 ['Accesorios','Delantal',()=>[symmetric('Delantal','M 0 0 L 135 0 Q 158 210 339 259 L 339 859 L 0 859'),pocket(242,198),band('Tira x3',720,56)]],
 ['Accesorios','Gorro de punto',()=>[symmetric('Gajo x4','M 0 0 Q 76 56 76 138 L 76 233 L 0 233'),band('Banda',544,143)]],
 ['Accesorios','Bolso de tela',()=>[band('Cuerpo x2',383,420),band('Manija x2',645,86),band('Base',383,126),pocket(162,193)]]
];
function layoutPreset(create){
 const parts=create();
 let x=0,y=0,rowHeight=0;
 return parts.map(({label,vertices},i)=>{
  const bounds=box(vertices);
  if(x&&x+bounds.w>1940){
   x=0;y+=rowHeight+48;rowHeight=0
  }
  const nodes=vertices.map(([px,py],edge)=>({edge,p:[px-bounds.x+x,py-bounds.y+y]}));
  x+=bounds.w+45;
  rowHeight=Math.max(rowHeight,bounds.h);
  return {label,group:i+1,closed:true,layer:'1',nodes}
 })
}

const catalogEntries=presets.map(([style,name,create,detail,design])=>{
 const raw=create(),balance=raw[1]?.balance;
 const entry={style,name,detail,design,parts:layoutPreset(()=>raw)};
 if(!balance)return entry;
 const vertices=trueLowerSeams(balance,raw[0].vertices,raw[1].vertices);
 const parts=layoutPreset(()=>[raw[0],{...raw[1],vertices},...raw.slice(2)]);
 return {...entry,balance,parts,previous:entry}
});
const sharewear=[
 {
  number:1,name:'Saco sastrero',title:'Tailored jacket',
  pdf:'https://atacac.com/book/download/AS-1-Tailored-jacket.pdf',
  page:'https://shop.atacac.com/products/tailored-jacket-pattern',
  history:'Usado en la colección 2007 de Rickard Lindqvist. El autor documenta márgenes para producción industrial.'
 },
 {
  number:2,name:'Remera de manga larga',title:'Long sleeve T-shirt',
  pdf:'https://atacac.com/book/download/AS-2-T-shirt.pdf',
  page:'https://shop.atacac.com/products/atacac-sharewear-no-2',
  history:'Ejemplo de moldería publicado por Rickard Lindqvist. Producción en serie sin confirmar.'
 }
];
const publishedDesigns=[
 ...sharewear.map(p=>({...p,source:p.pdf,stamp:'Atacac AS '+p.number,author:'Rickard Lindqvist',license:'CC BY-SA 4.0',terms:'https://creativecommons.org/licenses/by-sa/4.0/deed.es'})),
 ...[
  ['hugo','Buzo Hugo','Hugo hoodie','Capucha de tres piezas, manga raglán y bolsillo canguro.'],
  ['paco','Pantalón Paco','Paco pants','Pantalón liviano con pretina, bolsillo delantero y puños.'],
  ['aaron','Musculosa Aaron','Aaron A-shirt','Delantero y espalda al doblez con vivos de sisa y escote.']
 ].map(([key,name,title,detail])=>({
  key,name,title,detail,author:'Joost De Cock',stamp:'FreeSewing',license:'MIT',terms:'https://opensource.org/license/mit',
  page:'https://freesewing.eu/docs/designs/'+key+'/',source:'https://www.npmjs.com/package/@freesewing/'+key+'/v/4.10.2',
  history:detail+' Modelo de prueba cisMaleAdult38. Sin márgenes ni marcas internas. Revisá los dobleces en el original.'
 }))
];
for(const publication of publishedDesigns){
 const parts=publication.key?layoutPreset(()=>freeSewingOutlines[publication.key]):
  sharewearOutlines[publication.number].map(({label,vertices},group)=>({
   label,group,closed:true,layer:'1',nodes:vertices.map((p,edge)=>({p,edge}))
  }));
 catalogEntries.push({name:publication.name,style:'ESPECIAL',parts,publication})
}
function creditLines(publication){
 if(publication.key)return [
  'FreeSewing 4.10.2 - '+publication.title+' - Joost De Cock',
  publication.source,publication.page,
  'Hilvan: contornos de costura en mm, modelo cisMaleAdult38, sin margenes ni marcas. Puede incluir retoques.',
  ...freeSewingLicense.split('\n').filter(Boolean)
 ];
 return [
  'Atacac Sharewear '+publication.number+' - '+publication.title+' - Rickard Lindqvist',
  publication.pdf,publication.page,
  'CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/',
  'Hilvan: adaptacion de contornos exteriores del PDF en mm. Puede incluir retoques posteriores.'
 ]
}
function creditDxf(raw,publication){
 if(!publication)return raw;
 return creditLines(publication).map(line=>'999\r\n'+line+'\r\n').join('')+raw
}
function presetName({name,publication}){
 return name+' · '+(publication?.stamp||'Genérico')+'.dxf'
}
// Agregados sueltos. El nombre identifica la combinación al reabrir, y
// catalogAdjustments exige además la coincidencia íntegra del DXF de origen.
// También es la geometría de referencia para reproducir HilvanDXF8.
const patchV1=()=>patternPart('Bolsillo aplicado','M 0 0 L 144 0 L 144 123 Q 144 170 72 170 Q 0 170 0 123');
const sportExtras=[
 ['Parche redondo',()=>[patchV1()]],
 ['Celular',()=>[band('Bolsillo celular',94,174),band('Vivo de boca',94,32)]],
 ['Cargo con tapa',()=>[pocket(164,192),patternPart('Tapa x2','M 0 0 L 164 0 L 164 52 L 82 72 L 0 52')]],
 ['Cierre lateral',zipPockets],
 ['Llaves',()=>[band('Bolsillo llaves',108,72),band('Vista de boca',108,28)]]
];
function withSportExtra(entry,extra){
 if(!extra)return entry;
 const [label,make]=extra;
 const design={...entry.design,create:(t={})=>[...entry.design.create(t),...make()]};
 return {...entry,name:entry.name+' + '+label,design,parts:layoutPreset(design.create)}
}
function sourcePreset(filename,text){
 const [base,extra]=filename.split(' + ');
 if(!extra){
  const entry=catalogEntries.find(e=>presetName(e)===filename);
  if(entry?.previous&&text&&presetSource(entry.previous).text===text)return entry.previous;
  return entry
 }
 const entry=catalogEntries.find(e=>e.design&&e.name===base);
 if(!entry)return;
 const kit=sportExtras.find(([label])=>presetName({name:base+' + '+label})===filename);
 if(kit)return withSportExtra(entry,kit)
}
for(const [label] of sportExtras){
 const option=document.createElement('option');
 option.value=label;option.textContent='Bolsillo · '+label;
 $('sportExtra').append(option)
}
$('sportExtra').onchange=$('sportType').onchange=()=>filterPresets();
function presetSource(entry){
 return {name:presetName(entry),text:creditDxf(drawDxf(entry.parts,1),entry.publication)}
}
function presetPreview(parts){
 // En ADS los tiradores pueden quedar fuera de la caja de los vértices.
 const bounds=box(parts.flatMap(part=>part.nodes.flatMap(n=>[n.p,n.l,n.r].filter(Boolean))));
 const view=[bounds.x-12,bounds.y-12,bounds.w+24,bounds.h+24];
 const colors=['var(--selected-piece)','var(--piece)','var(--ok-bg)'];
 const edges=['var(--selection)','var(--edge)','var(--proposal)'];
 const paths=parts.map((part,i)=>'<path d="'+contour(part.nodes)+'" fill="'+colors[i%3]+'" stroke="'+edges[i%3]+'" stroke-width="1.2" vector-effect="non-scaling-stroke"/>');
 return '<svg aria-hidden="true" viewBox="'+view.join(' ')+'">'+paths.join('')+'</svg>'
}
function openPreset(entry){
 try{
  const ref=params&&$('catalogPanel').open&&$('keepRef').checked?currentPhoto:'';
  if(openPattern(presetSource(entry),'',null,ref))$('catalogPanel').close()
 }catch(error){
  if($('catalogPanel').open)$('catalogError').textContent=error.message;
  else message(error.message)
 }
}
const folderCategory='Carpeta ADS',savedCategory='Guardados';
let category='Todos',catalogLotOffset=0,catalogLotFilter,catalogSavedFilter;
function refreshCatalogLot(){
 const count=photoLot?.entries.length||0;
 catalogLotFilter.hidden=!count;
 catalogLotFilter.textContent=folderCategory+' · '+count;
 catalogSavedFilter.hidden=!originals.length;
 catalogSavedFilter.textContent=savedCategory+' · '+originals.length;
 $('homeCatalog').title=catalogEntries.length+' moldes incluidos'+(count?' y '+count+' de carpeta':'');
 if(!$('homeSearch').value.trim())$('searchCatalog').textContent=catalogEntries.length+' moldes';
 $('catalogLotGrid').replaceChildren();$('catalogLot').hidden=true;
 if(!count&&category===folderCategory||!originals.length&&category===savedCategory)category='Todos';
 if($('catalogPanel').open)filterPresets()
}
const catalogSample=()=>category==='Todos'&&!$('presetSearch').value.trim();
function drawCatalogLot(){
 const grid=$('catalogLotGrid'),sample=catalogSample();
 grid.replaceChildren();$('catalogLot').hidden=true;
 showCleanup($('catalogCleanup'),[],false);
 if(![folderCategory,savedCategory,'Todos'].includes(category))return;
 const source=sample||category===folderCategory?'folder':category===savedCategory?'saved':'all';
 const matches=shelfMatches($('presetSearch').value,source);
 const items=source==='all'?matches.filter(item=>item.path||item.main):matches;
 const count=items.length;
 if(!count)return 0;
 showCleanup($('catalogCleanup'),items,source==='saved');
 catalogLotOffset=Math.min(catalogLotOffset,Math.floor((count-1)/shelfLimit)*shelfLimit);
 const end=Math.min(count,catalogLotOffset+(sample?4:shelfLimit)),queue=[];
 $('catalogLot').hidden=false;
 $('catalogLot').classList.toggle('savedLot',source==='saved');
 $('catalogLotCount').textContent=(sample?folderCategory:category==='Todos'?'Originales y carpeta':category)+' · '+count+(count===1?' molde local':' moldes locales');
 $('catalogAllAds').hidden=!sample||count<=4;
 $('catalogLotNav').hidden=sample||count<=shelfLimit;
 $('catalogLotPage').textContent=(catalogLotOffset+1)+'–'+end+' de '+count;
 $('catalogLotPrev').disabled=!catalogLotOffset;
 $('catalogLotNext').disabled=end===count;
 for(let i=catalogLotOffset;i<end;i++)grid.append(shelfCard(items,i,queue,true));
 drawShelfPage(queue,$('catalogPanel'));
 return count
}
function focusCatalogLot(index){
 const offset=Math.floor(index/shelfLimit)*shelfLimit;
 if(catalogSample()&&index>=4){category=folderCategory;filterPresets(offset)}
 else if(offset!==catalogLotOffset)filterPresets(offset);
 focusShelfThumb($('catalogLotGrid'),index-catalogLotOffset)
}
$('catalogAllAds').onclick=()=>{category=folderCategory;filterPresets()};
$('catalogLotPrev').onclick=()=>filterPresets(catalogLotOffset-shelfLimit);
$('catalogLotNext').onclick=()=>filterPresets(catalogLotOffset+shelfLimit);
function matchPreset(query){
 const normalize=text=>text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const words=normalize(query.trim()).split(/\s+/);
 return entry=>{
  const {style,name,parts,publication}=entry;
  const description=normalize([style,name,entry.detail,...parts.map(p=>p.label),publication?[publication.stamp,publication.author,publication.title,publication.history].join(' '):''].join(' '));
  return words.every(word=>description.includes(word))
 }
}
// Calcular solo al buscar una unión. No mantener los contornos de la vista previa.
const coverageCache=new Map();
function presetCoverage(entry){
 if(!coverageCache.has(entry.name)){
  const model=preparePattern(presetSource(entry));
  model.shape=shapeProfile(model);
  const labels=seamFit.network(model).map(({title})=>{
   const design=model.shape.linked.joins.some(j=>j.title===title&&j.proportional);
   return (design?'Diseño':'Automática')+' · '+title
  });
  coverageCache.set(entry.name,[...new Set(labels)])
 }
 return coverageCache.get(entry.name)
}
function showPresets(){
 const matches=matchPreset($('presetSearch').value);
 const grid=$('presetGrid');
 let hasDetails=false;
 const sport=category==='Deportiva';
 $('sportOptions').hidden=!sport;
 const type=sport&&$('sportType').value;
 const extra=sport&&sportExtras.find(([label])=>label===$('sportExtra').value);
 grid.replaceChildren();
 grid.hidden=category===folderCategory||category===savedCategory;
 $('toggleCatalogFilters').hidden=grid.hidden;
 if(grid.hidden)expandCatalogFilters(false);
 const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const query=grid.hidden?'':fold($('coverageSearch').value.trim());
 const words=query.split(/\s+/).filter(w=>!['de','del','el','la','y'].includes(w));
 $('filterLabel').textContent=query?'Filtros · 1':'Filtros';
 const localCount=query?0:drawCatalogLot();
 if(query)$('catalogLot').hidden=true;
 grid.classList.toggle('featured',category==='ESPECIAL');
 $('catalogIntro').textContent=grid.hidden?'Tocá una miniatura para ampliarla. Podés recorrer los resultados con las flechas.':category==='ESPECIAL'?
  'Moldes de autor. Revisá los créditos, dobleces y condiciones de cada diseño en Origen y licencia.':
  'Elegí un molde para editar una copia.';
 if(sport)$('catalogIntro').textContent=extra?
  'Solo bases compatibles. El bolsillo se agrega como pieza aparte. Ajustá tamaño y ubicación antes de revisar las uniones.':
  'Podés sumar bolsillos a las 40 bases nuevas. Medidas de borrador sin márgenes ni talle validado.';
 for(const base of catalogEntries){
  if(category==='Favoritos'?!favorites.has(base.name):category!=='Todos'&&category!==base.style)continue;
  if(type&&!base.name.startsWith(type+' '))continue;
  if(extra&&!base.design)continue;
  const entry=withSportExtra(base,extra);
  const {style,name,parts,publication}=entry;
  if(!matches(entry))continue;
  const hits=query?presetCoverage(entry).filter(label=>words.every(w=>fold(label).includes(w))):[];
  if(query&&!hits.length)continue;
  const button=document.createElement('button');
  button.innerHTML=presetPreview(parts);
  const title=document.createElement('strong');
  title.textContent=name;
  const info=document.createElement('span');info.className='sub';
  info.textContent=style+' · '+parts.length+' piezas';
  button.append(title);button.append(info);
  for(const label of hits){
   const relation=document.createElement('span');
   relation.className='sub';relation.textContent=label;button.append(relation)
  }
  if(entry.design?.shirt){
   const {width,length}=entry.design.shirt;
   const size=document.createElement('span');size.className='sportMeasure';
   size.textContent='Pecho '+(width/10).toLocaleString('es-AR')+' · Largo '+(length/10).toLocaleString('es-AR')+' cm';
   button.append(size)
  }
  if(entry.design&&sport){
   const status=document.createElement('span');status.className='sportExtra';
   status.textContent=extra?'Incluye el bolsillo extra':'Admite bolsillo extra';button.append(status)
  }
  if(entry.detail){
   hasDetails=true;
   button.title=entry.detail;
   const detail=document.createElement('span');detail.className='presetDetail';
   detail.textContent=entry.detail;button.append(detail)
  }
  if(publication){
   button.className='special';
   const author=document.createElement('span');author.className='credit';
   author.textContent=publication.stamp+' · '+publication.author+' · '+publication.license;
   const history=document.createElement('span');history.className='sub';
   history.textContent=publication.history;
   button.append(author);button.append(history)
  }
  button.onclick=()=>openPreset(entry);
  const card=document.createElement('div');card.className='presetCard';
  card.append(button);addFavorite(card,base);grid.append(card)
 }
 $('coverageStatus').textContent='Buscá uniones automáticas o de diseño. Los recorridos A/B se marcan a mano.';
 const count=grid.children.length;
 $('presetDetails').hidden=!hasDetails;
 const empty=!count&&!localCount,noStars=category==='Favoritos'&&!favorites.size;
 $('catalogTitle').textContent=grid.hidden||category==='Favoritos'?category:'Incluidos';
 $('catalogCount').textContent=grid.hidden?'':count+(count===1?' resultado':' resultados');
 $('catalogIntro').hidden=empty;
 $('catalogError').textContent=!empty?'':noStars?'Marcá la estrella de un molde para encontrarlo acá.':'No encontramos moldes con esos filtros.';
 $('resetCatalog').hidden=!empty&&!query&&!type&&!extra;
 $('resetCatalog').textContent=noStars?'Ver incluidos':'Limpiar filtros'
}
function filterPresets(offset=0){
 catalogLotOffset=offset;
 $('categories').value=category;
 if($('catalogPanel').open)syncLibrarySource('catalogPanel',category==='Favoritos'?'favorites':'included');
 $('catalogContent').scrollTop=0;
 showPresets()
}
function selectPresetCategory(style){
 category=style;
 $('sportExtra').value=$('sportType').value='';
 if(style===folderCategory||style===savedCategory)$('coverageSearch').value='';
 filterPresets()
}
for(const style of ['Todos','Favoritos',folderCategory,savedCategory,'ESPECIAL',...new Set(presets.map(preset=>preset[0]))]){
 const option=document.createElement('option');
 option.textContent=style==='Todos'?'Todas las categorías':style==='ESPECIAL'?'Especial':style;
 option.value=style;
 if(style==='Favoritos')option.id='favoriteTab';
 if(style===folderCategory)catalogLotFilter=option;
 if(style===savedCategory)catalogSavedFilter=option;
 option.onclick=()=>{if(category!==style)selectPresetCategory(style)};
 $('categories').append(option)
}
$('categories').onchange=()=>selectPresetCategory($('categories').value);
function expandCatalogFilters(show){
 $('coverageFilter').hidden=!show;
 $('toggleCatalogFilters').setAttribute('aria-expanded',String(show));
 if(show)$('coverageSearch').focus()
}
$('toggleCatalogFilters').onclick=()=>expandCatalogFilters($('coverageFilter').hidden);
$('presetDetails').onclick=()=>{
 const expanded=$('presetGrid').classList.toggle('showDetails');
 $('presetDetails').setAttribute('aria-expanded',String(expanded));
 $('presetDetails').textContent=expanded?'Ocultar detalles':'Ver detalles'
};
$('resetCatalog').onclick=()=>{
 $('presetSearch').value=$('coverageSearch').value='';
 const retain=category===folderCategory||category===savedCategory||category==='Favoritos'&&favorites.size;
 selectPresetCategory(retain?category:'Todos');
 $('presetSearch').focus()
};
$('presetSearch').oninput=()=>filterPresets();
$('coverageSearch').value='';
$('coverageSearch').oninput=()=>filterPresets();
function browseCatalog(query='',initialCategory='Todos'){
 $('keepRefRow').hidden=!params||!currentPhoto;
 $('keepRef').checked=true;
 category=initialCategory;
 $('sportExtra').value=$('sportType').value='';
 $('presetSearch').value=query;
 $('coverageSearch').value='';
 expandCatalogFilters(false);
 openLibraryPanel('catalogPanel',category==='Favoritos'?'favorites':'included');
 refreshCatalogLot()
}
$('catalogOpen').onclick=$('homeCatalog').onclick=()=>browseCatalog();
$('closeCatalog').onclick=()=>$('catalogPanel').close();
function showHomeMatches(){
 const query=$('homeSearch').value.trim();
 // Las sugerencias en blanco van dentro de Prácticas. Al buscar, los resultados vuelven junto al campo.
 const host=$(query?'homeMatches':'homeExtras');
 if($('startResults').parentElement!==host)host.append($('startResults'));
 $('searchCatalog').textContent=query?'Ver todos':catalogEntries.length+' moldes';
 const results=query?catalogEntries.filter(matchPreset(query)):
  ['Remera boxy','Jogger','Saco de solapa'].map(name=>catalogEntries.find(entry=>entry.name===name)).filter(Boolean);
 $('sampleCount').textContent=!query?'Bases para empezar':!results.length?'Sin coincidencias en las bases incluidas. Probá otra prenda.':
  results.length>3?'Primeras 3 de '+results.length+' bases incluidas':results.length===1?'1 base incluida':results.length+' bases incluidas';
 $('sampleDrawing').replaceChildren();
 for(const entry of results.slice(0,3)){
  const button=document.createElement('button');
  button.innerHTML=presetPreview(entry.parts);
  const title=document.createElement('span');
  title.textContent=entry.name;
  const info=document.createElement('small');
  info.textContent=entry.style+' · '+entry.parts.length+' piezas';
  title.append(info);
  button.append(title);
  button.onclick=()=>openPreset(entry);
  $('sampleDrawing').append(button)
 }
}
$('homeSearch').oninput=showHomeMatches;
$('searchCatalog').onclick=()=>browseCatalog($('homeSearch').value.trim());
$('homeSearch').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('searchCatalog').click()};
refreshCatalogLot();
$('homeSearch').value='';
showHomeMatches();
fillGarments();
