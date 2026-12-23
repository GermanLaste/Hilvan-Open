// Proyección frontal plana. Cada fila representa el ancho exterior a una altura
// del cuerpo. Todo queda en memoria, sin escala y sin cambiar los contornos.
const profileLevels=[.35,.60,.90];
// Fondo uniforme y una sola figura aislada. La máscara nunca decide
// costuras, escala ni qué partes de la prenda no se ven.
function isolatedOutline(data,w,h,lines=false){
 if(w<32||h<32||w*h>384**2||data.length!==w*h*4)return null;
 const rim=[];
 for(let x=0;x<w;x++)rim.push(x,(h-1)*w+x);
 for(let y=1;y<h-1;y++)rim.push(y*w,y*w+w-1);
 const median=v=>v.sort((a,b)=>a-b)[v.length>>1];
 const value=(i,c)=>c===3?data[4*i+3]:data[4*i+c]*data[4*i+3]/255;
 const bg=[0,1,2,3].map(c=>median(rim.map(i=>value(i,c))));
 const difference=i=>{
  let d=0;
  for(let c=0;c<4;c++)d=Math.max(d,Math.abs(value(i,c)-bg[c]));
  return d
 };
 const limit=Math.max(34,4*median(rim.map(difference)));
 if(limit>105||rim.filter(i=>difference(i)>limit).length>rim.length*.02)return null;
 // Una orla de ceros permite recorrer los cuatro vecinos sin unir filas.
 const stride=w+2,mask=new Int32Array(stride*(h+2)),queue=new Int32Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)
  if(difference(y*w+x)>limit)mask[(y+1)*stride+x+1]=-1;
 const steps=[1,-1,stride,-stride];
 let largest=0,second=0,component=0;
 for(let start=stride+1;start<mask.length-stride;start++){
  if(mask[start]!==-1)continue;
  mask[start]=queue[0]=start;
  let count=1;
  for(let i=0;i<count;i++)for(const step of steps){
   const k=queue[i]+step;
   if(mask[k]===-1){mask[k]=start;queue[count++]=k}
  }
  if(count>largest){second=largest;largest=count;component=start}
  else second=Math.max(count,second)
 }
 if(largest<w*h*.045||largest>w*h*.9||second>largest*.18)return null;
 // Recorrer el perímetro exterior en sentido horario. Los huecos de
 // estampas o detalles internos no son contornos independientes.
 const edges=new Map();
 for(let i=component;i<mask.length-stride;i++){
  if(mask[i]!==component)continue;
  const x=i%stride,y=Math.floor(i/stride);
  if(x===1||x===w||y===1||y===h)return null;
  if(mask[i-stride]!==component)edges.set(i,i+1);
  if(mask[i+1]!==component)edges.set(i+1,i+stride+1);
  if(mask[i+stride]!==component)edges.set(i+stride+1,i+stride);
  if(mask[i-1]!==component)edges.set(i+stride,i)
 }
 const loop=[];
 let v=component,far=0;
 do{
  if(!edges.has(v)||loop.length>=8192)return null;
  const p=[v%stride-1,Math.floor(v/stride)-1];
  loop.push(p);
  if(dist(loop[0],p)>dist(loop[0],loop[far]))far=loop.length-1;
  const next=edges.get(v);edges.delete(v);v=next
 }while(v!==component);
 loop.push(loop[0]);
 // Simplificación por distancia al segmento, con presupuesto de anclas.
 const keep=new Set([0,far]),pending=[[0,far],[far,loop.length-1]];
 while(pending.length){
  if(keep.size>72)return null;
  const [left,right]=pending.pop(),a=loop[left],b=loop[right],d=minus(b,a);
  let max=Math.max(1.5,Math.min(w,h)*.006),index=-1;
  for(let i=left+1;i<right;i++){
   const u=minus(loop[i],a),t=clamp((u[0]*d[0]+u[1]*d[1])/(d[0]**2+d[1]**2||1),0,1);
   const error=dist(loop[i],mix(a,b,t));
   if(error>max){max=error;index=i}
  }
  if(index>=0){keep.add(index);pending.push([left,index],[index,right])}
 }
 const contour=[...keep].sort((a,b)=>a-b).map(i=>loop[i]);
 if(contour.length<3)return null;
 const {info,cross}=reviewGeometry(contour.map(p=>({p})),0);
 if(cross||info.empty>=0||info.area<largest*.85||info.area>largest*1.5)return null;
 if(lines)return interiorFeatures(data,w,h,(x,y)=>mask[(y+1)*stride+x+1]===component);
 return contour.map(([x,y])=>[x/w,y/h])
}
// Buscar cambios de color sostenidos entre zonas de la misma figura.
// Las rectas sólo son indicios. Una franja impresa también puede votar.
function interiorFeatures(data,w,h,inside){
 const samples=[],span=Math.min(w,h),minimum=Math.max(16,span*.2);
 for(let y=4;y<h-4;y++)for(let x=4;x<w-4;x++){
  if(!inside(x,y)||!inside(x-4,y)||!inside(x+4,y)||!inside(x,y-4)||!inside(x,y+4))continue;
  const k=4*(y*w+x);
  let contrast=0;
  for(const d of [4,4*w])for(let c=0;c<3;c++)
   contrast=Math.max(contrast,Math.abs(data[k+c-d]-data[k+c+d]));
  if(contrast>=42)samples.push([x+.5,y+.5]);
  if(samples.length>10000)return []
 }
 if(samples.length<minimum)return [];
 const peaks=[],radius=Math.ceil(Math.hypot(w,h));
 for(let angle=0;angle<180;angle+=2){
  const radians=angle*Math.PI/180,c=Math.cos(radians),s=Math.sin(radians);
  const votes=new Uint16Array(2*radius+1);
  for(const [x,y] of samples)votes[radius+Math.round(y*c-x*s)]++;
  for(let i=1;i<votes.length-1;i++){
   const count=votes[i-1]+votes[i]+votes[i+1];
   if(count>=minimum&&votes[i]>=votes[i-1]&&votes[i]>votes[i+1])peaks.push({c,s,d:i-radius,count})
  }
 }
 const candidates=[];
 for(const {c,s,d} of peaks.sort((a,b)=>b.count-a.count).slice(0,48)){
  const along=[];
  for(const [x,y] of samples)if(Math.abs(y*c-x*s-d)<1.6)along.push(x*c+y*s);
  along.sort((a,b)=>a-b);
  let start=0;
  for(let i=1;i<=along.length;i++){
   if(i<along.length&&along[i]-along[i-1]<4)continue;
   const lo=along[start],hi=along[i-1],length=hi-lo;
   if(length>=minimum&&i-start>=length*.85){
    const point=t=>[t*c-d*s,t*s+d*c];
    candidates.push({a:point(lo),b:point(hi),length,c,s,d})
   }
   start=i
  }
 }
 const selected=[];
 for(const line of candidates.sort((a,b)=>b.length-a.length)){
  if(selected.some(({c,s,d})=>[line.a,line.b].every(([x,y])=>Math.abs(y*c-x*s-d)<Math.max(6,span*.028))))continue;
  selected.push(line);if(selected.length===4)break
 }
 return selected.map(({a,b})=>[a,b].map(([x,y])=>[x/w,y/h]))
}
// Indicios para una vista frontal extendida. Sólo se consideran camperas
// con dos mangas largas separadas del torso y una línea central sostenida.
// Las coordenadas se refieren a la imagen completa, nunca a medidas físicas.
function jacketEvidence(data,w,h){
 if(!data||![w,h].every(n=>Number.isInteger(n)&&n>=96&&n<=384))return null;
 const outline=isolatedOutline(data,w,h);
 if(!outline)return null;
 const points=outline.map(([x,y])=>[x*w,y*h]),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
 const top=Math.round(Math.min(...ys)),bottom=Math.round(Math.max(...ys)),height=bottom-top;
 const span=Math.max(...xs)-Math.min(...xs),mid=(Math.max(...xs)+Math.min(...xs))/2;
 if(height<96||span<80||span/height<.48||span/height>1.65)return null;
 // Cortar el contorno exterior en cada fila. Ignorar huecos de estampas y
 // conservar el espacio de fondo que separa cada manga del torso.
 const rows=Array.from({length:h},()=>[]);
 points.forEach(([x,y],i)=>{
  const [u,v]=points[(i+1)%points.length];
  for(let j=Math.round(Math.min(y,v));j<Math.round(Math.max(y,v));j++)
   rows[j].push(x+(u-x)*(j+.5-y)/(v-y))
 });
 const median=values=>values.sort((a,b)=>a-b)[values.length>>1];
 const body=[],split=[];
 for(let y=top;y<bottom;y++){
  const row=rows[y].sort((a,b)=>a-b);
  for(let j=0;j<row.length;j+=2){
   const a=row[j],b=row[j+1];
   if(a>mid||b<mid||b-a<span*.25)continue;
   body[y]=[a,b];
   if(row.length!==6||j!==2||y<top+.42*height)continue;
   const l=a-row[0],r=row[5]-b;
   if(Math.abs(l-r)<.12*span&&Math.min(row[1]-row[0],row[5]-row[4])>.07*span&&
      b-a>span*.37&&b-a<span*.8&&Math.abs((a+b)/2-mid)<.07*span)split.push(y)
  }
 }
 if(split.length<height*.12)return null;
 const hem=body.length,len=hem-top;
 if(len<.72*height||split.at(-1)<hem-.1*len)return null;
 const left=median(split.map(y=>body[y][0])),right=median(split.map(y=>body[y][1]));
 const width=right-left,center=(left+right)/2,level=t=>top+Math.round(t*len);
 if(width/len<.28||width/len>1.12)return null;
 for(let y=level(.22);y<level(.55);y++){
  const r=rows[y];
  if(!body[y]||r[0]>left-.055*width||r.at(-1)<right+.055*width)return null
 }
 const gray=(x,y)=>{
  const k=4*(w*Math.round(y)+Math.round(x));
  return (data[k]+2*data[k+1]+data[k+2])*data[k+3]/1020
 };
 // Buscar una cresta o un valle fino, con contraste a ambos lados.
 // Una transición única (por ejemplo una sombra) no alcanza.
 const ridge=(x,y,d,vertical=true)=>{
  const c=gray(x,y),a=c-(vertical?gray(x-d,y):gray(x,y-d)),b=c-(vertical?gray(x+d,y):gray(x,y+d));
  return a*b>0?Math.min(Math.abs(a),Math.abs(b)):0
 };
 const step=Math.max(2,Math.round(width*.024));
 const hasTrack=(x,y)=>{
  for(let i=x-1;i<=x+1;i++)
   if(ridge(i,y,step)>=8||ridge(i,y,Math.ceil(step/2))>=8)return true;
  return false
 };
 // Descartar texturas con tanto contraste como la abertura central.
 let texture=0;
 const from=level(.17),to=level(.95),length=to-from;
 for(let y=from;y<to;y++)
  for(const offset of [-.2,-.1,.1,.2])if(hasTrack(center+offset*width,y))texture++;
 let zip=null;
 for(let x=Math.round(center-.045*width);x<=center+.045*width;x++){
  for(let end=x-step;end<=x+step;end++){
   const votes=[0,0,0];
   for(let y=from;y<to;y++){
    const pos=x+(end-x)*(y-top)/len;
    if(hasTrack(pos,y))votes[Math.floor(3*(y-from)/length)]++
   }
   const score=votes[0]+votes[1]+votes[2];
   if(Math.min(...votes)>length*.13&&score>length*.57&&score>texture/4+.3*length&&(!zip||zip.score<score))
    zip={x,end,score}
  }
 }
 if(!zip)return null;
 const tags=['Cierre'],regions=[],lines=[];
 const region=(label,x,y,u,v)=>regions.push({label,x:x/w,y:y/h,w:(u-x)/w,h:(v-y)/h});
 const line=(label,x,y,u,v)=>lines.push({label,a:[x/w,y/h],b:[u/w,v/h]});
 const collar=rows.findIndex((r,y)=>y>top&&r.length&&r.at(-1)-r[0]>.65*width);
 if(collar<top||collar>level(.22))return null;
 const neck=rows[Math.round((top+collar)/2)];
 if(!neck.length||Math.abs((neck[0]+neck.at(-1))/2-center)>.09*width)return null;
 if(collar>=level(.025)&&collar<=level(.105)&&neck.at(-1)-neck[0]>.2*width&&neck.at(-1)-neck[0]<.52*width){
  tags.push('Cuello bajo');region('Cuello bajo',neck[0],top,neck.at(-1),collar)
 }
 region('Torso',left,collar,right,hem);
 line('Cierre',zip.x,from,zip.end,to);
 // Verificar la banda de cintura por su borde transversal, lejos del cierre.
 let seam=0,best=.53;
 for(let y=level(.84);y<=level(.96);y++){
  let votes=0;
  for(let x=left+.08*width;x<right-.08*width;x++)
   if([y-1,y,y+1].some(j=>ridge(x,j,step,false)>=11))votes++;
  if(votes/(.84*width)>best){best=votes/(.84*width);seam=y}
 }
 if(seam){tags.push('Banda de cintura');region('Banda de cintura',left,seam,right,hem)}
 const sides=[-1,1].map(sign=>{
  const outer=y=>sign<0?rows[y][0]:rows[y].at(-1);
  const edge=sign<0?left:right;
  const start=level(.11),stop=level(.27);
  const limit=sign<0?Math.min(...xs):Math.max(...xs);
  region(sign<0?'Manga izquierda de la foto':'Manga derecha de la foto',
   Math.min(edge,limit),start,Math.max(edge,limit),bottom);
  // Un vivo diagonal desde el cuello hasta la sisa en ambos lados.
  let diagonal=null;
  for(let a=.2;a<.365;a+=.015)for(let b=.46;b<.585;b+=.015){
   let votes=0;
   for(let y=start;y<stop;y++){
    const x=center+sign*width*(a+(b-a)*(y-start)/(stop-start));
    if(sign*(outer(y)-x)>step+1&&[x-1,x,x+1].some(i=>ridge(i,y,step)>=50))votes++
   }
   if(votes>(stop-start)*.68&&(!diagonal||votes>diagonal.votes))
    diagonal={votes,a,b,x:center+sign*width*a,u:center+sign*width*b,start,stop}
  }
  // Contar franjas desde el borde exterior hacia el tejido liso, y
  // exigir que el mismo número persista durante buena parte del brazo.
  const counts=[[],[],[],[]],arm=Math.abs(limit-edge);
  for(let y=level(.48);y<bottom;y++){
   const rim=outer(y);
   if(!Number.isFinite(rim))continue;
   const base=gray(rim-sign*arm*.6,y),bg=gray(sign<0?0:w-1,y);
   let runs=0,on=false,last=0;
   for(let i=0;i<arm*.56;i++){
    const color=gray(rim-sign*i,y);
    const active=Math.abs(color-base)>70&&(i>1||Math.abs(color-bg)>5);
    if(active&&!on){
     // La orla de antialias puede parecer otra franja. Sólo contar un
     // destello de borde si continúa enseguida la secuencia de franjas.
     if(runs===1&&last<2&&i-last>arm*.08)runs=0;
     runs++
    }
    if(active)last=i;
    on=active
   }
   if(runs<=3&&last>=arm*.08)counts[runs].push(y)
  }
  const n=[3,2,1].find(i=>counts[i].length>len*.19)||0;
  const cuff=n?counts[n].at(-1)+1:0;
  return {diagonal,n,cuff,edge,limit,outer}
 });
 const [a,b]=sides.map(s=>s.diagonal);
 if(a&&b&&Math.abs(a.a-b.a)<.065&&Math.abs(a.b-b.b)<.065){
  tags.push('Raglán');
  for(const d of [a,b])line('Raglán',d.x,d.start,d.u,d.stop)
 }
 const bands=sides[0].n===sides[1].n?sides[0].n:0;
 if(bands&&Math.abs(sides[0].cuff-sides[1].cuff)<len*.05&&
    sides.every(s=>bottom-s.cuff>len*.04&&bottom-s.cuff<len*.16)){
  tags.push('Puño');
  for(const {outer,cuff,edge} of sides){
   const x=outer(cuff),u=x+(edge-x)*.72;
   region('Puño',Math.min(x,u),cuff,Math.max(x,u),bottom)
  }
 }
 const values=profileLevels.map(t=>body[level(t)]);
 const sizes=values.every(r=>r&&r[1]-r[0]<width*1.2)?relativeWidths(values.map(([a,b])=>(b-a)/w)):null;
 return {tags,sleeve:'larga',ratio:width/len,widths:sizes&&sizes.map(v=>Math.round(v*100)),bands,regions,lines,outline}
}
function relativeWidths(values){
 if(!Array.isArray(values)||values.length!==3||!values.every(n=>Number.isFinite(n)&&n>0&&n<=100))return null;
 const max=Math.max(...values);
 return Math.min(...values)<.12*max?null:values.map(n=>n/max)
}
function sectionAt(rows,t){
 const x=clamp(t*rows.length-.5,0,rows.length-1),a=Math.floor(x);
 return rows[a]+(rows[Math.ceil(x)]-rows[a])*(x-a)
}
function assemblyPiece(part,d,vertical){
 const m=contourMeasures(part,d.i);
 if(!m||m.fill<.18||m.fill>1.001)return null;
 const {x,y}=contourSections(m.p,32);
 const height=vertical?m.h:m.w,width=vertical?m.w:m.h;
 const rows=(vertical?y:x).map(([a,b])=>width*(b-a));
 if(!rows.every(n=>Number.isFinite(n)&&n>0))return null;
 return {height,rows}
}
// Verificar continuidad y coincidencia de bordes antes de unir recortes
// horizontales. Una franja sin lado solo se admite dentro de una serie completa.
function stackedFront(pieces,parts,upright){
 const sequence=[];
 for(const p of pieces){
  const hit=p.label.match(/^(CANESU|FAJA|FRANJA|PANEL|RECORTE)(?: (DEL(?:ANTERO)?|FRENTE))?\s*\((\d{1,2})\)$/);
  if(hit)sequence.push({d:p,n:Number(hit[3]),front:!!hit[2],top:hit[1]==='CANESU'})
 }
 sequence.sort((a,b)=>a.n-b.n);
 if(sequence.length<2||!sequence[0].top||!sequence[0].front||!sequence.at(-1).front||
    sequence.some((v,i)=>v.n!==i+1||i>0&&v.top))return null;
 const sections=[];
 let height=0;
 for(const {d,top} of sequence){
  const section=assemblyPiece(parts[d.i],d,upright||d.vertical);
  if(!section)return null;
  const r=section.rows,prev=sections.at(-1)?.rows.at(-1);
  if(!upright&&(top?r[0]>r[31]:Math.abs(r[31]-prev)<Math.abs(r[0]-prev)))r.reverse();
  if(prev&&Math.abs(prev/r[0]-1)>.22)return null;
  height+=section.height;sections.push({...section,end:height})
 }
 const rows=Array.from({length:32},(_,i)=>{
  const y=(i+.5)*height/32,section=sections.find(p=>p.end>=y);
  return sectionAt(section.rows,1+(y-section.end)/section.height)
 });
 return {rows,height,joins:sections.slice(0,-1).map(p=>p.end/height)}
}
function assembleFront(family,pieces,parts,upright=false,identified=null,knownBand=null){
 const lower=lotLower(family),hat=family==='GORROS',bag=family==='BOLSOS';
 if(!(lower||hat||bag||lotUpper(family)||['POLLERAS','CHALECOS','DELANTALES'].includes(family)))return null;
 let usable=pieces.filter(p=>!(/FORRO|FORRERIA|VISTA|PLANTILLA|BOLSILLO|FLISELINA|INTERNO/.test(p.label)));
 const sized=p=>/\s-\s(?:TALLE\s*)?(\d{0,2}X*[SL]|M|\d{1,3})$/.test(p.label);
 // Si además de la progresión hay un juego genérico, usar solo ese juego.
 if(!identified&&usable.some(p=>p.role==='front'&&!sized(p)))usable=usable.filter(p=>!sized(p));
 const fronts=identified?[pieces[identified.primary]]:usable.filter(p=>hat?/^GAJO\b/.test(p.label):
  bag?/^(CUERPO|BOLSO|FRENTE|DELANTERO)\b/.test(p.label):p.role==='front');
 const stack=!fronts.length&&lotUpper(family)&&stackedFront(usable,parts,upright);
 const first=fronts[0]||(stack&&usable.find(p=>p.label.startsWith('CANESU')));
 if(!first||fronts.length>2)return null;
 const folded=/DOBLEZ|LOMO|MITAD/.test(first.label);
 const pair=fronts.length===2;
 const back=usable.find(p=>p.role==='back');
 const two=/(?:^|\s)X\s*2\b/.test(first.label);
 const torso=lotUpper(family)||family==='CHALECOS';
 const verticalOf=p=>upright||p.vertical||((lower||folded||two&&torso)&&p.width>p.length*1.38);
 function body(p){
  const vertical=identified?identified.vertical:verticalOf(p);
  const b=assemblyPiece(parts[p.i],p,vertical);
  if(!b)return null;
  // Las bases nativas ya están derechas. En una tizada girada usar la
  // entrada de sisa o la curva del tiro para identificar el extremo superior.
  const r=b.rows;
  if(!upright&&(lower?r.slice(16).indexOf(Math.max(...r))>=0:
    (hat||torso||family==='DELANTALES')&&r[0]+r[2]>1.12*(r[29]+r[31])))r.reverse();
  return b
 }
 const a=stack||body(first);
 if(!a)return null;
 let rows=a.rows.slice(),height=a.height;
 const notes=[];
 if(stack){
  notes.push('Canesú y franjas numeradas')
 }else if(pair){
  // Dos talles o versiones no forman un delantero.
  if(!fronts.some(p=>/\b(DER|DERECH\w*)\b/.test(p.label))||!fronts.some(p=>/\bIZQ\w*\b/.test(p.label)))return null;
  const other=body(fronts[1]);
  if(!other||Math.abs(other.height/height-1)>.10)return null;
  rows=rows.map((w,i)=>w+other.rows[i]);notes.push(lower?'Dos piernas':'Dos delanteros')
 }else if(hat){
  const count=Number(first.label.match(/X\s*([4-8])\b/)?.[1]);
  if(!count)return null;
  rows=rows.map(w=>w*count/2);notes.push('Gajos en plano')
 }else{
  const split=identified?identified.split:!bag&&(folded||two||/\b(DERECH|IZQ)/.test(first.label)||
   torso&&back&&first.width<back.width*.72&&!/DOBLEZ/.test(back.label));
  if(lower||split)rows=rows.map(w=>w*2);
  notes.push(lower?'Dos piernas':bag?'Cara del bolso':folded?'Delantero al doblez':split?'Dos delanteros':'Frente entero')
 }
 const panels=usable.filter(p=>/COSTADILLO|PANEL LATERAL|COSTADO|RECORTE LATERAL/.test(p.label)&&
  !/ESPALDA|TRASER|MANGA|CAPUCHA|BOLS[AO]|INTERIOR/.test(p.label));
 if(panels.length>1||identified&&panels.length)return null;
 const center=rows.slice();
 if(panels.length){
  const d=panels[0],v=upright||d.vertical||d.width>d.length;
  const panel=assemblyPiece(parts[d.i],d,v);
  if(!panel||panel.height<height*.36||panel.height>height*1.08)return null;
  const f=Math.min(1,panel.height/height);
  // Un costado compartido envuelve frente y espalda. El delantero lleva
  // la mitad de cada lateral. Los rotulados como delanteros van completos.
  const copies=/FRENTE|DELANT/.test(d.label)||upright&&d.label==='PANEL LATERAL DEL X2'?2:1;
  if(!upright&&panel.rows[31]<.5*panel.rows[0])panel.rows.reverse();
  rows=rows.map((w,i)=>{
   const t=((i+.5)/rows.length-1+f)/f;
   return t<=0?w:w+sectionAt(panel.rows,t)*copies
  });
  if(Math.max(...rows)>1.95*Math.max(...center))return null;
  notes.push(copies===2?'Laterales delanteros':'Laterales compartidos')
 }
 // Una banda cortada doble agrega la mitad de su alto. La longitud de
 // la tira elástica no determina el ancho puesto. Nunca sumar variantes.
 const topBand=lower||family==='POLLERAS';
 const band=d=>hat?/^BANDA$/.test(d.label):bag||family==='DELANTALES'?false:
  /^(?:BANDA DE CINTURA|PRETINA|CINTURA|BAJO BUSTO)(?: X[12])?$/.test(d.label);
 const bands=usable.filter(band);
 let extra=0;
 if(bands.length===1){
  const d=bands[0],short=Math.min(d.width,d.length),long=Math.max(d.width,d.length);
  // Al probar controles sobre la misma base no volver a clasificar su
  // pretina por el largo nuevo. De otro modo puede desaparecer al acortar.
  if((knownBand??(long>3*short&&short<height*.4))&&parts[d.i].closed){
   extra=short/2;notes.push(hat?'Banda doblada':topBand?'Pretina doblada':'Banda inferior doblada')
  }
 }
 const H=height+extra,insert=extra/H;
 const sample=values=>Array.from({length:32},(_,i)=>sectionAt(values,((i+.5)/32-(topBand?insert:0))/(1-insert))/H);
 const outline=sample(rows);
 const ratio=lower?Math.max(...outline.slice(2,9)):Math.max(...outline);
 if(!(ratio>=.12&&ratio<=3))return null;
 const widths=relativeWidths(profileLevels.map(t=>sectionAt(outline,t)));
 if(!widths)return null;
 const arm=usable.filter(p=>p.role==='arm');
 let sleeve=null;
 if(torso&&arm.length===1){
  const d=arm[0],v=upright||d.vertical||d.width>1.5*d.length&&/LARGA|RAGLAN/.test(d.label);
  const s=assemblyPiece(parts[d.i],d,v);
  if(s&&s.height/H>.12&&s.height/H<1.5&&Math.max(...s.rows)<1.4*H){
   if(!upright&&s.rows[0]>s.rows.at(-1)*1.3)s.rows.reverse();
   sleeve={length:s.height/H,rows:s.rows.map(w=>w/(2*H))}
  }
 }
 return {outline,widths,ratio,notes,inner:panels.length?sample(center):null,
  joins:stack?stack.joins.map(v=>v*(1-insert)):[],
  lower,band:extra?(topBand?insert:1-insert):null,sleeve}
}
const widthText=values=>values.map(v=>Math.round(100*v)).join(' / ');
function silhouetteCaption(s,q){
 if(!s)return 'Sin frente reconstruible. Revisá las piezas.';
 return [s.notes.join(' · '),'Ancho/largo estimado '+s.ratio.toFixed(2).replace('.',','),
  q.widths?'Perfil del molde '+widthText(s.widths)+' · foto '+widthText(q.widths):''].filter(Boolean).join('\n')
}
// Vista centrada del perfil. Las líneas de color indican dónde se comparan
// anchos. La manga se muestra plegada en una posición fija, sin inferir pose.
function silhouetteDrawing(s){
 const {outline,inner,band,lower,sleeve}=s;
 const path=(points,color,fill='none',dash='')=>'<path d="M'+points.map(p=>p.map(n=>n.toFixed(3)).join(' ')).join(' L')+
  (fill==='none'?'':' Z')+'" stroke="'+color+'" stroke-width=".011" fill="'+fill+'" '+dash+'/>';
 const edge=(values,side)=>values.map((w,i)=>[side*w/2,i/(values.length-1)]);
 const shape=values=>[...edge(values,1),...edge(values,-1).reverse()];
 let svg='',radius=Math.max(...outline)/2,bottom=1;
 if(sleeve){
  const x=sectionAt(outline,.16)*.40;
  for(const sign of [-1,1]){
   const arm=shape(sleeve.rows).map(([w,t])=>[sign*(x+.60*t*sleeve.length+.80*w),.12+.80*t*sleeve.length-.60*w]);
   radius=Math.max(radius,...arm.map(p=>Math.abs(p[0])));bottom=Math.max(bottom,...arm.map(p=>p[1]));
   svg+=path(arm,'var(--edge)','var(--piece)')
  }
 }
 svg+=path(shape(outline),'var(--edge)','var(--piece)');
 if(inner)for(const side of [-1,1])svg+=path(edge(inner,side),'var(--selection)');
 if(lower)svg+=path([[0,0],[0,1]],'var(--selection)','none','stroke-dasharray=".035 .025"');
 for(const t of band==null?s.joins:[...s.joins,band]){
  const w=sectionAt(outline,t)/2;
  svg+=path([[-w,t],[w,t]],'var(--selection)')
 }
 for(const t of profileLevels){
  const w=sectionAt(outline,t)/2;
  svg+=path([[-w,t],[w,t]],'var(--proposal)')
 }
 return '<svg aria-hidden="true" viewBox="'+[-radius-.04,-.09,2*radius+.08,bottom+.13].join(' ')+'">'+svg+'</svg>'
}
