// Proyección frontal plana. Cada fila representa el ancho exterior a una altura
// del cuerpo. Todo queda en memoria, sin escala y sin cambiar los contornos.
const profileLevels=[.35,.60,.90];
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
