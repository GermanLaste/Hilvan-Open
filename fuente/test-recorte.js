const assert=require('assert').strict;
const {splitRectangle,bounds,halve}=require('./recorte-plano');
const input={width:300,height:600,curve:[[220,0],[220,200],[180,400],[180,600]],
 marks:[[210,100],[190,500]],grain:[0,1],face:'derecho',copies:2};
const original=JSON.stringify(input);
const result=splitRectangle(input),{left,right,paired:[a,b]}=result;
const near=(x,y,e=1e-7)=>assert(Math.abs(x-y)<e,x+' vs '+y);
near(left.area,120000);
near(right.area,60000);
near(left.perimeter+right.perimeter,3003.194,.001);
assert.deepEqual(a,b.slice().reverse());
for(const seam of [a,b]){
 const [low,high]=bounds(seam);
 assert(601.59664<low&&low<601.59697&&601.59697<high&&high<601.59730);
 for(const half of halve(seam)){
  const [l,h]=bounds(half);
  near((l+h)/2,300.7985,.0001);
 }
 assert.deepEqual(halve(seam)[0][3],[200,300]);
}
for(const [i,p] of [left,right].entries()){
 assert.deepEqual(p.marks,[input.marks[i]]);
 assert.deepEqual(p.grain,input.grain);
 assert.equal(p.copies,2);
 assert.equal(p.face,'derecho');
 p.edges.forEach((e,j)=>assert.deepEqual(e[e.length-1],p.edges[(j+1)%4][0]));
}
// Cancelar los dos bordes nuevos y recorrer los tramos exteriores en orden.
const [u,,v,w]=left.edges,[x,y,z]=right.edges;
assert.deepEqual([u,x,y,z,v,w],[
 [[0,0],[220,0]],[[220,0],[300,0]],[[300,0],[300,600]],
 [[300,600],[180,600]],[[180,600],[0,600]],[[0,600],[0,0]]]);
for(let i=0;i<=600;i++){
 const t=i/600,expected=220-40*t*t*(3-2*t);
 for(const [curve,s] of [[a,t],[b,1-t]]){
  const [px,py]=halve(curve,s)[0][3];
  near(px,expected);
  near(py,i);
  assert(px>0&&px<300);
 }
}
for(const curve of [
 // t=1/4 y t=3/4 llegan al mismo punto (207,5 mm, 300 mm).
 [[230,0],[190,2200/3],[190,-400/3],[230,600]],
 [[0,0],[0,200],[0,400],[0,600]],
 [[220,0],[350,200],[180,400],[180,600]],
 [[220,1],[220,200],[180,400],[180,600]]
])assert.throws(()=>splitRectangle({...input,curve}),/Recorte/);
for(const mark of [[200,300],[301,0],[NaN,30]])
 assert.throws(()=>splitRectangle({...input,marks:[mark]}),/destino/);
const straight=splitRectangle({...input,curve:[[70,0],[70,10],[70,50],[70,600]]});
near(straight.left.area,42000);
near(straight.right.area,138000);
assert.deepEqual(splitRectangle(JSON.parse(original)),result);
assert.equal(JSON.stringify(input),original);
console.log('OK D85 · áreas en mm²',left.area,right.area,'· cotas en mm',bounds(a),'· perímetros en mm',left.perimeter+right.perimeter);

