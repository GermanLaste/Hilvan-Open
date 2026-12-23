// Comparación local. Cada pestaña reconstruye el lote desde los ADS elegidos.
const lotFamilies={REMERAS:'Remera',CAMISAS:'Camisa',BUZOS:'Buzo',PANTALONES:'Pantalón',SHORTS:'Short',
 BERMUDAS:'Bermuda',CALZAS:'Calza',CHOMBAS:'Chomba',CAMPERAS:'Campera',CHALECOS:'Chaleco',
 VESTIDOS:'Vestido',BLUSAS:'Blusa',CAMISOLAS:'Camisola',POLLERAS:'Pollera',DELANTALES:'Delantal',
 SACOS:'Saco',TAPADOS:'Tapado',CARDIGANES:'Cárdigan',CAMISONES:'Camisón',BATAS:'Bata',GORROS:'Gorro',
 BOLSOS:'Bolso',BOXER:'Bóxer',ENTERITOS:'Enterito',ACCESORIOS:'Accesorio',OTROS:'Sin clasificar'};
const lotUpper=k=>['REMERAS','CAMISAS','BUZOS','CAMPERAS','BLUSAS','CHOMBAS','CAMISOLAS','VESTIDOS','SACOS','TAPADOS','CARDIGANES','CAMISONES','BATAS','ENTERITOS'].includes(k);
const lotLower=k=>['PANTALONES','SHORTS','CALZAS','BERMUDAS','BOXER'].includes(k);
const lotPlain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
// El grupo es un filtro local de la carpeta. La foto no determina edad ni talle.
const audienceLabels={adult:'Adultos',child:'Infantil / Junior',unknown:'Por revisar'};
let activeAudience='';
function lotAudience(entry){
 const words=lotPlain(entry.audiencePath||entry.path||entry.name||'').split(/[^A-Z]+/);
 const child=words.some(w=>/^(KIDS?|JUNIORS?|INFANTIL(ES)?|NIN[OA]S?|NEN[EA]S?|BEBES?|BABY|BOYS?|GIRLS?)$/.test(w));
 const adult=words.some(w=>/^(ADULT[OA]S?|ADULTS?|HOMBRES?|MUJER(ES)?|DAMAS?|MEN|WOMEN)$/.test(w));
 if(child||adult)return {group:child&&adult?'unknown':child?'child':'adult'};
 // Un talle aislado, XS o una numeración 1–4 no identifican la línea.
 const sizes=new Set((entry.sizes||[]).map(s=>lotSize(lotPlain(s.trim()).split('/')[0])));
 if(['S','M','L','XL'].every(s=>sizes.has(s))&&[...sizes].every(s=>/^(?:(?:X{0,3}|[2-9]X)[SL]|M)$/.test(s)))
  return {group:'adult',estimated:true};
 if(sizes.size>=3&&[...sizes].every(s=>/^(2|4|6|8|10|12|14|16|18)$/.test(s))&&
    [...sizes].some(s=>+s>=12))return {group:'child',estimated:true};
 return {group:'unknown'}
}
function audienceCaption(entry){
 const {group,estimated}=lotAudience(entry);
 return audienceLabels[group]+(estimated?' · estimado por talles':'')
}
function comparisonEntries(group=activeAudience){
 const entries=photoLot?.entries||[];
 return group?entries.filter(e=>lotAudience(e).group===group):entries
}
function selectLotAudience(group){
 activeAudience=group;
 $('photoAudience').value=$('lpAudience').value=group
}
function resetLotAudience(data){
 const counts={adult:0,child:0,unknown:0};
 for(const entry of data?.entries||[])counts[lotAudience(entry).group]++;
 const groups=Object.keys(counts).filter(k=>counts[k]);
 for(const [box,select] of [[$('photoAudienceBox'),$('photoAudience')],[$('lpAudienceBox'),$('lpAudience')]]){
  box.hidden=groups.length<2||(!currentPhoto&&select===$('photoAudience'));select.replaceChildren();
  for(const group of groups){
   const option=document.createElement('option');
   option.value=group;option.textContent=audienceLabels[group]+' · '+counts[group];
   select.append(option)
  }
 }
 selectLotAudience(groups.length>1?groups[0]:'')
}
function changeLotAudience(event){
 selectLotAudience(event.target.value);
 if(!$('dialog').hidden)updateGarment(false);
 else if(currentPhoto&&!params)showMatches();
 if($('lotPhotoDialog').open)lotFilters()
}
$('photoAudience').onchange=$('lpAudience').onchange=changeLotAudience;
function describeLotPiece(part,i,upright=false){
 const label=lotPlain(part.label),points2d=points(part.nodes),b=box(points2d);
 const role=/FORRO|FORRERIA|FLISELINA|VISTA|INTERNO|BOLSILLO|RECORTE|PLANTILLA|COSTADILLO|PANEL LATERAL/.test(label)?'':
  /^(DELANTER|FRENTE|DEL\b|DELANTAL|BOLSO)/.test(label)?'front':
  /^(ESPALDA|TRASER)/.test(label)?'back':/^(MANGA|MG\b|MGA\b)/.test(label)?'arm':'';
 // Un ruedo recto y amplio permite reconocer una pieza girada. La orientación habitual del lote es horizontal.
 const spans=[0,1].map(axis=>{
  const start=axis?b.y:b.x,len=axis?b.h:b.w,cross=axis?b.w:b.h;
  return Math.max(...[start,start+len].map(end=>{
   const near=points2d.filter(p=>Math.abs(p[axis]-end)<len*.002).map(p=>p[1-axis]);
   return (Math.max(...near)-Math.min(...near))/cross
  }))
 });
 const vertical=upright||b.h>b.w*1.25&&role!=='arm'&&spans[1]>.56&&spans[1]>spans[0]+.25;
 return {i,role,vertical,length:vertical?b.h:b.w,width:vertical?b.w:b.h,label}
}
function lotDescription(family,name,parts,upright=false){
 if(!Object.hasOwn(lotFamilies,family))throw Error('Familia de molde desconocida.');
 const all=parts.map((p,i)=>describeLotPiece(p,i,upright)),front=all.filter(p=>p.role==='front'),back=all.filter(p=>p.role==='back');
 const primary=front[0]||back[0]||all.slice().sort((a,b)=>b.width*b.length-a.width*a.length)[0];
 const halves=!!front.length&&(/DERECH|IZQ/.test(primary.label)||
  (back.length?primary.width<back[0].width*.72:['CAMISAS','CAMPERAS','CHALECOS'].includes(family)));
 const width=primary.width*(lotLower(family)||halves||/AL DOBLEZ/.test(primary.label)?2:1);
 const ratio=width/primary.length;
 const sameSet=front.length<=(halves?2:1)&&back.length<=1;
 const bodies=front.concat(back);
 const compatible=!!front.length&&!!back.length&&sameSet&&bodies.every(p=>p.length/primary.length>.67&&p.length/primary.length<1.35)&&
  (lotLower(family)||ratio>=.27&&ratio<1.45);
 const arms=all.filter(p=>p.role==='arm');
 const sleeves=arms.map(p=>p.length/primary.length);
 const tags=pieceTraits(family,all);
 if(/RAGLAN/.test(lotPlain(name))&&!tags.includes('Raglán'))tags.push('Raglán');
 const hint=lotPlain(name);
 if(family==='PANTALONES'&&/\bJOGGERS?\b/.test(hint))tags.push('Jogger');
 const short=arms.some((p,i)=>/CORTA/.test(p.label)||(!/LARGA/.test(p.label)&&sleeves[i]<.57));
 const long=arms.some((p,i)=>/LARGA/.test(p.label)||(!/CORTA/.test(p.label)&&sleeves[i]>=.57));
 const sleeve=lotUpper(family)?(/MUSCULOSA|SIN MANGA/.test(hint)?'none':short&&long?'both':short?'short':long?'long':''):'';
 const map=p=>[p.i,p.vertical?1:0];
 const inferred=shapeTraits(family,all,parts,primary,halves,ratio,tags);
 const silhouette=assembleFront(family,all,parts,upright);
 const accessory=family==='BOLSOS'&&/^(CUERPO|BOLSO)/.test(primary.label)||family==='GORROS'&&/^GAJO/.test(primary.label);
 const stacked=!!silhouette?.joins.length;
 const partial=stacked||!silhouette||tags.includes('Panel lateral')||/AL DOBLEZ/.test(primary.label)||family==='GORROS';
 return {family,ratio,primary:primary.i,vertical:primary.vertical,sleeve,tags,inferred,silhouette,partial,unidentified:!front.length&&!back.length&&!accessory&&!stacked,
  bodies:compatible?bodies.map(map):[],arm:arms.length===1?map(arms[0]):null,
  armRatio:arms.length===1?sleeves[0]:null}
}
// Solo índices de silueta. La imagen no aporta escala ni talle.
function lotPhotoShape(data,w,h){
 const n=w*h,edges=[],median=v=>v.sort((a,b)=>a-b)[v.length>>1];
 if(w<24||h<24||n>160000||data.length!==n*4)return null;
 for(let i=0;i<n;i++)if(i<w||i>=n-w||i%w===0||i%w===w-1)edges.push(i);
 const bg=[0,1,2,3].map(c=>median(edges.map(i=>data[i*4+c])));
 const delta=i=>{
  const j=i*4;
  if(bg[3]<50)return data[j+3];
  return Math.max(...[0,1,2].map(c=>Math.abs(data[j+c]-bg[c])))
 };
 const noise=median(edges.map(delta));
 if(noise>30)return null;
 const mask=new Uint8Array(n),threshold=Math.max(32,noise*3);
 for(let i=0;i<n;i++)mask[i]=delta(i)>threshold?1:0;
 if(edges.filter(i=>mask[i]).length>edges.length*.045)return null;
 let largest=[],other=0;
 for(let i=0;i<n;i++)if(mask[i]){
  const queue=[i];mask[i]=0;
  for(const j of queue)for(const k of [j-w,j+w,j-1,j+1]){
   if(mask[k]&&Math.abs(j%w-k%w)<=1){mask[k]=0;queue.push(k)}
  }
  if(queue.length>largest.length){other+=largest.length;largest=queue}else other+=queue.length
 }
 if(largest.length<n*.06||other>largest.length*.18)return null;
 const left=Array(h).fill(w),right=Array(h).fill(-1),filled=Array(h).fill(0);
 for(const i of largest){
  mask[i]=1;
  const x=i%w,y=Math.floor(i/w);
  left[y]=Math.min(left[y],x);right[y]=Math.max(right[y],x);filled[y]++
 }
 const top=right.findIndex(x=>x>=0),bottom=h-1-right.slice().reverse().findIndex(x=>x>=0);
 const height=bottom-top+1;
 if(top<1||bottom>=h-1||Math.min(...left)<1||Math.max(...right)>=w-1||height<h*.3)return null;
 const span=(a,b)=>median(Array.from({length:Math.ceil(height*(b-a))},(_,i)=>{
  const y=top+Math.floor(height*a)+i;return right[y]-left[y]+1
 }));
 const offsets=[];
 function centerSpan(y){
  const c=Math.floor((left[y]+right[y])/2);
  let l=c,r=c;
  while(l>0&&mask[y*w+l-1])l--;
  while(r<w-1&&mask[y*w+r+1])r++;
  if(!mask[y*w+c])return 0;
  offsets[y]=Math.abs(l+r-left[y]-right[y])/2;
  return r-l+1
 }
 const centerRows=[];
 for(let y=top+Math.floor(height*.53);y<top+Math.floor(height*.83);y++)centerRows.push(centerSpan(y));
 const core=median(centerRows),middle=core||span(.53,.83),upper=span(.13,.33),lower=span(.78,.93);
 const legs=!core&&median(filled.slice(top+Math.floor(height*.72),top+Math.floor(height*.9)))<.91*lower;
 const pants=legs&&upper<1.3*middle&&middle<height*.86;
 const arms=!pants&&upper>middle*1.17;
 const rows=left.map((x,i)=>right[i]-x+1);
 const ends=rows.map((v,i)=>v>middle*1.14?i:-1).filter(i=>i>=top);
 const armRatio=arms&&ends.length?(ends.at(-1)-top+1)/height:null;
 // Una cabeza sobre el torso o dos prendas superpuestas no son un frente plano.
 if(span(.03,.11)<.45*middle&&upper>middle*.8)return null;
 const width=pants?span(.08,.28):middle;
 const centers=left.map((x,i)=>(x+right[i]+1)/2);
 const axis=(a,b)=>median(centers.slice(top+Math.floor(height*a),top+Math.floor(height*b)));
 const cx=axis(.52,.8);
 // Si una sola manga se une al cuerpo durante varias filas, la franja
 // central se corre aunque la foto en conjunto siga bien centrada.
 const overlap=!pants&&offsets.filter(d=>d>.08*middle).length>centerRows.length*.25;
 // Los puños pueden terminar más abajo que el cuerpo. Buscar el ruedo
 // solo con mangas separadas y una franja central vacía al pie.
 let bodyHeight=height;
 if(arms&&armRatio>.9&&!overlap){
  const a=Math.floor(cx-.2*width),b=Math.ceil(cx+.2*width);
  let y=bottom;
  while(y>bottom-height*.12&&!mask.subarray(y*w+a,y*w+b).some(Boolean))y--;
  if(y<bottom&&rows[y]>width*1.14&&centerSpan(y-1)>.7*width)bodyHeight=y-top+1
 }
 const ratio=width/bodyHeight;
 if(ratio<.2||ratio>2.4||largest.length/(bodyHeight*width)<.42)return null;
 // Solo usar filas sin mangas superpuestas ni huecos interiores importantes.
 const reliable=n=>n>=.58*middle&&n<1.16*middle;
 const bands=profileLevels.map(t=>{
  const y=top+Math.floor(bodyHeight*t),a=Math.max(top,y-1),b=Math.min(bottom+1,y+2);
  if(pants)return median(filled.slice(a,b));
  const sample=j=>{
   const n=centerSpan(j);
   return offsets[j]>.08*middle?0:n
  };
  const n=median(Array.from({length:b-a},(_,i)=>sample(a+i)));
  if(reliable(n)||!arms)return n;
  // Cerca de la sisa puede terminar la manga. Aceptar tres filas
  // estables hasta un 4 % más abajo, sin extrapolar un pecho tapado.
  const radius=Math.floor(.04*bodyHeight);
  if(t===profileLevels[0]&&n>=1.16*middle){
   for(let j=y+1;j<=y+radius;j++){
    const strip=[j,j+1,j+2].map(sample);
    if(strip.every(v=>v>.88*middle&&v<1.12*middle)&&Math.max(...strip)-Math.min(...strip)<.04*middle)
     return median(strip)
   }
  }
  // Si hay un hueco chico, exigir bordes concordantes arriba y abajo.
  if(!n&&radius>=2){
   const step=Math.min(3,radius),p=sample(y-step),q=sample(y+step);
   if(reliable(p)&&reliable(q)&&Math.abs(p-q)<.04*middle)return (p+q)/2
  }
  return 0
 });
 const widths=!overlap&&bands.every(n=>n>0&&(pants||reliable(n)))?relativeWidths(bands.map(n=>n/bodyHeight)):null;
 const drift=Math.max(Math.abs(axis(.41,.53)-cx),Math.abs(axis(.81,.94)-cx));
 if(drift>width*.18)return null;
 const uncertain=overlap||drift>width*.08||legs&&!pants;
 const hemRatio=!uncertain&&arms&&!widths&&bands[1]&&bands[2]?bands[2]/bands[1]:null;
 return {ratio,widths,hemRatio,armRatio,uncertain,family:pants?'PANTALONES':arms?'REMERAS':'',
  sleeve:armRatio?(armRatio<.57?'short':'long'):'',rect:[(cx-width/2)/w,top/h,width/w,bodyHeight/h]}
}
const lotMatches=(e,k)=>k==='all'||(k==='upper'?lotUpper(e.family)&&e.family!=='ENTERITOS':k==='lower'?lotLower(e.family):e.family===k);
const lotSize=s=>s.replace(/^TALLE\s+/,'').replace(/^XXL$/,'2XL').replace(/^XXXL$/,'3XL');
// La proporción de la foto es independiente de los controles de la base del catálogo.
function garmentLotFamily(label){
 if(label===teeTarget)return 'REMERAS';
 if(Object.hasOwn(folderGarments,label))return folderGarments[label];
 if(label==='Musculosa / top')return 'REMERAS';
 if(label==='Remera de manga larga'||label==='Remera raglán')return 'REMERAS';
 if(label==='Falda / pollera')return 'POLLERAS';
 if(!garmentGroups.some(([name])=>name===label))return '';
 return Object.keys(lotFamilies).find(key=>lotFamilies[key]===label)||''
}
function garmentLotQuery(label,ratio){
 const family=garmentLotFamily(label);
 if(!family)return null;
 return {family,garment:label,ratio,sleeve:label===teeTarget?'short':label==='Remera de manga larga'?'long':label==='Musculosa / top'?'none':'',
  feature:label==='Remera raglán'?'Raglán':''}
}
function lotRatio(q){
 if(!q.garment)return q.ratio;
 const target=garmentLotQuery(q.garment,q.ratio);
 const sleeve=target?.sleeve||q.observedSleeve;
 if(!target||q.family!==target.family||sleeve&&q.sleeve!==sleeve||
    target.feature&&q.feature!==target.feature)return null;
 return q.ratio
}
function lotDetailsMatch(e,q){
 return (!q.sleeve||q.sleeve===e.sleeve||e.sleeve==='both'&&q.sleeve!=='none')&&
  (!q.feature||e.tags.includes(q.feature))
}
const lotVisualLimit=.18;
// Distancia visual sobre los mismos rasgos para el catálogo y la carpeta.
// Un detalle ausente en la ficha es una duda, no prueba de que falte en la prenda.
function lotScore(e,q,ratio){
 const {missing,near,conflicts}=compareTraits(e,q);
 const shape=e.silhouette;
 const target=ratio||q.apparentRatio;
 const source=shape?.ratio||e.ratio;
 const distance=target>0&&source>0?Math.abs(Math.log(target/source)):0;
 // Con varios rasgos, la proporción desempata construcciones parecidas.
 // Un paño lateral o una pieza al doblez no es el frente armado.
 const partial=!shape&&(e.tags?.includes('Panel lateral')||e.partial);
 let score=q.tags?.length?Math.min(distance,.6)*(partial ? .08 : .18):distance;
 // En un ADS con frente completo, la parte que excede el margen de ajuste
 // pesa doble. Incluso al máximo suma menos que un rasgo faltante.
 if(e.key&&shape&&!e.partial&&q.visual&&ratio&&q.tags?.length&&!q.reading&&!q.uncertain&&!q.worn)
  score+=.18*Math.max(0,Math.min(distance,.6)-lotVisualLimit);
 if(q.widths){
  const delta=shape?shape.widths.reduce((d,w,i)=>d+Math.abs(w-q.widths[i]),0)/3:null;
  score+=delta==null ? .12 : Math.min(.25,delta*.85)
 }
 if(q.hemRatio&&shape&&!q.widths)score+=Math.min(.16,.5*Math.abs(q.hemRatio-shape.widths[2]/shape.widths[1]));
 if(partial&&ratio)score+=.08;
 score+=conflicts.length*.45+near.length*.012;
 if(q.armRatio&&e.armRatio)score+=.26*Math.abs(q.armRatio-(shape?.sleeve?.length||e.armRatio));
 if(q.family==='upper'&&e.family!=='REMERAS')score+=q.sleeve==='short'?.08:.025;
 if(q.family==='lower'&&e.family!=='PANTALONES')score+=.04;
 if(e.bodies&&!e.bodies.length)score+=.06;
 if(e.byShape)score+=.035;
 if(e.unidentified)score+=1;
 if(q.yoke!=null&&e.tags.includes('Canesú')!==(q.yoke===100))score+=.1;
 for(const tag of missing)score+=['Capucha','Raglán','Solapa','Cartera','Cierre','Visera','Calza interior'].includes(tag) ? .18 : .085;
 if(q.family==='CAMPERAS'&&q.waistLength&&q.wideBody&&!ratio){
  // Para un cuerpo corto y amplio, desempatar por el frente entero y
  // las terminaciones que pueden acompañar un bajo ajustado.
  if(missing.includes('Cuello alto'))score+=.09;
  if(missing.includes('Puño'))score+=.03;
  if(q.fittedHem&&!e.tags.includes('Banda de cintura'))score+=.035;
  score+=shape?.ratio?clamp(1-shape.ratio,0,.4)*.24:.10
 }
 return score
}
function lotRanking(entries,q){
 if(!q.family)return [];
 const scored=[],ratio=lotRatio(q);
 for(const e of entries){
  if(!lotMatches(e,q.family)||q.size&&!e.sizes.some(s=>lotSize(s)===q.size))continue;
  if(!lotDetailsMatch(e,q))continue;
  if(q.search&&!lotPlain(e.path).includes(lotPlain(q.search)))continue;
  if(q.reading&&q.family==='REMERAS'&&e.tags.some(tag=>tag==='Capucha'||tag==='Raglán'))continue;
  scored.push({e,score:lotScore(e,q,ratio)})
 }
 return scored.sort((a,b)=>a.score-b.score).map(o=>o.e)
}
// Ejes de los trazados incluidos, iguales a los de catalogAdjustments.
// Solo el saco de Atacac tiene el cuerpo y las mangas sobre X.
function catalogUpright(entry){
 return entry.name!=='Saco sastrero'
}
function lotCatalogProfile(entry,family){
 const upright=catalogUpright(entry),p=lotDescription(family,entry.name,entry.parts,upright);
 const shirt=entry.design?.shirt;
 if(shirt)p.sleeve=shirt.long?'long':'short';
 else if(lotUpper(family)&&p.sleeve!=='long'){
  // La bata y el tapado conservan la manga del abrigo aunque el cuerpo
  // llegue a la rodilla. El umbral en mm es solo para el catálogo incluido.
  const arm=entry.parts.find(part=>/^(Manga|Encimera manga)\b/.test(part.label));
  if(arm&&box(points(arm.nodes))[upright?'h':'w']>=500)p.sleeve='long';
  else if(!p.sleeve&&!arm)p.sleeve='none'
 }
 // Solo ficha interna. No interpretar texto libre de archivos ni de la foto.
 const text=lotPlain(entry.name+' · '+(entry.detail||entry.publication?.detail||''));
 const allowed=traitNames(family),known=new Set(p.tags.filter(tag=>allowed.includes(tag)));
 for(const tag of ['Cuello redondo','Escote en V','Hombro caído','Cuerpo amplio','Ruedo con vuelo','Pierna amplia','Pierna angosta'])
  if(allowed.includes(tag)&&text.includes(lotPlain(tag)))known.add(tag);
 if(allowed.includes('Cierre')&&/\bCIERRE\b/.test(text))known.add('Cierre');
 if(allowed.includes('Recorte')&&/\bRECORTES?\b/.test(text))known.add('Recorte');
 // draftTop dibuja la V entera con dos segmentos rectos desde el
 // primer vértice. Una tira de cuello también puede rematar esa V.
 if(lotUpper(family)&&entry.parts.some(part=>part.label==='Tira cuello')){
  const front=entry.parts.find(part=>part.label==='Delantero')?.nodes;
  if(shirt?.v||front&&front[0].p[1]>front[1].p[1]&&front[1].p[1]===front.at(-1).p[1]&&front[1].p[1]===box(points(front)).y)
   known.add('Escote en V')
 }
 p.tags=[...known];
 // En una manga raglán parte del ancho corresponde al hombro.
 p.inferred=p.inferred.filter(t=>!known.has(t)&&!(t==='Manga amplia'&&known.has('Raglán'))&&
  !compareTraits(p,{tags:[t]}).conflicts.length);
 return p
}
function confirmLotChoice(ranked,q,scan,lead){
 const entry=ranked[0],shape=entry.silhouette;
 if(!scan?.widths||!scan.ratio||scan.worn||scan.uncertain||!q.widths||q.uncertain||q.worn||
    !q.garment||!q.observedSleeve||!lotUpper(q.family)||entry.family!==q.family||entry.sleeve!==q.observedSleeve||
    scan.family&&scan.family!=='REMERAS'||scan.sleeve&&scan.sleeve!==q.observedSleeve)return false;
 if(!entry.key||!shape||entry.partial||entry.byShape||!entry.bodies?.length||lotAudience(entry).group==='unknown')return false;
 const {hits,missing}=compareTraits(entry,q);
 if(hits.length<2||missing.length||lead<.005)return false;
 // Con alternativas cercanas, exigir que las dos medidas estén dentro
 // del primer paso de redondeo del cuerpo (50 * distancia < 0,5).
 if(![q.ratio,scan.ratio].every(r=>Math.abs(Math.log(r/shape.ratio))<.01))return false;
 // El contorno medido no aporta largo de manga ni confirma detalles ocultos.
 const measured={...q,ratio:scan.ratio,widths:scan.widths,armRatio:null};
 const score=lotScore(entry,measured,scan.ratio);
 return score<=.26&&ranked.slice(1).every(e=>{
  if(e.silhouette&&Math.abs(Math.log(scan.ratio/e.silhouette.ratio))>=lotVisualLimit)return true;
  return lotScore(e,measured,scan.ratio)-score>=.003
 })
}
function lotCandidate(entries,q,reference,fixed=false,scan=null){
 const ratio=lotRatio(q);
 const structural=q.visual&&(q.tags?.length>=2||!!q.widths);
 if(!ratio&&(!structural||q.reading))return null;
 // Si la foto muestra una construcción distintiva y el molde no permite
 // confirmarla, mantenerlo en la lista para revisar, sin sugerirlo por proporción.
 const ranked=lotRanking(entries,q).filter(e=>{
  if(e.unidentified||q.visual&&missingConstruction(e,q))return false;
  const {hits,near,conflicts}=compareTraits(e,q);
  if(conflicts.length)return false;
  if(!ratio)return hits.length>=1&&hits.length+near.length>=2||q.widths&&e.silhouette&&hits.length>=1;
  if(e.base&&q.visual)return catalogReach(e,q);
  return Math.abs(Math.log(ratio/(e.silhouette?.ratio||e.ratio)))<lotVisualLimit||structural&&hits.length+near.length>=3
 });
 const [entry,next]=ranked;
 if(!entry)return null;
 // La distancia puede ordenar alternativas ADS, pero no convertir un
 // frente fuera de margen en una sugerencia por coincidencia de detalles.
 if(q.visual&&ratio&&(entry.key||entry.saved)&&entry.silhouette&&
    Math.abs(Math.log(ratio/entry.silhouette.ratio))>=lotVisualLimit)return null;
 const score=lotScore(entry,q,ratio);
 if(score>.26)return null;
 // Un empate no se resuelve según el orden de los archivos.
 const lead=next?lotScore(next,q,ratio)-score:Infinity;
 const closeChoice=!!q.visual&&lead<(structural ? .025 : 1e-6);
 if(closeChoice&&(fixed||!ratio||!confirmLotChoice(ranked,q,scan,lead)))return null;
 const proposal=lotProposal(entry,q);
 if(closeChoice&&Object.keys(proposal.tuning).length)return null;
 const preferred=!fixed&&(!reference||!reference.unidentified&&
  (!lotDetailsMatch(reference,q)||score<lotScore(reference,q,ratio)||
   score===lotScore(reference,q,ratio)&&!entry.lockTuning));
 return {entry,preferred,proposal,closeChoice}
}
function lotAlternative(answer,q,tee){
 if($('apply').disabled||!tee&&!answer.entry)return {reference:null,fixed:false};
 if(!tee)return {reference:catalogProfile(answer.entry,q.family),fixed:!!answer.same};
 const option=photoSelection(answer);
 if(option){
  const {w,h,sl}=option.profile;
  return {reference:{ratio:w/h,armRatio:sl/h,tags:[],sleeve:'short',bodies:option.profile.bodies},
   fixed:$('photoBase').value!=='auto'}
 }
 const pick=Number($('base').value),base=catalog[pick<0?ranking(answer)[0].id:pick];
 const {ratio,armRatio}=lotReading(base);
 return {reference:{ratio,armRatio,sleeve:'short',tags:base.yoke===100?['Canesú']:[]},
  fixed:pick>=0||photoOptions.length>0&&$('photoBase').value==='native'}
}
function lotChangeText(proposal){
 return [['Ancho',proposal.width],['Largo',proposal.length],['Manga',proposal.sleeve]]
  .filter(([,n])=>n).map(([k,n])=>k+' '+(n>0?'+':'')+n+' %').join(' · ')
}
function reviewLotSuggestion(answer,q,tee,cards,proposalForCatalog){
 const {reference,fixed}=lotAlternative(answer,q,tee);
 const entries=answer.locals||comparisonEntries();
 const match=lotCandidate(entries,q,reference,fixed,answer.scan);
 if(match&&q.preferWorkshop&&!fixed)match.preferred=true;
 $('lotAnswer').textContent=q.visual?'Ver opciones de mi carpeta':'Comparar respuesta con mis moldes';
 if(!match){
  if(tee)cards(()=>showMatches(null,null,lotRanking(entries,q).slice(0,6),q,proposalForCatalog));
  if(q.visual&&!tee){
   // Mostrar también moldes con mangas sin identificar si el filtro quedó vacío.
   // Son alternativas manuales, nunca una propuesta de adaptación.
   cards(()=>{
    const ranked=lotRanking(entries,q);
    const options=ranked.length?ranked:lotRanking(entries,{family:q.family,tags:q.tags}).filter(e=>!e.sleeve);
    showMatches(answer.entry,null,options.slice(0,6),q,proposalForCatalog)
   })
  }
  $('summary').textContent+=q.visual&&!tee&&answer.entry?'\nSin una coincidencia clara en tus moldes. Podés comparar las alternativas.':
   q.tags?.length>=2?'\nCompará las opciones por construcción. No hay una única coincidencia clara.':
   q.ratio?'\nSin coincidencia clara en la carpeta. Podés revisar las alternativas.':
   '\nSin proporción fiable. Elegí una copia o probá con una foto de frente.';
  return null
 }
 const {entry,preferred}=match;
 const origin=entry.saved?'Mis moldes':'Carpeta ADS';
 const proposal=match.proposal=q.preferWorkshop?{tuning:{}}:preserveLotTuning(entry,match.proposal);
 const svg=shelfDrawing(entry.saved||entry);
 if(!svg)throw Error('Vista no disponible');
 cards(()=>{
  const related=q.visual&&!tee?[entry,...lotRanking(entries,q).filter(e=>e!==entry).slice(0,5)]:null;
  showMatches(answer.entry,match,related,q,proposalForCatalog)
 });
 const value=n=>n.toFixed(2).replace('.',',');
 const details=[folderFamily(entry),entry.sleeve&&({long:'Manga larga',short:'Manga corta',both:'Dos mangas',none:'Sin manga'})[entry.sleeve],
  ...entry.tags,entry.sizes.length?'Talle '+entry.sizes.map(lotSize).join(' / '):'Verificá el talle'];
 $('lotSuggestedName').textContent=entry.saved?entry.path:audienceCaption(entry)+' · '+entry.path;
 $('lotReason').textContent=[details.filter(Boolean).join(' · '),traitSummary(entry,q),
  q.ratio?'Ancho/largo estimado · foto '+value(q.ratio)+(entry.silhouette?' · frente armado ':' · pieza ')+value(entry.silhouette?.ratio||entry.ratio)+
  (reference&&!reference.unidentified?' · otra base '+value(reference.silhouette?.ratio||reference.ratio):''):
  proposal.design?'Propuesta de diseño por cuerpo corto y amplio. Revisá el ruedo.':'Sin proporción fiable. Solo se propone la copia.'].filter(Boolean).join('\n');
 $('lotThumb').innerHTML=svg;
 $('lotAdjust').textContent=match.closeChoice?'La lectura y la silueta coinciden. Hay opciones parecidas. Revisá la copia sin ajustes.':
  (entry.byShape?'Verificá la prenda y las piezas antes de aplicar.\n':'')+
  (lotChangeText(proposal)||(proposal.usable?'Proporciones cercanas. Se conserva la forma.':'Solo copia. Revisá las piezas antes de ajustar.'));
 $('lotSuggestedTitle').textContent=(preferred?'Sugerido · ':'Otra opción · ')+origin;
 const label=(lotChangeText(proposal)?'Adaptar copia':'Abrir copia')+(entry.saved?' de Mis moldes':' ADS');
 $('lotSuggestion').hidden=false;
 $('otherBase').hidden=$('apply').disabled;
 if(preferred){
  $('summary').textContent=$('summary').textContent.replace(/^(Base sugerida|Sugerencia|Sugerido del catálogo) · /,'Otra base · ')
   .replace('Sin base sugerida','Sin sugerencia del catálogo').replace('\nElegí una base manualmente en Catálogo.','')
   .replace('\nAjustes de forma · ','\nAjustes solo para el catálogo · ');
  $('otherBase').textContent=tee?'Usar la otra base':'Usar la base del catálogo';
  $('apply').textContent=label;$('apply').disabled=false;
 }else{
  $('otherBase').textContent=label;
  if(!tee)$('apply').textContent='Usar '+answer.entry.name
 }
 return match
}
function preserveLotTuning(entry,proposal){
 if(!pattern||!sameDxf(entry.saved||lotSource(entry))||!Object.keys(params.tuning).length)return proposal;
 // No ajustar solo un lado cuando el modelista ya retocó la otra pieza.
 return {...proposal,tuning:{},width:0,length:0,sleeve:0,usable:false}
}
function applySuggestedLot({entry,proposal},query){
 if(entry.saved&&![...originals,...connectorLot].includes(entry.saved))throw Error('Volvé a elegir el original guardado.');
 const source=entry.saved||lotSource(entry);
 if(!sameDxf(source)&&!openPattern(source,'',null,currentPhoto))return;
 referenceDetails(query);
 const changes=Object.entries(proposal.tuning).filter(([k,n])=>params.tuning[k]!==n);
 if(changes.length){
  remember(lastSnap());
  Object.assign(params.tuning,proposal.tuning);
  mode='both';mark=[];walkStart=null;lastChange=null;
  draw();fitAll()
 }
 toggleReading(false);$('answer').value='';
 if(!changes.length)draw();
 $('status').textContent=(entry.saved?'Copia de Mis moldes. ':'Copia de tu carpeta. ')+'Revisá talle y uniones. '+(dxfScale()?'Verificá la escala.':'Calibrá con Medir antes del DXF.')
}
function lotReading(reading){
 const {fit,length,sleeve,yoke,shoulder}=reading;
 const tags=[shoulder>=70&&'Hombro caído',fit>=70&&'Cuerpo amplio',yoke===100&&'Canesú'].filter(Boolean);
 return {family:'REMERAS',sleeve:'short',reading,yoke,visual:true,tags,
  ratio:fit==null||length==null?null:.76+(fit-48)/215-(length-55)*.003,
  armRatio:sleeve==null?null:.31+(sleeve-35)/260}
}
function lotBodySteps(shape,delta,width,length){
 // La banda no se estira junto con el cuerpo. Comparar los redondeos
 // vecinos sin sumar más retoques que los del reparto inicial.
 const body=shape.band?Math.max(shape.band,1-shape.band):1;
 const error=(w,h)=>Math.abs(Math.log((100+w)/(100+h*body))-delta);
 let best=error(width,length),w=width,h=length;
 for(const [x,y] of [[width-Math.sign(width),length],[width,length-Math.sign(length)]]){
  const distance=error(x,y);
  if(distance<best){best=distance;w=x;h=y}
 }
 return [w,h]
}
function lotProposal(e,q){
 const tuning={},limit=(x,n)=>clamp(Math.round(x),-n,n);
 const ratio=lotRatio(q),diff=ratio?Math.log(ratio/e.ratio):0;
 const compatible=q.garment?e.family===q.family&&lotDetailsMatch(e,q):q.reading?e.family==='REMERAS':
  q.automatic?lotMatches(e,q.family)&&lotDetailsMatch(e,q):!q.rect||!q.family||
  (q.family==='REMERAS'?lotUpper(e.family):lotLower(e.family));
 // El armado ordena las opciones. Un ancho incompatible con la pieza
 // original no debe invertir el sentido de un ajuste ni definir su escala.
 const assembledDiff=ratio&&e.silhouette?Math.log(ratio/e.silhouette.ratio):diff;
 const margin=q.visual?lotVisualLimit:.30;
 const safe=e.family!=='ENTERITOS'&&!q.worn&&!q.uncertain&&!compareTraits(e,q).conflicts.length&&!e.partial&&!e.tags?.includes('Panel lateral')&&
  (!q.visual||!missingConstruction(e,q))&&
  Math.abs(assembledDiff)<margin&&(diff===0||Math.sign(assembledDiff)===Math.sign(diff));
 const design=!ratio&&q.visual&&q.family==='CAMPERAS'&&q.waistLength&&q.wideBody&&
  e.silhouette?.ratio<1&&['Cierre','Cuello alto'].every(t=>q.tags.includes(t)&&e.tags.includes(t));
 const usable=compatible&&safe&&!e.lockTuning&&e.bodies.length&&(ratio||q.reading||design)&&Math.abs(diff)<margin;
 const amounts=q.reading?fitAmounts({fit:clamp(48+(e.ratio-.76)*215,0,100),
  sleeve:clamp(35+((e.armRatio??.31)-.31)*260,0,100)},q.reading):null;
 const delta=e.silhouette?assembledDiff:diff;
 let width=usable?limit(amounts?amounts.width:50*delta,3):0;
 let length=usable?limit(amounts?amounts.length:-50*delta,5):0;
 if(usable&&design){width=2;length=-2}
 else if(usable&&q.visual&&!amounts&&e.silhouette&&lotUpper(e.family)){
  [width,length]=lotBodySteps(e.silhouette,delta,width,length)
 }
 const armBase=e.silhouette?.sleeve?.length||e.armRatio;
 const armDelta=q.armRatio&&armBase?Math.log(q.armRatio/armBase):null;
 const sleeve=usable&&!design&&!q.automatic&&q.armRatio&&e.arm&&q.sleeve===e.sleeve&&
  (amounts||!q.visual||armDelta!=null&&Math.abs(armDelta)<.18)?
  limit(amounts?amounts.sleeve:q.visual?100*armDelta+length:50*(q.armRatio-e.armRatio),7):0;
 for(const [i,y] of e.bodies){
  if(width)tuning[(y?'w':'h')+i]=width;
  if(length)tuning[(y?'h':'w')+i]=length
 }
 if(sleeve)tuning[(e.arm[1]?'h':'w')+e.arm[0]]=sleeve;
 return {width,length,sleeve,tuning,usable:!!usable,design:!!(usable&&design)}
}

