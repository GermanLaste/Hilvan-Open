// SPDX-License-Identifier: MPL-2.0
// Señales visuales relativas. Nunca convertir píxeles en mm ni inferir el
// consumo de tejido. El análisis de contraste sólo sirve para sugerir zonas.
const photoDesign=(()=>{
 const median=xs=>xs.sort((a,b)=>a-b)[Math.floor(xs.length/2)];
 function inspect(data,w,h){
  if(Math.min(w,h)<120||w*h>250000||data.length!==4*w*h)return null;
  const edge=[];
  for(let x=0;x<w;x++)edge.push(x,w*(h-1)+x);
  for(let y=0;y<h;y++)edge.push(w*y,w*y+w-1);
  const bg=[0,1,2].map(c=>median(edge.map(i=>data[4*i+c])));
  const distance=i=>Math.max(...bg.map((v,c)=>Math.abs(v-data[4*i+c])));
  if(edge.filter(i=>distance(i)>18||data[4*i+3]<200).length>edge.length*.04)return null;
  const L=new Float32Array(w*h),mask=new Uint8Array(w*h);
  for(let i=0;i<w*h;i++){
   L[i]=(data[4*i]+2*data[4*i+1]+data[4*i+2])/4;
   mask[i]=distance(i)>13&&data[4*i+3]>200?1:0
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
 function photo(){
  const img=$('picture');
  if(!currentPhoto||img.src!==currentPhoto||!img.complete||!img.naturalWidth)return null;
  try{
   const canvas=document.createElement('canvas'),k=Math.min(1,420/Math.max(img.naturalWidth,img.naturalHeight));
   const w=canvas.width=Math.round(img.naturalWidth*k),h=canvas.height=Math.round(img.naturalHeight*k);
   const ctx=canvas.getContext('2d');
   ctx.drawImage(img,0,0,w,h);
   return inspect(ctx.getImageData(0,0,w,h).data,w,h)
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
  // Colocar las piezas desarrolladas fuera de todos los trazados existentes.
  const all=box(parts.flatMap(p=>points(p.nodes))),gap=25/scale;
  let cursor=all.x;
  for(const item of items){
   const b=box(points(item.nodes));
   for(const node of item.nodes)node.p=[node.p[0]-b.x+cursor,node.p[1]-b.y+all.y+all.h+gap];
   cursor+=b.w+gap
  }
  return {items,replace,notes}
 }

 function read(data){
  const clauses=lotPlain(String(data.rasgos||'')).split(/[.;\n]/)
   .filter(s=>!/\b(SIN|NO|POSIBLE\w*|DUD\w*|PARECE\w*|QUIZA\w*|INCIERT\w*|SOMBRA\w*|ESTAMPA\w*|PLIEGUE\w*)\b|\?/.test(s));
  const gathered=clauses.filter(s=>/\bFRUNC(?:ES?|ID[OA]S?)\b/.test(s)&&!/\b(HORIZONTAL\w*|CUELLO|PU[NÑ]OS?|CINTURA|RUEDO|ESPALDA)\b/.test(s));
  const front=gathered.some(s=>/\bDELANTEROS?\b/.test(s)&&/VERTICAL/.test(s));
  const sleeve=gathered.some(s=>/\bMANGAS?\b/.test(s));
  const cut=clauses.some(s=>/\b(RECORTE (SUPERIOR|HORIZONTAL)|CANESU DELANTERO)\b/.test(s));
  const volume=clauses.some(s=>/MANGAS? (AMPLIA|ABULLONADA|CON VOLUMEN)/.test(s))||
   Array.isArray(data.detalles)&&data.detalles.includes('Manga amplia');
  return front||sleeve||cut||volume?{front,sleeve,cut,volume}:null
 }
 function suggest(query){
  if(query?.family!=='CAMPERAS'||!query.flat||query.worn||query.uncertain||!query.design||
     !currentPhoto||!pattern||!pieceKit.available()||mm!==pattern.scale||!mm)return false;
  const d=query.design;
  if(!d.front&&!d.sleeve&&!d.cut&&!d.volume)return false;
  if(query.elements?.some(e=>e.tipo!=='recorte'||e.estado!=='visible'||e.zona!=='delantero')||
     jacketPilot.eligible()||!currentShapes().some(p=>/^Delantero\b/.test(p.label)))return false;
  const lines=(query.elements||[]).map(e=>e.linea);
  if(lines.length>1||lines.some(l=>!l||Math.abs(l[1]-l[3])>30||Math.abs(l[0]-l[2])<300))return false;
  const line=lines[0];
  return open(d,line?Math.round((line[1]+line[3])/20):null)
 }
 function update(){
  $('designOpen').hidden=!currentPhoto||!pattern||!pieceKit.available()||
   !pattern.parts.some(p=>/^(Delantero|Manga)\b/i.test(p.label))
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
 function preview(plan){
  const svg=$('designPreview'),b=box(plan.items.flatMap(i=>points(i.nodes)));
  const margin=Math.max(b.w,b.h)*.025;
  svg.setAttribute('viewBox',[b.x-margin,b.y-margin,b.w+2*margin,b.h+2*margin].join(' '));
  svg.innerHTML=plan.items.map(i=>'<path class="'+(i.extra?'extra':'normal')+'" d="'+contour(i.nodes)+'"/>').join('');
  $('designNotes').textContent=plan.notes.join('\n')+'\n'+plan.items.map(i=>i.label.split(' · ')[0]).join('  /  ')
 }
 function open(d=null,line=null){
  const dialog=$('designDialog');
  if(!currentPhoto||!pieceKit.available()||dialog.open)return false;
  const model=pattern,rev=materialRevision,img=currentPhoto,scale=mm,h=photo();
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
  $('designSignals').textContent=(d?'Lectura · '+[d.cut&&'recorte',d.front&&'frunce delantero',d.sleeve&&'frunce de manga',d.volume&&'manga amplia'].filter(Boolean).join(', ')+'. ':'')+
   (clues.length?'Contraste local · '+clues.join(', ')+'.':'Sin indicios claros por contraste. Ajustá las zonas a mano.')+
   (line!==null?' Se usa la altura de la lectura.':'');
  const ok=$('designConfirm'),apply=$('designApply'),notes=$('designNotes');
  function render(commit=false,keep=false){
   apply.disabled=true;
   if(!commit&&!keep)ok.checked=false;
   const front=el('front').checked,arm=el('arm').checked;
   if(front)el('cut').checked=true;
   el('cut').disabled=front;
   const cut=el('cut').checked;
   const spec={cut,front,arm};
   for(const k of fields){
    el(k).disabled=!(k==='level'?cut:['sleeve','volume'].includes(k)?arm:front);
    spec[k]=el(k).valueAsNumber
   }
   $('designPreview').replaceChildren();$('designLines').replaceChildren();
   try{
    check(pattern===model&&rev===materialRevision&&img===currentPhoto&&mm===scale&&pieceKit.available(),'Cambió la base o la referencia. Cerrá y volvé a abrir.');
    check(mm>0&&mm===pattern.scale,'Calibrá primero la base y verificá la escala.');
    const plan=build(currentShapes(),spec,mm);
    pieceKit.checkTransform(plan);
    preview(plan);overlay(h,spec);
    if(commit&&ok.checked){
     pieceKit.transform(plan);dialog.close();return
    }
    apply.disabled=!ok.checked
   }catch(e){notes.textContent=e.message;ok.checked=false}
  }
  $('designSettings').oninput=()=>render();
  ok.onchange=()=>render(false,true);
  apply.onclick=()=>render(true);
  $('designClose').onclick=()=>dialog.close();
  dialog.onclose=()=>{
   $('designImage').removeAttribute('src');
   $('designSettings').oninput=ok.onchange=apply.onclick=dialog.onclose=null
  };
  render();dialog.showModal();return true
 }
 $('designOpen').onclick=()=>open();
 return {inspect,photo,build,read,update,suggest}
})();
