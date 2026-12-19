const flatJoin=(()=>{
// Ensayo en mm y sin márgenes. Coordenadas locales del rectángulo.
const distance=([x,y],[u,v])=>Math.hypot(x-u,y-v);
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
function halve([a,b,c,d],t=.5){
 const ab=mix(a,b,t),bc=mix(b,c,t),cd=mix(c,d,t);
 const l=mix(ab,bc,t),r=mix(bc,cd,t),p=mix(l,r,t);
 return [[a,ab,l,p],[p,r,cd,d]];
}
function bounds(curve,depth=6){
 if(!depth){
  const [a,b,c,d]=curve;
  return [distance(a,d),distance(a,b)+distance(b,c)+distance(c,d)];
 }
 const [l,r]=halve(curve).map(c=>bounds(c,depth-1));
 return [l[0]+r[0],l[1]+r[1]];
}
// Integral orientada de x dy. Gauss de tres puntos integra el grado 5 de la cúbica.
function integral(edge){
 const [a,b,c,d]=edge;
 if(edge.length===2)return (a[0]+b[0])*(b[1]-a[1])/2;
 function f(t){
  const s=1-t,x=halve(edge,t)[0][3][0];
  return x*3*(s*s*(b[1]-a[1])+2*s*t*(c[1]-b[1])+t*t*(d[1]-c[1]));
 }
 const h=Math.sqrt(.6)/2;
 return (5*f(.5-h)+8*f(.5)+5*f(.5+h))/18;
}
function measure(edges){
 let area=0,perimeter=0;
 for(const edge of edges){
  area+=integral(edge);
  if(edge.length===2)perimeter+=distance(...edge);
  else{
   const [lo,hi]=bounds(edge);
   perimeter+=(lo+hi)/2;
  }
 }
 return {area,perimeter};
}
function splitRectangle({width,height,curve,marks=[],grain,face,copies}){
 const point=p=>Array.isArray(p)&&p.length===2&&Number.isFinite(p[0])&&Number.isFinite(p[1]);
 // El casco convexo queda entre los costados. La altura estrictamente creciente
 // garantiza una única intersección por fila, aun cuando x cambie de dirección.
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0||
    !Array.isArray(curve)||curve.length!==4||!Array.from(curve).every((p,i)=>
     point(p)&&p[0]>0&&p[0]<width&&(!i||p[1]>curve[i-1][1]))||
    curve[0][1]!==0||curve[3][1]!==height)throw Error('Recorte fuera del ensayo plano');
 const seam=curve.map(p=>p.slice()),a=seam[0],b=seam[3];
 const tl=[0,0],tr=[width,0],br=[width,height],bl=[0,height];
 function panel(edges){
  return {edges,...measure(edges),marks:[],grain:grain?.slice(),face,copies};
 }
 const left=panel([[tl,a],seam,[b,bl],[bl,tl]]);
 const right=panel([[a,tr],[tr,br],[br,b],seam.slice().reverse()]);
 for(const mark of marks){
  if(!point(mark)||mark[0]<=0||mark[0]>=width||mark[1]<=0||mark[1]>=height)
   throw Error('Marca interior sin destino');
  let lo=0,hi=1;
  for(let i=0;i<54;i++){
   const t=(lo+hi)/2;
   if(halve(seam,t)[0][3][1]<mark[1])lo=t;else hi=t;
  }
  const dx=mark[0]-halve(seam,hi)[0][3][0];
  if(Math.abs(dx)<1e-8)throw Error('Decidir el destino de la marca sobre el recorte');
  (dx<0?left:right).marks.push(mark.slice());
 }
 return {left,right,paired:[left.edges[1],right.edges[3]]};
}
// Cada cadena sigue un intervalo entre hitos físicos, en mm de dibujo.
function chainBounds(edges,depth=6){
 if(!Array.isArray(edges)||!edges.length)throw Error('Falta el recorrido');
 let low=0,high=0,end;
 for(const edge of edges){
  if(!Array.isArray(edge)||![2,4].includes(edge.length)||
     !Array.from(edge).every(p=>Array.isArray(p)&&p.length===2&&Number.isFinite(p[0])&&Number.isFinite(p[1]))||
     (end&&distance(end,edge[0])>1e-8))throw Error('Recorrido inválido o discontinuo');
  end=edge[edge.length-1];
  const chord=distance(edge[0],end);
  const [l,h]=edge.length===2?[chord,chord]:bounds(edge,depth);
  if(!(l>0&&Number.isFinite(h)))throw Error('Tramo degenerado');
  low+=l;high+=h;
 }
 return [low,high];
}
const middle=([a,b])=>(a+b)/2;
// El contrato exige hitos identificados y reparto uniforme explícito.
// El corte se devuelve en el sentido físico de A, incluso si B se guarda al revés.
function transferJoin(before,after,neighbor,{reverse,uniform}={}){
 if(uniform!==true||typeof reverse!=='boolean')throw Error('Falta definir sentido o reparto');
 const length=edges=>{
  const range=chainBounds(edges,9);
  if(range[1]-range[0]>.001)throw Error('Precisión insuficiente para transferir');
  return middle(range);
 };
 const start=length(before),rest=length(after);
 chainBounds([...before,...after]);
 const total=length(neighbor),target=total*start/(start+rest);
 if(!(target>1e-8&&total-target>1e-8))throw Error('Cruce indistinguible del extremo');
 const chain=neighbor.map(e=>e.map(p=>p.slice()));
 if(reverse)chain.reverse().forEach(e=>e.reverse());
 let remaining=target;
 for(let i=0;i<chain.length;i++){
  const edge=chain[i],size=length([edge]);
  if(remaining>size+1e-8){remaining-=size;continue}
  if(Math.abs(remaining-size)<=1e-8&&i+1<chain.length)
   return {point:edge[edge.length-1],before:chain.slice(0,i+1),after:chain.slice(i+1)};
  let a,b;
  if(edge.length===2){
   const p=mix(...edge,remaining/size);
   a=[edge[0],p];b=[p,edge[1]];
  }else{
   let lo=0,hi=1;
   for(let k=0;k<36;k++){
    const t=(lo+hi)/2;
    if(length([halve(edge,t)[0]])<remaining)lo=t;else hi=t;
   }
   [a,b]=halve(edge,(lo+hi)/2);
  }
  return {point:b[0],before:[...chain.slice(0,i),a],after:[b,...chain.slice(i+1)]};
 }
 throw Error('Cruce fuera del recorrido');
}
function drawingInterval(a,b,depth=6){
 const A=chainBounds(a,depth),B=chainBounds(b,depth);
 return {A,B,left:middle(A),right:middle(B),difference:middle(B)-middle(A)};
}
// Convención local B − ρA − e. Sin ficha se informa únicamente la diferencia.
function compareInterval(a,b,rule){
 for(const depth of [6,8,10]){
  const {A,B,difference}=drawingInterval(a,b,depth);
  if(!rule)return {difference,status:'pendiente'};
  const {ratio,extra,tolerance}=rule;
  if(![ratio,extra,tolerance].every(Number.isFinite)||ratio<=0||tolerance<0)
   throw Error('Regla de tramo inválida');
  // Un giro rígido puede mover el último decimal de un tramo justo en el límite.
  // Normalizar solo el ruido de punto flotante, sin sumar holgura de confección.
  const noise=32*Number.EPSILON*Math.max(B[1],ratio*A[1],Math.abs(extra),tolerance);
  const snap=x=>Math.abs(Math.abs(x)-tolerance)<=noise?Math.sign(x)*tolerance:x;
  const low=snap(B[0]-ratio*A[1]-extra),high=snap(B[1]-ratio*A[0]-extra);
  const status=low>tolerance||high< -tolerance?'fuera':
   low>=-tolerance&&high<=tolerance?'dentro':'incierto';
  if(status!=='incierto'||depth===10)return {difference,low,high,status};
 }
}
// Se comparan los hitos observados, sin corregirlos con el reparto propuesto.
function reviewJoin(a,b,{unit,seamLine,rules=[]}={}){
 if(unit!=='mm'||seamLine!==true)return {status:'pendiente',reason:'Falta escala o línea de unión'};
 if(!Array.isArray(a)||!a.length||!Array.isArray(b)||a.length!==b.length||
    !Array.isArray(rules)||rules.length>a.length)throw Error('Hitos sin correspondencia');
 chainBounds(a.flat());chainBounds(b.flat());
 const intervals=Array.from(a,(part,i)=>compareInterval(part,b[i],rules[i]));
 const total=intervals.reduce((sum,r)=>sum+r.difference,0);
 const status=['fuera','pendiente','incierto','dentro'].find(s=>intervals.some(r=>r.status===s));
 return {intervals,total,status};
}
return {splitRectangle,bounds,halve,transferJoin,reviewJoin,compareInterval,drawingInterval};
})();
if(typeof module!=='undefined')module.exports=flatJoin;