// Segunda pasada para prendas lisas sobre una persona. Solo sugiere un recuadro
// si se ven dos costados, una transición en el ruedo y una zona de mangas más ancha.
function lotTorso(data,w,h){
 if(w<48||h<70||w>h*1.25||w*h>160000||data.length!==w*h*4)return null;
 const med=v=>v.sort((a,b)=>a-b)[v.length>>1];
 const color=(x,y)=>{
  const k=4*(x+w*y),r=data[k],g=data[k+1],b=data[k+2];
  return [(r+g+b)/3,r-g,g-b]
 };
 const sample=(x,y,rx,ry)=>{
  const c=[[],[],[]];
  for(let i=x-rx;i<=x+rx;i++)for(let j=y-ry;j<=y+ry;j++)color(i,j).forEach((v,k)=>c[k].push(v));
  return c.map(med)
 };
 const cx=Math.floor(w/2),cy=Math.floor(h/2);
 const target=sample(cx,cy,Math.floor(.1*w),Math.floor(.09*h));
 const dist=(a,b)=>Math.hypot((a[0]-b[0])*.48,(a[1]-b[1])*1.9,(a[2]-b[2])*1.9);
 const rows=[],density=[];
 for(let y=2;y<h-2;y++){
  const l=sample(2,y,2,2),r=sample(w-3,y,2,2);
  const candidates=[];
  for(let x=3;x<w-3;x++){
   const pixel=color(x,y),bg=x<cx?l:r;
   const delta=dist(pixel,bg);
   if(data[4*(x+w*y)+3]>180&&delta>5.5&&dist(pixel,target)<Math.min(29,delta*2.7))candidates.push(x)
  }
  density[y]=candidates.length;
  const groups=[];
  for(const x of candidates){
   const g=groups.at(-1);
   if(g&&x-g.at(-1)<=Math.max(3,w*.04))g.push(x);
   else groups.push([x])
  }
  const hits=groups.find(g=>g[0]<=cx&&g.at(-1)>=cx);
  if(!hits||hits.length<w*.17)continue;
  const a=hits[Math.floor(.04*hits.length)],b=hits[Math.floor(.96*hits.length)];
  if(a<.045*w||b>.955*w||a>cx||b<cx||hits.length<.55*(b-a))continue;
  rows[y]={x:(a+b)/2,width:(b-a+1)/.92}
 }
 if(!rows[cy])return null;
 let top=cy,bottom=cy;
 for(const dir of [-1,1]){
  let gap=0;
  for(let y=cy;y>0&&y<h;y+=dir){
   if(!rows[y]){if(++gap>Math.max(3,h*.055))break;continue}
   gap=0;
   if(dir<0)top=y;else bottom=y
  }
 }
 const height=bottom-top+1;
 if(top<.08*h||bottom>.95*h||height<h*.26||height>h*.76)return null;
 if(density.slice(bottom+1).filter(n=>n>w*.25).length>h*.055)return null;
 const range=(a,b)=>rows.slice(top+Math.floor(a*height),top+Math.floor(b*height)).filter(Boolean);
 const body=range(.6,.92),chest=range(.16,.42);
 if(body.length<height*.14||chest.length<height*.15)return null;
 const width=med(body.map(r=>r.width)),x=med(body.map(r=>r.x)),wide=chest.map(r=>r.width).sort((a,b)=>a-b)[Math.floor(chest.length*.75)];
 const ratio=width/height;
 if(ratio<.38||ratio>1.3||wide<width*1.06||wide>width*2.4)return null;
 const rect=[(x-width/2)/w,top/h,width/w,height/h];
 if(rect[0]<0||rect[0]+rect[2]>1)return null;
 return {ratio,rect,family:wide>=width*1.13?'REMERAS':'',worn:true}
}

