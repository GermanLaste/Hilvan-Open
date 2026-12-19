// El visor abre una copia en la mesa solo por pedido del usuario.
function adsHeader(bytes){
 const sig=String.fromCharCode(...bytes.subarray(0,12));
 const tag=/^CADZ vs(\d\.\d) \x1a/.exec(sig);
 if(!tag||bytes.length<20)throw Error('No se reconoce la cabecera CADZ del ADS.');
 return tag[1]
}
function readDxf(text){
 if(text.length>12582912||text.includes('\0')||text.startsWith('AutoCAD Binary'))throw Error('Se necesita DXF de texto de hasta 12 MB.');
 const lines=text.replace(/^\uFEFF/,'').trimEnd().split(/\r\n|\n|\r/);
 const fail=(msg='DXF incompleto o no compatible.')=>{throw Error(msg)};
 if(lines.length%2||lines.length>900000)fail();
 let rec=null,units=0,version='',section='',list=null,block=null,done=false;
 const blocks=new Map(),root=[],types=new Set(),paths=[];
 const get=(r,k,f)=>r.p.find(a=>a[0]===k)?.[1]??f;
 function num(v){
  if(v==null||v===''||!Number.isFinite(Number(v))||Math.abs(Number(v))>1e10)fail('Hay coordenadas o valores inválidos.');
  return Number(v)
 }
 const n=(r,k,f)=>num(get(r,k,f));
 function record(r){
  if(!r)return;
  if(done)fail();
  if(r.t==='SECTION'){
   if(section)fail();section=get(r,2);if(!section)fail();
   list=section==='ENTITIES'?root:null;
   if(section==='HEADER')r.p.forEach(([k,v],i)=>{
    if(k!==9)return;
    const next=r.p[i+1];
    if(v==='$INSUNITS'&&next?.[0]===70)units=num(next[1]);
    if(v==='$ACADVER'&&next?.[0]===1)version=next[1]
   });
  }else if(r.t==='ENDSEC'){if(!section||block)fail();section='';list=null}
  else if(r.t==='EOF'){if(section)fail();done=true}
  else if(section==='BLOCKS'&&r.t==='BLOCK'){
   const key=get(r,2);if(!key||block||blocks.has(key))fail();
   block={x:n(r,10,0),y:n(r,20,0),items:[]};blocks.set(key,block);list=block.items
  }else if(section==='BLOCKS'&&r.t==='ENDBLK'){list=null;block=null}
  else if(list)list.push(r)
 }
 for(let i=0;i<lines.length;i+=2){
  const code=lines[i].trim(),v=lines[i+1].trim();
  if(!/^\d{1,4}$/.test(code))fail();
  const k=Number(code);
  if(k===999)continue;
  if(k===0){record(rec);rec={t:v.toUpperCase(),p:[]}}
  else if(rec)rec.p.push([k,v]);else fail()
 }
 record(rec);if(!done||!root.length)fail('No se encontraron entidades completas en el DXF.');
 let budget=180000,records=0;
 let omittedPoints=0,pointsWithHeight=0;
 const xy=(r,k=10)=>[n(r,k),n(r,k+10)];
 let insertion=0;
 function render(items,transform,inherit,depth,group=null){
  if(depth>8)fail('Hay bloques anidados en exceso.');
  for(let j=0;j<items.length;j++){
   if(++records>45000)fail('Demasiadas entidades.');
   const r=items[j],t=r.t,raw=get(r,8,'0'),layer=raw==='0'?inherit:raw;
   // Los POINT son marcas independientes. Los VERTEX del contorno se validan en POLYLINE.
   if(t==='POINT'){
    types.add(t);
    omittedPoints++;
    if(n(r,30,0)!==0)pointsWithHeight++;
    continue
   }
   if(n(r,210,0)||n(r,220,0)||n(r,230,1)!==1||n(r,30,0)||n(r,31,0)||n(r,38,0)||n(r,39,0))fail('Hay geometría fuera del plano 2D.');
   if(t==='INSERT'){
    const b=blocks.get(get(r,2));if(!b||n(r,70,1)!==1||n(r,71,1)!==1)fail('Bloque ausente o inserción múltiple.');
    const [x,y]=xy(r),sx=n(r,41,1),sy=n(r,42,1),a=n(r,50,0)*Math.PI/180;
    if(!sx||!sy)fail();
    const label=b.items.find(item=>item.t==='TEXT'&&/^Piece Name: /i.test(get(item,1,'')));
    const blockName=get(r,2);
    const name=/^HILVAN_\d+_/.test(blockName)?blockName.replace(/^HILVAN_\d+_/,'').replaceAll('_',' '):blockName;
    const instance={id:++insertion,name:label?get(label,1).slice(12):name};
    render(b.items,([u,v])=>{
     const dx=(u-b.x)*sx,dy=(v-b.y)*sy;
     return transform([x+dx*Math.cos(a)-dy*Math.sin(a),y+dx*Math.sin(a)+dy*Math.cos(a)])
    },layer,depth+1,instance);continue
   }
   const pts=[];let closed=false;
   const add=p=>{
    if(--budget<0||paths.length>=8000)fail('El dibujo supera el límite de vista previa.');
    const v=transform(p);v.forEach(num);pts.push(v)
   };
   function arc(x,y,radius,start,delta){
    if(!(radius>0)||!(Math.abs(delta)>0)||Math.abs(delta)>Math.PI*2+.000001)fail();
    const count=Math.max(4,Math.ceil(Math.abs(delta)*36));
    for(let i=0;i<count;i++){const a=start+delta*i/count;add([x+radius*Math.cos(a),y+radius*Math.sin(a)])}
   }
   if(t==='LINE'){add(xy(r));add(xy(r,11))}
   else if(t==='CIRCLE'||t==='ARC'){
    const [x,y]=xy(r),rad=n(r,40);closed=t==='CIRCLE';
    const start=closed?0:n(r,50)*Math.PI/180,end=closed?Math.PI*2:n(r,51)*Math.PI/180;
    arc(x,y,rad,start,end>start?end-start:end-start+Math.PI*2);
    if(!closed)add([x+rad*Math.cos(end),y+rad*Math.sin(end)])
   }else if(t==='POLYLINE'||t==='LWPOLYLINE'){
    const flags=n(r,70,0);if(![0,1,128,129].includes(flags))fail('Polilínea 3D o ajustada sin soporte.');
    closed=!!(flags&1);
    const vs=[];
    if(t==='POLYLINE'){
     while(items[j+1]?.t==='VERTEX'){
      const v=items[++j];if(n(v,70,0)||n(v,30,0))fail('Vértice especial o fuera del plano.');
      vs.push([...xy(v),n(v,42,0)])
     }
     if(items[++j]?.t!=='SEQEND')fail()
    }else{
     for(const [k,value] of r.p){
      if(k===10)vs.push([num(value),null,0]);
      if(k===20||k===42){
       const v=vs.at(-1);if(!v||k===20&&v[1]!==null)fail();
       v[k===20?1:2]=num(value)
      }
     }
     if(vs.length!==n(r,90)||vs.some(v=>v[1]===null))fail()
    }
    if(vs.length<2)fail();
    vs.forEach(([x,y,q],i)=>{
     if(!q||(!closed&&i===vs.length-1)){add([x,y]);return}
     const [u,v]=vs[(i+1)%vs.length],h=(1-q*q)/(4*q);
     const cx=(x+u)/2-(v-y)*h,cy=(y+v)/2+(u-x)*h;
     arc(cx,cy,Math.hypot(x-cx,y-cy),Math.atan2(y-cy,x-cx),4*Math.atan(q))
    })
   }else {types.add(t.slice(0,40));continue}
   paths.push({layer,closed,pts,group})
  }
 }
 render(root,p=>p,'0',0);
 if(!paths.length)fail('Sin trazos compatibles. Entidades detectadas: '+[...types].slice(0,6).join(', '));
 let left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity;
 for(const s of paths)for(const [x,y] of s.pts){
  left=Math.min(x,left);right=Math.max(x,right);top=Math.max(y,top);bottom=Math.min(y,bottom)
 }
 if(!(right>left||top>bottom))fail('El dibujo no tiene extensión visible.');
 return {paths,version,units,omitted:[...types],omittedPoints,pointsWithHeight,bounds:[left,bottom,right,top]}
}
function cadSvg(model,only=''){
 const [x,y,X,Y]=model.bounds,pad=Math.max(X-x,Y-y)*.055;
 const extent=[x-pad,-Y-pad,X-x+2*pad,Y-y+2*pad];
 const colors=['var(--accent)','var(--proposal)','var(--warning)','var(--dim)','var(--previous)'];
 const layers=new Map();let body='';
 for(const p of model.paths){
  if(!layers.has(p.layer))layers.set(p.layer,colors[layers.size%colors.length]);
  if(only&&only!==p.layer)continue;
  const d='M'+p.pts.map(v=>v[0]+' '+(-v[1])).join('L')+(p.closed?'Z':'');
  body+='<path d="'+d+'" stroke="'+layers.get(p.layer)+'" fill="'+(p.closed?layers.get(p.layer):'none')+'" fill-opacity=".12" stroke-width="1.55" vector-effect="non-scaling-stroke"/>'
 }
 return '<svg viewBox="'+extent.join(' ')+'" role="img" aria-label="Vista de trazos DXF">'+body+'</svg>'
}

