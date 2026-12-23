// El texto DXF es la referencia inmutable. Las operaciones se guardan por contorno.
let pattern=null;
// Una referencia por perfil local. Los editores normalizan cada ADS de manera
// distinta. Solo se comparte la conversión de la unidad original a milímetros.
const lotProfileId=()=>'Hilvan.escalaADS.1.'+adsGeometryKey([...adsCmProfiles].sort().join(''));
let lotStorageKey=lotProfileId();
let lotTemporary=false,lotScale=loadLotScale();
function loadLotScale(){
 try{
  const v=JSON.parse(window.localStorage.getItem(lotStorageKey));
  if(v&&adsCmProfiles.has(v.reference)&&['7.4','7.6','7.8'].includes(v.version)&&
    ['version','all'].includes(v.scope)&&Number.isFinite(v.factor)&&v.factor>0)return v
 }catch{ /* Sin almacenamiento o preferencia ilegible. */ }
 return null
}
function sharedAdsScale(){
 if(mm||!pattern?.estimatedCm||!lotScale)return 0;
 if(lotScale.scope!=='all'&&lotScale.version!==pattern.version)return 0;
 const factor=pattern.estimatedCm*lotScale.factor;
 return validScale(factor)?factor:0
}
// La forma al medir y la forma actual son controles independientes.
function originalAdsShape(){
 return !!pattern?.ads&&!Object.keys(params.tuning).length&&
  !Object.values(ops).some(changes=>changes.length)
}
function canShareScale(){
 return !!pattern?.estimatedCm&&mm>0&&originalCalibration&&originalAdsShape()
}
function openLotScale(){
 if(!pattern?.estimatedCm||drag||exportBusy)return;
 const ready=canShareScale();
 const perUnit=value=>String(+(value/10).toPrecision(6)).replace('.',',')+' cm por unidad original';
 const scopeLabel=sharedAdsScale()?'En uso en esta copia':mm?'La copia usa su escala individual. Referencia de lote':'La referencia de lote no se aplica a esta copia';
 $('lotCurrent').textContent=lotScale?scopeLabel+' · '+perUnit(lotScale.factor)+' · '+
   (lotScale.scope==='all'?'Todo el lote':'CADZ '+lotScale.version)+(lotTemporary?' · Solo esta sesión':''):'Sin escala compartida.';
 $('lotReference').textContent=ready?'Referencia · '+perUnit(mm/pattern.estimatedCm):
  originalAdsShape()?'Falta calibrar el original':'Elegí un molde sin retoques';
 $('lotGuide').textContent=ready?'La nueva referencia reemplaza la anterior en este navegador. Elegí todo el lote solo si las versiones CADZ comparten unidad.':
  !originalAdsShape()?'Para compartir una medida, usá el original sin cambios de forma o puntos.':
  mm?'Esta escala es individual. Para compartirla, volvé a medir sobre el original sin retoques y comprobá otra distancia.':
  'Con Medir marcá dos puntos de una misma pieza e ingresá la distancia real en cm. Volvé aquí después de contrastar otra distancia.';
 $('lotOptions').hidden=$('lotApply').hidden=!ready;
 $('lotMeasure').hidden=!!ready;
 $('lotClear').hidden=!lotScale;
 $('lotVersion').textContent='Solo CADZ '+pattern.version;
 $('lotScope').value='version';$('lotChecked').checked=false;
 $('lotApply').disabled=true;$('lotResult').textContent='';
 $('lotDialog').showModal()
}
function updateLotScale(value){
 let temporary=false;
 try{
  if(value)window.localStorage.setItem(lotStorageKey,JSON.stringify(value));
  else window.localStorage.removeItem(lotStorageKey)
 }catch{
  if(lotScale&&!lotTemporary){
   $('lotResult').textContent='No se pudo cambiar la referencia guardada. Revisá los permisos del navegador.';return
  }
  temporary=!!value
 }
 lotScale=value;lotTemporary=temporary;
 $('lotDialog').close();draw();
 $('status').textContent=temporary?'Escala del lote activa solo en esta sesión. No se pudo guardar.':
  value?'Escala del lote guardada en este navegador.':'Escala del lote eliminada. Se conservan las calibraciones individuales.'
}
$('lotButton').onclick=$('scaleGroup').onclick=openLotScale;
$('lotClose').onclick=()=>$('lotDialog').close();
$('lotMeasure').onclick=()=>{$('lotDialog').close();setTool('measure')};
$('lotScope').onchange=()=>{$('lotChecked').checked=false;$('lotApply').disabled=true};
$('lotChecked').onchange=()=>{$('lotApply').disabled=!$('lotChecked').checked};
$('lotApply').onclick=()=>{
 const scope=$('lotScope').value;
 if(!$('lotChecked').checked||!canShareScale()||!['all','version'].includes(scope))return;
 const factor=mm/pattern.estimatedCm;
 if(!Number.isFinite(factor)||factor<=0)return;
 updateLotScale({factor,scope,version:pattern.version,reference:adsGeometryKey(pattern.source.text)})
};
$('lotClear').onclick=()=>{if(lotScale)updateLotScale(null)};
window.addEventListener('storage',event=>{
 if(event.key!==lotStorageKey&&event.key!==null)return;
 lotScale=loadLotScale();lotTemporary=false;
 if(!pattern?.estimatedCm)return;
 $('lotDialog').close();$('exports').close();$('measurements').close();draw();
 $('status').textContent='Cambió la escala del lote en otra pestaña. Revisá las medidas antes de exportar.'
});
const deskLayer=()=>$('editLayer').value;
const maxEditPoints=30000,maxEditPart=10000;
function preparePattern(source){
 if(typeof source?.name!=='string'||typeof source.text!=='string'||!source.name.trim())throw Error('Falta el DXF original.');
 if(source.text.startsWith('HilvanADS1\n'))return adsReader.restore(source);
 const model=readDxf(source.text);
 const [left,bottom,right,top]=model.bounds;
 const extent=Math.max(right-left,top-bottom);
 const factor=820/extent;
 const unitSize=({1:25.4,2:304.8,4:1,5:10,6:1000})[model.units]||0;
 const scale=unitSize/factor;
 if(!validScale(scale)||!Number.isFinite(factor))throw Error('Escala fuera de rango. Revisá las unidades en el archivo de origen.');
 const parts=[],layers=new Set();
 let count=0;
 for(const path of model.paths){
  const pts=path.pts.slice();
  if(path.closed&&dist(pts[0],pts.at(-1))===0)pts.pop();
  if(path.closed&&pts.length<3)throw Error('Hay un contorno incompleto. Revisalo en el visor.');
  if(path.closed)layers.add(path.layer);
  count+=pts.length;
  if(count>maxEditPoints||pts.length>maxEditPart||parts.length>=500)throw Error('Demasiados trazos para editar. Usá el visor ADS / DXF.');
  const name='Pieza '+(parts.length+1);
  const label=path.group?.name||(/^(\d+|)$/.test(path.layer)?name:path.layer);
  const nodes=pts.map(([x,y],edge)=>({p:[(x-left)*factor,(top-y)*factor],edge}));
  parts.push({name,label:label.slice(0,80),group:path.group?.id||name,layer:path.layer,closed:path.closed,nodes});
 }
 if(!layers.size)throw Error('El DXF solo tiene trazos abiertos. Podés consultarlo en el visor ADS / DXF.');
 const publication=publishedDesigns.find(item=>source.text.includes(item.source)&&source.text.includes(creditLines(item)[0]));
 return {source:{name:source.name,text:source.text},parts,layers:[...layers],scale,publication,sourcePerUnit:1/factor,
  units:({1:'pulgadas',2:'pies',4:'mm',5:'cm',6:'m'})[model.units]||'sin declarar',
  omitted:model.omitted,marks:model.omittedPoints}
}
// Los controles trabajan sobre la copia, antes de aplicar las operaciones de puntos.
// En piezas con varias capas, una única referencia gobierna el bloque entero.
function shapeProfile(model){
 const groups=new Map();
 for(const part of model.parts){
  if(!part.closed||groups.has(part.group)&&part.layer!=='1')continue;
  const b=box(part.nodes.map(n=>n.p));
  groups.set(part.group,{...b,id:groups.get(part.group)?.id??groups.size})
 }
 let tee=null;
 const entry=!model.ads&&sourcePreset(model.source.name,model.source.text);
 const custom=entry?.design&&catalogAdjustments(model,entry);
 if(!model.ads&&!custom)try{tee=teeProfile(model,true)}catch{ /* Una pieza sin referencias anatómicas usa sus ejes. */ }
 const garment=tee||!entry?null:custom||catalogAdjustments(model,entry);
 // Un nombre coincidente no alcanza para usar los vértices del catálogo.
 const preset=entry&&(garment||presetSource(entry).text===model.source.text)?entry:null;
 const armholeFit=!!(preset&&!preset.publication&&model.parts[1]?.label==='Espalda'&&model.parts[1].nodes.length===82);
 return {tee,groups,garment,preset,armholeFit,linked:linkedCatalogFit(model,preset)}
}
function checkedTuning(model,saved){
 const values=saved?.tuning;
 const extended=saved?.format==='HilvanDXF4';
 if(!extended&&saved?.format!=='HilvanDXF3'&&values===undefined)return {};
 const invalid=()=>{throw Error('Ajustes de forma inválidos para este molde.')};
 if((!extended&&saved.format!=='HilvanDXF3'&&saved.format!=='HilvanADS1')||!values||typeof values!=='object'||Array.isArray(values)||!Object.keys(values).length)invalid();
 const {tee,groups,garment,linked}=model.shape;
 const allowed=new Set(tee?fields.slice(0,6):[...groups.values()].flatMap(b=>['w'+b.id,'h'+b.id]));
 if(extended){
  if(!garment||saved.garment!==garment.name||saved.fit!==undefined||
   !Object.keys(garment.controls).some(k=>values[k])&&!values[linked?.rule.key])invalid();
  for(const key of Object.keys(garment.controls))allowed.add(key)
 }
 if(linked&&(extended||tee&&saved.format==='HilvanDXF3'))allowed.add(linked.rule.key);
 for(const [key,value] of Object.entries(values)){
  const physical=saved.precision===1&&(tee?['fit','length','sleeve'].includes(key):/^[wh]\d+$/.test(key));
  if(!allowed.has(key)||!Number.isFinite(value)||!value||Math.abs(value)>10||
   !Number.isInteger(value)&&(!physical||+value.toFixed(6)!==value))invalid()
 }
 return {...values}
}
function tunedPart(part,t,shape=pattern.shape,skipLinks=false){
 const {tee,groups,garment,linked}=shape;
 if(linked&&t[linked.rule.key]){
  if(!skipLinks){
   const changed=linked.transform(t,shape).get(part.name);
   if(!changed)return part;
   const g=groups.get(part.group),w=t['w'+g?.id]||0,h=t['h'+g?.id]||0;
   if(tee||!g||!w&&!h)return changed;
   const axis=g.x+g.w/2;
   return {...changed,nodes:changed.nodes.map(n=>({...n,p:[n.p[0]+(n.p[0]-axis)*w/100,n.p[1]+(n.p[1]-g.y)*h/100]}))}
  }
  if(linked.rule.key==='waistLinked')t={...t,waist:clamp((t.waist||0)+t.waistLinked,-10,10)}
 }
 const group=groups.get(part.group);
 if(!group)return part;
 const body=tee?.bodies.find(b=>b.group===part.group);
 const sleeve=tee?.sleeves.find(s=>s.group===part.group);
 const ref=body||sleeve||group;
 if(tee&&!body&&!sleeve)return part;
 const width=t['w'+ref.id]||0,height=t['h'+ref.id]||0;
 const adjust=garment&&Object.keys(garment.controls).some(k=>t[k]);
 if(!tee&&!adjust&&!width&&!height)return part;
 const mid=ref.x+ref.w/2;
 const ramp=(x,a,b)=>clamp((x-a)/(b-a),0,1);
 let nodes=part.nodes.map((n,i)=>{
  const [x,y]=adjust?garment.move(part,group,n.p[0],n.p[1],i,t):n.p;
  if(!tee)return {...n,p:[x,y]};
  const h=(y-ref.y)/ref.h;
  if(sleeve)return {...n,p:[x,y+tee.sl*(t.sleeve||0)/100*ramp(h,.70,.94)]};
  const side=Math.abs(x-mid)/ref.w;
  const top=1-ramp(h,.08,.34);
  // Bajar la sisa completa y absorber el cambio en el costado, debajo del brazo.
  const shoulder=(t.shoulder||0)*ramp(side,.22,.35)*(1-ramp(h,.54,.80));
  const dx=tee.w*(t.fit||0)*ramp(side,.20,.37)/200;
  const neck=body.front?(t.neck||0)*(1-ramp(side,0,.155))*top:0;
  const hem=(t.hem||0)*ramp(side,0,.48)*ramp(h,.75,.97);
  const dy=tee.h*((t.length||0)*ramp(h,.52,.88)+.25*shoulder+.4*neck-.3*hem)/100;
  return {...n,p:[x+Math.sign(x-mid)*dx,y+dy]}
 });
 // En draftTop, trasladar la curva completa con la axila evita deformar la
 // sisa al ampliar el pecho. El escote termina antes de la costura de hombro.
 // Primero ajustar la prenda y recién después aplicar los retoques por pieza.
 if(shape.armholeFit&&(tee||adjust)&&/^(Delantero|Espalda)/.test(part.label)){
  const count=nodes.length,split=part.label.endsWith(' x2');
  const start=count===35||count===68?2:9;
  const source=part.nodes;
  const at=i=>[nodes[i].p[0]-source[i].p[0],nodes[i].p[1]-source[i].p[1]];
  for(const sign of split?[1]:[1,-1]){
   const id=i=>sign>0?i:count-i;
   const [dx]=at(id(start+8)),[,dy]=at(id(start));
   for(let i=start;i<=start+8;i++){
    const j=id(i);
    nodes[j]={...nodes[j],p:plus(source[j].p,[dx,dy])}
   }
   if(tee&&body.front&&t.neck){
    const j=id(start-1);
    nodes[j].p[1]=source[j].p[1]
   }
  }
 }
 if(!tee&&(width||height)){
  const resize=([u,v])=>[u+(u-mid)*width/100,v+(v-ref.y)*height/100];
  nodes=nodes.map(n=>({...n,p:resize(n.p),...(n.l?{l:resize(n.l)}:{}),...(n.r?{r:resize(n.r)}:{})}))
 }
 return {...part,nodes}
}
function patternShapes(edits,original=false,previewTuning=null,model=pattern,fit=dxfFit){
 // Un desplazamiento pertenece a toda la inserción. Un retoque pertenece a un solo borde.
 const shifts=new Map();
 for(const part of model.parts){
  for(const [kind,,x,y] of edits[part.name]||[]){
   if(kind==='all')shifts.set(part.group,plus(shifts.get(part.group)||[0,0],[x,y]));
  }
 }
 const parts=original?model.parts.filter(p=>!p.localPocket&&!p.kitId):fit?fit.parts:model.parts;
 const values=previewTuning||params.tuning;
 const tuning=!original&&Object.keys(values).length?values:null;
 const adjusted=tuning?parts.map(base=>base.localPocket||base.kitId?base:tunedPart(base,tuning,model.shape)):parts;
 const {garment,groups}=model.shape;
 const linked=model.shape.linked;
 const resize=tuning&&(tuning[linked?.rule.key]||garment&&Object.keys(garment.controls).some(k=>tuning[k]));
 const layout=resize?garmentLayout(adjusted.filter(p=>!p.localPocket&&!p.kitId),groups):null;
 if(!original&&!previewTuning)model.layout=layout;
 return adjusted.map(base=>{
  const part=layoutPart(base,layout);
  const changes=edits[part.name],shift=shifts.get(part.group);
  if(!changes&&!shift)return part;
  const nodes=copy(part.nodes);
  for(const op of changes||[])if(op[0]!=='all')operate(nodes,op);
  if(shift)operate(nodes,['all',0,...shift]);
  return {...part,nodes}
 }).filter(p=>original||pieceKit.active(model,p))
}
function editablePart(part){
 return part.closed&&(!deskLayer()||part.layer===deskLayer())
}
function currentShapes(original=false){
 if(pattern)return patternShapes(original?{}:ops,original).filter(editablePart);
 return original?build(catalog[selected],catalog[selected].ops||{},legacy):build(params,ops,legacy)
}
function openPattern(source,layer='',saved=null,referencePhoto='',fromHistory=false){
 const nextPattern=preparePattern(source);
 if(saved&&((saved.format==='HilvanADS1')!==!!nextPattern.ads||nextPattern.ads&&saved.fit!==undefined))throw Error('La edición no coincide con el origen de las piezas.');
 nextPattern.shape=shapeProfile(nextPattern);
 const kitFile=saved?.format==='HilvanDXF9';
 const pockets=pocketDesk.restore(nextPattern,kitFile?{...saved,format:saved.pockets?'HilvanDXF8':saved.baseFormat}:saved);
 const pieceSet=pieceKit.restore(nextPattern,saved);
 if(pockets.length||kitFile)saved={...saved,format:saved.baseFormat};
 if(['HilvanDXF5','HilvanDXF6','HilvanDXF7'].includes(saved?.format))sleeveCut.restore(nextPattern,saved);
 nextPattern.multiWalks=tramos.read(saved?.multiWalks,nextPattern.parts);
 if(saved?.armholeFit!==undefined&&(saved.armholeFit!==1||!nextPattern.shape.armholeFit))throw Error('Ajuste de sisa incompatible con la base.');
 if(saved?.tuning&&!saved.armholeFit)nextPattern.shape.armholeFit=false;
 const tuning=checkedTuning(nextPattern,saved);
 const available=nextPattern.parts.filter(p=>pieceKit.active(nextPattern,p));
 const changes=saved?checkedOps(saved.ops,available.filter(p=>p.closed)):{};
 const pair=checkedWalks(saved?.walks,available,changes);
 const book=checkedWalkBook(saved?.walkBook,available,changes);
 const fit=makeDxfFit(nextPattern,saved?.fit);
 if(saved&&!['HilvanDXF3','HilvanDXF4'].includes(saved.format)&&!!fit!==(saved.format==='HilvanDXF2'))throw Error('La edición DXF no coincide con su versión.');
 if(saved&&!validScale(saved.mm))throw Error('La escala guardada es inválida.');
 if(saved&&layer!==''&&!nextPattern.layers.includes(layer))throw Error('Falta la capa guardada.');
 const collarGoals=checkedCollarGoals(saved?.collarGoals,nextPattern.shape.garment);
 const placements=checkedPlacements(saved?.placements,nextPattern);
 // Una foto sin molde acompaña a la primera base. Cada edición trae su propia referencia.
 if(!params&&!saved&&!referencePhoto)referencePhoto=currentPhoto;
 if(drag||(!fromHistory&&(params||!referencePhoto)&&!safeSwitch()))return false;
 requestId++;
 // Al abrir una copia o deshacer un recorte el vaciado es transitorio.
 const previousSession=fileSession;
 clear(true);
 if(fromHistory){
  workshop.carry(previousSession);
  fileSession.protectOriginal=previousSession.protectOriginal
 }
 pattern=nextPattern;
 pattern.pieceMode=saved?.format==='HilvanDXF3'&&!!pattern.shape.garment;
 dxfFit=fit;
 if(fit){
  observation=checkedAnalysis(fit.data.reading);
  comparison=saved.comparison===true||!saved.photo
 }
 params={dxf:true,tuning};
 if(collarGoals)params.collarGoals=collarGoals;
 if(placements.length)params.placements=placements;
 if(pockets.length)params.pockets=pockets;
 if(pieceSet)params.pieceSet=pieceSet;
 ops=changes;
 mm=saved?saved.mm:pattern.scale;
 // Ediciones previas sin procedencia conservan su escala solo para esta copia.
 originalCalibration=!!(pattern.ads&&mm&&saved?.calibration?.mm===mm&&
  saved.calibration.original===adsGeometryKey(pattern.source.text));
 restoreWalks(pair);
 resetWalkBook(book);
 tool=walks.some(Boolean)||book.length?'seam':'move';mirror=false;magnet=false;
 displayPhoto(saved?.photo||referencePhoto);
 if(pattern.sleeve&&!fromHistory)before.push({sleeveTransition:pattern.sleeve.base});
 if(referencePhoto&&!saved)markEdited();
 const selector=$('editLayer');
 selector.replaceChildren();
 const options=pattern.layers.length>1?['',...pattern.layers]:pattern.layers;
 for(const value of options){
  const option=document.createElement('option');
  option.value=value;
  option.textContent=value?'Capa '+value:'Todos los contornos';
  selector.append(option)
 }
 const paired=pattern.parts.some(p=>p.closed&&pattern.parts.some(q=>q.closed&&p.group===q.group&&p.layer!==q.layer));
 let initial=options[0];
 if(paired&&!saved)initial=pattern.layers.includes('1')?'1':pattern.layers[0];
 selector.value=pattern.layers.includes(layer)?layer:initial;
 $('layerField').hidden=options.length===1;
 $('patternName').textContent=source.name;
 $('patternName').title=source.name;
 $('provenance').hidden=!pattern.publication;
 if(pattern.publication){
  const ref=pattern.publication;
  $('sourceAuthor').textContent=ref.stamp+' · '+ref.title+' · '+ref.author;
  $('sourceHistory').textContent=ref.history;
  $('sourcePdf').href=ref.source;
  $('sourcePdf').textContent=ref.key?'Diseño 4.10.2':'PDF original';
  $('sourceDetails').textContent=ref.key?'Guía de FreeSewing':'Ficha de Atacac';
  $('sourceLicense').textContent=ref.license;
  $('sourceLicense').href=ref.terms;
  $('sourceDetails').href=ref.page
 }
 $('importInfo').textContent='Unidad de origen · '+pattern.units;
 const omissions=pattern.omitted.map(t=>t==='POINT'?pattern.marks+' puntos sueltos':t==='TEXT'?'textos':t);
 $('importNotes').textContent=omissions.length?'El original también contiene '+omissions.slice(0,6).join(' y ')+'. Esos elementos quedan fuera de la edición.':'';
 $('fileDetails').open=false;
 $('fileTitle').textContent=pattern.publication?'Origen y licencia':pattern.ads?'Lectura ADS · experimental':'Datos del DXF';
 $('fileFlag').textContent=omissions.length?'Omisiones':'';
 if(pattern.ads){
  $('fileFlag').textContent='Revisar';
  $('fileDetails').open=true
 }
 $('layerHelp').hidden=options.length===1;
 $('coords').textContent='';
 draw();fitAll();
 if($('patterns').open)$('patterns').close();
 // Abrir o probar una copia no la incorpora a Guardados.
 pattern.fromFolder=!!(pattern.ads&&adsCmProfiles.has(adsGeometryKey(pattern.source.text))&&!originals.includes(source));
 showOriginalActions();
 return true
}
$('editLayer').onchange=()=>{
 walkStart=null;mark=[];idx=0;handle='p';pendingProject=null;compareProject();draw();fitAll()
};
$('fileDetails').ontoggle=()=>{
 if($('fileDetails').open)$('fileDetails').scrollIntoView?.({block:'nearest'})
};
function selectPart(name){
 if(drag)return;
 walkStart=null;piece=name;idx=0;handle='p';mark=[];
 if(mode==='base')mode='new';
 draw();fitAll(true);pieceMeasures.reveal()
}
// El árbol navega por identidad. Las flechas de una fila nunca retocan el dibujo.
$('partsList').onkeydown=e=>{
 if(!deskB||e.ctrlKey||e.metaKey||e.altKey)return;
 const row=e.target.closest('button');
 if(!row)return;
 const rows=[...$('partsList').children],i=rows.indexOf(row);
 const target={ArrowUp:i-1,ArrowDown:i+1,Home:0,End:rows.length-1}[e.key];
 if(target===undefined&&!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();
 if(drag)return;
 if(e.key==='ArrowRight'){stage.focus({preventScroll:true});return}
 const next=rows[target];
 if(next&&next.dataset.part!==piece)next.click();
 else if(next)next.focus()
};
const panelNumber=n=>String(num(n)).replace('.',',');
// Solo se interpolan coordenadas numéricas. Los nombres del DXF se asignan como texto.
function pieceDiagram(part,b){
 const {x,y,w,h}=b;
 const k=Math.min(216/(w||1),144/(h||1)),width=w*k,height=h*k;
 const left=(300-width)/2,top=(176-height)/2,right=left+width,bottom=top+height;
 const outline='<path d="'+contour(part.nodes)+'" transform="translate('+left+' '+top+') scale('+k+') translate('+(-x)+' '+(-y)+')" vector-effect="non-scaling-stroke"/>';
 const horizontal='M '+left+' '+(bottom+3)+'v15m0 -4h'+width+'m0 4v-15';
 const vertical='M '+(right+3)+' '+top+'h15m-4 0v'+height+'m4 0h-15';
 $('pieceDrawing').innerHTML='<svg viewBox="0 0 320 212" role="img" aria-label="Ancho y alto de la pieza">'+outline+
  '<path class="dimensions" d="'+horizontal+' '+vertical+'"/>'+
  '<text x="150" y="'+(bottom+30)+'">'+panelNumber(w)+' '+unit()+'</text>'+
  '<text transform="translate('+(right+29)+' 88) rotate(-90)">'+panelNumber(h)+' '+unit()+'</text></svg>';
 $('pointCount').textContent=part.nodes.length+' puntos';
 $('outlineSize').textContent='Perímetro ≈ '+panelNumber(part.nodes.reduce((sum,_,i)=>sum+lengthOf(part.nodes,i),0))+' '+unit();
 $('refTitle').textContent=pieceLabel(part)
}
function patternPanel(){
 pieceKit.update();
 const list=$('partsList'),scroll=list.scrollTop,focus=deskB&&list.contains(document.activeElement);
 list.replaceChildren();
 $('partsTitle').textContent=String(scene.length);
 $('sizeLabel').textContent='Ancho × alto · '+unit()+(estimatedAds()?' estimados':'');
 let active;
 for(const part of scene){
  const b=box(points(part.nodes)),pad=Math.max(b.w,b.h,1)*.08;
  const button=document.createElement('button');
  const icon=document.createElement('span');
  icon.className='partIcon';
  icon.innerHTML='<svg viewBox="'+[b.x-pad,b.y-pad,b.w+2*pad,b.h+2*pad].join(' ')+'" aria-hidden="true"><path d="'+contour(part.nodes)+'" vector-effect="non-scaling-stroke"/></svg>';
  const name=document.createElement('span');name.className='partName';
  name.textContent=pieceLabel(part)+(pattern&&!deskLayer()&&pattern.layers.length>1?' · '+part.layer:'');
  const size=document.createElement('span');size.className='partSize';
  size.textContent=panelNumber(b.w)+' × '+panelNumber(b.h);
  button.append(icon);button.append(name);button.append(size);
  button.classList.toggle('active',part.name===piece);
  button.dataset.part=part.name;
  button.setAttribute('aria-pressed',String(part.name===piece));
  button.title='Acercar '+name.textContent+' · '+size.textContent+' '+unit();
  if(part.name===piece){
   active=button;
   if(!$('emptyPhoto').hidden)pieceDiagram(part,b)
  }
  button.onclick=()=>selectPart(part.name);
  list.append(button)
 }
 list.scrollTop=scroll;
 if(focus&&active)active.focus({preventScroll:true});
 revealSelectedPart(active);
 if(pattern)$('layerHelp').textContent=deskLayer()?'Las líneas punteadas son de referencia. Mover desplaza el bloque completo. Puntos ajusta solo el borde elegido.':'Elegí una capa para trabajar con contornos superpuestos.';
}
function revealSelectedPart(active){
 const list=$('partsList');
 if(!active&&deskB)active=list.querySelector('button.active');
 if(active&&list.clientHeight){
  const y=active.offsetTop;
  if(y<list.scrollTop)list.scrollTop=y;
  else if(y+active.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=y+active.offsetHeight-list.clientHeight
 }
}
function patternState(){
 const pairs=walkBook.length?{walkBook}:{};
 if(pattern.multiWalks?.length)pairs.multiWalks=pattern.multiWalks;
 if(params.placements?.length)pairs.placements=params.placements;
 if(pattern.sleeve)return {format:pattern.sleeve.format||'HilvanDXF5',source:pattern.source,layer:deskLayer(),ops,mm:pattern.scale,
  photo:'',walks,...pairs,sleeve:pattern.sleeve.data};
 const tuned=Object.keys(params.tuning).length>0;
 const garment=pattern.shape.garment;
 const extended=garment&&(params.tuning[pattern.shape.linked?.rule.key]||
  Object.keys(garment.controls).some(k=>params.tuning[k]));
 const format=pattern.ads?'HilvanADS1':extended?'HilvanDXF4':tuned?'HilvanDXF3':dxfFit?'HilvanDXF2':'HilvanDXF1';
 return {format,source:pattern.source,layer:deskLayer(),ops,mm,photo:currentPhoto,
  ...(params.pockets?.length?{format:'HilvanDXF8',baseFormat:format,pockets:params.pockets}:{}),
  ...(params.pieceSet?{format:'HilvanDXF9',baseFormat:format,pieceSet:params.pieceSet}:{}),
  ...(pattern.ads&&mm&&originalCalibration?{calibration:{original:adsGeometryKey(pattern.source.text),mm}}:{}),
  ...(extended?{garment:garment.name}:{}),
  ...(tuned?{tuning:{...params.tuning}}:{}),
  ...(params.collarGoals?{collarGoals:params.collarGoals}:{}),
  ...(tuned&&pattern.shape.armholeFit?{armholeFit:1}:{}),
  ...(Object.values(params.tuning).some(v=>!Number.isInteger(v))?{precision:1}:{}),
  ...(walks.some(Boolean)?{walks}:{}),...pairs,...(dxfFit?{fit:dxfFit.data,comparison}:{})}
}
// La guía agrupa los trazos por pieza y conserva las capas. Los originales quedan en la edición.
function exportPattern(unit='mm',audit){
 const factor=dxfScale();
 if(!factor)throw Error('Definí la escala con Medir antes de exportar.');
 const shapes=patternShapes(ops);
 const raw=creditDxf(drawDxf(shapes,factor,unit),pattern.publication);
 const check=checkGuide(raw,shapes,factor,unit);
 if(!pattern.ads)preparePattern({name:'Guía',text:raw});
 if(audit)audit(check);
 return raw
}
function exportGuide(unit,audit){
 if(pattern)return exportPattern(unit,audit);
 const shapes=currentShapes(),raw=dxfGuide(shapes,mm,unit);
 const check=checkGuide(raw,shapes,mm,unit,true);
 if(audit)audit(check);
 return raw
}
function guideGroups(shapes){
 const groups=new Map();
 for(const part of shapes){
  if(!groups.has(part.group))groups.set(part.group,[]);
  groups.get(part.group).push(part)
 }
 return [...groups.values()]
}
function checkGuide(raw,shapes,factor,unit,tee=false){
 const parsed=readDxf(raw),cm=unit==='cm',k=cm?10:1;
 const fail=()=>{throw Error('El DXF no conserva los contornos o la unidad elegida.')};
 if(parsed.units!==(unit==='unitless'?0:cm?5:4)||parsed.paths.length!==shapes.length||parsed.omitted.length)fail();
 const b=tee?box(shapes.flatMap(p=>points(p.nodes))):null;
 const groups=tee?[shapes]:guideGroups(shapes);
 let i=0,maxGap=0,closedCount=0;
 for(const [group,parts] of groups.entries())for(const part of parts){
  const closed=tee||part.closed,layer=tee?teeLayers[pieceNames.indexOf(part.name)]:part.layer;
  const path=parsed.paths[i++],vertices=closed?points(part.nodes):part.nodes.map(n=>n.p);
  if(path.closed!==closed||path.layer!==layer||path.pts.length!==vertices.length||(!tee&&path.group?.id!==group+1))fail();
  let length=0;
  for(let j=0;j<vertices.length;j++){
   const [x,y]=vertices[j],[u,v]=path.pts[j];
   // El redondeo es de cuatro decimales de mm, incluso al escribir en cm.
   if(Math.abs(u*k-(x-(b?b.x:0))*factor)>.000051||Math.abs(v*k-((b?b.y+b.h:0)-y)*factor)>.000051)fail();
   if(closed)length+=dist(path.pts[j],path.pts[(j+1)%vertices.length])
  }
  if(closed){
   closedCount++;
   const original=part.nodes.reduce((sum,_,j)=>sum+lengthOf(part.nodes,j),0);
   maxGap=Math.max(maxGap,Math.abs(original*factor-length*k))
  }
 }
 return {closedCount,maxGap,paths:i}
}
function drawDxf(shapes,factor,unit='mm'){
 const {header,coord}=dxfFormat(unit);
 const data=[...header,0,'SECTION',2,'BLOCKS'];
 const inserts=[];
 let number=0;
 for(const parts of guideGroups(shapes)){
  const label=parts.find(p=>p.closed)?.label||parts[0].label;
  const key='HILVAN_'+(++number)+'_'+label.replace(/[^a-z0-9áéíóúüñ_-]/gi,'_').slice(0,20);
  data.push(0,'BLOCK',8,0,2,key,70,0,10,0,20,0,30,0);
  for(const part of parts){
   data.push(0,'POLYLINE',8,part.layer,66,1,10,0,20,0,30,0,70,part.closed?1:0);
   const vertices=part.closed?points(part.nodes):part.nodes.map(node=>node.p);
   for(const [x,y] of vertices)data.push(0,'VERTEX',8,part.layer,10,coord(x*factor),20,coord(-y*factor),30,0);
   data.push(0,'SEQEND',8,part.layer)
  }
  data.push(0,'ENDBLK',8,0);
  inserts.push(0,'INSERT',8,0,2,key,10,0,20,0,30,0)
 }
 data.push(0,'ENDSEC',0,'SECTION',2,'ENTITIES',...inserts,0,'ENDSEC',0,'EOF');
 return data.join('\r\n')+'\r\n'
}
async function writeDesign(body,type,file,folder,report=message,onSaved=null,isCurrent=()=>true){
 const original=pattern?.source.name.toLowerCase();
 let stream;
 try{
  if(!window.showSaveFilePicker){
   download(body,type,file);
   return 'download'
  }
  const handle=await window.showSaveFilePicker({suggestedName:file,id:folder});
  if(!isCurrent())return false;
  if((original&&handle.name.toLowerCase()===original)||
   (fileSession.protectOriginal&&handle.name.toLowerCase()===String(fileSession.protectOriginal).toLowerCase())){
   report('Elegí un nombre diferente al del original para guardar la copia.');
   return false
  }
  stream=await handle.createWritable();
  if(!isCurrent()){await stream.abort?.();return false}
  await stream.write(body);
  if(!isCurrent()){await stream.abort?.();return false}
  await stream.close();
  stream=null;
  onSaved?.(handle);
  return 'saved'
 }catch(error){
  if(stream)try{await stream.abort?.()}catch{}
  if(error.name!=='AbortError')report('No se pudo guardar. Elegí otra carpeta y volvé a intentar.');
  return false
 }
}
function designName(){
 return pattern?pattern.source.name.replace(/\.(dxf|ads)$/i,'').replace(/[\\/:*?"<>|]/g,'-').slice(0,90):'Hilvan'
}
async function saveDesign(){
 const session=fileSession;
 if(drag||!params||session.busy||sampleSheet.invalid())return;
 const state=saveState(),body=JSON.stringify(state);
 const validSheet=workshop.valid(state);
 if(!validSheet||new Blob([body]).size>32*1024*1024){
  session.issue='No se pudo guardar';
  session.error=!validSheet?'Revisá los datos de la ficha. La copia no se pudo validar.':'La edición supera el límite. Quitá la foto o elegí una más chica.';
  showSaveState();return message(session.error)
 }
 const change=session.conversion&&session.opened!==state.format;
 const warning=session.protectOriginal&&!session.copySaved?'No se pudo leer la ficha anterior. Guardá el proyecto con otro nombre para conservar el original.':
  change?'La copia se guardará con una versión distinta del proyecto. Elegí otro nombre para conservar el archivo anterior.':'';
 if(warning&&!confirm(warning+' ¿Continuar?')){
  session.issue='Guardado cancelado';showSaveState();return
 }
 const current=()=>fileSession===session&&!!params;
 let file={name:designName()+(change||session.protectOriginal?'-copia':'')+'-edicion.json',size:body.length,body,text:async()=>body};
 if(session.error&&$('alert').textContent===session.error)message('');
 session.busy=true;session.issue='';showSaveState();
 try{
  const result=await writeDesign(body,'application/json',file.name,'disenos',text=>{
   if(current()){session.issue='No se pudo guardar';session.error=text;message(text)}
  },handle=>{if(handle.getFile)file=handle},current);
  if(!current())return;
  if(!result){session.issue||='Guardado cancelado';return}
  if(body!==JSON.stringify(saveState())){
   session.issue=result==='saved'?'Se escribió la versión anterior':'Verificá la descarga de la versión anterior';
   return
  }
  if(result==='saved'){confirmProject();trackProject(file)}else pendingProject=file;
  saveNotice=result
 }finally{
  session.busy=false;
  if(current()){
   showSaveState();
   if($('deskMore').open)refreshFileMenu()
   else if(deskB&&document.activeElement===document.body)$('save').focus({preventScroll:true})
  }
 }
}

// La biblioteca guarda originales locales. Las fotos y los cambios van al archivo de edición.
let originals=[],primary='',sessionOnly=false;
let repeatedOriginals=[];
// Al leer otra vez IndexedDB cambian las identidades de objeto. Conservar sólo
// índices cuyo nombre y contenido completo todavía coincidan.
function refreshOriginals(previous,next){
 const prior=new Map(previous.map(item=>[item.key,item]));
 for(const item of next){
  const old=prior.get(item.key);
  if(!old||old.name!==item.name||old.text!==item.text)continue;
  if(originalProfiles.has(old))originalProfiles.set(item,originalProfiles.get(old));
  if(shelfDrawings.has(old)){
   const svg=shelfDrawings.get(old);shelfDrawings.delete(old);shelfDrawings.set(item,svg)
  }
 }
 return next
}
function matchingCopies(items){
 const counts=new Map();
 for(const {text} of items)if(text)counts.set(text,(counts.get(text)||0)+1);
 return items.filter(item=>counts.get(item.text)>1)
}
function updateShelf(change){
 return new Promise((resolve,reject)=>{
  const request=window.indexedDB.open('HilvanMoldes',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('originales');
  request.onerror=()=>reject(request.error);
  request.onblocked=()=>reject(Error('Biblioteca ocupada'));
  request.onsuccess=()=>{
   const db=request.result;
   const transaction=db.transaction('originales',change?'readwrite':'readonly');
   const store=transaction.objectStore('originales');
   const reading=store.getAll();
   let next;
   reading.onsuccess=()=>{
    next=reading.result;
    if(!change)return;
    const old=new Map(next.map(item=>[item.key,item]));
    change(next);
    for(const item of next){
     if(old.get(item.key)!==item)store.put(item,item.key);
     old.delete(item.key)
    }
    for(const key of old.keys())store.delete(key)
   };
   transaction.onabort=()=>reject(transaction.error);
   transaction.oncomplete=()=>resolve(next);
   db.close()
  }
 })
}
let shelfQueue=Promise.resolve();
function shelf(change=null,removing=false){
 shelfQueue=shelfQueue.then(async()=>{
  if(!sessionOnly){
   try{originals=refreshOriginals(originals,await updateShelf(change))}
   catch{
    if(removing){
     const error=$('catalogPanel').open?'catalogError':'shelfError';
     $(error).textContent='No se pudieron quitar los guardados. Volvé a intentarlo.';
     return
    }
    sessionOnly=true
   }
  }
  if(sessionOnly&&change)change(originals);
  originals.sort((a,b)=>Number(b.main)-Number(a.main)||b.time-a.time);
  repeatedOriginals=matchingCopies(originals);
  const active=new Set(originals);
  for(const item of shelfDrawings.keys())if(!item.path&&!active.has(item))shelfDrawings.delete(item);
  primary=originals.find(item=>item.main)?.key||'';
  if(!$('dialog').hidden&&readingOriginalLabel)showReadingOriginals(readingOriginalLabel,readingOriginalQuery);
  if(removing&&!$('dialog').hidden&&$('garment').value===teeTarget){
   const remaining=new Map(originals.map(o=>[o.key,o.text]));
   if(photoOptions.some(o=>o.source.key&&remaining.get(o.source.key)!==o.source.text)){
    const selection=$('photoBase').value,prior=photoOptions[selection]?.source;
    preparePhotoChoices();
    const index=photoOptions.findIndex(o=>o.source.name===prior?.name&&o.source.text===prior.text);
    if(index>=0)$('photoBase').value=String(index);
    else if(selection==='native'&&!pattern)$('photoBase').value='native';
    review()
   }
  }
  if($('catalogPanel').open)refreshCatalogLot();
  showShelf()
 });
 return shelfQueue
}
function setMain(list,key){
 list.forEach((item,i)=>{
  if(item.main!==(item.key===key))list[i]={...item,main:item.key===key}
 })
}
function rememberPattern(opened,pin=false){
 if(!opened||opened.fromFolder)return;
 const {name,text}=opened.source,units=opened.units;
 return shelf(list=>{
  let item=list.find(o=>o.name===name&&o.text===text);
  if(!item){
   let key=name;
   const keys=new Set(list.map(o=>o.key));
   for(let i=2;keys.has(key);i++)key=name+' ('+i+')';
   item={key,name,text,main:false,time:Date.now(),units};
   list.push(item)
  }
  if(pin)setMain(list,item.key)
 })
}
function markPrimary(key){
 shelf(list=>{
  if(key&&!list.some(item=>item.key===key))return;
  setMain(list,key)
 })
}
function removeOriginals(items,bulk){
 // Borrar solo lo que se confirmó, aunque se haya abierto otra pestaña.
 const targets=new Map(items.filter(item=>!item.path&&(!bulk||!item.main)).map(item=>[item.key,item]));
 if(!targets.size)return;
 const question=bulk?'¿Quitar '+targets.size+' guardado'+(targets.size===1?'':'s')+' de esta lista, incluidas las demás páginas? Se conserva el principal.':
  '¿Quitar «'+items[0].key+'» de Guardados?';
 if(!confirm(question+'\nSe conservan los archivos del disco y la edición abierta.'))return;
 shelf(list=>{
  for(let i=list.length-1;i>=0;i--){
   const item=list[i],old=targets.get(item.key);
   if(old&&item.text===old.text&&item.time===old.time&&(!item.main||!bulk&&old.main))list.splice(i,1)
  }
 },true)
}
function showCleanup(button,items,visible){
 const count=visible?items.filter(item=>!item.main&&!item.path).length:0;
 button.hidden=!count;
 button.textContent='Limpiar guardados ('+count+')';
 button.onclick=count?()=>removeOriginals(items,true):null
}
function activeOriginal(){
 return pattern&&!pattern.fromFolder&&originals.find(item=>item.name===pattern.source.name&&item.text===pattern.source.text)
}
// La elección manual no requiere un perfil de remera. Los nombres quedan en la mesa.
let readingOriginalLabel='',readingOriginalQuery=null,readingSources=[];
const originalProfiles=new WeakMap();
function originalProfile(source,family){
 const stored=originalProfiles.get(source);
 if(stored?.family===family&&stored.text===source.text&&stored.name===source.name)return stored.profile;
 let profile=null;
 try{
  const model=preparePattern(source);
  const pieces=new Map();
  for(const p of model.parts)if(p.closed){
   const key=p.group||p.name;
   if(!pieces.has(key)||p.layer==='1')pieces.set(key,p)
  }
  // Los índices de ancho/alto solo son válidos en el orden de grupos
  // de la mesa. Las remeras con controles propios usan otro formato.
  const shape=shapeProfile(model);
  profile=lotDescription(family,source.name,[...pieces.values()],!model.ads&&!model.publication);
  profile.lockTuning=!!shape.tee||!!shape.garment||
   [...pieces.values()].some((p,i)=>shape.groups.get(p.group)?.id!==i)
 }catch{ /* Sigue disponible para apertura manual aunque no tenga perfil. */ }
 originalProfiles.set(source,{family,name:source.name,text:source.text,profile});
 return profile
}
function savedPhotoEntries(family){
 const entries=[],seen=new Set();
 for(const source of [...originals,...connectorLot]){
  if(lotCategory(source.name)!==family||seen.has(source.text)||sameDxf(source))continue;
  if(source.text.startsWith('HilvanADS1\n')&&photoLot?.drawings[adsGeometryKey(source.text)]===source.text)continue;
  seen.add(source.text);
  const p=originalProfile(source,family);
  if(p)entries.push({...p,saved:source,path:source.key||source.name,name:source.name,sizes:[]})
 }
 return entries
}
function showReadingOriginals(label,query=null){
 const panel=$('readingOriginals'),menu=$('readingOriginal');
 panel.hidden=true;menu.replaceChildren();readingSources=[];
 readingOriginalLabel=currentPhoto?label:'';
 readingOriginalQuery=readingOriginalLabel?query:null;
 if(!readingOriginalLabel)return;
 const family=garmentLotFamily(label),seen=new Map(),related=[],others=[];
 function add(source){
  if(!seen.has(source.name))seen.set(source.name,new Set());
  const texts=seen.get(source.name);
  if(texts.has(source.text))return;
  texts.add(source.text);
  if(source===pattern?.source)readingSources.push(source);
  else if(family&&lotCategory(source.name)===family)related.push(source);
  else others.push(source)
 }
 if(pattern)add(pattern.source);
 originals.forEach(add);connectorLot.forEach(add);
 readingSources=readingSources.concat(related,others);
 if(!readingSources.length)return;
 function option(value,text){
  const item=document.createElement('option');item.value=value;item.textContent=text;menu.append(item)
 }
 function render(){
  menu.replaceChildren();option('','Elegí un molde…');
  readingSources.forEach((source,i)=>{
   const prefix=source===pattern?.source?'En mesa · ':source.main?'★ Principal · ':'';
   option(String(i),prefix+(source.key||source.name))
  })
 }
 render();
 menu.value='';menu.onchange();panel.hidden=false
 if(related.length<2||!query?.tags?.length&&!query?.widths&&!query?.ratio)return;
 const snapshot=readingSources,scored=[];
 const compare=()=>{
  if(snapshot!==readingSources||menu.value)return;
  const start=Date.now();
  while(scored.length<related.length){
   const source=related[scored.length],profile=originalProfile(source,family);
   const score=profile&&lotDetailsMatch(profile,query)?lotScore(profile,query,lotRatio(query)):Infinity;
   scored.push({source,score});
   if(window.requestAnimationFrame&&scored.length<related.length&&Date.now()-start>=6){
    window.requestAnimationFrame(compare);return
   }
  }
  const offset=pattern?1:0;
  scored.sort((a,b)=>a.score-b.score).forEach(({source},i)=>{readingSources[i+offset]=source});
  render();menu.value=''
 };
 compare()
}
$('readingOriginal').onchange=()=>{
 const value=$('readingOriginal').value,button=$('openReadingOriginal');
 button.disabled=!value;
 button.textContent=value&&sameDxf(readingSources[value])?'Seguir con mi copia':'Abrir copia con la foto'
};
$('openReadingOriginal').onclick=()=>{
 const source=readingSources[$('readingOriginal').value];
 if(!source||drag||!currentPhoto||$('dialog').hidden||$('readingOriginals').hidden)return;
 try{
  if(!sameDxf(source)&&!openPattern(source,'',null,currentPhoto))return;
  toggleReading(false);$('answer').value='';photoPieceControls();draw()
 }catch(error){$('error').textContent=error.message}
};
function openOriginal(item){
 if(!item)return;
 try{openPattern(item)}
 catch(error){$('shelfError').textContent=error.message;message(error.message)}
}
// Los filtros recorren solo las fichas. Se dibuja únicamente la página visible.
const shelfLimit=20;
const shelfFilters=[['shelfAll','all'],['shelfSaved','saved'],['shelfFolder','folder'],['shelfCopies','copies']];
let shelfSource='all',shelfOffset=0;
let zoomItems=[],shelfIndex=-1,zoomCatalog=false;
const shelfDrawings=new Map();
const shelfItemSource=item=>item.path?lotSource(item):item;
function shelfDrawing(item){
 if(shelfDrawings.has(item))return shelfDrawings.get(item);
 try{
  const parts=preparePattern(shelfItemSource(item)).parts.filter(p=>p.closed);
  const svg=presetPreview(parts);
  // Límite de dos páginas en memoria. Los DXF muy detallados se dibujan a pedido.
  if(svg.length<=64000){
   if(shelfDrawings.size>=2*shelfLimit)shelfDrawings.delete(shelfDrawings.keys().next().value);
   shelfDrawings.set(item,svg)
  }
  return svg
 }catch{return ''}
}
function drawShelfPage(queue,dialog){
 let index=0;
 function batch(){
  if(!dialog.open||queue[0].button.isConnected===false)return;
  const start=Date.now();
  while(index<queue.length){
   const {button,item}=queue[index++];
   const svg=shelfDrawing(item);
   if(svg)button.innerHTML=svg;
   else{button.textContent='Sin miniatura';button.disabled=true}
   if(window.requestAnimationFrame&&Date.now()-start>=6&&index<queue.length){
    window.requestAnimationFrame(batch);return
   }
  }
 }
 if(!queue.length||!dialog.open)return;
 if(window.requestAnimationFrame)window.requestAnimationFrame(batch);else batch()
}
// Una arista larga da una referencia de giro estable. Probar los empates
// y ambos sentidos, sin reflejar la pieza ni cambiar su escala física.
function outlineKey(nodes,scale){
 if(nodes.length<3||!scale)return '';
 const path=nodes.filter((n,i)=>{
  const a=nodes[(i+nodes.length-1)%nodes.length],b=next(nodes,i);
  if(a.r||n.l||n.r||b.l)return true;
  const dx=b.p[0]-a.p[0],dy=b.p[1]-a.p[1],x=n.p[0]-a.p[0],y=n.p[1]-a.p[1];
  const dot=x*dx+y*dy;
  return dot<=0||dot>=dx*dx+dy*dy||Math.abs(x*dy-y*dx)*scale>1e-6*Math.hypot(dx,dy)
 });
 if(path.length<3)return '';
 const lengths=path.map((n,i)=>Math.round(dist(n.p,next(path,i).p)*scale*100));
 const longest=Math.max(...lengths);
 if(lengths.includes(0))return '';
 // Acotar el trabajo con polígonos regulares y DXF muy densos.
 if(lengths.filter(v=>v===longest).length>8)return fixedOutlineKey(path,scale);
 let best='';
 for(const [i,length] of lengths.entries())if(length===longest){
  for(const step of [1,-1]){
   const start=step===1?i:(i+1)%path.length;
   const at=k=>path[(start+step*k+path.length)%path.length];
   const [x,y]=at(0).p,[u,v]=at(1).p;
   const k=100*scale/Math.hypot(u-x,v-y),dx=(u-x)*k,dy=(v-y)*k;
   const point=p=>p?[Math.round((p[0]-x)*dx+(p[1]-y)*dy),Math.round((p[1]-y)*dx-(p[0]-x)*dy)]:null;
   const key=JSON.stringify(path.map((_,j)=>{
    const {p,l,r}=at(j);
    return [point(p),point(step===1?l:r),point(step===1?r:l)]
   }));
   if(!best||key<best)best=key
  }
 }
 return best
}
function fixedOutlineKey(nodes,scale){
 const bounds=box(nodes.map(n=>n.p));
 const position=p=>p?[Math.round((p[0]-bounds.x)*scale*100),Math.round((p[1]-bounds.y)*scale*100)]:null;
 const data=nodes.map(n=>[position(n.p),position(n.l),position(n.r)]);
 let first=0;
 for(let j=1;j<data.length;j++){
  const [x,y]=data[j][0],[u,v]=data[first][0];
  if(x<u||x===u&&y<v)first=j
 }
 // Una esquina inicial ambigua no sirve de identificador.
 const [x,y]=data[first][0];
 if(data.some(([[u,v]],j)=>j!==first&&x===u&&y===v))return '';
 const rotated=data.slice(first).concat(data.slice(0,first));
 const forward=JSON.stringify(rotated);
 const backward=JSON.stringify([rotated[0],...rotated.slice(1).reverse()].map(([p,l,r])=>[p,r,l]));
 return forward<backward?forward:backward
}
// Búsqueda orientativa entre polilíneas con distinta cantidad de vértices.
// Fijar origen en la esquina más marcada y conservar el tamaño y la cara.
function contourSamples(nodes,scale){
 if(!scale||nodes.length<3||nodes.some(n=>n.l||n.r))return null;
 const lengths=nodes.map((n,i)=>dist(n.p,next(nodes,i).p));
 if(lengths.some(n=>!(n*scale>.001)))return null;
 const length=lengths.reduce((a,b)=>a+b,0);
 const signed=nodes.reduce((a,{p:[x,y]},i)=>{
  const [u,v]=next(nodes,i).p;return a+x*v-y*u
 },0);
 if(!signed||!Number.isFinite(length)||length*scale<20)return null;
 const turn=nodes.map((n,i)=>{
  const j=(i+nodes.length-1)%nodes.length;
  const [x,y]=minus(n.p,nodes[j].p),[u,v]=minus(next(nodes,i).p,n.p);
  return (x*u+y*v)/(lengths[j]*lengths[i])
 });
 const min=Math.min(...turn);
 const starts=[];
 turn.forEach((v,i)=>{if(v-min<.00001)starts.push(i)});
 if(starts.length>6)return null;
 const step=signed>0?1:-1;
 const samples=starts.map(start=>{
  const origin=nodes[start].p;
  let i=start,base=0;
  const points=[];
  for(let k=0;k<64;k++){
   const target=k*length/64;
   let j=(i+step+nodes.length)%nodes.length;
   while(base+lengths[step>0?i:j]<target){
    base+=lengths[step>0?i:j];i=j;j=(i+step+nodes.length)%nodes.length
   }
   const t=(target-base)/lengths[step>0?i:j];
   points.push(minus(mix(nodes[i].p,nodes[j].p,t),origin))
  }
  const [x,y]=points.reduce((a,b)=>Math.hypot(...a)>=Math.hypot(...b)?a:b);
  const unit=scale/Math.hypot(x,y);
  return points.map(([u,v])=>[(u*x+v*y)*unit,(v*x-u*y)*unit])
 });
 return {length:length*scale,count:nodes.length,samples}
}
function similarOutlines(a,b){
 // Descontar coincidencias exactas primero, incluso en piezas repetidas.
 const remaining=b.outlines.slice(),pending=[];
 for(const p of a.outlines){
  const index=remaining.findIndex(q=>q.key===p.key);
  if(index<0)pending.push(p);else remaining.splice(index,1)
 }
 if(!remaining.length||!pending.length)return 0;
 const profile=p=>p.profile??=contourSamples(p.nodes,p.scale)||false;
 let matches=0;
 for(const part of pending){
  const p=profile(part);
  if(!p)continue;
  const index=remaining.findIndex(candidate=>{
   if(candidate.nodes.length===p.count)return false;
   const q=profile(candidate);
   if(!q||Math.abs(p.length-q.length)>.5)return false;
   return p.samples.some(x=>q.samples.some(y=>x.every((v,k)=>dist(v,y[k])<=.5)))
  });
  if(index>=0){matches++;remaining.splice(index,1)}
  if(!remaining.length)break
 }
 return matches
}
function shelfGeometry(item,draw=true){
 const source=shelfItemSource(item),model=preparePattern(source);
 const parts=model.parts.filter(p=>p.closed),scale=model.ads?0:model.scale;
 const outlines=scale?parts.map(({nodes})=>({key:outlineKey(nodes,scale),nodes,scale})).filter(p=>p.key):[];
 return {keys:outlines.map(p=>p.key),outlines,count:parts.length,scale,source,svg:draw?presetPreview(parts):''}
}
function sharedOutlines(a,b){
 const counts=new Map();
 for(const key of a.keys)counts.set(key,(counts.get(key)||0)+1);
 let matches=0;
 for(const key of b.keys)if(counts.get(key)>0){
  counts.set(key,counts.get(key)-1);matches++
 }
 return matches
}
// Guardar sólo los recuentos por original mientras siga fija la referencia A.
// El texto se comparte con la ficha y permite detectar un reemplazo en el lugar.
const variantLimit=2048;
function pinGeometry(item){
 return {item,text:item.text,geometry:shelfGeometry(item),matches:new Map()}
}
function variantCounts(reference,item){
 const cache=reference.matches,previous=cache.get(item);
 if(previous&&previous.text===item.text)return previous;
 if(previous)cache.delete(item);
 const candidate=shelfGeometry(item,false);
 const result={text:item.text,count:candidate.count,comparable:!!candidate.keys.length,
  common:sharedOutlines(reference.geometry,candidate),similar:similarOutlines(reference.geometry,candidate)};
 if(cache.size<variantLimit)cache.set(item,result);
 return result
}
let zoomPinned=null;
let variantJob=null;
function clearVariants(){
 variantJob=null;$('variantList').onchange=null;
 $('variantBox').hidden=$('variantPicker').hidden=true;
 $('variantList').replaceChildren();$('variantStatus').textContent='';
 $('zoomVariants').textContent='Buscar variantes'
}
// Recorrer sólo el resultado que el usuario está mirando, por tandas.
// Conservar los índices y los recuentos, nunca otra copia de los dibujos.
$('zoomVariants').onclick=()=>{
 if(!$('variantBox').hidden){clearVariants();return}
 if(!zoomPinned?.geometry.keys.length)return;
 if(zoomPinned.item.text!==zoomPinned.text){
  zoomPinned=null;zoomShelf(shelfIndex);
  $('zoomError').textContent='Cambió el original. Volvé a elegir la referencia A.';return
 }
 const job=variantJob={},reference=zoomPinned,items=zoomItems,results=[];
 const status=$('variantStatus'),list=$('variantList');
 let index=0,skipped=0;
 $('variantBox').hidden=false;$('zoomVariants').textContent='Cancelar búsqueda';
 function batch(){
  if(job!==variantJob||reference!==zoomPinned||items!==zoomItems||!$('shelfZoom').open)return;
  const start=performance.now();
  while(index<items.length){
   const i=index++,item=items[i];
   if(item===reference.item)continue;
   try{
    if(item.path||item.text.startsWith('HilvanADS1\n'))skipped++;
    else{
     const {common,similar,count,comparable}=variantCounts(reference,item);
     if(!comparable)skipped++;
     else if(common||similar)results.push({i,common,similar,count})
    }
   }catch{skipped++}
   if(performance.now()-start>=7)break
  }
  if(index<items.length){
   status.textContent='Revisando '+index+' de '+items.length;
   requestAnimationFrame(batch);return
  }
  results.sort((a,b)=>b.common-a.common||b.similar-a.similar||a.count-b.count||a.i-b.i);
  const prompt=document.createElement('option');prompt.value='';prompt.textContent='Elegí una variante';list.append(prompt);
  for(const {i,common,similar,count} of results){
   const option=document.createElement('option');
   option.value=String(i);
   option.textContent=(common?common+' de '+count+' · ':'')+(similar?'Parecidos · '+similar+' · ':'')+(items[i].path||items[i].key);
   list.append(option)
  }
  const exact=results.filter(r=>r.common).length;
  status.textContent=exact+' con contornos compartidos · '+skipped+' sin comparar por escala o lectura.'+
   (results.length>exact?' Sólo parecidos · '+(results.length-exact)+'. Revisá las curvas.':'');
  $('variantPicker').hidden=!results.length;$('zoomVariants').textContent='Cerrar búsqueda';
  list.onchange=()=>{if(job===variantJob&&list.value!=='')zoomShelf(Number(list.value))}
 }
 requestAnimationFrame(batch)
};
function showComparison(item){
 const pin=$('zoomPin'),drawing=$('zoomDrawing'),pair=$('zoomCompare'),summary=$('zoomComparison');
 pin.hidden=zoomItems.length<2;
 pin.disabled=!zoomPinned&&!drawing.innerHTML.includes('<svg');
 pin.setAttribute('aria-pressed',String(!!zoomPinned));
 pin.textContent=zoomPinned?'Terminar comparación':'Comparar con otro';
 $('zoomVariants').hidden=!zoomPinned?.geometry.keys.length;
 if(!zoomPinned)clearVariants();
 else if(!$('variantPicker').hidden)$('variantList').value=String(shelfIndex);
 pair.replaceChildren();pair.hidden=summary.hidden=true;drawing.hidden=false;summary.textContent='';
 if(!zoomPinned)return;
 if(zoomPinned.item===item){summary.hidden=false;summary.textContent='Referencia A. Usá Anterior o Siguiente para elegir B.';return}
 try{
  const a=zoomPinned.geometry,b=shelfGeometry(item);
  for(const [title,entry,geometry] of [['A',zoomPinned.item,a],['B',item,b]]){
   const figure=document.createElement('figure'),label=document.createElement('figcaption');
   figure.innerHTML=geometry.svg;
   label.textContent=title+' · '+(entry.path||entry.key)+' · '+geometry.count+(geometry.count===1?' contorno':' contornos');
   figure.append(label);pair.append(figure)
  }
  const common=sharedOutlines(a,b);
  const similar=similarOutlines(a,b);
  const report=a.source.text===b.source.text?'Contenido de archivo idéntico.':
   !a.scale||!b.scale?'Falta una escala declarada. Revisá el tamaño manualmente.':
   'Contornos coincidentes a 0,01 mm · '+common+'. Sin emparejar en A · '+(a.count-common)+' y en B · '+(b.count-common)+'.';
  summary.textContent=report+(similar?' Entre los restantes hay '+similar+' con forma parecida al comparar 64 puntos y perímetro a 0,5 mm. Verificá el recorrido completo.':'')+
   ' Se admiten giros y puntos intermedios en rectas. Revisá el hilo y las marcas. Las vistas se encuadran por separado. Abrir copia usa B.';
  drawing.hidden=true;pair.hidden=summary.hidden=false
 }catch(error){$('zoomError').textContent=error.message}
}
$('zoomPin').onclick=()=>{
 const item=zoomItems[shelfIndex];if(!item)return;
 try{
  if(zoomPinned){zoomPinned=null;zoomShelf(shelfIndex);return}
  zoomPinned=pinGeometry(item);
  zoomShelf(shelfIndex+1<zoomItems.length?shelfIndex+1:shelfIndex-1)
 }catch(error){$('zoomError').textContent=error.message}
};
function zoomShelf(index){
 const item=zoomItems[index];
 if(!item)return;
 const svg=shelfDrawing(item),dialog=$('shelfZoom');
 shelfIndex=index;
 $('zoomName').textContent=item.path?item.name:item.key;
 $('zoomInfo').textContent=(item.path?'Carpeta ADS · '+item.path:'Guardados · Original')+' · '+(index+1)+' de '+zoomItems.length;
 $('zoomDrawing').classList.toggle('folderPattern',!!item.path);
 $('zoomDrawing').innerHTML=svg||'Sin miniatura disponible';
 $('zoomPrev').disabled=!index;
 $('zoomNext').disabled=index===zoomItems.length-1;
 $('zoomOpen').disabled=!svg;
 $('zoomError').textContent='';
 showComparison(item);
 if(!dialog.open){
  const parent=zoomCatalog?$('catalogPanel'):$('patterns');
  if(parent.open){
   zoomReturn={parent,session:fileSession};
   parent.close()
  }
  dialog.showModal()
 }
}
let zoomReturn=null;
$('zoomPrev').onclick=()=>zoomShelf(shelfIndex-1);
$('zoomNext').onclick=()=>zoomShelf(shelfIndex+1);
$('zoomClose').onclick=()=>$('shelfZoom').close();
$('shelfZoom').onkeydown=e=>{
 if(e.target===$('variantList'))return;
 if(e.altKey||e.metaKey||e.ctrlKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();zoomShelf(shelfIndex+(e.key==='ArrowRight'?1:-1))
};
function openShelfItem(item,catalog){
 const ref=catalog&&params&&$('keepRef').checked?currentPhoto:'';
 if(!openPattern(shelfItemSource(item),'',null,ref))return false;
 if(catalog)$('catalogPanel').close();
 return true
}
$('zoomOpen').onclick=()=>{
 if(shelfIndex<0||$('zoomOpen').disabled)return;
 try{
  if(openShelfItem(zoomItems[shelfIndex],zoomCatalog))$('shelfZoom').close()
 }catch(error){$('zoomError').textContent=error.message}
};
$('shelfZoom').onclose=()=>{
 const previous=zoomReturn;
 zoomReturn=null;
 if(previous&&previous.session===fileSession&&!previous.parent.open)previous.parent.showModal();
 const index=shelfIndex;
 shelfIndex=-1;zoomItems=[];
 zoomPinned=null;showComparison(null);
 $('zoomDrawing').innerHTML='';
 $('zoomName').textContent=$('zoomInfo').textContent=$('zoomError').textContent='';
 if(index<0)return;
 if(zoomCatalog){
  if($('catalogPanel').open)focusCatalogLot(index);
  return
 }
 if(!$('patterns').open)return;
 const offset=Math.floor(index/shelfLimit)*shelfLimit;
 if(offset!==shelfOffset){shelfOffset=offset;showShelf()}
 focusShelfThumb($('patternList'),index-offset)
};
function focusShelfThumb(grid,index){
 const button=grid.children[index]?.querySelector('.shelfThumb');
 button?.focus();
 button?.scrollIntoView?.({block:'nearest'})
}
function refreshShelfLot(){
 shelfDrawings.clear();shelfIndex=-1;
 if($('shelfZoom').open)$('shelfZoom').close();
 shelfSource=photoLot?.entries.length&&$('patterns').open&&$('linkLot').open?'folder':'all';
 shelfOffset=0;$('shelfSearch').value='';
 refreshCatalogLot();
 showShelf()
}
// Las fichas viven sólo mientras se conserve el lote. Un cambio en la ficha
// se detecta incluso si se corrigió un talle o una etiqueta en el mismo objeto.
const shelfSearchIndex=new WeakMap();
function folderIndex(entry){
 const cached=shelfSearchIndex.get(entry);
 const same=(a,b)=>a.length===b.length&&a.every((value,i)=>value===b[i]);
 if(cached&&cached.path===entry.path&&cached.name===entry.name&&cached.family===entry.family&&
   cached.audiencePath===entry.audiencePath&&cached.byShape===entry.byShape&&cached.sleeve===entry.sleeve&&
   same(cached.tags,entry.tags)&&same(cached.sizes,entry.sizes))return cached.index;
 const path=lotPlain(entry.path),name=lotPlain(entry.name);
 const sizes=entry.sizes.map(s=>lotSize(lotPlain(s)));
 const arm=({short:'manga corta',long:'manga larga',both:'manga corta larga',none:'sin mangas'})[entry.sleeve]||'';
 const text=lotPlain([entry.path,entry.family,folderFamily(entry),...entry.tags,arm].join(' '));
 const index={name,path,sizes,text,words:path.split(/[^A-Z0-9]+/),group:lotAudience(entry).group};
 shelfSearchIndex.set(entry,{path:entry.path,name:entry.name,family:entry.family,audiencePath:entry.audiencePath,
  byShape:entry.byShape,sleeve:entry.sleeve,tags:entry.tags.slice(),sizes:entry.sizes.slice(),index});
 return index
}
function matchFolderEntry(entry,query,words){
 const {path,name,sizes,text,group,words:terms}=folderIndex(entry);
 if(path===query||name===query)return true;
 return words.every((word,i)=>{
  if(word==='ADULTOS')return group==='adult';
  if(word==='INFANTIL')return group==='child';
  if(word==='REVISAR')return group==='unknown';
  if(word==='TALLE')return sizes.length>0||path.includes(word);
  if(words[i-1]==='TALLE'||/^(?:X{0,3}[SL]|M|[2-9]X[SL])$/.test(word))
   return sizes.includes(lotSize(word))||terms.includes(word);
  return text.includes(word)||sizes.includes(word)
 })
}
function shelfMatches(input,source){
 const query=lotPlain(input.trim()),words=query.split(/\s+/),entries=photoLot?.entries||[];
 if(source==='copies')return repeatedOriginals.filter(item=>words.every(word=>lotPlain(item.key).includes(word)));
 const saved=source==='folder'?[]:!query?originals:originals.filter(item=>{
  const text=lotPlain(item.key);
  return words.every(word=>text.includes(word))
 });
 const folder=source==='saved'?[]:!query?entries:entries.filter(e=>matchFolderEntry(e,query,words));
 if(!folder.length)return saved.slice();
 return saved.filter(item=>item.main).concat(folder,saved.filter(item=>!item.main))
}
function shelfCard(items,index,queue,catalog=false){
 const item=items[index],row=document.createElement('div');
 row.className=item.path?'choice folderPattern':item.main?'choice primaryPattern':'choice';
 const button=document.createElement('button');
 button.className='shelfThumb';button.title='Ampliar vista previa';
 button.setAttribute('aria-label','Ampliar '+(item.path||item.key));
 button.onclick=()=>{zoomItems=items;zoomCatalog=catalog;zoomShelf(index)};
 row.append(button);queue.push({button,item});
 if(item.path)folderInfo(row,item);
 else{
  const info=document.createElement('span');info.className='shelfInfo';info.textContent=item.key;
  const hint=document.createElement('div');hint.className='sub';
  hint.textContent=(item.main?'★ Principal · ':'')+(item.text.startsWith('HilvanADS1\n')?'Contornos · ':'Original · ')+item.units;
  info.append(hint);row.append(info)
 }
 const open=document.createElement('button');open.className='main';open.textContent='Abrir copia';
 open.onclick=()=>{
  try{openShelfItem(item,catalog)}
  catch(error){$(catalog?'catalogError':'shelfError').textContent=error.message}
 };
 row.append(open);
 if(!item.path){
  const actions=document.createElement('div');actions.className='shelfActions';
  const pin=document.createElement('button');pin.textContent=item.main?'Desmarcar':'Usar como molde preferido';
  pin.onclick=()=>markPrimary(item.main?'':item.key);
  const remove=document.createElement('button');remove.textContent='Quitar';
  remove.onclick=()=>removeOriginals([item],false);
  actions.append(pin);actions.append(remove);row.append(actions)
 }
 return row
}
function folderInfo(row,entry){
 const info=document.createElement('span');info.className='shelfInfo';info.textContent=entry.name;
 const badge=document.createElement('b');badge.className='folderBadge';badge.textContent='Carpeta ADS';
 const hint=document.createElement('div');hint.className='sub';
 const folder=entry.path.split('/').slice(0,-1).join(' / ');
 const family=folderFamily(entry);
 const showFamily=![entry.family,lotPlain(family)].includes(lotPlain(folder));
 const sizes=entry.sizes.map(lotSize).join(' / ');
 hint.textContent=[audienceCaption(entry),folder,showFamily?family:'',sizes?'Talle '+sizes:'',...entry.tags,
  entry.pieces===1?'1 pieza':entry.pieces+' piezas'].filter(Boolean).join(' · ');
 info.append(badge);info.append(hint);row.append(info);
}
// El conector puede abrir un DXF antes de que se cargue el buscador del lote.
function showOriginalActions(){
 const current=activeOriginal();
 $('saveOriginal').hidden=!pattern||pattern.fromFolder||!!current;
 $('originalHint').hidden=$('saveOriginal').hidden;
 $('pinPattern').disabled=!pattern||!!pattern.fromFolder;
 $('pinPattern').textContent=current?.main?'★ Desmarcar':'☆ Usar como molde preferido';
 $('pinPattern').title=pattern?.fromFolder?'Molde de la carpeta local':current?.main?'Quitar como principal':'Guardar el original y destacarlo al iniciar';
}
function showShelf(){
 $('shelfError').textContent=sessionOnly?'Biblioteca temporal. El navegador no permite guardar los originales en esta sesión.':'';
 $('sessionNotice').hidden=!sessionOnly;
 $('mainShortcut').hidden=!primary;
 $('mainShortcut').title=primary;
 $('homeMain').hidden=!primary;
 $('homeMain').textContent='Abrir principal · '+primary;
 showOriginalActions();
 const list=$('patternList'),entries=photoLot?.entries||[];
 $('shelfTitle').textContent=({saved:'Guardados',folder:'Carpeta ADS',all:'Originales y carpeta',copies:'Contenido repetido'})[shelfSource];
 $('folderLifetime').hidden=!entries.length||shelfSource==='saved'||shelfSource==='copies';
 if($('patterns').open)syncLibrarySource('patterns',shelfSource==='copies'?'saved':shelfSource);
 for(const [id,source] of shelfFilters)$(id).setAttribute('aria-pressed',String(shelfSource===source));
 $('shelfAll').textContent='Ver originales y carpeta · '+(originals.length+entries.length);
 $('shelfAll').hidden=!entries.length||!originals.length||shelfSource==='all';
 $('shelfSaved').textContent='Guardados · '+originals.length;
 $('shelfCopies').hidden=!repeatedOriginals.length&&shelfSource!=='copies';
 $('shelfFolder').textContent='Carpeta ADS · '+entries.length;
 $('shelfFolder').disabled=!entries.length;
 const query=$('shelfSearch').value.trim(),shelfItems=shelfMatches(query,shelfSource);
 showCleanup($('shelfCleanup'),shelfItems,shelfSource==='saved');
 const count=shelfItems.length;
 shelfOffset=Math.min(shelfOffset,Math.max(0,Math.floor((count-1)/shelfLimit)*shelfLimit));
 const end=Math.min(shelfOffset+shelfLimit,count);
 $('shelfCount').textContent=count===1?'1 molde':count+' moldes';
 $('shelfNav').hidden=count<=shelfLimit;
 $('shelfPrev').disabled=!shelfOffset;
 $('shelfNext').disabled=end===count;
 $('shelfPage').textContent=count?(shelfOffset+1)+'–'+end+' de '+count:'';
 $('patterns').classList.toggle('noLibrary',!originals.length&&!entries.length);
 list.replaceChildren();list.scrollTop=0;
 if(!count)list.textContent=query?'Sin coincidencias. Probá otro nombre, carpeta o talle.':
  shelfSource==='copies'?'Sin guardados de contenido idéntico. Se compara el archivo completo.':
  shelfSource==='saved'?'Todavía no guardaste originales en este navegador. Abrí un molde y elegí Guardar original.':
  shelfSource==='folder'?'Vinculá una carpeta para ver tus moldes ADS.':
  !$('saveOriginal').hidden?'Todavía no hay moldes en la biblioteca. Podés guardar la base actual o vincular una carpeta ADS.':
  'Vinculá una carpeta de ADS o abrí un molde para guardar el original.';
 const queue=[];
 for(let i=shelfOffset;i<end;i++)list.append(shelfCard(shelfItems,i,queue));
 drawShelfPage(queue,$('patterns'))
}
for(const [id,source] of shelfFilters){
 $(id).onclick=()=>{
  shelfSource=source;shelfOffset=0;showShelf()
 }
}
$('shelfSearch').value='';
$('shelfSearch').oninput=()=>{shelfOffset=0;showShelf()};
$('shelfPrev').onclick=()=>{shelfOffset=Math.max(0,shelfOffset-shelfLimit);showShelf()};
$('shelfNext').onclick=()=>{shelfOffset+=shelfLimit;showShelf()};
$('pinPattern').onclick=()=>{
 const item=activeOriginal();
 if(item?.main)markPrimary('');
 else rememberPattern(pattern,true)
};
$('saveOriginal').onclick=()=>{
 if(!pattern||pattern.fromFolder||activeOriginal())return;
 shelfSource='saved';shelfOffset=0;$('shelfSearch').value='';
 const opened=pattern;
 rememberPattern(opened).then(()=>{
  if(pattern!==opened||!activeOriginal())return;
  $('originalResult').textContent=(sessionOnly?'Base disponible sólo en esta sesión.':'Base guardada en este navegador.')+
   ' Sin foto ni retoques. La edición se guarda aparte.'
 })
};
$('mainShortcut').onclick=$('homeMain').onclick=()=>openOriginal(originals.find(item=>item.main));
function openOriginalLibrary(source){
 $('originalResult').textContent='';
 if(shelfSource!==source){shelfSource=source;shelfOffset=0;$('shelfSearch').value=''}
 showShelf();
 openLibraryPanel('patterns',source);
 shelf()
}
$('myPatterns').onclick=()=>openOriginalLibrary(shelfSource==='saved'?'all':shelfSource);
$('closePatterns').onclick=()=>$('patterns').close();
$('fromPatterns').onclick=()=>$('load').click();
$('browseCad').onclick=()=>{$('patterns').close();$('cadOpen').onclick()};
$('askFile').onclick=()=>$('load').click();
$('photoStart').onclick=()=>$('file').click();
$('homeButton').onclick=()=>{
 if(!drag&&safeSwitch()){
  requestId++;clear();displayPhoto('');homeScreen(true);shelf()
 }
};
function homeScreen(home){
 if(home&&deskB)setDeskB(false);
 $('welcome').hidden=!home;
 $('editor').hidden=home;
 $('actions').hidden=home;
 $('homeButton').disabled=home;
 $('load').tabIndex=-1;
 $('library').hidden=true;
 $('homeError').textContent='';
}
// Mismo orden y etiquetas en la mesa, el buscador y la consulta de catálogo.
function garmentControls({tee,garment,linked}){
 const controls=tee?Object.fromEntries(fields.slice(0,6).map((key,i)=>[key,labels[i]])):garment?.controls||{};
 const rule=linked?.rule;
 if(!rule)return controls;
 if(rule.key==='waistLinked'&&Object.hasOwn(controls,'waist')){
  return Object.fromEntries(Object.entries(controls).map(([key,label])=>key==='waist'?[rule.key,rule.label]:[key,label]))
 }
 return {...controls,[rule.key]:rule.label}
}
// Mantener el mismo mapa en la mesa y en el buscador, incluso al cambiar de grupo.
function pieceControls(sel){
 if(sel.localPocket||sel.kitId)return {};
 const id=pattern.shape.groups.get(sel.group).id;
 return {['w'+id]:'Ancho de pieza',['h'+id]:'Alto de pieza'}
}
function syncTuning(sel){
 const {tee,groups,garment,linked}=pattern.shape,group=groups.get(sel.group);
 const whole=garment&&!pattern.pieceMode;
 const grid=$('controls'),scope=tee?'body':whole?'garment':group?.id??'pocket';
 $('shapeScope').hidden=!garment;
 $('shapeScope').textContent=whole?'Ajustar pieza':'Ajustar prenda';
 // Conservar el mismo input durante el arrastre y al usar las flechas.
 if(pattern.panel?.scope!==scope){
  activeTune=null;grid.replaceChildren();
  grid.classList.toggle('pieceSize',!tee&&!whole);
  const choices=tee||whole?garmentControls(pattern.shape):pieceControls(sel);
  const keys=Object.keys(choices);
  grid.style.setProperty('--columns',String(keys.length));
  const rows=keys.map((key,i)=>{
   const row=document.createElement('div');
   const label=choices[key];
   row.innerHTML='<label for="tune'+i+'">'+label+'<b></b></label><input id="tune'+i+'" type="range" min="-10" max="10" step="1">';
   const input=row.querySelector('input'),value=row.querySelector('b');
   input.dataset.adjustment=key;
   const control=attachTune(row,input,key,label,0);
   let moving=false;
   input.oninput=(_,byStep=false)=>{
    const raw=Number(input.value),n=byStep?raw:Math.round(raw);
    const previous=params.tuning[key]||(key==='waistLinked'?params.tuning.waist:0)||0;
    if(drag||!Number.isFinite(n)||Math.abs(n)>10||n===previous)return;
    activeTune=control;
    if(!moving){remember(lastSnap());moving=true}
    if(key==='waistLinked')delete params.tuning.waist;
    if(n)params.tuning[key]=n;else delete params.tuning[key];
    if(mode==='base')mode='new';
    mark=[];walkStart=null;draw()
   };
   input.onchange=input.onblur=()=>{if(moving){moving=false;compareProject();showSaveState()}};
   grid.append(row);
   return {key,input,value,control}
  });
  pattern.panel={scope,rows}
 }
 $('shapeHint').textContent=pattern.ads?sel.label+' · Copia experimental de ADS':tee?'Remera completa · Revisá sisas, manga y cuello':whole?garment.name+' · Revisá las uniones':pieceLabel(sel)+' · Todas las capas del bloque';
 if(!pattern.panel.rows.length)$('shapeHint').textContent='Usá Ancho y Alto en Ajustar pieza.';
 if(whole&&garment.shirt&&mm&&scene[0].label.startsWith('Delantero')){
  const front=box(points(scene[0].nodes));
  const size=n=>(n*displayFactor()).toLocaleString('es-AR',{maximumFractionDigits:2});
  $('shapeHint').textContent='Delantero · Máximos '+size(front.w)+' × '+size(front.h)+' '+unit()+' · Revisá las uniones'
 }
 $('reset').title=tee||whole?'Restaurar solo los ajustes de la prenda':'Restaurar el ancho y alto de esta pieza';
 if(linked&&(tee||whole))$('shapeHint').textContent+=' · '+linked.rule.label+' acompaña la unión de la base';
 $('reset').disabled=!pattern.panel.rows.some(({key})=>params.tuning[key]||key==='waistLinked'&&params.tuning.waist);
 for(const {key,input,value} of pattern.panel.rows){
  const n=params.tuning[key]||(key==='waistLinked'?params.tuning.waist:0)||0;
  const physical=adjustmentMeasure(key);
  const val=physical?+physical.current.toFixed(2):n;
  const text=(val>0?'+':'')+val.toLocaleString('es-AR',{maximumFractionDigits:2})+
   (physical?' '+unit():tee&&key!==linked?.rule.key?'':' %');
  input.step=Number.isInteger(n)?'1':'any';
  input.value=String(n);input.setAttribute('aria-valuetext',text);
  value.textContent=text;
  input.style.setProperty('--lo',50+Math.min(n,0)*5+'%');
  input.style.setProperty('--hi',50+Math.max(n,0)*5+'%')
 }
}
$('shapeScope').onclick=()=>{
 if(!pattern?.shape.garment||drag)return;
 pattern.pieceMode=!pattern.pieceMode;
 syncTuning(selectedShape());showTuneInfo()
};
function resetTuning(){
 if(drag||!pattern.panel||$('reset').disabled)return;
 remember(lastSnap());
 for(const {key} of pattern.panel.rows){
  delete params.tuning[key];
  if(key==='waistLinked')delete params.tuning.waist
 }
 mark=[];walkStart=null;if(mode==='base')mode='new';
 draw()
}
function setPatternMode(){
 const imported=!!pattern;
 if(!imported)$('shapeScope').hidden=true;
 $('editor').classList.toggle('fromDxf',imported);
 $('patternTools').hidden=!imported;
 $('patternDetails').hidden=!imported&&!deskB;
 $('modes').children[0].textContent=imported?'Edición':'Propuesta';
 $('modes').children[2].textContent=imported?'Original':'Base';
 $('photoLabel').textContent=currentPhoto?'Cambiar foto':'Agregar foto';
 const available=!!canSketch(),sketch=available&&inspectingSketch;
 const drawing=!!params&&!sketch&&(!currentPhoto||inspectingPiece);
 $('refModes').hidden=!params||!currentPhoto&&!available;
 $('refTitle').hidden=!$('refModes').hidden;
 $('showPhoto').hidden=!currentPhoto;
 $('showSketch').hidden=!available;
 $('showSketch').setAttribute('aria-pressed',String(sketch));
 $('showPhoto').setAttribute('aria-pressed',String(!drawing&&!sketch));
 $('showPiece').setAttribute('aria-pressed',String(drawing));
 $('sketchBox').hidden=!sketch;
 $('photoBox').hidden=drawing||sketch||!currentPhoto;
 $('refActions').hidden=$('photoBox').hidden;
 $('view').hidden=$('photoBox').hidden;
 $('refTitle').textContent=currentPhoto?'Referencia':'Pieza activa';
 if(!currentPhoto)setPhotoFocus(false);
 $('emptyPhoto').hidden=!drawing;
 $('manualReference').hidden=imported||!!currentPhoto||!params||sketch;
 $('removePhoto').hidden=!currentPhoto;
 $('chat').hidden=!currentPhoto;
 fitPanel();
 $('fileNote').textContent=pattern?.ads?'ADS experimental. Revisá piezas y escala. No usar para corte.':imported?'Verificá la escala y las costuras con el modelista. No usar para corte.':'Borrador sin márgenes de costura. No usar para corte.';
}
$('removePhoto').onclick=()=>{
 if(drag||!currentPhoto)return;
 if(!params){requestId++;displayPhoto('');clear();homeScreen(true);return}
 requestId++;remember(lastSnap());resetReading();showExample(-1);displayPhoto('');
 comparison=true;
 if(!pattern)titleUpdate();
 draw()
};
$('backOriginal').onclick=()=>{
 if(!pattern||drag)return;
 remember(lastSnap());ops={};mm=pattern.scale;originalCalibration=false;mode='new';mark=[];idx=0;handle='p';tool='move';
 dxfFit=null;params.tuning={};
 if(params.pieceSet){
  const added=new Set(pattern.parts.filter(p=>p.kitId).map(p=>p.name));
  params.placements=params.placements?.filter(m=>!added.has(m.name)&&!added.has(m.target));
  delete params.pieceSet;pieceKit.sync(pattern)
 }
 if(params.pockets){
  const local=new Set(pattern.parts.filter(p=>p.localPocket).map(p=>p.name));
  params.placements=params.placements?.filter(m=>!local.has(m.target)&&!local.has(m.name));
  delete params.pockets;pocketDesk.sync(pattern)
 }
 resetWalkBook();
 restoreWalks([null,null]);
 draw();fitAll()
};
function checkWorkshopExport(){
 const view=workshop.summary(),all=pattern&&!pattern.ads?workshop.summary(true):view;
 const otherLayers=all.total!==view.total;
 const pending=!!(all.missing||all.invalid&&!fileSession.copySaved);
 $('exportPending').hidden=!pending;
 $('exportOptions').hidden=pending;
 if(!pending)return;
 $('exportWarningTitle').textContent=all.invalid&&!fileSession.copySaved?'No se pudo leer la ficha del taller':'Faltan datos del taller';
 $('exportMissing').textContent=all.missing+' de '+all.total+' piezas pendientes · '+all.edges+' bordes sin margen informado';
 $('exportScope').hidden=!otherLayers;
 $('exportScope').textContent='El DXF incluye todas las capas. El SVG incluye la capa actual, con '+view.missing+' pendientes.'+
  (!view.missing?' Cambiá de capa para revisarlos.':'');
 $('reviewPending').hidden=!view.missing
}
$('reviewPending').onclick=()=>{
 $('exports').close();
 openReview('samplePending')
};
$('continueDraft').onclick=()=>{
 $('exportPending').hidden=true;
 $('exportOptions').hidden=false;
 ($('dxfCm').disabled?$('export'):$('dxfCm')).focus()
};
$('openExports').onclick=()=>{
 const shapes=currentShapes();
 const part=shapes.find(p=>p.name===piece)||shapes[0];
 $('exportResult').textContent='';
 $('exportRows').replaceChildren();
 $('exportList').open=false;
 const factor=dxfScale();
 $('exportList').hidden=!factor||shapes.length<2;
 $('exportTitle').textContent=mode==='base'?'Exportar la edición, con tus cambios':'Exportar copia';
 if(factor&&part){
  const b=box(points(part.nodes));
  const cm=n=>(n*factor/10).toFixed(2).replace('.',',');
  $('exportSize').textContent=pieceLabel(part)+' · '+cm(b.w)+' × '+cm(b.h)+' cm';
  $('exportHint').textContent='Elegí DXF para Audaces (cm). Al importar, usá centímetros y comprobá el ancho y el alto máximos de esta pieza.';
  $('exportCount').textContent='Ver '+shapes.length+' contornos de la vista · ancho × alto en cm';
  for(const shape of shapes){
   const bounds=box(points(shape.nodes)),row=document.createElement('div');
   const label=document.createElement('span'),size=document.createElement('span');
   label.textContent=pieceLabel(shape);
   size.textContent=cm(bounds.w)+' × '+cm(bounds.h);
   row.append(label);row.append(size);$('exportRows').append(row)
  }
 }else{
  $('exportSize').textContent='Falta la escala para exportar DXF';
  $('exportHint').textContent=(estimatedAds()?'Los cm estimados sirven para consulta. ':'')+'Usá Medir entre dos puntos e ingresá la distancia conocida en '+viewUnit+'. Podés guardar SVG sin escala.'
 }
 if(sharedAdsScale())$('exportHint').textContent='DXF con escala del lote · referencia CADZ '+lotScale.version+'. Esta pieza no se calibró por separado. Revisá las medidas al importar. El SVG queda sin escala física.';
 $('exportHelp').textContent=pattern?.ads?'Solo contornos experimentales del ADS. Sin piquetes, líneas internas ni progresión. El DXF aproxima curvas con segmentos. No usar para corte.':pattern?
  'El DXF incluye todas las capas y aproxima las curvas con segmentos. Omite textos y puntos sueltos. El SVG incluye los contornos de la capa elegida. Las indicaciones x2 o x4 no duplican los dibujos.':
  'El DXF aproxima curvas con segmentos. El SVG guarda los contornos. Para retomar el trabajo en Hilván, usá Guardar proyecto.';
 if(pattern?.ads&&factor){
  const sizes=shapes.map(s=>points(s.nodes).length);
  if(sizes.some(n=>n>maxEditPart)||sizes.reduce((s,n)=>s+n,0)>maxEditPoints)
   $('exportHelp').textContent+=' Por la cantidad de puntos, este DXF se abre solo en el visor de Hilván. Guardá la edición JSON para retocarlo.'
 }
 checkWorkshopExport();
 $('exports').showModal()
};
$('closeExports').onclick=()=>$('exports').close();
