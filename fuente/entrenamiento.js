// Propuestas en mm, sin márgenes ni talle. Ancho de axila a axila y largo
// desde el punto alto del hombro (escote en raglán). No dependen de la foto.
function trainingShirts(){
 const designs=[
  ['Remera de equipo','Recta · Manga montada · Cuello redondo y bandas de manga',540,700,225,222,{trim:true}],
  ['Remera de running entallada','Sisa corta · Cintura curva · Espalda más larga',460,620,194,162,{waist:28,tail:42,round:26}],
  ['Remera de fútbol en V','Escote en pico · Canesú trasero curvo',560,725,238,235,{v:true,yoke:true}],
  ['Remera corta de entrenamiento','Cropped · Hombro caído · Puños anchos',580,495,240,210,{drop:40,trim:true,crop:true}],
  ['Remera raglán de vóley','Al cuerpo · Cuello en V · Manga corta con banda',480,640,201,318,{raglan:true,v:true,waist:22,trim:true}],
  ['Remera raglán de trail','Manga corta · Canesú de ventilación · Espalda larga',520,680,220,355,{raglan:true,yoke:true,tail:55,round:24}],
  ['Remera raglán de ciclismo','Bolsillo triple trasero · Espalda prolongada · Cuello alto',470,610,196,350,{raglan:true,tail:90,waist:25,cycle:true,high:true}],
  ['Remera de manga larga con medio cierre','Cuello alto · Vistas de abertura · Puños',528,692,227,586,{long:true,high:true,zip:true,trim:true}],
  ['Remera de manga larga de montaña','Raglán · Espalda curva · Puño largo con abertura para pulgar',504,670,214,695,{long:true,raglan:true,tail:38,thumb:true,trim:true}],
  ['Remera de manga larga de arquero','Canesú · Refuerzo de codo · Puño de rib',606,750,258,595,{long:true,yoke:true,elbow:true,trim:true}]
,
  ['Remera de pádel','Manga corta · Escote en V · Panel de ventilación trasero',518,669,216,196,{v:true,yoke:true,waist:16,trim:true}],
  ['Remera de trail de manga larga','Raglán · Espalda más larga · Puño para pulgar',557,736,241,751,{raglan:true,tail:66,round:27,long:true,thumb:true,trim:true}]
 ];
 return designs.map(([name,detail,width,length,depth,arm,opt])=>{
  const controls={bodyLength:'Largo delantero',chest:'Ancho de pecho',flare:'Ancho de ruedo',arm:'Largo de manga',wrist:'Boca de manga'};
  if(opt.tail)controls.tail='Caída de espalda';
  else if(opt.yoke)controls.yoke='Alto de canesú';
  else controls.neckDepth='Profundidad de escote';
  return {name,detail,controls,shirt:{width,length,depth,arm,...opt},create:(t={})=>trainingShirt({width,length,depth,arm,...opt},t)}
 })
}
function trainingShirt(o,t){
 const f=k=>1+(t[k]||0)/100;
 const w=o.width*f('chest')/2,h=o.length*f('bodyLength'),hem=(o.width/2+(o.waist?6:0))*f('flare');
 const d=o.depth,neck=o.high?78:87,shoulder=w*.82+(o.drop||0),drop=o.drop?52:36;
 const curve=path=>patternPart('',path).vertices;
 const mirror=pts=>pts.slice().reverse().map(([x,y])=>[-x,y]);
 const full=(label,pts)=>({label,vertices:pts.concat(mirror(pts.slice(1,-1)))});
 const parts=[],sides=[];
 let collar=0,yoke;
 for(const back of [false,true]){
  const low=back?24:(o.v?144:o.high?64:89)*f('neckDepth');
  const neckline=curve('M 0 '+low+(o.v&&!back?' L ':' Q '+(neck-12)+' '+low+' ')+neck+' 0');
  collar+=2*pathLength(neckline);
  const seam=o.raglan?
   curve(`M ${neck} 0 C 130 62 ${w-66} ${d-37} ${w} ${d}`):
   curve(`M ${shoulder} ${drop} C ${shoulder-(back?12:28)} ${drop+57} ${w-58} ${d-24} ${w} ${d}`);
  sides.push(seam);
  const edge=h-(o.round||0),end=h+(back?o.tail||0:0)*f('tail');
  const side=curve(`M ${w} ${d} Q ${(w+hem)/2-2*(o.waist||0)} ${(d+edge)/2} ${hem} ${edge} Q ${hem*.61} ${end} 0 ${end}`);
  const top=neckline.concat(seam.slice(o.raglan?1:0));
  if(back&&o.yoke){
   // Dos mitades del mismo recorrido, en sentidos opuestos.
   const [x,y]=seam[5],center=(y+30)*f('yoke');
   const join=curve(`M 0 ${center} Q ${x*.66} ${center} ${x} ${y}`);
   yoke=full('Canesú espalda',top.slice(0,-3).concat(join.slice(0,-1).reverse()));
   parts.push(full('Espalda',join.concat(seam.slice(6),side.slice(1))))
  }else parts.push(full(back?'Espalda':'Delantero',top.concat(side.slice(1))))
 }
 const arm=o.arm*f('arm'),opening=(o.long?94:o.cycle?143:o.crop?196:o.width*.314)*f('wrist');
 if(o.raglan){
  const half=sides[0].map(([x,y])=>[x-neck+34,y]);
  half.push([opening,arm]);
  parts.push({label:'Manga raglán x2',vertices:half.concat(mirror(half))});
  collar+=136
 }else{
  // Resolver cada mitad de copa contra su propia sisa.
  const cap=Math.min(d*.52,o.arm*.57);
  const halves=sides.map((seam,j)=>{
   const target=pathLength(seam);
   let a=0,b=target;
   const crown=x=>curve(`M 0 0 C ${x*.49} 0 ${x*(j ? .51 : .60)} ${cap} ${x} ${cap}`);
   for(let i=0;i<21;i++){
    const mid=(a+b)/2;
    if(pathLength(crown(mid))<target)a=mid;else b=mid
   }
   return crown(b)
  });
  const mid=(halves[1].at(-1)[0]-halves[0].at(-1)[0])/2;
  parts.push({label:'Manga x2',vertices:[...mirror(halves[0]),...halves[1].slice(1),[mid+opening,arm],[mid-opening,arm]]})
 }
 parts.push(band(o.high?'Cuello alto':'Tira cuello',collar*(o.zip?1:.9),o.high?92:40));
 if(yoke)parts.push(yoke);
 if(o.trim){
  const width=2*opening*(o.long ? .86 : 1);
  if(o.thumb)parts.push(band('Medio puño x4',width/2,188));
  else parts.push(band('Puño x2',width,o.long?116:o.crop?92:48))
 }
 if(o.elbow)parts.push(symmetric('Refuerzo codo x2','M 0 0 Q 80 0 80 98 Q 80 196 0 196'));
 if(o.zip)parts.push(band('Vista de cierre x2',235,42),band('Tapacierre',240,48));
 if(o.cycle)parts.push(band('Bolsillo trasero x3',hem*.58,172),band('Vivo bolsillo x3',hem*.58,30));
 return parts
}