// Interfaz de la biblioteca
// Solo se retienen proporciones de la referencia actual. El largo aparente de
// una manga en la imagen orienta la búsqueda pero no determina su ajuste.
// Segunda pista solo para una remera de manga incierta. Buscar dos extremos
// por fuera del ruedo en una vista completa y con buen contraste. No medir
// el largo físico ni reutilizar esta máscara para adaptar un molde.
function sleeveOutline(data,w,h){
 if(w<60||h<60||data.length!==w*h*4)return '';
 const median=a=>a.sort((a,b)=>a-b)[a.length>>1];
 const border=[];
 for(let y=0;y<h;y++)border.push(y*w,y*w+w-1);
 for(let x=1;x<w-1;x++)border.push(x,(h-1)*w+x);
 const bg=[0,1,2].map(c=>median(border.map(i=>data[4*i+c])));
 const delta=i=>Math.max(...bg.map((v,c)=>Math.abs(data[4*i+c]-v)));
 const limit=Math.max(55,median(border.map(delta))*3);
 if(limit>110||border.filter(i=>delta(i)>limit).length>border.length*.06)return '';
 const rows=[];
 for(let y=0;y<h;y++){
  let left=w,right=-1,n=0;
  for(let x=0;x<w;x++){
   const i=y*w+x;
   if(data[4*i+3]<200||delta(i)<=limit)continue;
   left=Math.min(left,x);right=x;n++
  }
  if(n>w*.22)rows.push({left,right,y,n})
 }
 const length=rows.length;
 if(length<h*.4||rows[0].y<2||rows.at(-1).y>=h-2||rows.at(-1).y-rows[0].y>length*1.04)return '';
 const band=(a,b)=>rows.slice(Math.floor(a*length),Math.floor(b*length));
 const hem=band(.9,.97),left=median(hem.map(r=>r.left)),right=median(hem.map(r=>r.right)),width=right-left;
 if(width<w*.28||width>length*1.3||hem.some(r=>r.n<width*.8))return '';
 const side=band(.28,.78);
 if(side.some(r=>r.left<2||r.right>=w-2))return '';
 // Ambos costados deben prolongarse hasta el tercio inferior. Un solo
 // brazo separado o una franja ancha aislada no alcanzan.
 const both=r=>r.left<left-width*.08&&r.right>right+width*.08&&r.n>width*.8;
 return side.filter(both).length>side.length*.75&&band(.68,.78).every(both)?'larga':''
}
function sleeveFromPhoto(){
 const img=$('picture');
 if(!currentPhoto||img?.src!==currentPhoto||!img.complete||!img.naturalWidth||
    $('garmentDetail').value.trim()||photoScan?.worn||photoScan?.uncertain)return '';
 try{
  const c=document.createElement('canvas'),f=Math.min(1,320/Math.max(img.naturalWidth,img.naturalHeight));
  c.width=Math.round(img.naturalWidth*f);c.height=Math.round(img.naturalHeight*f);
  const ctx=c.getContext('2d');ctx.drawImage(img,0,0,c.width,c.height);
  return sleeveOutline(ctx.getImageData(0,0,c.width,c.height).data,c.width,c.height)
 }catch{return ''}
}
let photoScan=null;
function scanPhoto(img){
 const w=img.naturalWidth,h=img.naturalHeight;
 if(!w||!h)return null;
 try{
  const c=document.createElement('canvas'),f=Math.min(1,320/Math.max(w,h));
  c.width=Math.max(1,Math.round(w*f));c.height=Math.max(1,Math.round(h*f));
  const ctx=c.getContext('2d');ctx.drawImage(img,0,0,c.width,c.height);
  const pixels=ctx.getImageData(0,0,c.width,c.height).data;
  const shape=lotPhotoShape(pixels,c.width,c.height)||lotTorso(pixels,c.width,c.height);
  return shape?{...shape,automatic:true,visual:true}:null
 }catch{return null}
}
let lotQuery={},lotPage=0,lotPick=null,lotCorner=null,lotScan=null,lotRequest=0;
// Los ADS sueltos y las subcarpetas se reconocen sin exigir un índice previo.
function lotCategory(path,foldersOnly=false){
 const title=lotPlain(path.replace(/\.ads$/i,'')).split('/'),file=title.pop();
 const names=Object.entries(lotFamilies);
 for(const dir of title.reverse()){
  const hit=names.find(([key,label])=>key===dir||lotPlain(label)===dir);
  if(hit)return hit[0]
 }
 if(foldersOnly)return 'OTROS';
 const words=file.split(/[^A-Z]+/);
 const hit=names.find(([key,label])=>words.includes(key)||words.includes(lotPlain(label)));
 if(hit)return hit[0];
 if(words.some(x=>['CAMISETA','MUSCULOSA','REM'].includes(x)))return 'REMERAS';
 if(words.some(x=>['PANT','JOGGING','JOGGER','JOGGERS','JEAN','JEANS'].includes(x)))return 'PANTALONES';
 if(words.some(x=>['JUMPSUIT','MAMELUCO','MONO'].includes(x)))return 'ENTERITOS';
 return 'OTROS'
}
async function scanLotFiles(files,progress=()=>{},cancel=()=>false){
 const entries=[],drawings=Object.create(null),issues=[],seen=new Set();
 const candidates=files.filter(f=>/\.ads$/i.test(f.webkitRelativePath));
 let bytes=0,total=0;
 for(const [i,file] of candidates.entries()){
  if(cancel())throw Error('Lectura cancelada.');
  if(i>=1500){issues.push('Se alcanzó el máximo de 1500 archivos.');break}
  const rel=file.webkitRelativePath,path=rel.slice(rel.indexOf('/')+1),name=path.split('/').at(-1);
  progress(i,candidates.length);
  if(seen.has(path)){issues.push(path+' · ruta repetida');continue}
  seen.add(path);
  if(!file.size||file.size>2097152){issues.push(path+' · vacío o mayor a 2 MB');continue}
  bytes+=file.size;
  if(bytes>134217728){issues.push('Se alcanzó el límite de 128 MB.');break}
  try{
   const raw=await file.arrayBuffer();
   if(cancel())throw Error();
   const {model,labels}=adsReader.read(new Uint8Array(raw),name);
   if(!model)throw Error();
   // Elegir directamente BUZOS debe dar la misma categoría que elegir su carpeta madre.
   const key=adsGeometryKey(model.source.text),meta=folderDescription(lotCategory(rel,true),name,model.parts);
   if(drawings[key]&&drawings[key]!==model.source.text||!Number.isFinite(meta.ratio)||meta.ratio<=0)throw Error();
   if(!drawings[key])total+=model.source.text.length;
   if(total>50000000){issues.push('Se alcanzó el límite de contornos para esta sesión.');break}
   drawings[key]=model.source.text;
   entries.push({...meta,path,audiencePath:rel,name,key,sizes:labels.filter(Boolean),version:model.version,pieces:model.parts.length})
  }catch{
   if(cancel())throw Error('Lectura cancelada.');
   issues.push(path+' · no se recuperaron contornos editables')
  }
  if((i+1)%8===0)await new Promise(ok=>setTimeout(ok,0))
 }
 return {name:files[0]?.webkitRelativePath.split('/')[0]||'Agregar moldes',entries,drawings,issues}
}
function localLotFiles(text){
 const files=[],issues=[];
 const lines=text.split(/\r?\n/);
 if(lines.shift()!=='HilvanCarpeta1')throw Error('Formato de biblioteca local inválido.');
 const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 for(const line of lines){
  if(!line)continue;
  if(line==='!limite'){issues.push('Se alcanzó un límite de lectura. Revisá la cantidad de archivos o el tamaño del lote.');continue}
  if(line==='!carpeta'){issues.push('No se encontró la carpeta Agregar moldes junto al programa.');continue}
  const split=line.indexOf(':'),raw=line.slice(split+1);
  if(split<0)throw Error('Entrada local incompleta.');
  const path=new TextDecoder().decode(decode(line.slice(0,split)));
  if(raw.startsWith('!')){issues.push((path||'Agregar moldes')+' · '+raw.slice(1));continue}
  files.push({webkitRelativePath:'Agregar moldes/'+path,size:raw.length/4*3-(raw.endsWith('==')?2:raw.endsWith('=')?1:0),
   arrayBuffer:async()=>decode(raw).buffer})
 }
 return {files,issues}
}
function showLotIssues(issues){
 $('lotOmissions').hidden=!issues.length;
 $('lotOmittedCount').textContent='Revisar omisiones · '+issues.length;
 const list=$('lotOmittedList');list.replaceChildren();
 for(const reason of issues){
  const li=document.createElement('li');li.textContent=reason;list.append(li)
 }
 if(issues.length)$('lotPrivate').textContent+=' · Revisar '+issues.length
}
let localScan=false;
async function startLocalLibrary(){
 const el=$('lotBoot');
 if(!el.textContent)return;
 const id=++lotRequest;
 const stale=()=>id!==lotRequest;
 localScan=true;linkBusy(true);
 try{
  const {files,issues}=localLotFiles(el.textContent);
  el.textContent='';
  const lot=await scanLotFiles(files,(i,n)=>{
   $('linkProgress').max=n;$('linkProgress').value=i;
   $('linkState').textContent=$('lotPrivate').textContent='Leyendo ADS · '+(i+1)+' de '+n
  },stale);
  if(stale())return;
  if(lot.entries.length)setPhotoLot(lot);
  else $('lotPrivate').textContent=files.length?'Sin moldes editables':'Pegá tus ADS en Agregar moldes y volvé a abrir';
  showLotIssues(issues.concat(lot.issues));
  $('linkState').textContent=$('lotPrivate').textContent;
  $('linkForget').hidden=!photoLot;
  if(photoLot&&currentPhoto&&!params&&photoAvailable()&&!reviewingPhotoAnswer())openLotPhoto()
 }catch(err){
  if(!stale())$('linkState').textContent=$('lotPrivate').textContent='Revisá Agregar moldes. '+err.message
 }finally{
  el.textContent='';
  if(!stale()){linkBusy(false);localScan=false}
 }
}
function closeLotFolder(){
 lotRequest++;
 if(localScan){localScan=false;$('lotPrivate').textContent='Lectura cancelada · Elegí una carpeta o volvé a abrir Hilván'}
 linkBusy(false);$('linkLot').close()
}
async function readPhotoLot(files,progress=()=>{},cancel=()=>false){
 const inventory=files.find(f=>/^[^/]+\/hilvan-lote\.json$/i.test(f.webkitRelativePath));
 if(!inventory)throw Error('Elegí la carpeta que contiene hilvan-lote.json, junto a las subcarpetas de moldes.');
 const root=inventory.webkitRelativePath.split('/')[0];
 if(inventory.size>1048576)throw Error('La lista de moldes supera 1 MB.');
 let list;
 try{list=JSON.parse(await inventory.text())}catch{throw Error('No se pudo leer hilvan-lote.json. Revisá la copia de la carpeta.')}
 if(list?.format!=='HilvanLote1'||!Array.isArray(list.entries)||!list.entries.length||list.entries.length>1500)
  throw Error('Lista de moldes incompatible. Se admiten entre 1 y 1500 entradas.');
 const paths=new Map(),expected=new Set(),entries=[],drawings=Object.create(null);
 for(const f of files){
  const path=f.webkitRelativePath;
  if(!path?.startsWith(root+'/')||!path.toLowerCase().endsWith('.ads'))continue;
  if(paths.has(path))throw Error('Ruta repetida en la carpeta.');
  paths.set(path,f)
 }
 let bytes=0;
 for(const item of list.entries){
  const path=item?.path;
  if(typeof path!=='string'||path.length>768||!path.toLowerCase().endsWith('.ads')||
    path.split('/').some(s=>!s||s==='.'||s==='..'||/[\\:\x00-\x1f]/.test(s))||
    !Object.hasOwn(lotFamilies,path.split('/')[0]))throw Error('Ruta o categoría inválida en la lista de moldes.');
  if(expected.has(path))throw Error('Ruta repetida en la lista de moldes.');
  expected.add(path);
  if(typeof item.key!=='string'||!/^[a-f0-9]{24}$/.test(item.key)||!Array.isArray(item.sizes)||
    item.sizes.length>200||item.sizes.some(s=>typeof s!=='string'||s.length>100))throw Error('Ficha inválida para '+path);
  const f=paths.get(root+'/'+path);
  if(!f)throw Error('Falta '+path+'. Copiá la carpeta completa y volvé a elegirla.');
  if(!f.size||f.size>2097152)throw Error('Revisá el tamaño de '+path+'. Máximo 2 MB por ADS.');
  bytes+=f.size
 }
 if(bytes>536870912)throw Error('El lote supera 512 MB. Revisá la carpeta.');
 let total=0;
 for(const {path,key,sizes} of list.entries){
  if(cancel())throw Error('Lectura cancelada.');
  const file=paths.get(root+'/'+path),name=file.name;
  progress(entries.length,list.entries.length);
  let model;
  try{
   const data=await file.arrayBuffer();
   if(cancel())throw Error();
   model=adsReader.read(new Uint8Array(data),name).model
  }catch{ /* No se instala una biblioteca parcial. */ }
  if(cancel())throw Error('Lectura cancelada.');
  if(!model)throw Error('No se pudo recuperar '+path+'. Revisá el archivo.');
  const text=model.source.text;
  if(adsGeometryKey(text)!==key||(drawings[key]&&drawings[key]!==text))throw Error('El dibujo no coincide con la lista. Revisá '+path);
  if(!drawings[key])total+=text.length;
  if(total>50000000)throw Error('Hay demasiados contornos para esta sesión.');
  drawings[key]=text;
  const meta=folderDescription(path.split('/')[0],name,model.parts);
  if(!Number.isFinite(meta.ratio)||meta.ratio<=0)throw Error('Proporciones inválidas en '+path);
  entries.push({...meta,path,name,key,sizes,version:model.version,pieces:model.parts.length})
 }
 return {name:root,entries,drawings}
}
function reviewingPhotoAnswer(){
 return !$('dialog').hidden&&!!$('answer').value.trim()
}
function setPhotoLot(data){
 if($('lotPhotoDialog').open)$('lotPhotoDialog').close();
 photoLot=data;
 resetLotAudience(data);
 showLotIssues([]);
 lotPick=lotScan=lotCorner=null;lotQuery={};lotPage=0;
 $('lpCards').replaceChildren();$('lpChoice').textContent=$('lpAxis').textContent=$('lpCm').value='';
 $('lpOutline').innerHTML=$('lpAssemblyText').textContent='';$('lpAssembly').hidden=true;
 $('lpTraitOptions').replaceChildren();$('lpTraits').hidden=$('lpDetail').hidden=true;
 $('lpRead').textContent=$('lpConstruction').textContent='';
 $('lpApply').disabled=$('lpBase').disabled=true;lotFrame(null);
 $('lpImage').onload=null;$('lpImage').removeAttribute?.('src');
 $('lpSearch').value='';$('lpTitle').textContent='Comparar foto con mis moldes';
 for(const id of ['lpSize','lpFeature','lpFamily'])$(id).replaceChildren();
 $('lpChanges').textContent=$('lpResults').textContent=$('lpError').textContent=$('linkState').textContent='';
 adsCmProfiles.clear();
 if(data)for(const key of Object.keys(data.drawings))adsCmProfiles.add(key);
 lotStorageKey=lotProfileId();lotScale=loadLotScale();lotTemporary=false;
 refreshShelfLot();
 refreshFolderGarments();
 if(pattern?.ads){pattern.estimatedCm=preparePattern(pattern.source).estimatedCm;draw()}
 $('lotPrivate').textContent=data?data.name+' · '+lotCount()+' en esta pestaña':'Vinculá tu biblioteca para comparar fotos';
 $('lotPhotoOpen').textContent=data?'Comparar con mi lote':'Vincular carpeta';
 if(!$('dialog').hidden)updateGarment(false)
}
function lotCount(){
 const n=photoLot.entries.length;
 return n===1?'1 molde':n+' moldes'
}
function linkBusy(busy){
 $('linkProgress').hidden=!busy;
 $('linkChoose').disabled=$('linkForget').disabled=busy;
 $('linkClose').textContent=busy?'Cancelar':'Cerrar'
}
function openLinkLot(){
 if(drag||$('linkLot').open)return;
 linkBusy(localScan);
 $('linkState').textContent=$('lotPrivate').textContent;
 $('linkForget').hidden=!photoLot;
 $('linkChoose').textContent=photoLot?'Cambiar carpeta':'Elegir carpeta';
 $('linkLot').showModal()
}
$('lotFolderOpen').onclick=openLinkLot;
$('shelfManage').onclick=openLinkLot;
$('linkChoose').onclick=()=>$('linkFiles').click();
$('linkClose').onclick=closeLotFolder;
$('linkLot').oncancel=event=>{event.preventDefault();closeLotFolder()};
$('linkForget').onclick=()=>{lotRequest++;setPhotoLot(null);$('linkLot').close()};
$('linkFiles').onchange=async event=>{
 const input=event.target,files=Array.from(input.files);
 input.value='';
 if(!files.length||!$('linkLot').open)return;
 const id=++lotRequest,stale=()=>id!==lotRequest||!$('linkLot').open;
 linkBusy(true);
 try{
  const read=files.some(f=>/^[^/]+\/hilvan-lote\.json$/i.test(f.webkitRelativePath))?readPhotoLot:scanLotFiles;
  const data=await read(files,(i,n)=>{
   $('linkProgress').max=n;$('linkProgress').value=i;
   $('linkState').textContent='Verificando molde '+(i+1)+' de '+n+'…'
  },stale);
  if(stale())return;
  if(!data.entries.length){
   $('linkState').textContent='No se encontraron ADS editables.'+(photoLot?' Se mantiene la carpeta anterior.':'');
   showLotIssues(data.issues||[]);return
  }
  setPhotoLot(data);showLotIssues(data.issues||[]);$('linkLot').close();
  if(currentPhoto&&!$('patterns').open&&!$('linkLot').dataset.fromLibrary&&!reviewingPhotoAnswer())openLotPhoto()
 }catch(err){
  if(!stale())$('linkState').textContent=err.message+(photoLot?' Se mantiene la carpeta anterior.':'')
 }finally{if(id===lotRequest)linkBusy(false)}
};
function lotOptions(id,list,first){
 const el=$(id);el.replaceChildren();
 for(const [value,label] of [['',first],...list]){
  const o=document.createElement('option');o.value=value;o.textContent=label;el.append(o)
 }
 el.value=''
}
function samePhotoRegion(family){
 const source=lotQuery.family;
 if(!source||family===source)return true;
 if(!lotQuery.rect)return false;
 return lotUpper(source)&&(family==='upper'||lotUpper(family))||
  lotLower(source)&&(family==='lower'||lotLower(family))
}
function lotFilters(){
 const family=$('lpFamily').value;
 const entries=comparisonEntries().concat(photoCatalog()).filter(e=>lotMatches(e,family));
 const values=k=>[...new Set(entries.flatMap(e=>k==='sizes'?e.sizes.map(lotSize):e.tags))].sort((a,b)=>a.localeCompare(b,'es',{numeric:true})).map(v=>[v,v]);
 lotOptions('lpSize',values('sizes'),'Todos');
 lotOptions('lpFeature',values('tags'),'Todos');
 $('lpSleeve').disabled=!lotUpper(family)&&family!=='upper';
 const match=samePhotoRegion(family);
 const exact=lotQuery.reading||lotQuery.garment&&(!lotQuery.visual||!entries.some(e=>!e.sleeve));
 $('lpSleeve').value=match&&!$('lpSleeve').disabled&&(exact||entries.some(e=>lotDetailsMatch(e,lotQuery)))?lotQuery.sleeve||'':'';
 if(match&&lotQuery.feature&&entries.some(e=>e.tags.includes(lotQuery.feature)))$('lpFeature').value=lotQuery.feature;
 initTraitOptions(family);
 $('lpSearch').value='';
 lotList()
}
// Una selección manual solo modifica la comparación en curso, nunca la lectura original.
function initTraitOptions(family){
 const panel=$('lpTraits'),options=$('lpTraitOptions');
 panel.open=false;options.replaceChildren();
 panel.hidden=!family||['all','upper','lower','OTROS','ACCESORIOS'].includes(family);
 if(panel.hidden)return;
 const initial=family===lotQuery.family?lotQuery.tags||[]:[];
 for(const tag of traitNames(family)){
  const button=document.createElement('button');
  button.value=tag;
  button.onclick=()=>{
   const selected=!button.activeTrait;
   if(selected)for(const other of options.children){
    if(incompatibleTraits.some(group=>group.includes(tag)&&group.includes(other.value)))activateTrait(other,false)
   }
   activateTrait(button,selected);lotList()
  };
  activateTrait(button,initial.includes(tag));options.append(button)
 }
}
function activateTrait(button,selected){
 button.activeTrait=selected;
 button.setAttribute('aria-pressed',String(selected));button.textContent=(selected?'✓ ':'')+button.value
}
function lotSource(e){
 const text=photoLot?.drawings[e.key];
 if(!text?.startsWith('HilvanADS1\n')||!photoLot.entries.includes(e)||!adsCmProfiles.has(e.key)||adsGeometryKey(text)!==e.key)
  throw Error('El molde no coincide con la carpeta actual. Revisá la selección.');
 return {name:e.name,text}
}
function lotDrawing(e){
 const source=lotSource(e);
 const model=preparePattern(source);
 if(!model.estimatedCm)throw Error('El molde no coincide con la biblioteca.');
 const part=model.parts[e.primary],b=box(points(part.nodes));
 const span=e.vertical?b.h:b.w,pad=Math.max(b.w,b.h)*.1;
 const line=e.vertical?[b.x-pad/2,b.y,b.x-pad/2,b.y+b.h]:[b.x,b.y+b.h+pad/2,b.x+b.w,b.y+b.h+pad/2];
 // Solo números del contorno validado. Los nombres y rótulos se insertan como texto.
 const svg='<svg aria-hidden="true" viewBox="'+[b.x-pad,b.y-pad,b.w+2*pad,b.h+2*pad].join(' ')+'">'+
  '<path d="'+contour(part.nodes)+'" fill="var(--piece)" stroke="var(--edge)" stroke-width="'+pad*.15+'"/>'+
  '<path d="M '+line.join(' ')+'" stroke="var(--mark)" stroke-linecap="round" stroke-width="'+pad*.32+'"/></svg>';
 return {e,span,source,svg,label:part.label}
}
function lotList(start=0,index=0){
 lotPick=null;lotPage=start;
 $('lpCm').value='';$('lpError').textContent='';
 $('lpAssembly').hidden=$('lpDetail').hidden=true;$('lpApply').disabled=$('lpBase').disabled=true;
 const cards=$('lpCards');cards.replaceChildren();
 const family=$('lpFamily').value;
 const q={...(samePhotoRegion(family)?lotQuery:{}),family,size:$('lpSize').value,sleeve:$('lpSleeve').value,
  feature:$('lpFeature').value,search:$('lpSearch').value.trim()};
 if(q.sleeve!==lotQuery.sleeve)q.armRatio=null;
 if(!$('lpTraits').hidden){
  q.tags=[...$('lpTraitOptions').children].filter(b=>b.activeTrait).map(b=>b.value);
  if(q.wideBody&&!q.tags.includes('Cuerpo amplio'))q.wideBody=false;
  if(q.tags.length)q.visual=true;
  $('lpTraitTitle').textContent='Rasgos de la prenda'+(q.tags.length?' · '+q.tags.length+' marcados':' · Elegir')
 }
 const ratio=lotRatio(q);
 if((q.garment||q.marked)&&!lotCorner)$('lpRead').textContent=ratio?
  (q.marked?'Marcado a mano':q.garment)+' · ancho / largo '+ratio.toFixed(2).replace('.',','):
  'Sin proporción compatible · compará los detalles';
 const ranked=lotRanking(comparisonEntries().concat(photoCatalog()),q);
 const page=ranked.slice(start,start+3);
 $('lpPrev').disabled=!start;$('lpNext').disabled=start+3>=ranked.length;
 $('lpResults').textContent=!q.family?'Elegí el tipo de prenda':!page.length?'Sin coincidencias. Revisá los filtros.':
  (start+1)+'–'+(start+page.length)+' de '+ranked.length+(q.tags?.length?' · por construcción'+(q.widths||ratio?' y silueta':''):q.widths||ratio?' · por silueta estimada':' · sin proporción de referencia');
 for(const [i,e] of page.entries()){
  const btn=document.createElement('button');
  cards.append(btn);
  try{
   const item=e.base?{e,source:presetSource(e.base),svg:presetPreview(e.base.parts)}:lotDrawing(e);
   btn.innerHTML=item.svg;btn.title=e.path;
   const name=document.createElement('strong');name.textContent=e.name.replace(/\.ads$/i,'');btn.append(name);
   const meta=document.createElement('span');meta.textContent=(e.base?'Catálogo':audienceCaption(e))+' · '+(e.byShape?folderFamily(e)+' · ':'')+e.pieces+' piezas · '+(e.sizes.map(lotSize).join(' / ')||'Sin talle indicado');btn.append(meta);
   btn.setAttribute('aria-pressed',String(i===index));
   btn.onclick=()=>{if(i!==index){lotList(start,i);cards.children[i].focus()}};
   if(i!==index)continue;
   const proposal=e.base?catalogProposal(e.base,q,sameDxf(item.source)?params.tuning:{}):preserveLotTuning(e,lotProposal(e,q));
   lotPick={...item,proposal,query:q};
   $('lpDetail').hidden=false;
   $('lpCalibration').hidden=!!e.base;
   $('lpChoice').textContent=(e.base?'Catálogo · ':'Carpeta ADS · ')+e.path;
   $('lpAssembly').hidden=false;
   $('lpOutline').innerHTML=e.silhouette?silhouetteDrawing(e.silhouette):'';
   $('lpProfileKey').hidden=!e.silhouette;
   $('lpAssemblyText').textContent=silhouetteCaption(e.silhouette,q);
   $('lpConstruction').textContent=traitSummary(e,q);
   $('lpConstruction').hidden=!$('lpConstruction').textContent;
   if(e.base){
    $('lpChanges').textContent=(proposal.lines.join(' · ')||'Sin ajustes fiables para esta base.')+
     explainShape(proposal.hints)+(proposal.partial?' · Aproximación parcial.':'');
    $('lpApply').disabled=!proposal.lines.length||!!lotCorner;$('lpBase').disabled=false;
    continue
   }
   const changes=lotChangeText(proposal);
   $('lpChanges').textContent=q.worn?'Torso estimado. Solo se usa para ordenar las opciones.':
    proposal.design&&changes?'Propuesta de diseño · '+changes+' · Revisá el ruedo.':
    !ratio&&!q.reading?'Comparación sin ajustes. Podés elegir una copia o precisar los rasgos.':
    e.partial?'El armado sirve para comparar. Revisá la construcción sin ajustar.':
    compareTraits(e,q).conflicts.length?'La construcción requiere revisión. Podés abrir la copia sin ajustes.':
    !proposal.usable?'Piezas ambiguas o proporciones muy distintas. Revisá la base a mano.':
    changes.length?'Propuesta sobre las piezas identificadas · '+changes+
     (q.garment?' · Límites de ancho ±3 % y largo ±5 %.':''):'Proporciones cercanas. Se conserva la base.';
   $('lpAxis').textContent=item.label+' · '+(e.vertical?'alto':'ancho')+' total en cm';
   $('lpApply').disabled=!changes.length||!!lotCorner;$('lpBase').disabled=false
  }catch(err){btn.disabled=true;btn.textContent='Revisar molde';$('lpError').textContent=err.message}
 }
}
function lotUse(adapt){
 if(!lotPick||!currentPhoto||drag)return;
 const {source,proposal,span}=lotPick,input=$('lpCm');
 try{
  if(lotPick.e.base){
   if(adapt&&(!proposal.lines.length||lotCorner))return;
   if(applyGarment({source,same:sameDxf(source),changes:adapt?proposal.changes:{},query:lotPick.query}))$('lotPhotoDialog').close();
   return
  }
  const scale=input.value?input.valueAsNumber*10/span:pattern?.source.text===source.text?mm:0;
  // La cota naranja corresponde al original. Al reutilizar una escala, conservar su procedencia.
  const fromOriginal=!!input.value||originalCalibration;
  if(!input.validity.valid||!validScale(scale)||input.value&&scale<=0)throw Error('Revisá la medida real en centímetros.');
  if(adapt&&(!proposal.usable||lotCorner))return;
  const same=sameDxf(source);
  if(!same&&!openPattern(source,'',null,currentPhoto))return;
  referenceDetails(lotPick.query);
  $('lotPhotoDialog').close();
  if(input.value||scale&&!same||adapt){
   remember(lastSnap());mm=scale;originalCalibration=!!scale&&fromOriginal;
   if(adapt){params.tuning={...proposal.tuning};mode='both'}
   markEdited();draw();fitAll()
  }else draw();
  $('status').textContent=(adapt?'Propuesta superpuesta al original. ':same?'Se conserva tu edición. ':'Copia sin ajustar. ')+
   (dxfScale()?'Comprobá una segunda medida. ':'Calibrá con Medir antes del DXF.')+' Revisá las uniones.'
 }catch(err){$('lpError').textContent=err.message}
}
function lotFrame(rect){
 const el=$('lpFrame');el.hidden=!rect;
 if(rect)for(const [i,k] of ['left','top','width','height'].entries())el.style[k]=100*rect[i]+'%'
}
function lotRead(){
 lotCorner=null;lotQuery=lotScan||{};
 lotFrame(lotQuery.rect);
 $('lpRead').textContent=lotQuery.worn?'Revisá torso y manga':lotQuery.rect?'Silueta estimada · revisala':lotQuery.reading?'Lectura de remera':'Elegí la prenda o usá Interpretar foto';
 const group=lotQuery.rect&&lotQuery.family?(lotQuery.family==='REMERAS'?'upper':'lower'):lotQuery.family||'';
 $('lpFamily').value=group&&!photoLot.entries.concat(photoCatalog()).some(e=>lotMatches(e,group))?'all':group;
 lotFilters()
}
function openLotPhoto(reading=null,garmentQuery=null){
 if(!currentPhoto||drag)return;
 const dialog=$('lotPhotoDialog'),img=$('lpImage'),src=currentPhoto;
 if(dialog.open)return;
 try{
  if(!photoLot)return openLinkLot();
  const available=photoLot.entries.concat(photoCatalog());
  $('lpTitle').textContent=photoLot.name+' · '+lotCount()+' del taller y '+catalogEntries.length+' del catálogo';
  lotOptions('lpFamily',[['all','Todas'],['upper','Con mangas'],['lower','Con piernas'],...Object.entries(lotFamilies).filter(([k])=>available.some(e=>e.family===k))],'Elegí prenda');
  lotScan=null;lotRead();
  img.onload=()=>{
   if(!dialog.open||currentPhoto!==src)return;
   if(garmentQuery){
    lotScan=garmentQuery
   }else if(reading||observation&&!comparison){
    lotScan=lotReading(reading||observation)
   }else{
    lotScan=photoScan||scanPhoto(img)
   }
   lotRead()
  };
  dialog.showModal();img.src=src
 }catch{message('No se pudo leer la biblioteca privada del taller. Podés abrir una copia desde Mis moldes.')}
}
$('lpImage').onclick=event=>{
 const img=$('lpImage'),b=img.getBoundingClientRect();
 if(!b.width||!b.height)return;
 const x=clamp((event.clientX-b.left)/b.width,0,1),y=clamp((event.clientY-b.top)/b.height,0,1);
 if(!lotCorner){
  lotCorner=[x,y];lotFrame([x,y,0,0]);$('lpRead').textContent='Marcá la esquina opuesta';$('lpApply').disabled=true;return
 }
 const [a,c]=lotCorner,w=Math.abs(x-a),h=Math.abs(y-c),ratio=w*b.width/(h*b.height);
 if(w<.06||h<.06||ratio<.2||ratio>2.4){$('lpRead').textContent='Revisá la segunda esquina';return}
 lotCorner=null;
 const family=$('lpFamily').value;
 // El marcado sustituye la proporción, sin mezclar controles de otra prenda.
 const keep=family===lotQuery.family&&lotQuery.visual&&lotQuery.garment;
 const rect=[Math.min(x,a),Math.min(y,c),w,h];
 lotQuery={...(keep?lotQuery:{family,visual:true}),ratio,marked:true,manualRect:rect};
 lotFrame(rect);
 $('lpRead').textContent='Proporción marcada a mano';lotList()
};
$('lotPhotoOpen').onclick=()=>openLotPhoto();
$('lotPhotoOpen').textContent='Vincular carpeta';
$('lpClose').onclick=()=>$('lotPhotoDialog').close();
$('lpInterpret').onclick=()=>{
 $('lotPhotoDialog').close();
 $('deskRead').click()
};
$('lpReset').onclick=lotRead;
$('lpFamily').onchange=()=>{
 lotCorner=null;
 if(lotQuery.marked&&lotQuery.family!==$('lpFamily').value)lotQuery=lotScan||{};
 const compatible=samePhotoRegion($('lpFamily').value);
 lotFrame(compatible&&(lotQuery.manualRect||lotQuery.rect));
 if(!compatible||!lotQuery.garment)$('lpRead').textContent=compatible&&lotQuery.rect?'Silueta estimada · revisala':'Compará por prenda y rasgos';
 lotFilters()
};
for(const id of ['lpSize','lpFeature','lpSleeve'])$(id).onchange=()=>lotList();
$('lpSearch').oninput=()=>lotList();
$('lpNext').onclick=()=>lotList(lotPage+3);
$('lpPrev').onclick=()=>lotList(Math.max(0,lotPage-3));
$('lpApply').onclick=()=>lotUse(true);
$('lpBase').onclick=()=>lotUse(false);
