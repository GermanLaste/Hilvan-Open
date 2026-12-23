// Separar las piezas del catálogo al crecer. El original punteado acompaña
// ese desplazamiento. Los movimientos manuales se aplican después.
function garmentLayout(parts,groups){
 const done=[],offsets=new Map();
 for(const part of parts){
  const b=box(part.nodes.map(n=>n.p)),base=groups.get(part.group);
  const left=Math.min(base.x,b.x),top=Math.min(base.y,b.y);
  const width=Math.max(base.x+base.w,b.x+b.w)-left;
  const height=Math.max(base.y+base.h,b.y+b.h)-top;
  let x=left,y=top;
  // Cada iteración deja atrás un obstáculo. Nunca retrocede en X ni en Y.
  for(;;){
   const hit=done.find(r=>x<r.right&&x+width>r.x&&y<r.bottom&&y+height>r.y);
   if(!hit)break;
   if(base.y>=hit.base.y+hit.base.h||hit.bottom-y<hit.right-x&&base.y>hit.base.y)y=hit.bottom+6;
   else x=hit.right+6
  }
  done.push({base,x,y,right:x+width,bottom:y+height});
  if(x!==left||y!==top)offsets.set(part.group,[x-left,y-top])
 }
 return offsets
}
// Correspondencias del catálogo nativo. Cada relación conserva la proporción
// entre recorridos de la base, sin convertirla en una regla de embebido.
function linkedCatalogFit(model,entry){
 if(!entry||!model.scale||presetSource(entry).text!==model.source.text)return null;
 const {parts}=model,find=re=>parts.find(p=>re.test(p.label));
 const f=find(/^Delantero/),b=find(/^Espalda/),s=find(/^Manga/);
 const band=find(/^(Tira cuello|Vivo cuello|Vivo cuello redondo|Vivo escote|Vivo escote en V|Cuello alto|Cuello bajo|Pretina)$/);
 const hood=find(/^(Capucha|Lateral capucha)/),strip=find(/^Gajo central capucha/);
 const yoke=find(/^Canesú (espalda|trasero)/),leg=find(/^Trasero/),panel=find(/^Panel lateral/);
 const wrap=p=>p.nodes.length-1;
 let rule;
 const edge=(p,i,j,count=1)=>({name:p.name,i,j,count});
 const rectangle=p=>p?.nodes.length===4;
 const [first,second,third]=parts;
 const stand=find(/^Pie de cuello$/),collar=find(/^Cuello$/);
 const joint=(label,driver,follower,style='band',key='jointFit')=>({
  key,label,title:label,driver,follower,style,dependent:[...new Set(follower.map(e=>e.name))]
 });
 const neck=(p,n=8)=>p.label.includes('x2')?[edge(p,0,n,2)]:[edge(p,0,n),edge(p,p.nodes.length-n,0)];
 if(stand&&collar&&stand.nodes.length===18&&collar.nodes.length===18){
  // La base del pie mira al cuerpo. El otro arco recibe la hoja del cuello.
  rule=joint('Escote, pie y cuello',[...neck(f),...neck(b)],[edge(stand,9,17)],'curve','neckOpening');
  rule.front=f.name;rule.span=8;rule.full=!f.label.includes('x2');
  rule.next=joint('Pie y cuello',[edge(stand,0,8)],[edge(collar,0,8)],'curve')
 }else if(find(/^Vivo escote frente$/)){
  rule=joint('Escotes y vivos',neck(f),[edge(find(/^Vivo escote frente$/),0,1)],'band','neckOpening');
  rule.next=joint('Escote de espalda y vivo',neck(b),[edge(find(/^Vivo escote espalda$/),0,1)]);
  rule.openings=[f,b]
 }else if(f?.nodes.length===52&&find(/^Bajo busto$/)){
  rule=joint('Bajo busto y elástico',[edge(f,25,27),edge(b,25,27),edge(second,16,17,2),edge(parts[3],16,17,2)],
   [edge(find(/^Bajo busto$/),0,1)]);
  rule.width=[f,b,second,parts[3]]
 }else if(entry.name==='Pantalón Paco'){
  rule=joint('Cintura y pretina',[edge(f,111,0,2),edge(leg,89,90,2)],[edge(band,0,1)],'vertical','waistLinked')
 }else if(entry.name==='Musculosa Aaron'){
  rule=joint('Escote y vivo',[edge(f,92,0,2),edge(b,92,0,2)],[edge(find(/^Vivo de escote$/),0,1)],'vertical','neckOpening');
  rule.fold=[f,92,0]
 }else if(entry.name==='Buzo Hugo'){
  rule=joint('Escote y capucha',[edge(f,34,66,2),edge(b,34,45,2),edge(s,0,22,2)],
   [edge(hood,173,0,2),edge(find(/^Centro capucha$/),0,1)],'hood','neckOpening');
  rule.fold=[f,34,66];
  rule.next=joint('Escote y tira',rule.driver,[edge(find(/^Tira escote$/),1,2)])
 }else if(entry.name==='Saco sastrero'){
  const under=find(/^Bajocuello/),upper=find(/^Cuello superior/);
  rule=joint('Pie y cuellos',[edge(stand,20,53)],[edge(under,21,51)],'vertical');
  rule.height=[stand];
  rule.next=joint('Bajocuello y superior',[edge(under,60,12)],[edge(upper,58,14)],'vertical')
 }else if(entry.name==='Gorro de punto'){
  rule=joint('Gajos y banda',[edge(first,9,11,4)],[edge(second,0,1)]);
  rule.width=[first]
 }else if(entry.name==='Bolso de tela'){
  rule=joint('Cuerpo y base',[edge(first,2,3)],[edge(third,0,1)]);
  rule.width=[first]
 }else if(entry.name==='Delantal'){
  rule=joint('Pechera y tiras',[edge(first,21,1)],[edge(third,0,1)]);
  rule.bib=first;rule.proportional=true
 }else if(f?.nodes.length===35&&b?.nodes.length===82||entry.name==='Remera de manga larga'){
  const long=f.nodes.length===153;
  rule=joint('Costados de frente y espalda',long?[edge(f,2,20)]:[edge(f,10,26)],
   long?[edge(b,2,18)]:[edge(b,17,33)],'side');
  rule.side=[f,long?20:10];rule.backIndex=long?18:17
 }else if(band?.label==='Pretina'){
  const back=yoke&&/^Canesú trasero/.test(yoke.label)?yoke:leg;
  if(!f||!back||f.nodes.length<25||back.nodes.length<18||!rectangle(band))return null;
  if(!(entry.balance||/^(Short|Bermuda|Calza|Jogger|Pantalón)/.test(entry.name)))return null;
  if(panel&&panel.nodes.length!==14)return null;
  const skirt=entry.balance==='skirt';
  const waist=[edge(f,0,8,2),edge(back,0,8,2)];
  if(panel)waist.push(edge(panel,wrap(panel),0,2));
  rule={key:'waistLinked',label:'Cintura y pretina',title:'Cintura y pretina',driver:waist,
   follower:[edge(band,0,1)],style:'band',dependent:[band.name],skirt}
 }else if(f&&b&&(rectangle(band)||hood)){
  const raglan=s?.label.includes('raglán');
  if(f.nodes.length<25||b.nodes.length<25||raglan&&s.nodes.length!==20)return null;
  const back=yoke&&/^Canesú espalda/.test(yoke.label)?yoke:b;
  const frontEdge=entry.design?.shirt?.v||/^Blusa escote en V|Vestido largo$/.test(entry.name)?1:8;
  if(frontEdge===8&&f.nodes.length===68)return null;
  const halves=(p,n)=>p.label.includes('x2')?[edge(p,0,n,2)]:
   [edge(p,0,n),edge(p,p.nodes.length-n,0)];
  const driver=[...halves(f,frontEdge),...halves(back,8)];
  if(raglan)driver.push(edge(s,wrap(s),0,2));
  let follower,style,dependent;
  if(hood){
   if(strip&&(!rectangle(strip)||hood.nodes.length!==25))return null;
   if(!strip&&hood.nodes.length!==40)return null;
   style='hood';dependent=strip?[hood.name,strip.name]:[hood.name];
   follower=strip?[edge(hood,wrap(hood),0,2),edge(strip,1,2)]:[edge(hood,32,0,2)]
  }else{
   style='band';dependent=[band.name];follower=[edge(band,0,1)]
  }
  rule={key:'neckOpening',label:hood?'Escote y capucha':'Escote y cuello',
   title:hood?'Escote y capucha':'Escote y cuello',driver,follower,dependent,style,
   front:f.name,span:frontEdge,full:!f.label.includes('x2')}
 }
 if(!rule)return null;
 const index=new Map(parts.map(p=>[p.name,p]));
 const run=(set,list)=>{
  let total=0;
  for(const {name,i,j,count} of list){
   const p=set.get(name);
   if(!p)return NaN;
   const a=p.nodes.findIndex(n=>n.edge===i),b=p.nodes.findIndex(n=>n.edge===j);
   if(a<0||b<0||a===b)return NaN;
   total+=count*walkLength(p.nodes,a,b)
  }
  return total
 };
 const joins=rule.next?[rule,rule.next]:[rule];
 for(const j of joins){
  j.ratio=run(index,j.follower)/run(index,j.driver);
  if(!Number.isFinite(j.ratio)||j.ratio<=0||!j.proportional&&(j.ratio<.45||j.ratio>1.55))return null
 }
 const affected=joins.flatMap(j=>j.dependent);
 let cacheKey,cache;
 function transform(t,shape){
  const global=Object.fromEntries(Object.entries(t).filter(([key])=>!(/^[wh]\d+$/.test(key))));
  const key=JSON.stringify(global);
  if(cacheKey===key)return cache;
  const raw=new Map(parts.map(p=>[p.name,tunedPart(p,global,shape,true)]));
  const amount=t[rule.key]/100;
  function move(name,fn){
   const p=raw.get(name);
   raw.set(name,{...p,nodes:p.nodes.map((v,i)=>({...v,p:fn(...v.p,i)}))})
  }
  for(const part of rule.openings||[]){
   const p=raw.get(part.name),anchor=p.nodes[8].p[1];
   move(p.name,(x,y,i)=>[x,i<8||i>p.nodes.length-8?y+(y-anchor)*amount:y])
  }
  if(rule.fold){
   const [p,start,end]=rule.fold,anchor=raw.get(p.name).nodes[start].p[1];
   move(p.name,(x,y,i)=>[x,i>start||i===end?y+(y-anchor)*amount:y])
  }
  for(const p of rule.width||[]){
   const b=box(raw.get(p.name).nodes.map(n=>n.p));
   move(p.name,(x,y)=>[x+(x-b.x-b.w/2)*amount,y])
  }
  if(rule.bib){
   const p=raw.get(rule.bib.name),center=p.nodes[0].p[0];
   move(p.name,(x,y,i)=>[x+(x-center)*amount*Math.max(0,1-Math.max(0,Math.min(i,22-i)-1)/8),y])
  }
  if(rule.height||rule.side){
   const [p,i]=rule.side||rule.height,anchor=raw.get(p.name).nodes[i||0].p[1];
   move(p.name,(x,y)=>[x,y+(rule.side?Math.max(0,y-anchor):y-anchor)*amount])
  }
  if(rule.front){
   const p=raw.get(rule.front),anchor=p.nodes[rule.span].p[1],n=p.nodes.length;
   move(p.name,(x,y,i)=>[x,i<rule.span||rule.full&&i>n-rule.span?y+(y-anchor)*amount:y])
   // Al bajar el escote del delantero se acorta el cierre en igual medida.
   if(band?.label==='Cuello bajo'){
    const zip=find(/^Tapacierre$/),delta=(p.nodes[0].p[1]-anchor)*amount;
    if(rectangle(zip))move(zip.name,(x,y,i)=>[i===1||i===2?x-delta:x,y])
   }
  }
  for(const j of joins){
   const target=run(raw,j.driver)*j.ratio;
   const original=j.dependent.map(name=>raw.get(name));
   function apply(factor){
    for(const p of original){
     const [x,y]=p.nodes[j.style==='side'?j.backIndex:0].p;
     const nodes=p.nodes.map(n=>{
      const [u,v]=n.p;
      if(j.style==='side')return {...n,p:[u,v+Math.max(0,v-y)*(factor-1)]};
      return {...n,p:[j.style==='vertical'?u:x+(u-x)*factor,
       j.style==='vertical'||j.style==='hood'?y+(v-y)*factor:v]}
     });
     raw.set(p.name,{...p,nodes})
    }
   }
   // Resolver sobre el recorrido medido, manteniendo la altura del cuello curvo.
   if(['curve','side','vertical'].includes(j.style)){
    let lo=0,hi=4;
    for(let i=0;i<42;i++){
     const mid=(lo+hi)/2;
     apply(mid);
     if(run(raw,j.follower)<target)lo=mid;
     else hi=mid
    }
   }else apply(target/run(raw,j.follower))
  }
  cacheKey=key;cache=raw;return raw
 }
 function inspect(actual){
  const byName=new Map(actual.map(p=>[p.name,p]));
  const checks=joins.map(j=>{
   const a=run(byName,j.driver),b=run(byName,j.follower);
   return {a,b,difference:b-j.ratio*a,ratio:j.ratio,title:j.title}
  });
  return {...checks[0],checks}
 }
 return {rule,joins,affected,transform,inspect}
}
function layoutPart(part,offsets){
 const d=offsets?.get(part.group);
 if(!d)return part;
 return {...part,nodes:part.nodes.map(n=>({...n,p:plus(n.p,d)}))}
}
// Referencias de los trazados del catálogo. Los índices de vértices solo son
// válidos si coincide la geometría de origen completa, incluso al reabrir.
function catalogAdjustments(model,entry=sourcePreset(model.source.name,model.source.text)){
 if(!entry||presetSource(entry).text!==model.source.text)return null;
 const {name}=entry,parts=model.parts;
 const has=re=>parts.some(p=>re.test(p.label));
 function profile(controls,move){
  if(!entry.balance)return {name,controls,move,shirt:entry.design?.shirt};
  // Aplicar solo los controles comunes. El cambio por pieza y los puntos
  // manuales vienen después y deben poder producir un aviso.
  const [front,back]=parts;
  const bounds=[front,back].map(p=>box(p.nodes.map(n=>n.p)));
  let adjusted;
  return {name,controls,move(p,b,x,y,i,t){
   if(p!==back)return move(p,b,x,y,i,t);
   if(i===0){
    const points=(part,j)=>part.nodes.map((n,k)=>move(part,bounds[j],...n.p,k,t));
    adjusted=trueLowerSeams(entry.balance,points(front,0),points(back,1))
   }
   return adjusted[i]
  }}
 }
 const amount=(t,key)=>(t[key]||0)/100;
 const ramp=(v,a,b)=>clamp((v-a)/(b-a),0,1);
 const scale=(x,y,b,w,h)=>[x+(x-b.x-b.w/2)*w,y+(y-b.y)*h];
 const bandSize=(x,y,b,len,height=0)=>b.w>b.h?scale(x,y,b,len,height):scale(x,y,b,height,len);

 if(name===trackName||entry.design){
  const controls=entry.design?.controls||{bodyLength:'Largo del cuerpo',chest:'Amplitud',flare:'Ancho de ruedo',panel:'Ancho de panel',arm:'Largo de manga',collar:'Alto de cuello'};
  const create=entry.design?.create||trackJacket;
  const base=create(),index=new Map(parts.map((p,i)=>[p.group,i]));
  let last,adjusted;
  const adjustment=profile(controls,(p,b,x,y,i,t)=>{
   if(i===0){
    const key=Object.keys(controls).map(k=>t[k]||0).join(',');
    if(last!==key){adjusted=create(t);last=key}
   }
   const j=index.get(p.group),a=base[j].vertices[i],v=adjusted[j].vertices[i];
   return [x+(v[0]-a[0])/model.scale,y+(v[1]-a[1])/model.scale]
  })
  // Estos índices solo corresponden al DXF exacto comprobado arriba.
  if(create===trackJacket){
   const [front,,,,collar,band,,zip]=parts;
   adjustment.collarParts={front,collar,band,zip}
  }
  return adjustment
 }

 if(/^(Pantalón|Jean|Short|Bermuda|Calza|Jogger)/.test(name)){
  const controls={legLength:'Largo',waist:'Cintura',rise:'Tiro',legWidth:'Ancho de pierna',bandHeight:'Alto de pretina'};
  const paco=name==='Pantalón Paco';
  const legs=parts.filter(p=>/^(Delantero|Trasero|Calza )/.test(p.label));
  // En los trazados propios el costado empieza en 0, el tiro termina en 16
  // y la boca va de 24 a 25. Paco tiene la entrepierna trasera invertida.
  const refs=legs.map(p=>{
   const v=i=>p.nodes[i].p,back=p.label.startsWith('Trasero');
   const top=paco?Math.min(...p.nodes.map(n=>n.p[1])):v(0)[1];
   const start=paco?(back?50:29):24;
   const a=v(start),b=v(start+1);
   const rise=v(paco?(back?0:80):16)[1]-top;
   return {group:p.group,top,rise,length:a[1]-top,side:v(0)[0],
    center:(a[0]+b[0])/2,width:Math.abs(a[0]-b[0]),sport:p.nodes.length===31}
  });
  const panel=parts.find(p=>p.label.startsWith('Panel lateral'));
  const panelWidth=panel?Math.abs(panel.nodes[6].p[0]-panel.nodes[7].p[0]):0;
  const opening=i=>(refs[i].width+refs[i+1].width+(i===0?panelWidth:0))/2;
  return profile(controls,(p,b,x,y,i,t)=>{
   const length=amount(t,'legLength'),waist=amount(t,'waist'),rise=amount(t,'rise'),leg=amount(t,'legWidth');
   if(p.label==='Pretina')return bandSize(x,y,b,waist,amount(t,'bandHeight'));
   if(/Tobillo|tobillo|Vivo de ruedo/.test(p.label))return bandSize(x,y,b,leg);
   const idx=refs.findIndex(r=>r.group===p.group);
   const strip=p===panel||p.label.startsWith('Bolsillo celular');
   if(idx<0&&!strip)return [x,y];
   const r=refs[Math.max(0,idx)];
   const top=strip?panel.nodes[0].p[1]:r.top;
   // El bolsillo empieza en el segundo punto del panel y comparte su recorrido.
   const local=strip&&p!==panel?panel.nodes[1].p[1]-top+(y-b.y):y-top;
   const low=ramp(local,r.rise,r.length);
   const dy=rise*Math.max(0,Math.min(local,r.rise))*(1-low)+length*r.length*low;
   if(strip)return [x,y+dy];
   const axis=paco?b.x+b.w/2:r.side;
   let dx=r.sport&&i>=25?0:waist*(x-axis)*(1-ramp(local,.08*r.rise,.86*r.rise));
   // En los deportivos se conserva la costura exterior de los paneles.
   // Las dos entrepiernas de cada par reciben el mismo desplazamiento.
   if(r.sport){
    if(i>=16&&i<=24)dx+=leg*opening(idx-idx%2)*low
   }else dx+=leg*(x-r.center)*low;
   return [x+dx,y+dy]
  })
 }
 if(/falda|pollera/i.test(name)){
  return profile({skirtLength:'Largo',waist:'Cintura',hip:'Cadera',flare:'Vuelo',bandHeight:'Alto de pretina'},(p,b,x,y,i,t)=>{
   const waist=amount(t,'waist');
   if(p.label==='Pretina')return bandSize(x,y,b,waist,amount(t,'bandHeight'));
   const hipLine=p.nodes[16].p[1];
   const below=ramp(y,hipLine,b.y+b.h),above=1-ramp(y,b.y+b.h*.045,hipLine);
   const w=waist*above+amount(t,'hip')*(1-above-below)+amount(t,'flare')*below;
   return [x+(x-b.x-b.w/2)*w,y+b.h*amount(t,'skirtLength')*below]
  })
 }
 if(name==='Bolso de tela'){
  return profile({bagWidth:'Ancho del bolso',bagHeight:'Alto del bolso',depth:'Fuelle',handle:'Largo de manija',pocket:'Bolsillo'},(p,b,x,y,i,t)=>{
   const w=amount(t,'bagWidth');
   if(p.label==='Base')return scale(x,y,b,w,amount(t,'depth'));
   if(/^Manija/.test(p.label))return bandSize(x,y,b,amount(t,'handle'));
   if(/^Bolsillo/.test(p.label))return scale(x,y,b,amount(t,'pocket'),amount(t,'pocket'));
   return scale(x,y,b,w,amount(t,'bagHeight'))
  })
 }
 if(name==='Gorro de punto'){
  return profile({head:'Contorno',crown:'Alto de copa',brim:'Alto de banda'},(p,b,x,y,i,t)=>
   scale(x,y,b,amount(t,'head'),amount(t,p.label==='Banda'?'brim':'crown')))
 }
 if(name==='Delantal'){
  return profile({apron:'Largo',bib:'Ancho de pechera',skirt:'Ancho de falda',tie:'Largo de tira',pocket:'Bolsillo'},(p,b,x,y,i,t)=>{
   if(/^Tira/.test(p.label))return bandSize(x,y,b,amount(t,'tie'));
   if(/^Bolsillo/.test(p.label))return scale(x,y,b,amount(t,'pocket'),amount(t,'pocket'));
   const f=ramp((y-b.y)/b.h,.08,.30);
   return scale(x,y,b,amount(t,'bib')*(1-f)+amount(t,'skirt')*f,amount(t,'apron')*f)
  })
 }
 if(/^Top /.test(name)){
  const controls={bust:'Contorno de busto',topHeight:'Alto del top',elastic:'Alto de elástico'};
  if(has(/^Bretel/))controls.strap='Largo de bretel';
  return profile(controls,(p,b,x,y,i,t)=>{
   if(/^Bretel/.test(p.label))return bandSize(x,y,b,amount(t,'strap'));
   if(/^Tira/.test(p.label))return [x,y];
   // Centro y costadillos comparten escala para conservar el recorrido del recorte.
   return scale(x,y,b,amount(t,'bust'),amount(t,p.label==='Bajo busto'?'elastic':'topHeight'))
  })
 }
 if(name==='Saco sastrero'){
  // En este plano publicado el largo del cuerpo y las mangas va sobre X.
  return profile({coat:'Largo del saco',chest:'Amplitud',arm:'Largo de manga',armWidth:'Ancho de manga',lapel:'Ancho de solapa'},(p,b,x,y,i,t)=>{
   if(/manga/i.test(p.label))return scale(x,y,b,amount(t,'arm'),amount(t,'armWidth'));
   if(/^Solapa/.test(p.label))return scale(x,y,b,amount(t,'coat'),amount(t,'lapel'));
   if(/cuello/i.test(p.label))return [x,y];
   return scale(x,y,b,amount(t,'coat'),amount(t,'chest'))
  })
 }
 const dress=/^Vestido|^Camisón/.test(name);
 const hood=has(/^Capucha/),arm=has(/^Manga/),knit=has(/^(Cintura|Banda de cintura)/);
 const controls={bodyLength:dress?'Largo de vestido':'Largo del cuerpo',chest:'Amplitud'};
 if(dress)controls.midriff='Cintura';
 if(!knit)controls.flare=dress?'Vuelo':'Ancho de ruedo';
 if(arm)controls.arm='Largo de manga';
 if(hood)controls.hood='Tamaño capucha';
 if(has(/^Puño/))controls.cuff='Alto de puño';
 else if(has(/^Cuello/))controls.collar='Alto de cuello';
 else if(arm)controls.wrist='Boca de manga';
 else if(has(/^Bolsillo/))controls.pocket='Bolsillo';
 else if(has(/^Vivo/))controls.binding='Ancho del vivo';
 else if(has(/^Tira cuello/))controls.binding='Ancho de tira';
 const chestBand=/^(Cintura|Banda de cintura)/,front=parts.find(p=>p.label.startsWith('Delantero'));
 const bodyH=box(front.nodes.map(n=>n.p)).h;
 const split=front.label.includes('x2');
 return profile(controls,(p,b,x,y,i,t)=>{
  const label=p.label,h=(y-b.y)/b.h;
  const length=amount(t,'bodyLength'),width=amount(t,'chest');
  if(/^Manga/.test(label)){
   const below=ramp(h,/raglán/.test(label) ? .66 : .69,.97);
   return [x+(x-b.x-b.w/2)*amount(t,'wrist')*below,y+b.h*amount(t,'arm')*below]
  }
  if(/capucha/i.test(label))return scale(x,y,b,amount(t,'hood'),amount(t,'hood'));
  if(/^Puño/.test(label))return scale(x,y,b,0,amount(t,'cuff'));
  if(/^Cuello/.test(label))return scale(x,y,b,0,amount(t,'collar'));
  if(/^(Vivo|Tira cuello)/.test(label))return bandSize(x,y,b,0,amount(t,'binding'));
  if(chestBand.test(label))return bandSize(x,y,b,width);
  if(/^(Tapacierre|Cartera|Vista x2)/.test(label)&&name!=='Chomba polo')return bandSize(x,y,b,length);
  if(/^Bolsillo/.test(label))return scale(x,y,b,amount(t,'pocket'),amount(t,'pocket'));
  if(!/^(Delantero|Espalda)/.test(label))return [x,y];
  const half=label.includes('al doblez')||(split&&label.startsWith('Delantero'));
  const axis=half?b.x:b.x+b.w/2;
  const distance=x-axis;
  const side=ramp(Math.abs(distance)/b.w,half ? .5 : .25,half ? .78 : .39);
  const waist=1-Math.abs(clamp((h-.46)/.21,-1,1));
  const hem=ramp(h,.60,.98);
  const chestStart=name==='Remera raglán deportiva'?ramp(h,.33,.50):1;
  const dx=width*side*chestStart*(1-hem)*Math.sign(distance)*b.w*(half?1:.5)+
   distance*(amount(t,'midriff')*waist+(knit?width:amount(t,'flare'))*hem);
  return [x+dx,y+bodyH*length*ramp(h,dress ? .42 : .56,.94)]
 })
}
