// Clasificación local de siluetas. Solo se consultan contornos cerrados.
// Comparar cortes horizontales y verticales evita depender del primer vértice,
// del sentido del trazado, de la escala y de la cantidad de puntos de cada curva.
function contourMeasures(part,i){
 if(!part.closed||part.nodes.length<3)return null;
 const pts=part.nodes.flatMap((_,j)=>poly(part.nodes,j,8));
 const b=box(pts);
 if(!(b.w>0&&b.h>0))return null;
 const p=pts.map(([x,y])=>[(x-b.x)/b.w,(y-b.y)/b.h]);
 const fill=Math.abs(p.reduce((sum,[x,y],j)=>{
  const [u,v]=p[(j+1)%p.length];
  return sum+x*v-y*u
 },0))/2;
 return {i,w:b.w,h:b.h,fill,p}
}
function contourProfile({i,w,h,fill,p}){
 if(Math.min(w,h)<.16*Math.max(w,h)||!(fill>.36&&fill<.985))return null;
 return {i,w,h,area:fill*w*h,...contourSections(p,16)}
}
function contourSections(p,n){
 const lines=()=>Array.from({length:n},()=>[1,0]),x=lines(),y=lines();
 function edge(rows,a,b,u,v){
  if(a>b){[a,b]=[b,a];[u,v]=[v,u]}
  for(let j=Math.ceil(a*n-.5);j<b*n-.5;j++){
   const at=u+(v-u)*((j+.5)/n-a)/(b-a),row=rows[j];
   row[0]=Math.min(row[0],at);row[1]=Math.max(row[1],at)
  }
 }
 for(let j=0;j<p.length;j++){
  const [a,u]=p[j],[c,v]=p[(j+1)%p.length];
  edge(x,a,c,u,v);edge(y,u,v,a,c)
 }
 return {x,y}
}
function profileViews(p){
 const flip=rows=>rows.map(([a,b])=>[1-b,1-a]);
 const views=[];
 for(const vertical of [true,false]){
  const width=vertical?p.w:p.h,length=vertical?p.h:p.w;
  const x=vertical?p.x:p.y,y=vertical?p.y:p.x;
  for(const mirror of [false,true])for(const reverse of [false,true]){
   const cols=mirror?x.slice().reverse():x,rows=reverse?y.slice().reverse():y;
   views.push({i:p.i,vertical,width,length,ratio:width/length,
    lines:[...(reverse?flip(cols):cols),...(mirror?flip(rows):rows)].flat()})
  }
 }
 return views
}
// Las referencias salen de las bases nativas incluidas. Nunca se guardan
// siluetas del taller ni se usan sus nombres para armar las referencias.
let shapeReferences;
function garmentReferences(){
 if(shapeReferences)return shapeReferences;
 shapeReferences=[];
 for(const entry of catalogEntries){
  if(entry.publication)continue;
  const label=garmentGroups.find(([,rx])=>rx.test(entry.name))?.[0];
  const family=label===teeTarget?'REMERAS':garmentLotFamily(label);
  if(!family||(!lotUpper(family)&&!lotLower(family)&&!['POLLERAS','CHALECOS'].includes(family)))continue;
  const outlines=entry.parts.map((part,i)=>describeLotPiece(part,i,true));
  const roles=['front','back','arm'].map(role=>outlines.find(p=>p.role===role));
  if(!roles[0]||!roles[1])continue;
  const pieces=roles.filter(Boolean).map(p=>contourMeasures(entry.parts[p.i],p.i)).map(m=>m&&contourProfile(m));
  if(pieces.some(p=>!p))continue;
  const profiles=pieces.map(p=>profileViews(p)[0]);
  shapeReferences.push({family,profiles,split:profiles[0].width<profiles[1].width*.72})
 }
 return shapeReferences
}
function profileDistance(view,ref){
 let d=0;
 for(let k=0;k<ref.lines.length;k++)d+=Math.abs(view.lines[k]-ref.lines[k]);
 return d/ref.lines.length+.13*Math.abs(Math.log(view.ratio/ref.ratio))
}
function geometryMatches(measures){
 const pieces=measures.map(contourProfile).filter(Boolean).sort((a,b)=>b.area-a.area);
 if(pieces.length<2)return [];
 const candidates=pieces.slice(0,6).filter(p=>p.area>=pieces[0].area*.08).map(profileViews);
 if(candidates.length<2)return [];
 const matches=[];
 for(const {family,profiles,split} of garmentReferences()){
  if(candidates.length<profiles.length)continue;
  const scores=profiles.map(ref=>candidates.map(views=>{
   let best=Infinity,piece;
   for(const v of views){
    const d=profileDistance(v,ref);
    if(d<best){best=d;piece=v}
   }
   return {piece,d:best}
  }));
  let best=null;
  for(const front of scores[0])for(const back of scores[1]){
   const a=front.piece,b=back.piece;
   if(a.i===b.i||front.d>.12||back.d>.12)continue;
   const diff=(v,w,ref,base)=>Math.abs(Math.log(v/w*base/ref));
   const height=diff(a.length,b.length,profiles[0].length,profiles[1].length);
   const width=diff(a.width,b.width,profiles[0].width,profiles[1].width);
   if(height>.28||width>.37)continue;
   const body=(front.d+back.d)/2+.09*height+.065*width;
   for(const arm of scores[2]||[null]){
    const s=arm?.piece;
    if(s&&(s.i===a.i||s.i===b.i||arm.d>.13))continue;
    if(![a.i,b.i,s?.i].includes(pieces[0].i))continue;
    let score=body;
    if(s)score+=arm.d*.4+.045*diff(s.length,b.length,profiles[2].length,profiles[1].length);
    else if(pieces[2]?.area>pieces[0].area*.32)score+=.024;
    if(!best||score<best.score)best={family,score,a,b,s,split}
   }
  }
  // Un chaleco no explica una manga suelta de tamaño comparable al delantero.
  if(best&&(family!=='CHALECOS'||best.score<=.032))matches.push(best)
 }
 return matches.sort((a,b)=>a.score-b.score)
}
// Buscar indicios complementarios en piezas que no participaron en el ajuste
// principal. Longitudes relativas al cuerpo y área respecto a la caja de la pieza.
function garmentDetails(measures,{a,b,s}){
 const collars=[],tabs=[];
 let waist=false,hood=0,band=false,halfFront=false;
 for(const {i,w,h,fill} of measures){
  if(i===a.i||i===b.i||i===s.i)continue;
  const length=Math.max(w,h)/b.length,width=Math.min(w,h)/b.length;
  const aspect=width/length;
  // Puede haber dos delanteros abiertos junto a una espalda completa.
  if(length>.85&&length<1.2&&width/b.ratio>.4&&width/b.ratio<.68&&fill>.7&&fill<.96)halfFront=true;
  if(length>.78&&aspect<.32)band=true;
  if(length>.75&&length>b.ratio*.85&&aspect<.32&&width>.125&&fill>.9)waist=true;
  if(length>.4&&length<.9&&aspect>.055&&aspect<.3&&fill>.6&&fill<.96)collars.push(length);
  if(length>.18&&length<.45&&aspect>.12&&aspect<.55&&fill>.95)tabs.push(length);
  if(length>.4&&length<.85&&aspect>.55&&fill>.6&&fill<.91)hood++
 }
 const paired=values=>values.some((x,i)=>values.some((y,j)=>i<j&&Math.abs(x-y)<.15*Math.max(x,y)));
 return {collar:paired(collars),placket:paired(tabs),waist,hood:hood>=2,band,halfFront}
}
// En una pieza entera, buscar una depresión central entre los hombros.
// La parte superior de las 16 columnas tiene que ser aproximadamente simétrica.
function necklineDepth(view){
 const top=i=>view.lines[2*i];
 let imbalance=0;
 for(let i=0;i<8;i++)imbalance+=Math.abs(top(i)-top(15-i));
 if(imbalance/8>.045||Math.min(top(0),top(15))<.06)return 0;
 const left=Math.min(top(3),top(4),top(5),top(6));
 const right=Math.min(top(9),top(10),top(11),top(12));
 return Math.max(0,Math.min(top(7),top(8))-Math.max(left,right))
}
function torsoPair({a,b,split}){
 if(split||Math.abs(Math.log(a.ratio/b.ratio))>.21)return false;
 const x=necklineDepth(a),y=necklineDepth(b);
 return Math.max(x,y)>.09&&Math.min(x,y)>.008
}
function sleeveFamily(match,details,torso,armRatio,count){
 const {s,b,split,score,family}=match;
 const {collar,placket,waist,hood,band,halfFront}=details;
 if(s.length/b.length>1.2)return null;
 if(split){
  if(waist&&!hood&&!halfFront&&score>.085&&b.ratio>1.1)return null;
  if(waist&&armRatio>.6)return 'CAMPERAS';
  if(collar||armRatio<.58)return 'CAMISAS';
  return score<=.085?family:null
 }
 if(!['BUZOS','REMERAS','CHOMBAS'].includes(family))return score<=.055?family:null;
 if(collar&&!waist&&armRatio>.65&&(halfFront||b.ratio>.82&&!band))return 'CAMISAS';
 if(collar&&placket&&!waist&&armRatio<.56)return 'CHOMBAS';
 if(waist&&(hood||armRatio>.65))return 'BUZOS';
 if(torso&&armRatio>.65&&b.ratio>=.8&&family==='BUZOS'&&(band||collar||b.ratio>.95))return family;
 if(collar||placket&&!band)return null;
 if(armRatio<.56)return waist||halfFront||s.width/b.width<.5?null:'REMERAS';
 if(band||hood&&armRatio>.65)return 'BUZOS';
 return b.ratio<=.8&&count>3?'REMERAS':null
}
// La similitud no es una probabilidad. Descartar las siluetas alejadas de las
// referencias y los empates entre construcciones incompatibles.
function inferGarment(parts){
 const measures=parts.map(contourMeasures).filter(Boolean);
 const matches=geometryMatches(measures);
 let best=matches[0];
 if(!best)return null;
 const sleeved=matches.find(m=>m.s);
 const details=sleeved&&garmentDetails(measures,sleeved);
 const torso=sleeved&&torsoPair(sleeved);
 const aligned=sleeved&&sleeved.s.width/sleeved.b.width>.38&&sleeved.s.width/sleeved.b.width<1.1;
 const shirt=aligned&&sleeved.split&&details.collar&&!details.waist;
 const knit=aligned&&details.waist&&sleeved.s.length>sleeved.b.length*.62;
 // Frente abierto y cuello con pie, o una manga y una pretina compatibles,
 // aportan evidencia adicional frente a un par de paneles sin mangas.
 if(!best.s&&best.score>.018&&sleeved){
  if(shirt&&sleeved.score<.14&&sleeved.score<best.score+.05)best=sleeved;
  else if(!lotLower(best.family)&&sleeved.score<best.score+(knit||torso ? .06 : aligned ? .036 : .025))best=sleeved
 }
 const {a,b,s,score,split}=best;
 let {family}=best;
 const lower=lotLower(family);
 const supported=s&&(shirt||knit);
 const sleeveless=family==='REMERAS'&&!s&&!sleeved&&torsoPair(best);
 if(score>(supported ? .14 : .11)||(!s&&!lower&&score>(sleeveless ? .08 : .032)))return null;
 const rival=matches.find(m=>lotLower(m.family)!==lower);
 if(rival&&rival.score<score+.013&&score>.02&&!shirt&&!(s&&torso))return null;
 const ratio=a.ratio*(lower||split?2:1);
 const armRatio=s?s.length/a.length:null;
 if(ratio<.2||ratio>2.4||s&&(armRatio<.14||armRatio>1.35))return null;
 if(score>.012){
  if(s){
   if(!aligned)return null;
   family=sleeveFamily(best,details,torso,armRatio,measures.length);
   if(!family)return null
  }
  if(lower&&score>.105)return null;
  if(lower&&family==='BERMUDAS'&&details?.collar&&score>.075)return null;
  if(lower&&b.ratio<.46)family='PANTALONES';
  if(lower&&b.ratio>=.46&&b.ratio<.68&&score>.065)return null
 }
 const map=p=>[p.i,Number(p.vertical)];
 return {family,ratio,primary:a.i,vertical:a.vertical,armRatio,split,
  sleeve:s?(armRatio<.57?'short':'long'):lotUpper(family)?'none':'',
  bodies:[map(a),map(b)],arm:s?map(s):null,unidentified:false,byShape:true}
}
function folderDescription(directory,name,parts){
 const explicit=directory!=='OTROS';
 const family=explicit?directory:lotCategory(name);
 const named=lotDescription(family,name,parts);
 // Una subcarpeta de categoría permite corregir la clasificación del archivo.
 // Un nombre aislado es una pista más débil que una construcción incompatible.
 if(explicit&&!named.unidentified)return named;
 const shape=inferGarment(parts);
 if(!shape)return named;
 const related=family===shape.family||lotUpper(family)&&lotUpper(shape.family)||lotLower(family)&&lotLower(shape.family);
 if(explicit){
  if(!related)return named;
  shape.family=family
 }else if(related&&!named.unidentified)return named;
 const pieces=parts.map((p,i)=>describeLotPiece(p,i));
 if(shape.arm)pieces[shape.arm[0]].role='arm';
 const silhouette=assembleFront(shape.family,pieces,parts,false,shape);
 return {...shape,tags:named.tags,inferred:[],silhouette}
}
function folderFamily(entry){
 return lotFamilies[entry.family]+(entry.byShape?' · Estimado por forma':'')
}
