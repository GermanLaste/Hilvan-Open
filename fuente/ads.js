// Lectura experimental local de CADZ. La imagen y los trazados tienen controles independientes.
// La cabecera no informa una escala física comprobada. El perfil local solo
// autoriza una estimación visual para geometrías conocidas, nunca una exportación.
const adsCmProfiles=new Set();
// Identificador de coincidencia local. Excluye la ruta, el nombre de archivo y los retoques.
function adsGeometryKey(text){
 let a=2166136261,b=5381;
 for(let i=0;i<text.length;i++){
  const c=text.charCodeAt(i);
  a=Math.imul(a^c,16777619);
  b=Math.imul(b,33)^c
 }
 return [text.length,a>>>0,b>>>0].map(n=>n.toString(16).padStart(8,'0')).join('')
}
const adsReader=(()=>{
function bytesView(bytes){
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 return Object.assign(bytes,{
  readUInt16BE:i=>v.getUint16(i),readUInt16LE:i=>v.getUint16(i,true),
  readUInt32LE:i=>v.getUint32(i,true),readDoubleLE:i=>v.getFloat64(i,true)
 })
}
// Se estima la referencia por frecuencia para cada posición del ciclo de 512 palabras.
function unpack(b){
 if(b.length<2196||b.length%2||b.readUInt32LE(16)!==128)throw Error('cabecera');
 const len=(b.length-148)/2,base=new Uint16Array(512),bits=new Uint16Array(32);
 for(let j=0;j<512;j++){
  const votes=new Map();
  let peak=0;
  for(let i=j;i<len;i+=512){
   const v=(b.readUInt16BE(148+2*i)-Math.floor(127.5*i))&65535;
   const c=1+(votes.get(v)||0);votes.set(v,c);
   if(c>peak){base[j]=v;peak=c}
  }
 }
 // Cada posición debe admitir el mismo ancho en todas sus repeticiones.
 const data=new Uint8Array(len),delta=new Uint16Array(len);
 for(let i=0;i<len;i++){
  delta[i]=b.readUInt16BE(148+2*i)^((base[i%512]+Math.floor(i*127.5))&65535);
  bits[i%32]|=delta[i]
 }
 const shifts=Array.from(bits,m=>m?Math.log2(m&-m):0);
 for(let j=0;j<512;j++){
  const shift=shifts[j%32],mask=(255<<shift)&65535;
  const valid=key=>{
   for(let i=j;i<len;i+=512){
    const change=b.readUInt16BE(148+2*i)^((key+Math.floor(127.5*i))&65535);
    if(change&~mask)return false
   }
   return true
  };
  if(valid(base[j]))continue;
  const candidates=new Map();
  for(let i=j;i<len;i+=512){
   const key=(b.readUInt16BE(148+2*i)-Math.floor(127.5*i))&65535;
   candidates.set(key,1+(candidates.get(key)||0))
  }
  const options=[...candidates].filter(([k])=>valid(k)).sort((a,b)=>b[1]-a[1]);
  if(!options.length||options[0][1]<2||options[0][1]===options[1]?.[1])throw Error('base ambigua');
  base[j]=options[0][0];
  for(let i=j;i<len;i+=512)delta[i]=b.readUInt16BE(148+2*i)^((base[j]+Math.floor(127.5*i))&65535)
 }
 for(let i=0;i<len;i++){
  const v=delta[i]>>shifts[i%32];
  if(v>255)throw Error('palabra fuera de rango');
  data[i]=v
 }
 return bytesView(data)
}
function check(d,version){
 const count=d.readUInt32LE(0);
 if(count!==(version==='7.8'?10:9))throw Error('tabla');
 let prev=4+count*8-1;
 for(let i=0;i<count;i++){
  const ptr=d.readUInt32LE(8+i*8)-16;
  if(d.readUInt32LE(4+i*8)!==i+1||ptr<=prev||ptr>d.length)throw Error('índice');
  prev=ptr
 }
 // En las tres variantes conocidas la última entrada apunta al par (1, 0).
 // Solo comprobar que esté dentro del archivo acepta finales truncados.
 if(prev!==d.length-8||d.readUInt32LE(prev)!==1||d.readUInt32LE(prev+4)!==0)throw Error('fin de archivo');
 const start=d.readUInt32LE(16)-8,size=d.readUInt32LE(start-4);
 if(d.readUInt16BE(start)!==65496||d.readUInt16BE(start+size-2)!==65497||start+size>d.readUInt32LE(24)-18)throw Error('miniatura');
 return bytesView(d.subarray(start,start+size))
}
// Prueba de estructura para un JPEG secuencial de una sola pasada.
// Cuenta bloques Huffman y verifica el final sin recomprimir los píxeles.
function jpeg(j){
 const fail=()=>{throw Error('JPEG no comprobado')};
 const tables={},comp={};
 let at=2,w,h,xmax=0,ymax=0;
 while(at<j.length){
  if(j[at++]!==255)fail();
  const code=j[at++],end=at+j.readUInt16BE(at);at+=2;
  if(end>j.length||end<at)fail();
  if(code===192){
   if(j[at]!==8||j[at+5]!==3)fail();
   h=j.readUInt16BE(at+1);w=j.readUInt16BE(at+3);
   if(!h||!w||w*h>4000000)fail();
   for(let k=at+6;k<end;k+=3){
    const x=j[k+1]>>4,y=j[k+1]&15;
    if(!x||!y||x>4||y>4)fail();
    xmax=Math.max(xmax,x);ymax=Math.max(ymax,y);comp[j[k]]=x*y
   }
  }else if(code===196){
   while(at<end){
    const t=tables[j[at++]]=new Map(),n=at;at+=16;
    let v=1;
    for(let k=0;k<16;k++){
     v*=2;
     for(let l=0;l<j[n+k];l++)t.set(v++,j[at++])
    }
    if(at>end)fail()
   }
  }else if(code===218){
   if(!w||j[at]!==3||end-at!==10)fail();
   const blocks=[];
   for(let k=at+1;k<at+7;k+=2){
    const dc=tables[j[k+1]>>4],ac=tables[16+(j[k+1]&15)];
    if(!dc||!ac||!comp[j[k]])fail();
    for(let n=0;n<comp[j[k]];n++)blocks.push([dc,ac])
   }
   at=end;
   let left=0,byte;
   function bit(){
    if(!left){
     if(at>=j.length-2)fail();
     byte=j[at++];left=8;
     if(byte===255&&j[at++]!==0)fail()
    }
    return byte>>--left&1
   }
   function symbol(table){
    let v=1;
    for(let n=0;n<16;n++){
     v=2*v+bit();
     if(table.has(v))return table.get(v)
    }
    fail()
   }
   const mcus=Math.ceil(w/(8*xmax))*Math.ceil(h/(8*ymax));
   for(let m=0;m<mcus;m++)for(const [dc,ac] of blocks){
    const len=symbol(dc);if(len>11)fail();
    for(let k=0;k<len;k++)bit();
    for(let pos=1;pos<64;){
     const v=symbol(ac);if(!v)break;
     if(v===240)pos+=16;
     else{
      const n=v&15;if(!n||n>10)fail();
      pos+=(v>>4)+1;
      for(let k=0;k<n;k++)bit()
     }
     if(pos>64)fail()
    }
   }
   if(at!==j.length-2)fail();
   return [w,h]
  }else if(code!==224&&code!==219)fail();
  at=end
 }
 fail()
}
function adsIndex(d){
 const start=d.readUInt32LE(56)-16,end=d.readUInt32LE(64)-16,limit=d.readUInt32LE(72)-16;
 const prefix=d.readUInt16LE(start+1);
 if(![142,842].includes(prefix))throw Error('prefijo');
 let cursor=end+12;
 const count=()=>{const n=d.readUInt32LE(cursor);cursor+=4;if(n<1||n>200||cursor>limit)throw Error('tabla de piezas');return n};
 const labels=[];
 function skipList(keep){
  const n=count();
  for(let i=0;i<n;i++){
   cursor+=9;
   const len=d[cursor++];
   if(cursor+len>limit)throw Error('lista de talles');
   if(keep&&len)labels.push(new TextDecoder('windows-1252').decode(d.subarray(cursor,cursor+len)).trim());
   cursor+=len
  }
  return n
 }
 const sizes=skipList(true);
 skipList();
 const groups=count(),names=[];
 function string(){
  const n=count();
  const bytes=d.subarray(cursor,cursor+n);cursor+=n;
  if(cursor>limit)throw Error('nombre');
  return bytes
 }
 for(let k=0;k<groups;k++){
  string();
  const n=count();
  for(let i=0;i<n;i++)names.push(string())
 }
 if(cursor!==limit||names.length>200)throw Error('índice de piezas');
 const offsets=[start+prefix];
 for(let i=offsets[0]+38;i+30<end;i++){
  if(d.readUInt16LE(i-6)===1001&&d.readUInt32LE(i-10)===0&&d.readUInt32LE(i-18)===2048)offsets.push(i)
 }
 if(offsets.length===names.length+1)offsets.shift();
 if(offsets.length!==names.length)throw Error('cantidad');
 return {start,end,prefix,offsets,names,sizes,labels}
}
function adsGeometry(d,{start,end,prefix,offsets,names,sizes}){
 const shift=prefix-116;
 const gap=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
 const remaining=names.slice();
 let budget=3000;
 const paths=offsets.map((offset,index)=>{
  const first=offset===start+prefix,stop=offsets[index+1]||end;
  let i=offset,g=[];
  const nSeg=first?0:d.readUInt32LE(i-4);
  if(!first&&(nSeg<2||nSeg>500))throw Error('cantidad de tramos');
  do{
   const partial=i===start+prefix;
   const tag=partial?(d.readUInt32LE(i+6)===196611?64:4):d.readUInt32LE(i);
   if(tag!==4&&tag!==64)throw Error('tramo '+tag);
   const curve=tag===64,j=i+(curve?30:14)-(partial?8:0);
   const n=curve?d.readUInt16LE(j-4):2,q=curve?d.readUInt16LE(j-2):0;
   const until=j+16*n+(curve?8*(n-4+q):0);
   budget-=curve?n-3:1;
   if(budget<0||n>512||until>stop||(!partial&&until!==d.readUInt32LE(i+4)+shift))throw Error('longitud');
   if(curve&&(n<4||d.readUInt16LE(j-16)!==3||d.readUInt16LE(j-14)!==3))throw Error('tipo de curva');
   const pts=Array.from({length:n},(_,k)=>[d.readDoubleLE(j+16*k),d.readDoubleLE(j+16*k+8)]);
   if(pts.flat().some(x=>!Number.isFinite(x)||Math.abs(x)>10000||x!==0&&Math.abs(x)<1e-100))throw Error('coordenada');
   const knots=curve?Array.from({length:n-4},(_,k)=>d.readDoubleLE(j+n*16+8*k)):[];
   if(knots.some((v,k)=>!(v>0&&v<1)||k&&v<knots[k-1]))throw Error('nudos');
   if(g.length&&gap(g.at(-1).pts.at(-1),pts[0])>1e-8)throw Error('salto');
   g.push({pts,knots});
   i=until;
   if(g.length>500)throw Error('límite')
  }while(first?i+4<stop&&[4,64].includes(d.readUInt32LE(i)):g.length<nSeg);
  if(gap(g.at(-1).pts.at(-1),g[0].pts[0])>1e-8)throw Error('cierre');
  let match=-1;
  for(let k=i+2;k+4<stop;k++){
   const len=d.readUInt16LE(k);
   if(!len||len>200||k+2+len>stop)continue;
   const m=remaining.findIndex(n=>n.length===len&&n.every((x,l)=>x===d[k+2+l]));
   if(m<0)continue;
   if(match>=0&&match!==m)throw Error('etiqueta');
   match=m
  }
  if(match<0)throw Error('rótulo');
  const label=new TextDecoder('windows-1252').decode(remaining.splice(match,1)[0]).trim();
  return {g,label}
 });
 return paths
}
// Evaluar cada intervalo de una B-spline cúbica en cuatro puntos permite
// conservar su polinomio como un Bézier editable con dos tiradores.
function nodesFromSegments(g){
 const nodes=[];
 let incoming;
 function add(p,r,l){
  nodes.push({p,...(incoming?{l:incoming}:{}),...(r?{r}:{})});
  incoming=l
 }
 for(const {pts,knots} of g){
  if(pts.length===2){add(pts[0]);continue}
  const u=[0,0,0,0,...knots,1,1,1,1];
  for(let span=3;span<pts.length;span++){
   const lo=u[span],hi=u[span+1];
   if(lo===hi)continue;
   function at(t){
    const v=pts.slice(span-3,span+1);
    for(let r=1;r<=3;r++)for(let k=3;k>=r;k--){
     const j=span-3+k;
     const f=(t-u[j])/(u[j+4-r]-u[j]);
     v[k]=v[k].map((x,m)=>v[k-1][m]*(1-f)+x*f)
    }
    return v[3]
   }
   const p=at(lo),q=at(hi),a=at(lo+(hi-lo)/3),b=at(lo+2*(hi-lo)/3);
   const handle=(x,y,s,e)=>x.map((n,i)=>(54*n-27*y[i]-15*s[i]+6*e[i])/18);
   add(p,handle(a,b,p,q),handle(b,a,q,p))
  }
 }
 if(incoming)nodes[0].l=incoming;
 return nodes
}
const magic='HilvanADS1\n';
function restore(source){
 const invalid=()=>{throw Error('La copia de contornos ADS no es válida.')};
 if(!source.text.startsWith(magic)||source.text.length>2000000)invalid();
 const {version,sizes,shapes}=JSON.parse(source.text.slice(magic.length));
 if(!['7.4','7.6','7.8'].includes(version)||!Number.isInteger(sizes)||sizes<1||sizes>200||!Array.isArray(shapes)||!shapes.length||shapes.length>200)invalid();
 const all=[];
 let total=0;
 for(const part of shapes){
  const {nodes,label}=part;
  if(typeof label!=='string'||!label||label.length>200||/[\x00-\x1f]/.test(label)||!Array.isArray(nodes)||nodes.length<3||(total+=nodes.length)>3000)invalid();
  for(const [i,node] of nodes.entries()){
   if(!node.p||!!node.r!==!!nodes[(i+1)%nodes.length].l)invalid();
   for(const key of Object.keys(node)){
    const v=node[key];
    if(!['p','r','l'].includes(key)||!Array.isArray(v)||v.length!==2||v.some(x=>!Number.isFinite(x)||Math.abs(x)>10000))invalid();
    all.push(v)
   }
  }
 }
 const {x,y,w,h}=box(all),factor=820/Math.max(w,h);
 if(!(w>0&&h>0&&Number.isFinite(factor)))invalid();
 const transform=([a,b])=>[(a-x)*factor,(y+h-b)*factor];
 const parts=shapes.map(({label,nodes},index)=>{
  const name='Pieza '+(index+1);
  for(const [edge,node] of nodes.entries()){
   for(const key of Object.keys(node))node[key]=transform(node[key]);
   node.edge=edge
  }
  const bounds=box(points(nodes));
  if(!(bounds.w>0&&bounds.h>0))invalid();
  return {name,label,group:name,layer:'ADS',closed:true,nodes}
 });
 // Invertir la normalización del dibujo original. Nunca recalcular a partir de las piezas editadas.
 const estimatedCm=adsCmProfiles.has(adsGeometryKey(source.text))?1/factor:0;
 return {ads:true,sizes,version,parts,source:{name:source.name,text:source.text},units:'ADS sin escala',scale:0,estimatedCm,layers:['ADS'],omitted:[],marks:0}
}
function read(bytes,name){
 const version=adsHeader(bytes);
 if(!['7.4','7.6','7.8'].includes(version)||bytes.length>2097152)throw Error('Versión o tamaño sin soporte.');
 const d=unpack(bytesView(bytes)),jpg=check(d,version);
 jpeg(jpg);
 let image='';
 for(let i=0;i<jpg.length;i+=8192)image+=String.fromCharCode(...jpg.subarray(i,i+8192));
 const preview='data:image/jpeg;base64,'+btoa(image);
 try{
  const index=adsIndex(d);
  const shapes=adsGeometry(d,index).map(({label,g})=>({label,nodes:nodesFromSegments(g)}));
  const text=magic+JSON.stringify({version,sizes:index.sizes,shapes});
  return {preview,model:restore({name,text}),labels:index.labels}
 }catch(error){return {preview,reason:error.message}}
}
return {read,restore}
})();
