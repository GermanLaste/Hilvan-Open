// SPDX-License-Identifier: MPL-2.0
// Señales visuales relativas. Nunca convertir píxeles en mm ni inferir el
// consumo de tejido. El análisis de contraste sólo sirve para sugerir zonas.
const photoDesign=(()=>{
 const median=xs=>xs.sort((a,b)=>a-b)[Math.floor(xs.length/2)];
 function inspect(data,w,h,panel=false,lower=false){
  if(Math.min(w,h)<120||w*h>250000||data.length!==4*w*h)return null;
  const edge=[];
  for(let x=0;x<w;x++)edge.push(x,w*(h-1)+x);
  for(let y=0;y<h;y++)edge.push(w*y,w*y+w-1);
  const bg=[0,1,2].map(c=>median(edge.map(i=>data[4*i+c])));
  const distance=i=>Math.max(...bg.map((v,c)=>Math.abs(v-data[4*i+c])));
  const noisy=edge.filter(i=>distance(i)>18||data[4*i+3]<200).length>edge.length*.04;
  if(noisy&&!panel)return null;
  const L=new Float32Array(w*h),mask=new Uint8Array(w*h);
  for(let i=0;i<w*h;i++){
   L[i]=(data[4*i]+2*data[4*i+1]+data[4*i+2])/4;
   mask[i]=distance(i)>13&&data[4*i+3]>200?1:0
  }
  // En una foto doméstica puede variar la iluminación del fondo. Comparar
  // con muestras del marco en color y luminancia, sin incluir el centro.
  if(panel){
   if(!noisy){
    const simple=panelSignals(mask,L,w,h,false,lower,panel==='recortes');
    if(simple)return simple
   }
   const patches=[];
   for(let i=0;i<edge.length;i+=24){
    const ids=edge.slice(i,i+24);
    if(ids.length<10)continue;
    const [r,g,b]=[0,1,2].map(k=>median(ids.map(j=>data[j*4+k])));
    patches.push([(r+2*g+b)/4,r-g,b-g])
   }
   for(let i=0;i<w*h;i++){
    const r=data[4*i]-data[4*i+1],b=data[4*i+2]-data[4*i+1];
    mask[i]=data[4*i+3]>200&&!patches.some(p=>Math.abs(L[i]-p[0])<35&&Math.abs(r-p[1])<21&&Math.abs(b-p[2])<21)?1:0
   }
  }
  if(panel){
   const clean=isolate(mask,w,h);
   return clean&&panelSignals(clean,L,w,h,true,lower,panel==='recortes')||panelSignals(mask,L,w,h,true,lower,panel==='recortes')
  }
  // Ruedo del torso en las columnas centrales. El cuello y los puños no
  // forman parte de su alto. Exigir aire alrededor de la prenda.
  const at=(x,y)=>mask[y*w+x],cx=Math.floor(w/2),bounds=[];
  for(const sign of [-1,1])for(let i=5;i<=14;i++){
   const x=cx+sign*Math.round(w*i/100);
   let y=h-1;while(y>0&&!at(x,y))y--;
   bounds.push(y)
  }
  const bottom=median(bounds);
  if(bottom<h*.52||bottom>h*.92||bounds.some(y=>Math.abs(y-bottom)>h*.06))return null;
  const cuffs=[-1,1].flatMap(s=>[.02,.04,.06].map(t=>{
   const y=bottom+Math.round(t*h);
   let x=Math.round(w*.12);
   while(x<cx-2&&!at(cx+s*x,y))x++;
   return x
  }));
  const half=cuffs.every(x=>x>.16*w&&x<.36*w)?median(cuffs):median([-1,1].flatMap(s=>[.012,.024,.036].map(t=>{
   const y=bottom-Math.round(t*h);
   let x=Math.ceil(.12*w);
   while(x<cx-2&&(at(cx+s*x,y)||at(cx+s*(x+1),y)))x++;
   return x
  })));
  if(half<.15*w||half>.38*w)return null;
  const shoulders=[-1,1].flatMap(s=>[.58,.71,.82].map(t=>{
   const x=cx+s*Math.round(half*t);
   let y=0;while(y<bottom&&!at(x,y))y++;
   return y
  }));
  const top=Math.min(...shoulders),height=bottom-top;
  if(top<.03*h||height<h*.45||shoulders.some(y=>Math.abs(y-top)>.09*h))return null;
  const yAt=t=>Math.round(top+t*height);
  const xAt=(s,t)=>cx+s*Math.round(t*half);
  // Contar valles separados (sombra entre pliegues), no bordes aislados.
  const step=Math.max(2,Math.round(.014*height));
  function folds(x,a,b){
   let n=0,last=-Infinity,covered=0;
   for(let y=a;y<=b;y++){
    if(!at(x,y))continue;
    covered++;
    const i=y*w+x;
    if(y-last<2*step||!mask[i-step*w]||!mask[i+step*w])continue;
    if(Math.min(L[i-step*w],L[i+step*w])-L[i]>4){n++;last=y}
   }
   return covered>.58*(b-a)?n:0
  }
  const columns=(s,min,max,a,b)=>{
   const scores=[];
   for(let k=min;k<=max;k+=2){
    const x=xAt(s,k/100);
    if(x<2||x>=w-2)continue;
    scores.push({k,n:median([-1,0,1].map(i=>folds(x+i,yAt(a),yAt(b))))})
   }
   return scores
  };
  const zones=(min,max,a,b)=>[-1,1].map(s=>columns(s,min,max,a,b).filter(v=>v.n>=3).map(v=>v.k));
  const torso=zones(24,80,.32,.92),arms=zones(106,166,.36,.96);
  const abscissa=torso.every(a=>a.length>=2)&&torso.flat().length>=7?Math.round(median(torso.flat())):null;
  const sleeve=arms.every(a=>a.length>=3);
  // Sólo comparar anchos cuando sobresalen las dos mangas y se separan
  // del torso. Un estrechamiento bilateral sugiere volumen sobre el puño.
  function narrows(sign){
   const widths=[];
   for(let y=bottom+2;y<h-1;y++){
    const first=Math.round(.65*half),limit=Math.min(cx-1,Math.round(1.8*half));
    let a=first,b=limit;
    while(a<b&&!at(cx+sign*a,y))a++;
    while(b>a&&!at(cx+sign*b,y))b--;
    if(a===first||b===limit||b-a<.16*half||b-a>.8*half)break;
    let count=0;
    for(let i=a;i<=b;i++)count+=at(cx+sign*i,y);
    if(count<.65*(b-a))break;
    widths.push(b-a)
   }
   const n=widths.length;
   if(n<Math.max(10,height*.07))return false;
   const above=median(widths.slice(0,Math.floor(n*.35)));
   const wrist=median(widths.slice(Math.floor(n*.7),Math.ceil(n*.94)));
   return wrist<above*.88&&wrist>above*.48
  }
  const volume=narrows(-1)&&narrows(1);
  // Buscar continuidad transversal en ambos lados del cierre.
  const coverage=[];let level=null;
  for(let k=17;k<=44;k++){
   const y=yAt(k/100);
   const support=[-1,1].map(s=>{
    let n=0;
    for(let j=15;j<85;j++){
     const x=xAt(s,j/100),i=y*w+x;
     for(let r=i-step*w;r<=i+step*w;r+=w){
      if(mask[r]&&mask[r-w]&&mask[r+w]&&Math.abs(L[r-w]-L[r+w])>=2){n++;break}
     }
    }
    return n/70
   });
   const v=Math.min(...support);
   coverage.push(v);
   // Primer pico aislado, no la sombra más oscura del frunce inferior.
   const i=coverage.length-2;
   if(i>=4&&coverage[i]>=.28&&coverage[i]>=v&&coverage[i]>coverage[i-1]&&
      coverage[i]-Math.min(...coverage.slice(i-4,i))>.18){level=k-1;break}
  }
  return {top:top/h,bottom:bottom/h,half:half/w,axis:abscissa,sleeve,level,volume}
 }
 // Para una pieza arbitraria no suponer cuello, puños, cierre ni simetría.
 // Las guías se miden en la caja exterior de la referencia, no en el molde.
 // Aislar el componente principal para descartar sombras u objetos
 // separados en el borde. Mantener el encuadre completo si es ambiguo.
 function isolate(mask,w,h){
  const pending=new Int32Array(mask.length),seen=new Uint8Array(mask.length);
  let best=[],second=0;
  for(let i=0;i<mask.length;i++){
   if(!mask[i]||seen[i])continue;
   let size=1;pending[0]=i;seen[i]=1;
   for(let j=0;j<size;j++){
    const p=pending[j];
    for(const q of [p-w,p+w,p-1,p+1]){
     if(!mask[q]||seen[q]||Math.abs(q%w-p%w)>1)continue;
     seen[q]=1;pending[size++]=q
    }
   }
   if(size>best.length){second=best.length;best=pending.slice(0,size)}
   else second=Math.max(second,size)
  }
  if(best.length<w*h*.055||second>best.length*.75)return null;
  const result=new Uint8Array(mask.length);
  for(const i of best)result[i]=1;
  return result
 }
 // Los dos laterales de una pretina suelen quedar a distinta altura.
 // Medir continuidad por tramos, sin usar el cierre o la entrepierna.
 function waist(mask,L,w,x,y,r,b){
  const W=r-x,H=b-y;
  const step=Math.max(2,Math.round(H*.009));
  const row=t=>y+Math.round(t*H/100);
  const col=t=>x+Math.round(t*W/100);
  const spans=[],coverage=[],peaks=[];
  for(let t=1;t<=92;t++){
   let left=r,right=x,total=0;
   const cy=row(t);
   for(let u=x;u<=r;u++)if(mask[cy*w+u]){left=Math.min(left,u);right=u;total++}
   spans.push(Math.max(0,right-left));coverage.push(total)
  }
  const band=(arr,a,n)=>median(arr.slice(a-1,a-1+n));
  const start=band(spans,8,9),end=band(spans,70,12);
  // Separar las piernas puede ensanchar la caja sin sumar tela. Exigir
  // también más ancho ocupado o crecimiento sostenido en ambos extremos.
  const middle=band(spans,45,10),fabric=band(coverage,70,12);
  const flare=start>W*.32&&end>start*1.24&&middle>start*1.1&&
   (fabric>start*1.08||end>middle*1.25&&fabric>band(coverage,45,10)*1.15);
  // Una sucesión de surcos cortos bajo la cintura tiene más contraste
  // que el resto del paño. Descartar patrones que se repiten en todo el alto.
  const folds=[];
  for(let t=2;t<=64;t++){
   let left=0,right=0,last=-100;
   const d=Math.max(2,Math.round(W*.018));
   for(let u=col(18);u<col(82);u++){
    const p=row(t)*w+u;
    if(!mask[p-d]||!mask[p]||!mask[p+d]||u-last<d)continue;
    const v=Math.min(L[p-d],L[p+d])-L[p];
    if(v>Math.max(5,L[p]*.07)){
     if(u<col(50))left++;else right++;
     last=u
    }
   }
   folds.push(Math.min(left,right)*2+Math.abs(left-right)*.35)
  }
  const mean=ns=>ns.reduce((a,b)=>a+b,0)/ns.length;
  const density=folds.map((_,i)=>mean(folds.slice(i,i+5)));
  const top=Math.max(...density.slice(0,18)),rest=median(density.slice(25,56));
  const rough=[];
  for(let t=2;t<=42;t++){
   let changes=0,valid=0,sharp=0;
   const q=Math.max(1,Math.round(W*.007));
   for(let u=col(23);u<=col(77);u++){
    const p=row(t)*w+u;
    if(!mask[p-q]||!mask[p]||!mask[p+q])continue;
    valid++;
    const diff=Math.abs(L[p-q]+L[p+q]-2*L[p]);
    if(diff>Math.max(5,L[p]*.075))changes++;
    if(diff>Math.max(10,L[p]*.17))sharp++
   }
   rough.push(valid>W*.27?(changes+sharp)/valid:0)
  }
  const runs=rough.slice(0,15).map((v,i)=>mean(rough.slice(i,i+4)));
  const peak=Math.max(...runs),back=median(rough.slice(20)),pos=runs.indexOf(peak)+2;
  const gathered=top>=5&&top>rest*1.5&&peak>.4&&peak>back*1.65&&pos<=12&&(pos<=5||peak>.85);
  for(let t=5;t<=24;t++){
   const mid=row(t);
   const halves=[-1,1].map(sign=>{
    let hits=0,n=0;
    for(let k=6;k<=33;k++){
     const u=col(50+k*sign);
     let strength=0;
     for(let a=mid-step;a<=mid+step;a++){
      const i=a*w+u;
      if(!mask[i]||!mask[i-step*w]||!mask[i+step*w])continue;
      strength=Math.max(strength,Math.abs(L[i-step*w]-L[i]),Math.abs(L[i+step*w]-L[i]))
     }
     if(strength>0)n++;
     if(strength>9)hits++
    }
    return n>=15?hits/28:0
   });
   peaks.push(Math.min(...halves))
  }
  const value=Math.max(...peaks),base=median(peaks.slice());
  const level=value>=.5&&value-base>.22?5+peaks.indexOf(value):null;
  return {level,flare,gathered,position:pos}
 }
  // Buscar una unión sostenida a través de varias zonas de la tela. El
 // contraste debe coincidir a lo largo de la línea y superar el de su entorno.
 function traceSeams(mask,L,w,x,y,r,b,lower,belt){
  const rows=[],W=r-x,H=b-y;
  if(W<48||H<55)return rows;
  if(lower&&belt?.level)rows.push({axis:'H',a:belt.level,b:belt.level,curve:0,hint:'cintura'});
  for(const vertical of [false,true]){
   const span=vertical?H:W,len=vertical?W:H,stride=vertical?1:w;
   const idx=(v,u)=>vertical?(y+v)*w+x+u:(y+u)*w+x+v;
   const gap=Math.max(2,Math.round(len*.009)),n=31;
   // Diferencia entre paños, surco estrecho y cambio en el grano local.
   const responses=[];
   for(let k=0;k<n;k++){
    const v=Math.round(span*(.19+.62*k/(n-1)));
    const signal=new Float32Array(len);
    for(let u=gap*3;u<len-gap*3;u++){
     const i=idx(v,u),d=gap*stride;
     if(!mask[i]||!mask[i-3*d]||!mask[i+3*d]||!mask[i-d]||!mask[i+d])continue;
     const before=L[i-d],after=L[i+d],mid=L[i];
     const noise=(Math.abs(before-L[i-3*d])+Math.abs(after-L[i+3*d]))*.5;
     const groove=Math.max(Math.min(before,after)-mid,mid-Math.max(before,after));
     const edge=Math.abs(before-after)-noise;
     const rough=j=>Math.abs(2*L[j]-L[j-stride]-L[j+stride]);
     const grain=Math.abs(rough(i-2*d)+rough(i-d)-rough(i+d)-rough(i+2*d))*.42;
     if(groove>Math.max(7,.07*mid)&&groove>noise*.7)signal[u]=1;
     else if(edge>Math.max(11,.1*mid))signal[u]=after>before?2:-2;
     else if(grain>18)signal[u]=rough(i-2*d)+rough(i-d)>rough(i+d)+rough(i+2*d)?3:-3
    }
    responses.push(signal)
   }
   const lines=[];
   for(let mid=vertical?14:8;mid<=(vertical?86:92);mid++){
    // No cortar por una abertura central ni por la separación de piernas.
    if(vertical&&Math.abs(mid-50)<10||!vertical&&lower&&mid<25&&belt?.level)continue;
    for(const delta of [0,-8,8,-16,16,-28,28,-40,40]){
     const a=mid-delta/2,z=mid+delta/2;
     if(Math.min(a,z)<4||Math.max(a,z)>96)continue;
     let count=0,run=0,longest=0,ends=0;
     const votes=[0,0,0,0,0,0,0];
     for(let k=0;k<n;k++){
      const at=Math.round(len*(mid+delta*(k/(n-1)-.5)*.62)/100);
      const s=responses[k],v=s[at]||s[at-1]||s[at+1];
      if(!v){run++;longest=Math.max(run,longest);continue}
      run=0;count++;votes[v+3]++;
      if(k<6||k>=n-6)ends++
     }
     const dominant=Math.max(...votes);
     if(count<23||ends<8||longest>4||dominant<17)continue;
     // Cerca de la silueta un brazo pegado o el borde del fondo suelen
     // parecer una división vertical. Exigir un corredor interior.
     if(vertical&&(Math.min(a,z)<(lower?10:22)||Math.max(a,z)>(lower?90:78)))continue;
     const type=Math.abs(votes.indexOf(dominant)-3);
     if(type===2&&dominant<20||type===1&&dominant<18)continue;
     // En un estampado hay surcos similares junto a la supuesta unión.
     // Comprobar el entorno en lugar de premiar el contraste aislado.
     let busy=0;
     for(let k=0;k<n;k++){
      const at=Math.round(len*(mid+delta*(k/(n-1)-.5)*.62)/100);
      for(const t of [-4,-2,2,4])if(responses[k][at+t*gap])busy++
     }
     if(type!==3&&busy>n*1.65)continue;
     lines.push({axis:vertical?'V':'H',a,b:z,curve:0,hint:type===3?'textura':type===1?'costura':'borde',
      score:count+dominant-.09*Math.abs(delta)})
    }
   }
   // Muchos máximos paralelos suelen ser una estampa o un acolchado.
   lines.sort((a,b)=>b.score-a.score);
   const distinct=[];
   for(const line of lines)if(!distinct.some(t=>Math.abs(t.a+t.b-line.a-line.b)<12))distinct.push(line);
   if(vertical&&lower){
    // Una línea de cada pierna debe aparecer reflejada en la otra. Medir
    // el desplazamiento dentro de una pierna y no en el ancho de ambas.
    for(const t of distinct)if(t.a<40&&t.b<40&&distinct.some(z=>
     Math.abs(t.a+z.a-100)<6&&Math.abs(t.b+z.b-100)<6)){
     rows.push({...t,a:t.a*2,b:t.b*2});break
    }
   }else if(distinct.length===1)rows.push(distinct[0]);
   else if(distinct.length===2&&distinct.every(t=>t.score>=48)){
    const [p,q]=distinct;
    if((p.a-q.a)*(p.b-q.b)>0&&(!vertical||(p.a-50)*(q.a-50)<0))rows.push(p,q)
   }
  }
  return rows
 }
 function panelSignals(mask,L,w,h,complex=false,lower=false,trace=false){
  const rows=new Uint16Array(h),cols=new Uint16Array(w);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(mask[y*w+x]){rows[y]++;cols[x]++}
  const range=(v,min)=>[v.findIndex(n=>n>=min),v.findLastIndex(n=>n>=min)];
  const [x,r]=range(cols,h*.05),[y,b]=range(rows,w*.05);
  if(r-x<w*.2||b-y<h*.2||y<2||b>h-3||(!lower&&(x<2||r>w-3)))return null;
  function scan(vertical){
   const len=vertical?r-x:b-y,span=vertical?b-y:r-x;
   const index=(u,v)=>vertical?(y+v)*w+x+u:(y+u)*w+x+v;
   const step=Math.max(2,Math.round(len*.012));
   const widths=[],valleys=[],support=[];
   for(let u=0;u<=len;u++){
    let first=span,last=0,n=0,hits=0;
    for(let v=0;v<=span;v++){
     const i=index(u,v);
     if(!mask[i])continue;
     first=Math.min(first,v);last=v;
     if(u<step||u>len-step)continue;
     const a=index(u-step,v),z=index(u+step,v);
     if(!mask[a]||!mask[z])continue;
     n++;
     if(Math.max(Math.abs(L[i]-L[a]),Math.abs(L[i]-L[z]))>10)hits++
    }
    widths.push(Math.max(0,last-first));
    support.push(n>span*.32?hits/n:0)
   }
   for(let k=12;k<=88;k+=4){
    const v=Math.round(k*span/100);
    let count=0,prev=-2*step;
    for(let u=step;u<=len-step;u++){
     const a=index(u-step,v),i=index(u,v),z=index(u+step,v);
     if(u-prev>=step*2&&mask[a]&&mask[i]&&mask[z]&&Math.min(L[a],L[z])-L[i]>(complex?15:7)){
      count++;prev=u
     }
    }
    if(count>=(complex?5:4))valleys.push(k)
   }
   // Una trama repetida puede dar tanto contraste como una costura.
   const startAt=Math.ceil(len*.12),scores=support.slice(startAt,Math.floor(len*.88));
   const peak=Math.max(...scores);
   let bands=0,last=-Infinity;
   scores.forEach((n,i)=>{if(n>=.5){if(i-last>step)bands++;last=i}});
   const sparse=scores.filter(n=>n>=.5).length<scores.length*.28;
   const level=peak>=.5&&bands<=3&&sparse?Math.round(100*(startAt+scores.indexOf(peak))/len):null;
   const band=t=>median(widths.slice(Math.floor(len*t),Math.ceil(len*(t+.1))));
   // Un cuello alto o una capucha angosta no implican vuelo del cuerpo.
   const start=complex?band(.38):band(.15),end=band(.76);
   return {level,score:level?peak:0,folds:valleys.length>=(complex?6:5),
    flare:start>span*.3&&end>start*(complex?1.22:1.3)&&(!complex||band(.58)>start*1.08)}
  }
  const across=scan(false),along=scan(true);
  const belt=lower?waist(mask,L,w,x,y,r,b):null;
  if(belt){
   if(belt.level){across.level=belt.level;across.score=1}
   across.flare=belt.flare
  }
  // En fondos irregulares evitar tomar el escote y los cierres del
  // centro como líneas para cortar. Se pueden indicar a mano.
  if(complex&&!lower&&across.level&&across.level<20){across.level=null;across.score=0}
  if((lower||complex)&&along.level&&Math.abs(along.level-50)<=6){along.level=null;along.score=0}
  const vertical=!belt?.gathered&&!belt?.level&&(along.score>across.score||
   (!across.score&&!along.score&&across.folds&&!along.folds&&!lower));
  return {x:x/w,y:y/h,w:(r-x)/w,h:(b-y)/h,vertical,across,along,complex,belt,
   ...(trace?{lines:traceSeams(mask,L,w,x,y,r,b,lower,belt)}:{})}
 }
 function photo(panel=false,family=null){
  const name=pattern?.source?.name||'';
  const label=garmentGroups.find(([,match])=>match.test(name))?.[0];
  const lower=lotLower(family||garmentLotFamily(label||''))||/^Falda|^Pollera|^Minifalda/i.test(name);
  const img=$('picture');
  if(!currentPhoto||img.src!==currentPhoto||!img.complete||!img.naturalWidth)return null;
  try{
   const canvas=document.createElement('canvas'),k=Math.min(1,420/Math.max(img.naturalWidth,img.naturalHeight));
   const w=canvas.width=Math.round(img.naturalWidth*k),h=canvas.height=Math.round(img.naturalHeight*k);
   const ctx=canvas.getContext('2d');
   ctx.drawImage(img,0,0,w,h);
   return inspect(ctx.getImageData(0,0,w,h).data,w,h,panel,lower)
  }catch{return null}
 }
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const fmt=x=>Number(x.toFixed(2)).toLocaleString('es-AR');
 const mmText=n=>fmt(n)+' mm';
 const near=(a,b)=>Math.abs(a-b)<1e-6;
 function outline(ps){
  const nodes=ps.map(p=>({p})),review=reviewOutline(nodes);
  check(ps.length>=3&&review.empty<0&&review.area>0&&!reviewCrossing(review.lines),
   'El contorno se cruza o tiene un tramo vacío. Revisá la posición y el ancho.');
  return nodes
 }
 // Dividir un polígono sólo si hay un único tramo interior entre dos bordes.
 // Los mismos extremos, sin redondear, se usan en las dos piezas.
 function split(ps,axis,value){
  const halves=[[],[]],cross=[];
  const put=(list,p)=>{
   if(!list.length||!list.at(-1).every((n,i)=>near(n,p[i])))list.push(p)
  };
  for(let i=0;i<ps.length;i++){
   const a=ps[i],b=ps[(i+1)%ps.length],u=a[axis]-value,v=b[axis]-value;
   const on=near(u,0),end=near(v,0);
   check(!on||!end,'La línea coincide con un borde. Movela unos puntos.');
   if(on)cross.push(a);
   if(on||u<0)put(halves[0],a);
   if(on||u>0)put(halves[1],a);
   if(!on&&!end&&u*v<0){
    const p=a.map((n,k)=>k===axis?value:n+(b[k]-n)*u/(u-v));
    cross.push(p);halves.forEach(list=>put(list,p))
   }
  }
  check(cross.length===2,'El recorte debe atravesar la pieza una sola vez.');
  halves.forEach(outline);
  return halves
 }
 function usable(p){
  check(p.closed&&p.nodes.every(n=>!n.l&&!n.r),'Se necesita un contorno cerrado de segmentos, sin curvas manuales.');
  const ps=p.nodes.map(n=>n.p.slice());
  outline(ps);return ps
 }
 function build(parts,spec,scale){
  check(scale>0&&Number.isFinite(scale),'Calibrá primero el molde.');
  const items=[],replace=[],notes=[];
  const add=(label,ps,extra=false)=>items.push({label,nodes:outline(ps),extra});
  const {cut,front,arm,level,axis,width,gain,sleeve,volume}=spec;
  const valid=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max;
  check(cut||front||arm,'Elegí una transformación para previsualizar.');
  if(cut||front){
   const choices=parts.filter(p=>/^Delantero\b/i.test(p.label)&&!p.kitId);
   check(choices.length===1,'Se necesita un único medio delantero identificado.');
   const source=choices[0],ps=usable(source),b=box(ps),x=b.x,y=b.y+b.h;
   check(!/doblez|ragl[aá]n/i.test(source.label)&&ps.some((p,i)=>{
    const q=ps[(i+1)%ps.length];
    return near(p[0],x)&&near(q[0],x)&&Math.abs(q[1]-p[1])>b.h*.55
   }),'Usá un medio delantero vertical con el cierre recto a la izquierda.');
   check(valid(level,15,65),'Elegí una altura de recorte del 15 al 65 %.');
   const y0=b.y+level*b.h/100;
   const [upper,lower]=split(ps,1,y0);
   check(Math.min(...upper.filter(p=>near(p[1],y0)).map(p=>p[0]))-x<1e-6,'La línea debe partir del cierre, debajo del escote.');
   replace.push(source.name);
   add('Canesú delantero x2',upper);
   const line=box(upper.filter(p=>near(p[1],y0))).w*scale;
   notes.push('Recorte a '+mmText((y0-b.y)*scale)+' del punto más alto. Unión de '+mmText(line)+'.');
   if(!front)add('Delantero inferior x2',lower);
   else{
    check(valid(axis,10,90)&&valid(width,5,45)&&valid(gain,1,80),'Revisá posición, ancho y desarrollo del frunce delantero.');
    const a=x+b.w*(axis-width/2)/100,z=x+b.w*(axis+width/2)/100;
    check(a>x+.04*b.w&&z<x+.96*b.w,'La franja debe quedar dentro del medio delantero.');
    const [center,rest]=split(lower,0,a),[strip,side]=split(rest,0,z);
    check(strip.every(([u,v])=>u>=a-1e-6&&u<=z+1e-6&&(near(v,y0)||near(v,y)))&&[a,z].every(u=>[y0,y].every(v=>
     strip.some(p=>near(p[0],u)&&near(p[1],v)))),'La franja invade la sisa o el ruedo curvo. Corré el eje hacia el cierre o bajá el recorte.');
    const target=(y-y0)*scale,extra=target*gain/100;
    add('Centro delantero x2',center);
    add('Franja x2 · fruncir '+fmt(target+extra)+' a '+mmText(target),strip.map(([u,v])=>[u,near(v,y)?v+extra/scale:v]),true);
    add('Costado delantero x2',side);
    notes.push('Franja de '+mmText((z-a)*scale)+'. Recoger ambos largos de '+mmText(target+extra)+' a '+mmText(target)+' (+'+mmText(extra)+' por borde). Se conserva el cierre.')
   }
  }
  if(arm){
   check(valid(sleeve,0,80)&&valid(volume,0,50)&&(sleeve||volume),'Indicá desarrollo de manga (0–80 %) o volumen en la boca (0–50 %).');
   const choices=parts.filter(p=>/^Manga\b/i.test(p.label)&&!p.kitId&&!/ragl[aá]n/i.test(p.label));
   check(choices.length===1,'Elegí una base de manga montada de una sola pieza.');
   const source=choices[0],ps=usable(source),b=box(ps),n=ps.length;
   const ends=ps.map((p,i)=>near(p[1],b.y+b.h)?i:-1).filter(i=>i>=0);
   check(ends.length===2,'La manga necesita una boca recta con dos extremos.');
   const [l,r]=ends.sort((i,j)=>ps[i][0]-ps[j][0]);
   const outside=i=>[(i+n-1)%n,(i+1)%n].filter(j=>!ends.includes(j));
   const [a]=outside(l),[z]=outside(r);
   const fall=ps[l][1]-ps[a][1],mouth=ps[r][0]-ps[l][0];
   check(outside(l).length===1&&near(ps[a][1],ps[z][1])&&Math.abs(ps[l][0]-ps[a][0]-ps[z][0]+ps[r][0])*scale<.01&&
    ps[a][0]<ps[z][0]&&fall>b.h*.42&&ps.every((p,i)=>ends.includes(i)||p[1]<=ps[a][1]+1e-6),
    'Hace falta una manga vertical con dos costados rectos y simétricos bajo la copa.');
   const base=Math.hypot(fall,ps[l][0]-ps[a][0]),extra=mouth*volume/200;
   const length=base*(1+sleeve/100),dx=ps[l][0]-extra-ps[a][0];
   check(length>Math.abs(dx),'Revisá la amplitud de manga.');
   // Variar la boca y resolver el alto para obtener exactamente el recorrido
   // pedido en ambos costados. No tocar la curva ni los extremos de copa.
   const bottom=ps[a][1]+Math.sqrt(length*length-dx*dx);
   ps[l]=[ps[l][0]-extra,bottom];ps[r]=[ps[r][0]+extra,bottom];
   replace.push(source.name);
   add('Manga x2 · costado '+fmt(length*scale)+' a '+mmText(base*scale)+' · boca +'+volume+' %',ps,true);
   notes.push('Manga · cada costado '+mmText(length*scale)+' para '+mmText(base*scale)+'. Boca '+mmText((mouth+2*extra)*scale)+' para '+mmText(mouth*scale)+'. Copa intacta.')
  }
  return arrange(parts,scale,items,replace,notes)
 }
 function arrange(parts,scale,items,replace,notes){
  // Colocar las piezas desarrolladas fuera de todos los trazados existentes.
  const all=box(parts.flatMap(p=>points(p.nodes))),gap=25/scale;
  let cursor=all.x;
  for(const item of items){
   const b=box(points(item.nodes));
   for(const node of item.nodes)for(const key of ['p','l','r']){
    const q=node[key];
    if(q)node[key]=[q[0]-b.x+cursor,q[1]-b.y+all.y+all.h+gap]
   }
   cursor+=b.w+gap
  }
  return {items,replace,notes}
 }
 // Dividir en las coordenadas de la pieza, sin trasladar píxeles de la foto.
 // Primero enderezar el eje en un plano auxiliar. Al volver a la mesa se
 // intercala la misma curva, en sentidos opuestos, en los dos contornos.
 function colorPlan(parts,spec,scale){
  const {target,mode,start,end,tilt,bend}=spec,source=parts.find(p=>p.name===target);
  check(source?.closed&&!source.localPocket,'Elegí una pieza cerrada.');
  check(Number.isFinite(scale)&&scale>0,'Calibrá primero el molde.');
  check(['bottom','top','band','left','right','both'].includes(mode),'Revisá la dirección del recorte.');
  check(Number.isFinite(start)&&start>0&&start<100,'Indicá una posición entre 0 y 100 %.');
  check(Number.isFinite(tilt)&&Math.abs(tilt)<=300&&Number.isFinite(bend)&&Math.abs(bend)<=35,'Revisá la inclinación y la curva.');
  if(mode==='band')check(Number.isFinite(end)&&end>start&&end<100,'El fin de la franja debe quedar después del inicio y antes del borde.');
  const initial=usable(source),b=box(initial),joins=[],pieces=[];
  const vertical=['left','right','both'].includes(mode);
  const k=vertical?1:0,j=1-k,lo=[b.x,b.y],size=[b.w,b.h];
  const length=size[k],width=size[j],slope=tilt*width/(100*length);
  const divide=(ps,position,reverse=false)=>{
   const sign=reverse?-1:1,origin=lo[j]+(reverse?width:0);
   const at=width*position/100;
   const project=p=>[p[k],sign*(p[j]-origin)+(p[k]-lo[k])*slope];
   const back=([a,v])=>{
    const u=origin+sign*(v-(a-lo[k])*slope);
    return vertical?[u,a]:[a,u]
   };
   const halves=split(ps.map(project),1,at);
   const edge=halves[0].filter(p=>near(p[1],at)).sort((a,b)=>a[0]-b[0]);
   check(edge.length===2&&edge[1][0]>edge[0][0],'Revisá los extremos del recorte.');
   const [a,z]=edge,segments=bend?24:1;
   const seam=Array.from({length:segments+1},(_,i)=>{
    const t=i/segments;
    return back([a[0]+(z[0]-a[0])*t,at+width*bend/100*4*t*(1-t)])
   });
   const mm=seam.slice(1).reduce((total,p,i)=>total+dist(seam[i],p),0)*scale;
   joins.push({seam,mm});
   return halves.map(part=>{
    const result=[];let joined=false;
    part.forEach((q,i)=>{
     const next=part[(i+1)%part.length];
     result.push(back(q));
     if(near(q[1],at)&&near(next[1],at)){
      const middle=seam.slice(1,-1);
      result.push(...(q[0]<next[0]?middle:middle.reverse()));
      joined=true
     }
    });
    check(joined,'La división no tiene dos bordes compatibles.');
    outline(result);
    return result
   })
  };
  const add=(ps,name,extra=false)=>pieces.push({ps,name,extra});
  const [first,rest]=divide(initial,start,mode==='right');
  if(mode==='band'){
   const [strip,last]=divide(rest,end);
   add(first,'Superior');add(strip,'Franja',true);add(last,'Inferior')
  }else if(mode==='both'){
   const [right,center]=divide(rest,start,true);
   add(first,'Izquierda',true);add(center,'Centro');add(right,'Derecha',true)
  }else{
   const bottom=mode==='bottom';
   add(first,vertical?(mode==='left'?'Izquierda':'Derecha'):'Superior',!bottom);
   add(rest,vertical?'Centro':'Inferior',bottom)
  }
  // La segunda línea no puede atravesar ni recortar la unión anterior.
  const same=(p,q)=>dist(p,q)<1e-6;
  for(const join of joins){
   const {seam}=join;
   for(let i=1;i<seam.length;i++){
    let balance=0,count=0;
    for(const {ps} of pieces)ps.forEach((p,j)=>{
     const q=ps[(j+1)%ps.length];
     if(same(p,seam[i-1])&&same(q,seam[i])){count++;balance++}
     if(same(p,seam[i])&&same(q,seam[i-1])){count++;balance--}
    });
    check(count===2&&balance===0,'Los recortes se cruzan. Separá las líneas o reducí la curva.')
   }
   // Guardar los índices antes de separar los paños en la mesa. Verificar
   // toda la cadena, incluso cuando el recorrido pasa por el vértice cero.
   join.edges=[];
   pieces.forEach(({ps},item)=>{
    for(const backward of [false,true]){
     const path=backward?seam.slice().reverse():seam;
     const start=ps.findIndex(p=>same(p,path[0]));
     if(start<0||!path.every((p,k)=>same(p,ps[(start+k)%ps.length])))continue;
     join.edges.push({item,start,end:(start+path.length-1)%ps.length,backward})
    }
   });
   const [a,b]=join.edges;
   check(join.edges.length===2&&a.item!==b.item&&a.backward!==b.backward,
    'No se pudieron seguir ambos lados de la nueva unión.')
  }
  const area=ps=>reviewOutline(ps.map(p=>({p}))).area;
  const original=area(initial),sum=pieces.reduce((total,p)=>total+area(p.ps),0);
  check(Math.abs(sum-original)<=original*1e-7,'Revisá la división. No se conservó la superficie del molde.');
  const label=(source.label||source.name).replace(/[<>\x00-\x1f]/g,'');
  const items=pieces.map(({ps,name,extra})=>{
   const suffix=' · '+(extra?'Panel ':'')+name;
   return {label:label.slice(0,80-suffix.length)+suffix,short:name,extra,nodes:outline(ps)}
  });
  const notes=joins.map(({mm},i)=>'Unión '+(i+1)+' · '+mmText(mm));
  notes.push('Los nuevos pares se guardan en Uniones')
  return {...arrange(parts,scale,items,[target],notes),pieces,joins}
 }
 // El eje de desarrollo es paralelo a la unión. El panel fruncido
 // se recoge hasta la longitud exacta del otro lado del recorte.
 function panelPlan(parts,spec,scale){
  const {target,action,vertical,first,level,gain}=spec;
  const source=parts.find(p=>p.name===target);
  check(source?.closed&&!source.localPocket,'Elegí un contorno cerrado.');
  check(Number.isFinite(scale)&&scale>0,'Calibrá primero el molde.');
  check(['cut','gather','volume','flare'].includes(action),'Elegí una transformación.');
  const divide=action==='cut'||action==='gather';
  if(divide)check(Number.isFinite(level)&&level>=5&&level<=95,'Ubicá la división entre 5 y 95 %.');
  if(action!=='cut')check(Number.isFinite(gain)&&gain>=1&&gain<=100,'Elegí entre 1 y 100 % de tela extra.');
  const items=[],notes=[],replace=[source.name],k=vertical?1:0,j=1-k;
  const description=(source.label||source.name).replace(/[<>\x00-\x1f]/g,'');
  const labels=vertical?['Izquierda','Derecha']:['Superior','Inferior'];
  const factor=1+gain/100;
  function add(suffix,nodes,extra=false){
   const review=reviewOutline(nodes);
   check(review.empty<0&&review.area>0&&!reviewCrossing(review.lines),'La pieza resultante tiene un cruce o un borde nulo.');
   items.push({label:description.slice(0,77-suffix.length)+' · '+suffix,short:description+' · '+suffix.split(' · ')[0],nodes,extra})
  }
  const b=box(points(source.nodes)),lo=[b.x,b.y],size=[b.w,b.h];
  const middle=lo[k]+size[k]/2;
  const expand=(p,t)=>{
   const q=p.slice();
   q[k]=middle+(p[k]-middle)*t;
   return q
  };
  if(divide){
   const ps=usable(source),at=lo[j]+size[j]*level/100;
   const halves=split(ps,j,at);
   const edge=halves[0].filter(p=>near(p[j],at)).map(p=>p[k]);
   const join=(Math.max(...edge)-Math.min(...edge))*scale;
   check(edge.length===2&&join>0,'Revisá la unión de las dos piezas.');
   notes.push('Recorte a '+mmText(size[j]*level*scale/100)+(vertical?' desde la izquierda.':' desde arriba.')+' Unión de '+mmText(join)+'.');
   halves.forEach((half,i)=>{
    const gather=action==='gather'&&i===(first?0:1);
    const suffix=labels[i]+(gather?' · fruncir '+fmt(join*factor)+' a '+mmText(join):'');
    add(suffix,outline(gather?half.map(p=>expand(p,factor)):half),gather);
    if(gather)notes.push('Paño '+labels[i].toLowerCase()+' · recoger la unión de '+mmText(join*factor)+' a '+mmText(join)+'. El excedente se distribuye en todo ese paño.')
   })
  }else{
   const flare=action==='flare';
   if(flare)usable(source);
   const map=p=>{
    const t=(p[j]-lo[j])/size[j];
    return expand(p,flare?1+(factor-1)*(first?1-t:t):factor)
   };
   const nodes=source.nodes.map(n=>Object.fromEntries(['p','l','r'].filter(key=>n[key]).map(key=>[key,map(n[key])])));
   const after=box(points(nodes)),direction=vertical?'alto':'ancho';
   const end=labels[first?0:1].toLowerCase();
   add((flare?'Vuelo '+end:direction)+' +'+fmt(gain)+' %',nodes,true);
   notes.push((flare?'Amplitud progresiva hacia el extremo '+end+'. ':'Amplitud uniforme. ')+
    (vertical?'Alto':'Ancho')+' de '+mmText(size[k]*scale)+' a '+mmText((vertical?after.h:after.w)*scale)+'. Revisá bordes y piezas compañeras.')
  }
  return arrange(parts,scale,items,replace,notes)
 }

 function read(data){
  const clauses=lotPlain(String(data.rasgos||''))
   .replace(/\b(?:RECOGID[AO]S?|FRUNCIMIENTOS?|FRUNCIT[OA]S?)\b/g,'FRUNCE')
   .replace(/\b(?:CORTES?|COSTURAS?) (HORIZONTAL|VERTICAL)/g,'RECORTE $1')
   .replace(/\b(?:MANGAS? (?:GLOBO|BISHOP|JAMON)|MANGAS? CON VUELO)\b/g,'MANGA ABULLONADA')
   .replace(/\bSIN MANGAS?\b/g,'').split(/[.;\n]|,\s*(?=SIN |NO |POSIBLE |DUDOS)/)
   .filter(s=>!/\b(SIN|NO|POSIBLE\w*|DUD\w*|PARECE\w*|QUIZA\w*|INCIERT\w*|SOMBRA\w*|ESTAMPA\w*|PLIEGUE\w*)\b|\?/.test(s));
  const gathered=clauses.filter(s=>/\bFRUNC(?:ES?|ID[OA]S?)\b/.test(s)&&!/\b(HORIZONTAL\w*|CUELLO|PU[NÑ]OS?|CINTURA|RUEDO|ESPALDA)\b/.test(s));
  const front=gathered.some(s=>/\bDELANTEROS?\b/.test(s)&&/VERTICAL/.test(s));
  const sleeve=gathered.some(s=>/\bMANGAS?\b/.test(s));
  const cut=clauses.some(s=>/\b(RECORTE (SUPERIOR|HORIZONTAL)|CANESU DELANTERO)\b/.test(s));
  const volume=clauses.some(s=>/MANGAS? (AMPLIA|ABULLONADA|CON VOLUMEN)/.test(s))||
   Array.isArray(data.detalles)&&data.detalles.includes('Manga amplia');
  const words=clauses.join(' ');
  const pleat=/\bFRUNC(?:ES?|ID[OA]S?)\b/.test(words);
  const flare=/\b(EVASE|ACAMPANAD[OA]S?|OXFORD|PALAZZO|CON VUELO)\b/.test(words);
  const roomy=volume||/\b(VOLUMEN|ABULLONAD[OA]S?|AMPLITUD)\b/.test(words);
  const divide=cut||/\b(RECORTES? (?:VERTICAL(?:ES)?|TRANSVERSAL(?:ES)?|HORIZONTAL(?:ES)?|EN|A LA)|CANESU)\b/.test(words);
  if(!pleat&&!roomy&&!divide&&!flare)return null;
  const vertical=/RECORTES? VERTICAL(?:ES)?\b/.test(words);
  return {front,sleeve,cut,volume,vertical,flare,pleat,divide,
   zone:/MANGAS?/.test(words)&&!/DELANTERO/.test(words)?'MANGA':
    /ESPALDA/.test(words)?'ESPALDA':/DELANTERO/.test(words)?'DELANTERO':null}
 }
 function suggest(query){
  if(!query?.design||!query.flat||query.worn||query.uncertain||
     !currentPhoto||!pattern||!pieceKit.available()||mm!==pattern.scale||!mm)return false;
  if(query.elements?.some(e=>e.tipo!=='recorte'||e.estado!=='visible'||e.zona!=='delantero')||
     jacketPilot.eligible()&&query.elements?.length)return false;
  const lines=(query.elements||[]).map(e=>e.linea);
  if(lines.length>1||lines.some(l=>!l||Math.abs(l[1]-l[3])>30||Math.abs(l[0]-l[2])<300))return false;
  const line=lines[0];
  return open(query.design,line?Math.round((line[1]+line[3])/20):null,query.family)
 }
 const supported=p=>p.closed&&!p.localPocket;
 let overview=null;
 function refresh(){
  if($('designOpen').hidden||!currentPhoto||!pattern)return;
  const img=$('picture');
  if(!img.complete||!img.naturalWidth||img.src!==currentPhoto)return;
  if(overview?.model===pattern&&overview.img===currentPhoto)return;
  const signal=photo(true);
  const jacket=/CAMPERA|CHAQUETA/i.test(pattern.source.name)?photo():null;
  const tags=[];
  if(signal?.belt?.gathered)tags.push('frunce en cintura');
  if(jacket?.axis)tags.push('frunce delantero');
  if(jacket?.sleeve)tags.push('frunce de manga');
  if(jacket?.level||signal?.across.level||signal?.along.level)tags.push('recorte');
  if(jacket?.volume||signal?.across.flare)tags.push('volumen');
  if(!tags.length&&(signal?.across.folds||signal?.along.folds))tags.push('textura repetida');
  $('designFindings').textContent=tags.length?'Revisá en la foto · '+tags.join(' · '):'Usá la foto como guía para dividir piezas o agregar tela.';
  overview={model:pattern,img:currentPhoto}
 }
 function update(){
  $('designOpen').hidden=!currentPhoto||!pattern||!pieceKit.available()||
   !pattern.parts.some(p=>supported(p)&&pieceKit.active(pattern,p));
  $('designFindings').hidden=$('designOpen').hidden;
  if($('designOpen').hidden||overview?.model!==pattern||overview.img!==currentPhoto){
   overview=null;$('designFindings').textContent='';refresh()
  }
 }
 function overlay(h,s){
  const svg=$('designLines');
  svg.replaceChildren();
  if(!h)return;
  const y=1000*h.top+10*s.level*(h.bottom-h.top),end=1000*h.bottom,half=h.half*1000;
  const draw=(x1,y1,x2,y2,color)=>{
   const line=document.createElementNS('http://www.w3.org/2000/svg','line');
   for(const [k,v] of Object.entries({x1,y1,x2,y2,stroke:color}))line.setAttribute(k,v);
   svg.append(line)
  };
  if(s.cut)draw(500-half,y,500+half,y,'#a73005');
  for(const sign of [-1,1]){
   const x=500+sign*half*s.axis/100;
   if(s.front)draw(x,y,x,end,'#00665e');
   const arm=500+sign*half*1.18;
   if(s.arm)draw(arm,1000*h.top+360*(h.bottom-h.top),arm,end,'#00665e')
  }
 }
 function effect(spec){
  const {action,vertical,first,gain}=spec;
  if(action){
   const zone=vertical?(first?'izquierda':'derecha'):(first?'superior':'inferior');
   const dimension=vertical?'alto':'ancho';
   if(action==='cut')return 'La pieza se divide en dos sin agregar tela.';
   if(action==='gather')return 'La pieza se divide en dos. La parte '+zone+' lleva un '+gain+' % más de tela para recoger al coser.';
   return action==='volume'?'El '+dimension+' de toda la pieza aumenta un '+gain+' %.':
    'El '+dimension+' aumenta poco a poco hasta un '+gain+' % más en el borde '+(vertical?(first?'izquierdo':'derecho'):zone)+'.'
  }
  const changes=[];
  if(spec.front)changes.push('El frente se divide en 4 piezas, con una franja para fruncir.');
  else if(spec.cut)changes.push('El frente se divide en dos.');
  if(spec.arm){
   if(spec.sleeve)changes.push('Los lados de la manga se alargan un '+spec.sleeve+' %.');
   if(spec.volume)changes.push('La manga se ensancha un '+spec.volume+' % en la muñeca.')
  }
  return changes.join(' ')
 }
 function preview(plan,parts,spec){
  // Alinear las piezas en pantalla sin modificar su ubicación en la mesa.
  function row(svg,items){
   let x=0,height=0;
   const gap=25/mm;
   for(const item of items){
    const b=box(points(item.nodes)),path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d',contour(item.nodes));
    path.setAttribute('transform','translate('+(x-b.x)+' '+(-b.y)+')');
    if(item.extra)path.setAttribute('class','extra');
    svg.append(path);
    height=Math.max(height,b.h);x+=b.w+gap
   }
   return {svg,w:x-gap,h:height}
  }
  const sources=plan.replace.map(name=>parts.find(p=>p.name===name));
  const before=row($('designBefore'),sources),after=row($('designPreview'),plan.items);
  const w=Math.max(before.w,after.w),h=Math.max(before.h,after.h),margin=Math.max(w,h)*.035;
  for(const r of [before,after])r.svg.setAttribute('viewBox',[(r.w-w)/2-margin,(r.h-h)/2-margin,w+2*margin,h+2*margin].join(' '));
  $('designBeforeLabel').textContent='Antes · '+sources.map(p=>p.label||p.name).join(' y ');
  $('designAfterLabel').textContent='Después · '+plan.items.length+(plan.items.length===1?' pieza':' piezas')+
   (plan.items.some(i=>i.extra)?' · En verde, las que llevan tela extra':'');
  $('designEffect').textContent=effect(spec);
  $('designCompare').hidden=false;
  $('designNotes').textContent=plan.notes.join('\n')+'\n'+plan.items.map(i=>i.short||i.label.split(' · ')[0]).join('  /  ')
 }
 function panelOverlay(signal,spec){
  if(!signal)return;
  const {x,y,w,h}=signal,vertical=spec.vertical;
  const line=(t,color)=>{
   const p=document.createElementNS('http://www.w3.org/2000/svg','line');
   const a=1000*(x+w*t),b=1000*(y+h*t);
   const xy=vertical?[a,1000*y,a,1000*(y+h)]:[1000*x,b,1000*(x+w),b];
   ['x1','y1','x2','y2'].forEach((key,i)=>p.setAttribute(key,xy[i]));
   p.setAttribute('stroke',color);$('designLines').append(p)
  };
  const t=spec.level/100;
  if(['cut','gather'].includes(spec.action))line(t,'#a73005');
  if(spec.action==='gather')line(spec.first?t/2:(1+t)/2,'#00665e');
  if(spec.action==='volume')line(.5,'#00665e');
  if(spec.action==='flare')line(spec.first ? .08 : .92,'#00665e')
 }
 function panelControls(parts,d,line,signal){
  const menu=$('designTarget'),dir=$('designDirection'),action=$('designAction');
  menu.replaceChildren();
  for(const p of parts){
   const option=document.createElement('option');
   option.value=p.name;option.textContent=p.label||p.name;menu.append(option)
  }
  const matching=d?.zone?parts.filter(p=>lotPlain(p.label||p.name).includes(d.zone)):[];
  const selected=parts.find(p=>p.name===piece);
  const choice=matching.length===1?matching[0]:selected||parts[0];
  if(choice)menu.value=choice.name;
  const vertical=line==null&&(d?d.vertical:signal?.vertical);
  dir.value=vertical?'vertical':'horizontal';
  const info=vertical?signal?.along:signal?.across;
  const folds=vertical?signal?.across.folds:signal?.along.folds;
  action.value=d?(d.pleat?'gather':d.divide?'cut':d.flare?'flare':'volume'):
   signal?.belt?.gathered||folds&&!signal?.complex?'gather':info?.level?'cut':signal?.across.flare?'flare':'volume';
  const waist=signal?.belt;
  $('designPosition').value=line??(action.value==='gather'&&waist?.gathered&&!vertical?
   waist.level??Math.max(5,waist.position):info?.level??50);
  $('designExtra').value=action.value==='gather'?25:15;
  $('designSide').value='last';
  const clues=[];
  if(d)clues.push('Lectura · '+(d.pleat?'frunce':d.divide?'recorte':d.flare?'vuelo':'volumen'));
  for(const [s,name] of [[signal?.across,'horizontal'],[signal?.along,'vertical']]){
   if(s?.level)clues.push('línea '+name+' al '+s.level+' %')
  }
  if(waist?.gathered)clues.push('posible frunce en cintura');
  else if(signal?.across.folds||signal?.along.folds)clues.push(signal.complex?'textura repetida, verificá si hay frunce':'sombras repetidas');
  if(signal?.across.flare)clues.push('silueta más ancha abajo');
  if(waist?.gathered&&!waist.level)clues.push('altura de prueba, sin unión de cintura confirmada');
  return (clues.length?clues.join(' · ')+'.':'Sin indicios claros. Elegí el cambio a mano.')+
   ' Verificá la pieza y la orientación. Las guías toman como referencia la prenda entera.'
 }
 function panelSpec(){
  const action=$('designAction').value,vertical=$('designDirection').value==='vertical';
  const side=$('designSide'),direction=$('designDirection');
  const divide=action==='cut'||action==='gather';
  $('designPosition').disabled=!divide;
  direction.options[0].textContent=divide?'Horizontal':'Ancho';
  direction.options[1].textContent=divide?'Vertical':'Alto';
  $('designExtra').disabled=action==='cut';
  side.disabled=action==='cut'||action==='volume';
  side.options[0].textContent=vertical?'Derecha':'Abajo';
  side.options[1].textContent=vertical?'Izquierda':'Arriba';
  $('designFrom').textContent=vertical?'Desde la izquierda %':'Desde arriba %';
  return {action,vertical,target:$('designTarget').value,first:side.value==='first',
   level:$('designPosition').valueAsNumber,gain:$('designExtra').valueAsNumber}
 }
 function open(d=null,line=null,family=null){
  const dialog=$('designDialog');
  if(!currentPhoto||!pieceKit.available()||dialog.open)return false;
  const model=pattern,rev=materialRevision,img=currentPhoto,scale=mm,h=photo();
  const parts=currentShapes().filter(supported),signal=photo(true,family);
  if(!parts.length)return false;
  const jacket=parts.some(p=>/^Delantero\b/i.test(p.label)&&!p.kitId)&&
   parts.some(p=>/^Manga\b/i.test(p.label)&&!p.kitId)&&
   (family==='CAMPERAS'||/CAMPERA|CHAQUETA/i.test(pattern.source.name));
  $('designMode').options[1].disabled=!jacket;
  $('designMode').parentElement.hidden=!jacket;
  $('designTune').open=$('designDetails').open=false;
  $('designMode').value=jacket&&(!d||d.front||d.sleeve||d.cut||d.volume)?'jacket':'panel';
  const panelMessage=panelControls(parts,d,line,signal);
  const fields=['level','axis','width','gain','sleeve','volume'];
  const el=k=>$('design-'+k);
  const front=d?d.front:!!h?.axis,arm=d?d.sleeve||d.volume:!!(h?.sleeve||h?.volume);
  el('front').checked=front;el('arm').checked=arm;
  el('cut').checked=front||(d?d.cut:!!h?.level);
  const defaults={level:line??h?.level??35,axis:h?.axis??55,width:18,gain:25,
   sleeve:arm&&!(d?d.sleeve:h?.sleeve)?0:20,volume:arm&&!(d?d.volume:h?.volume)?0:15};
  for(const k of fields)el(k).value=defaults[k];
  $('designImage').src=img;
  const clues=[h?.level&&'línea transversal al '+h.level+' %',h?.axis&&'pliegues al '+h.axis+' % del medio delantero',h?.sleeve&&'pliegues en ambas mangas',h?.volume&&'volumen aparente sobre los puños'].filter(Boolean);
  const jacketMessage=(d?'Lectura · '+[d.cut&&'recorte',d.front&&'frunce delantero',d.sleeve&&'frunce de manga',d.volume&&'manga amplia'].filter(Boolean).join(', ')+'. ':'')+
   (clues.length?'Contraste local · '+clues.join(', ')+'.':'Sin indicios claros por contraste. Ajustá las zonas a mano.')+
   (line!==null?' Se usa la altura de la lectura.':'');
  const ok=$('designConfirm'),apply=$('designApply'),notes=$('designNotes');
  function render(commit=false,keep=false){
   apply.disabled=true;
   if(!commit&&!keep)ok.checked=false;
   const panel=$('designMode').value==='panel';
   $('designSettings').hidden=panel;$('designPanel').hidden=!panel;
   $('designSignals').textContent=panel?panelMessage:jacketMessage;
   const front=el('front').checked,arm=el('arm').checked;
   if(front)el('cut').checked=true;
   const cut=el('cut').checked;
   const spec=panel?panelSpec():{cut,front,arm};
   if(!panel)for(const k of fields){
    el(k).disabled=!(k==='level'?cut:['sleeve','volume'].includes(k)?arm:front);
    spec[k]=el(k).valueAsNumber
   }
   $('designBefore').replaceChildren();$('designPreview').replaceChildren();$('designLines').replaceChildren();
   $('designCompare').hidden=$('designLegend').hidden=ok.disabled=true;
   $('designTune').hidden=!cut&&!arm;
   notes.textContent='';
   try{
    check(pattern===model&&rev===materialRevision&&img===currentPhoto&&mm===scale&&pieceKit.available(),'Cambió la base o la referencia. Cerrá y volvé a abrir.');
    check(mm>0&&mm===pattern.scale,'Calibrá primero la base y verificá la escala.');
    check(panel||cut||arm,'Elegí un cambio para comparar las piezas antes y después.');
    const shapes=currentShapes();
    const plan=panel?panelPlan(shapes,spec,mm):build(shapes,spec,mm);
    pieceKit.checkTransform(plan);
    preview(plan,shapes,spec);
    if(panel)panelOverlay(signal,spec);else overlay(h,spec);
    $('designLegend').hidden=!$('designLines').childElementCount;
    if(commit&&ok.checked){
     pieceKit.transform(plan);dialog.close();return
    }
    ok.disabled=false;apply.disabled=!ok.checked
   }catch(e){
    $('designEffect').textContent=e.message;
    $('designCompare').hidden=true;
    if(!panel&&(cut||arm))$('designTune').open=true;
    ok.checked=false
   }
  }
  $('designOptions').oninput=e=>{
   if(e.target===el('cut')&&!el('cut').checked)el('front').checked=false;
   render()
  };
  ok.onchange=()=>render(false,true);
  apply.onclick=()=>render(true);
  $('designClose').onclick=()=>dialog.close();
  dialog.onclose=()=>{
   $('designImage').removeAttribute('src');
   $('designOptions').oninput=ok.onchange=apply.onclick=dialog.onclose=null
  };
  render();dialog.showModal();return true
 }
 $('picture').addEventListener?.('load',refresh);
 $('designOpen').onclick=()=>open();
 return {inspect,photo,build,panelPlan,colorPlan,read,update,suggest}
})();