function cadViewer(){
 const modal=$('cadPanel'),list=$('cadFiles'),query=$('cadQuery'),layer=$('cadLayer');
 let entries=[],active=null,model=null,job=0,example=null,source=null;
 const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const label=f=>f.webkitRelativePath||f.name;
 const only=$('cadOnly');
 function describe(entry,btn){
  if(!btn||!entry.ads)return;
  const tag=btn.children[0];
  if(entry.link){tag.textContent='ADS + DXF';return}
  if(!entry.state)return;
  btn.dataset.ads=entry.state;
  tag.textContent=entry.state==='editable'?'Editar':entry.state==='preview'?'Vista':'ADS';
  if(entry.preview&&btn.children.length===2){
   const img=document.createElement('img');img.alt='';img.loading='lazy';img.src=entry.preview;btn.append(img)
  }
 }
 async function inspect(entry){
  const f=entry.file;
  if(f.size>2097152)throw Error('El lector admite ADS de hasta 2 MB.');
  const bytes=new Uint8Array(await f.arrayBuffer());
  const result=adsReader.read(bytes,f.name);
  entry.state=result.model?'editable':'preview';
  entry.preview=result.preview;
  return result
 }
 async function scan(batch){
  const items=batch.filter(e=>e.ads);
  $('cadScan').hidden=items.length<2;
  if(items.length<2)return;
  let editable=0;
  for(const [i,e] of items.entries()){
   if(entries!==batch)return;
   if(!e.state&&e.file.arrayBuffer){
    try{await inspect(e)}catch{e.state='unknown'}
    if(entries!==batch)return;
    describe(e,e.button)
   }
   if(e.state==='editable')editable++;
   $('cadProgress').textContent=(i+1)+' / '+items.length+' ADS revisados · '+editable+' editables';
   if(only.checked&&((i+1)%20===0||i===items.length-1))filter()
  }
 }
 function duplicateNotice(e){
  if(!e.duplicate)return '';
  return 'Hay archivos con el mismo nombre. '+(e.file.webkitRelativePath?'Revisá la carpeta y el talle. ':'Usá «Elegir carpeta» para ver las rutas. ')
 }
 function filter(){
  const words=normalize(query.value).split(/\s+/);
  const group=entries.filter(e=>(!only.checked||e.state==='editable')&&words.every(w=>normalize(label(e.file)).includes(w)));
  list.replaceChildren();
  $('cadCount').textContent=group.length+' de '+entries.length;
  for(const entry of group){
   const btn=document.createElement('button'),name=document.createElement('span'),tag=document.createElement('b');
   tag.textContent=entry.link?'ADS + DXF':entry.ads?'ADS':'DXF';
   name.textContent=entry.duplicate?label(entry.file):entry.file.name;
   btn.title=label(entry.file);btn.append(tag);btn.append(name);
   entry.button=btn;describe(entry,btn);
   btn.classList.toggle('active',entry===active);btn.onclick=()=>openEntry(entry);list.append(btn)
  }
 }
 function clearView(){
  source=null;$('editCad').hidden=true;
  $('editCad').textContent='Editar una copia en la mesa';$('cadUnlink').hidden=true;
  $('cadDrawing').classList.toggle('adsCompare',false);
  model=null;example=null;$('cadDrawing').replaceChildren();$('cadInfo').textContent='';$('cadWarning').textContent='';
  $('cadPair').hidden=true;$('cadDownload').hidden=true;layer.hidden=true;layer.replaceChildren()
 }
 function drawLayer(){
  if(!model)return;
  const m=model,visible=layer.value?m.paths.filter(p=>p.layer===layer.value):m.paths;
  const closed=visible.filter(p=>p.closed).length;
  const count=visible.length;
  const unit=({1:'pulgadas',2:'pies',4:'mm',5:'cm',6:'m'})[m.units]||(m.units?'código '+m.units:'sin declarar');
  const total=layer.children.length-1;
  const scope=layer.value?'Capa '+layer.value:total+(total===1?' capa':' capas');
  $('cadInfo').textContent=[m.version||'DXF',scope,count+(count===1?' trazo':' trazos'),closed+(closed===1?' cerrado':' cerrados'),'Unidad '+unit].join(' · ');
  $('cadDrawing').innerHTML=cadSvg(m,layer.value);
  $('editCad').hidden=!source||!closed
 }
 function show(m){
  model=m;
  const layers=[...new Set(m.paths.map(p=>p.layer))];
  const missing=m.omitted.filter(type=>type!=='POINT').map(type=>type==='TEXT'?'textos':type);
  if(m.omittedPoints){
   const count=m.omittedPoints===1?'1 punto suelto':m.omittedPoints+' puntos sueltos';
   const height=m.pointsWithHeight?' ('+m.pointsWithHeight+' con altura)':'';
   missing.unshift(count+height);
  }
  const warning=missing.length?'Vista parcial. Sin representar: '+missing.slice(0,6).join(', ')+'. ':'';
  $('cadWarning').textContent=warning+'Solo referencia. Escala sin comprobar. No usar para corte.';
  const all=document.createElement('option');all.value='';all.textContent='Todas las capas';layer.append(all);
  for(const name of layers){const item=document.createElement('option');item.value=name;item.textContent=name;layer.append(item)}
  layer.value='';layer.hidden=false;drawLayer()
 }
 layer.onchange=drawLayer;
 function showAds(entry,{preview,model:ads}){
  const area=$('cadDrawing');
  area.replaceChildren();area.classList.toggle('adsCompare',!!ads);
  const figure=document.createElement('figure'),caption=document.createElement('figcaption'),img=document.createElement('img');
  img.alt='Vista incluida en el ADS';img.src=preview;caption.textContent='Miniatura del archivo';
  figure.append(img);figure.append(caption);area.append(figure);
  if(!ads){
   $('cadWarning').textContent=duplicateNotice(entry)+'Solo vista. No se pudo comprobar la continuidad o la lista de piezas. Podés asociar un DXF del mismo modelo y talle.';
   return
  }
  const drawing=document.createElement('figure');
  drawing.innerHTML='<svg viewBox="-22 -22 864 864" role="img" aria-label="Contornos recuperados del ADS">'+ads.parts.map(p=>'<path d="'+contour(p.nodes)+'" fill="var(--proposal)" fill-opacity=".12" stroke="var(--proposal)" stroke-width="1.5" vector-effect="non-scaling-stroke"/>').join('')+'</svg><figcaption>Contornos para editar</figcaption>';
  area.append(drawing);
  $('cadInfo').textContent='ADS · CADZ vs'+ads.version+' · '+ads.parts.length+' contornos · '+(ads.estimatedCm?'cm estimados al editar':'Sin escala física');
  $('cadWarning').textContent=duplicateNotice(entry)+'Borrador experimental. Compará todas las piezas. Sin progresión de talles, piquetes ni líneas internas. No usar para corte.';
  source=ads.source;
  $('editCad').textContent='Editar copia del ADS · '+ads.parts.length+' piezas';
  $('editCad').hidden=false
 }
 async function openEntry(entry,pair=null){
  const id=++job;clearView();active=entry;filter();
  const f=entry.file;$('cadTitle').textContent=f.name;$('cadPath').textContent=label(f);
  try{
   if(entry.ads){
    const bytes=new Uint8Array(await f.slice(0,20).arrayBuffer());if(id!==job)return;
    const version=adsHeader(bytes);
    $('cadInfo').textContent='ADS · CADZ vs'+version+' · '+f.size.toLocaleString('es-AR')+' bytes';
    $('cadPair').hidden=false;$('cadPairText').textContent=entry.link?'Cambiar DXF asociado':'Asociar DXF exportado';
    if(!pair&&!entry.link){
     $('cadDrawing').textContent='ADS identificado. Leyendo las piezas…';
     try{
      const result=await inspect(entry);if(id!==job)return;
      showAds(entry,result)
     }catch(error){
      if(id!==job)return;
      entry.state='unknown';
      $('cadDrawing').textContent='ADS identificado. No se pudo recuperar una vista confiable.';
      $('cadWarning').textContent=duplicateNotice(entry)+(f.size>2097152?'El archivo supera los 2 MB. ':'')+'Podés asociar un DXF de texto del mismo modelo y talle.'
     }
     describe(entry,entry.button);return
    }
   }
   const drawing=pair||entry.link||f;
   if(!/\.dxf$/i.test(drawing.name)||drawing.size>12582912)throw Error('Elegí un DXF de texto de hasta 12 MB.');
   const data=await drawing.text();if(id!==job)return;
   const m=readDxf(data);
   if(entry.ads){
    entry.link=drawing;$('cadPairText').textContent='Cambiar DXF asociado';
    $('cadUnlink').hidden=false;
    $('cadPath').textContent='ADS · '+label(f)+' → Dibujo del DXF · '+label(drawing)+' · Vínculo de esta sesión';
    if(pair)filter()
   }
   source={name:drawing.name,text:data};
   show(m);
   if(entry.duplicate)$('cadWarning').textContent=duplicateNotice(entry)+$('cadWarning').textContent
  }catch(err){
   if(id!==job)return;
   if(pair){
    const previous=entry.link?'el vínculo anterior':'la vista del ADS';
    const reason=err.message;await openEntry(entry);
    if(job===id+1)$('cadWarning').textContent=reason+' Se conservó '+previous+'. '+$('cadWarning').textContent;
    return
   }
   $('cadWarning').textContent=err.message;$('cadDrawing').textContent='Sin vista disponible. El trabajo de la mesa sigue intacto.'
  }
 }
 async function load(e){
  const files=Array.from(e.target.files).filter(f=>/\.(ads|dxf)$/i.test(f.name));
  e.target.value='';
  if(!files.length||files.length>1500){$('cadWarning').textContent='Elegí entre 1 y 1.500 archivos ADS o DXF.';return}
  if(entries.some(e=>e.link)&&!confirm('Abrir otro lote quita los vínculos temporales. ¿Continuar?'))return;
  const counts=new Map();
  for(const f of files){
   const name=normalize(f.name);
   counts.set(name,(counts.get(name)||0)+1)
  }
  entries=files.map(file=>({file,ads:/\.ads$/i.test(file.name),duplicate:counts.get(normalize(file.name))>1}))
   .sort((a,b)=>label(a.file).localeCompare(label(b.file),'es'));
  only.checked=false;query.value='';$('cadScan').hidden=true;
  const batch=entries;await openEntry(batch[0]);
  if(batch===entries)scan(batch)
 }
 $('cadInput').onchange=$('cadFolder').onchange=load;
 $('cadLink').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f&&active?.ads)return openEntry(active,f)};
 query.oninput=only.onchange=filter;
 $('cadUnlink').onclick=()=>{if(active?.ads){active.link=null;return openEntry(active)}};
 $('cadExample').onclick=()=>{
  ++job;active=null;clearView();filter();
  example=dxfGuide(build(demos[2]),1,'cm');
  $('cadTitle').textContent='Remera de prueba · DXF';
  $('cadPath').textContent='Base sintética de Hilván · escala ficticia de 1 mm/u · sin archivos del taller';
  show(readDxf(example));$('cadDownload').hidden=false
 };
 $('cadDownload').onclick=()=>{if(example)download(example,'application/dxf','Hilvan-prueba-remera-cm.dxf')};
 $('editCad').onclick=()=>{
  try{
   if(source&&!$('editCad').hidden&&openPattern(source,layer.hidden?'':layer.value))modal.close()
  }catch(error){$('cadWarning').textContent=error.message}
 };
 $('cadOpen').onclick=()=>{if(!entries.length&&!model)$('cadExample').onclick();modal.showModal()};
 $('cadClose').onclick=()=>modal.close()
 return async file=>{
  if($('patterns').open)$('patterns').close();
  if(!modal.open)modal.showModal();
  await load({target:{files:[file]}})
 }
}
const openAdsFile=cadViewer();