const {transferJoin,compareInterval}=require('./recorte-plano');
const rule={ratio:1,extra:0,tolerance:1},direction={uniform:true,reverse:false};
const line=(start,end)=>[[[start,0],[end,0]]];
const compare=(a,b)=>compareInterval(a,b,rule);
// Extremo superior a 220 mm. El paño vecino está girado, desplazado y al revés.
const neighbor=[[[40,310],[40,160]],[[40,160],[40,10]]];
const saved=JSON.stringify(neighbor);
const join=transferJoin([u],[x],neighbor,{uniform:true,reverse:true});
assert.deepEqual(join.point,[40,230]);
assert.equal(compare([u],join.before).status,'dentro');
assert.equal(compare([x],join.after).status,'dentro');
assert.equal(JSON.stringify(neighbor),saved);
// Borde inferior de derecha a izquierda. El destino ya tiene un vértice allí.
const bottom=transferJoin([z],[v],[...line(0,120),...line(120,300)],direction);
assert.deepEqual(bottom,{point:[120,0],before:line(0,120),after:line(120,300)});
const moved=transferJoin([u],[x],line(0,240),direction);
near(moved.point[0],176);
assert.equal(compareInterval([u],moved.before,{ratio:.8,extra:0,tolerance:.01}).status,'dentro');
// Una cúbica recta con velocidad variable separa parámetro y recorrido.
const uneven=[[0,0],[2,0],[3,0],[300,0]];
const knot=transferJoin([u],[x],[uneven],direction);
near(knot.point[0],220);
assert.equal(knot.before[0].length,4);
assert.equal(knot.after[0].length,4);
const curved=transferJoin(line(0,1),line(1,2),[b],direction);
near(curved.point[0],200);near(curved.point[1],300);
assert.equal(compare(curved.before,curved.after).status,'dentro');
assert.equal(compareInterval([a],[b],{...rule,tolerance:0}).status,'incierto');
assert.equal(compareInterval([a],[b],{...rule,tolerance:.00001}).status,'dentro');
assert.equal(compare(line(0,200),line(0,200)).difference,0);
for(let offset=-10;offset<=10;offset++){
 const first=compare(line(0,100),line(0,100+offset));
 const second=compare(line(100,200),line(100+offset,200));
 assert.equal(first.difference,offset);
 assert.equal(second.difference,offset===0?0:-offset);
 for(const r of [first,second])assert.equal(r.status,Math.abs(offset)>1?'fuera':'dentro');
}
assert.deepEqual(compareInterval(line(0,100),line(0,105)),{difference:5,status:'pendiente'});
assert.equal(compareInterval(line(0,100),line(0,105),{...rule,extra:5}).status,'dentro');
for(const bad of [{ratio:0},{extra:NaN},{tolerance:-1}])
 assert.throws(()=>compareInterval([u],[x],{...rule,...bad}),/inválida/);
for(const bad of [[],line(0,0),line(0,NaN),[...line(0,5),...line(6,10)]])
 assert.throws(()=>transferJoin([u],[x],bad,direction),/recorrido|Recorrido|degenerado/);
assert.throws(()=>transferJoin([u],[x],neighbor),/sentido/);
assert.throws(()=>transferJoin([u],[x],neighbor,{...direction,uniform:false}),/reparto/);
const {reviewJoin}=require('./recorte-plano');
const setup={unit:'mm',seamLine:true,rules:[rule,rule]};
const base=[line(0,100),line(100,200)],shifted=[line(0,105),line(105,200)];
const review=reviewJoin(base,shifted,setup);
assert.equal(review.total,0);
assert.equal(review.status,'fuera');
assert.deepEqual(review.intervals.map(r=>r.difference),[5,-5]);
assert.deepEqual(review.intervals.map(r=>r.status),['fuera','fuera']);
assert.equal(reviewJoin([[u],[x]],[join.before,join.after],setup).status,'dentro');
assert.equal(reviewJoin(base,base,{...setup,rules:[rule]}).status,'pendiente');
for(const incomplete of [{unit:null},{seamLine:false}, {unit:'px'}]){
 const r=reviewJoin(base,shifted,{...setup,...incomplete});
 assert.equal(r.status,'pendiente');assert(!('total' in r));
}
assert.throws(()=>reviewJoin(base,[line(0,200)],setup),/correspondencia/);
for(let i=0;i<36;i++){
 const angle=i*Math.PI/18,c=Math.cos(angle),s=Math.sin(angle);
 const rotate=parts=>parts.map(chain=>chain.map(edge=>edge.map(([x,y])=>[x*c-y*s+35,x*s+y*c-27])));
 const r=reviewJoin(base,rotate(shifted),setup);
 near(r.total,0);near(r.intervals[0].difference,5);near(r.intervals[1].difference,-5);
 assert.equal(r.status,'fuera');
 for(const delta of [-1,1,1.000001]){
  const test=rotate([line(0,100+delta),line(100+delta,200)]);
  assert.equal(reviewJoin(base,test,setup).status,delta>1?'fuera':'dentro');
 }
}
console.log('OK D86 · ambos extremos, curva, sentido, 21 desplazamientos, 36 giros, escala y reglas por tramo');
