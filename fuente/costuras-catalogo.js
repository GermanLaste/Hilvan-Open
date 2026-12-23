// Recorridos de los generadores propios. Se usan exclusivamente al reconocer
// el DXF completo. Los índices son del original, antes de cortes o traslados.
function catalogSeams(entry,parts){
 const pairs=[],part=re=>parts.find(p=>re.test(p.label));
 const edge=(p,start,end,flip=false)=>{
  const n=p.nodes.length;
  if(flip)[start,end]=[(n-end)%n,(n-start)%n];
  if(start===end||start<0||end<0||start>=n||end>=n)throw Error('Revisá los extremos de '+p.label);
  return {part:p,start,end,len:walkLength(p.nodes,start,end)}
 };
 const add=(title,a,b,equal=true)=>{
  const A=[a].flat(),B=[b].flat(),sum=list=>list.reduce((s,e)=>s+e.len,0);
  pairs.push({title,A,B,base:sum(A)-sum(B),catalog:true,equal})
 };
 // El generador define el sentido y la reflexión entre bordes del panel.
 const joinPanel=(title,a,b,reverse=false,mirror=false)=>{
  add(title,a,b);
  pairs.at(-1).panelLink={reverse,mirror}
 };
 const f=part(/^Delantero/),b=part(/^Espalda/),leg=part(/^Trasero/),s=part(/^Manga/);
 const panel=part(/^Panel lateral/),yoke=part(/^Canesú/);
 if(entry.publication){
  // Los publicados tienen márgenes y criterios propios. Solo comparar
  // recorridos identificables, sin presuponer igualdad en la fuente.
  const test=(title,a,z)=>add(title,a,z,false);
  switch(entry.publication.key){
   case 'hugo':
    test('Costado',edge(f,1,19),edge(b,1,19));
    test('Raglán delantero',edge(f,19,34),edge(s,22,70));
    test('Raglán trasero',edge(b,19,34),edge(s,73,0));
    test('Cierre de manga',edge(s,70,71),edge(s,72,73));break;
   case 'paco':
    test('Entrepierna',edge(f,30,80),edge(leg,0,50));
    test('Costado bajo el bolsillo',edge(f,6,29),edge(leg,51,82));break;
   case 'aaron':
    test('Costado',edge(f,2,27),edge(b,2,27));
    test('Hombro',edge(f,91,92),edge(b,91,92));break;
  }
  return pairs.length?pairs:null
 }
 if(f&&leg&&leg.nodes.length===50){
  for(const flip of [false,true])add('Costado de falda · lado '+(flip?2:1),edge(f,8,17,flip),edge(leg,8,17,flip),!!entry.balance);
 }else if(f&&leg){
  const regular=f.nodes.length===41,vent=f.nodes.length===37;
  const inseam=yoke?6:16;
  add('Entrepierna',edge(f,16,24),edge(leg,inseam,inseam+8),!regular||!!entry.balance);
  const outer=edge(f,vent?33:25,0);
  const rear=yoke?[edge(leg,15,20),edge(yoke,18,0)]:edge(leg,vent?33:25,0);
  if(yoke)add('Canesú trasero',edge(yoke,10,18),edge(leg,20,0));
  if(panel){
   joinPanel('Panel y delantero',edge(panel,0,6),outer,true);
   joinPanel('Panel y trasero',edge(panel,7,13),rear,false,true);
   const pouch=part(/^(Bolsillo celular|Bolsillo lateral|Fondo bolsillo x2)/);
   if(pouch&&pouch.nodes.length===6){
    joinPanel('Bolsillo y panel · frente',edge(pouch,0,2),edge(panel,1,3));
    joinPanel('Bolsillo y panel · dorso',edge(pouch,3,5),edge(panel,10,12))
   }
  }else add('Costado de pierna',outer,rear,!regular||!!entry.balance);
  if(vent)add('Vivo de ruedo',edge(part(/^Vivo de ruedo/),0,1),[edge(f,24,33),edge(leg,24,33)]);
  const lining=part(/^Calza delantera/),other=part(/^Calza trasera/);
  if(lining&&other){
   add('Entrepierna de calza interior',edge(lining,16,24),edge(other,16,24));
   add('Costado de calza interior',edge(lining,25,0),edge(other,25,0))
  }
 }else if(f&&b&&part(/^Costado frente/)){
  const front=part(/^Costado frente/),back=part(/^Costado espalda/);
  for(const flip of [false,true]){
   const label=' · lado '+(flip?2:1);
   joinPanel('Recorte delantero'+label,edge(f,17,25,flip),edge(front,17,0),!flip,flip);
   joinPanel('Recorte trasero'+label,edge(b,17,25,flip),edge(back,17,0),!flip,flip);
   if(!part(/^Bretel/))add('Hombro'+label,edge(f,8,9,flip),edge(b,8,9,flip))
  }
  add('Costado',edge(front,8,16),edge(back,8,16))
 }else if(f&&b){
  const split=f.label.includes('x2'),raglan=s?.label.includes('raglán');
  const shirt=entry.design?.shirt;
  const strap=part(/^Bretel/),top=yoke||b;
  const pocket=part(/^Bolsillo lateral x4$/);
  // Primera curva de sisa. En escote V hay una recta en lugar de ocho tramos.
  const first=shirt?.v||[35,68].includes(f.nodes.length)?1:8;
  const u=first+(raglan?0:1),v=raglan?8:9;
  const backSide=yoke?11:v+8;
  const span=b.nodes.length===82?16:8;
  for(const flip of [false,true]){
   const label=' · lado '+(flip?2:1);
   const front=(i,j)=>edge(f,i,j,flip&&!split);
   const rear=(i,j)=>edge(b,i,j,flip);
   const upper=(i,j)=>edge(top,i,j,flip);
   if(!raglan&&!strap)add('Hombro'+label,front(u-1,u),upper(v-1,v));
   if(yoke)add('Canesú y espalda'+label,upper(v+5,v+13),rear(0,8));
   if(panel){
    if(!flip)joinPanel('Recorte delantero',front(13,29),edge(panel,12,0),true);
    joinPanel('Costado con panel'+label,edge(panel,3,11),rear(16,24),flip,flip)
   }else add('Costado'+label,front(u+8,u+8+span),rear(backSide,backSide+span));
   if(pocket){
    if(!flip)add('Bolsillo y delantero',edge(pocket,0,4),front(19,23));
    add('Bolsillo y espalda'+label,edge(pocket,0,4),rear(19,23))
   }
   const frontHole=panel?[front(8,13),edge(panel,0,3)]:[front(u,u+8)];
   const backHole=yoke?[upper(v,v+5),rear(8,11)]:[rear(v,v+8)];
   if(raglan){
    if(!flip||!split)add('Raglán delantero'+label,edge(s,0,8),frontHole);
    add('Raglán trasero'+label,edge(s,11,19),backHole)
   }else if(s&&shirt){
    add('Copa delantera y sisa'+label,edge(s,0,8),frontHole);
    add('Copa trasera y sisa'+label,edge(s,8,16),backHole)
   }else if(s)add('Copa y sisas'+label,edge(s,0,16),[...frontHole,...backHole]);
   else if(entry.design&&part(/^Vivo sisa/))add('Vivo y sisas'+label,edge(part(/^Vivo sisa/),0,1),[...frontHole,...backHole])
  }
  if(s){
   if(raglan)add('Cierre de manga',edge(s,8,9),edge(s,10,11));
   else add('Cierre de manga',edge(s,16,17),edge(s,18,0))
  }
  const hood=part(/^Lateral capucha/),center=part(/^Gajo central/);
  if(hood&&center)add('Gajo de capucha',edge(center,0,1),edge(hood,0,16));
  if(!s&&entry.design){
   const neck=part(/^Vivo (escote|cuello)/);
   const neckline=p=>edge(p,p.nodes.length-8,8);
   if(strap){
    add('Vivo delantero',edge(neck,0,1),neckline(f));
    add('Vivo trasero',edge(part(/^Vivo escote espalda/),0,1),neckline(b))
   }else if(neck)add('Vivo de cuello',edge(neck,0,1),[neckline(f),neckline(b)])
  }
 }else if(entry.name==='Bolso de tela'){
  add('Base y cuerpo',edge(part(/^Base/),0,1),edge(part(/^Cuerpo/),0,1))
 }else if(entry.name==='Gorro de punto'){
  const g=part(/^Gajo/);add('Bordes del gajo',edge(g,0,9),edge(g,11,0))
 }
 return pairs
}

// No inferir una tolerancia de confección a partir de un contorno publicado.
function baseSeamNote(entry,pair){
 const pub=entry.publication;
 if(pub?.number===2){
  if(pair.title.startsWith('Copa y sisas'))return 'Posible embebido de copa. Se midió el borde exterior. Confirmá sobre la línea de costura y entre piquetes.';
  if(pair.title.startsWith('Hombro'))return 'El hombro delantero es más largo. Revisá extremos y márgenes en el original antes de atribuirlo a embebido.';
  if(pair.title.startsWith('Costado'))return 'Comprobá axila y ruedo sobre la línea de costura. Solo se dispone del borde exterior.'
 }
 if(pub?.key==='hugo')return 'La manga tiene más recorrido. Posible embebido sin confirmar. Cotejá los piquetes del raglán en el original.';
 if(pub?.key==='paco'||pub?.number===2)return 'Diferencia menor a 1 mm en la escala original. Puede influir la aproximación de las curvas. Confirmá la medida en el original.';
 return 'La base ya tiene una diferencia. Confirmá si corresponde al diseño.'
}
