// La consulta describe la prenda. Las pistas de los moldes se calculan en memoria.
const pieceRules={
 'Capucha':/CAPUCHA|CAPUZ|HOOD\b/,'Bolsillo':/BOLSILLO|BOLS\b|POCKET|CANGURO/,
 'Bolsillo canguro':/\bCANGURO\b/,
 'Puño':/PUNO|CUFF/,'Canesú':/CANESU|YOKE/,'Raglán':/RAGLAN|RANGLAN/,
 'Cierre':/CIERRE|CREMALLERA|ZIPPER/,'Cartera':/CARTERA|BOTONERA|TAPETA/,
 'Cuello camisero':/PIE (DE )?CUELLO|CUELLO CAMISERO/,'Cuello bajo':/CUELLO (BAJO|CORTO)\b/,'Cuello alto':/CUELLO (ALTO|POLERA|CISNE|MAO)/,
 'Cuello redondo':/CUELLO REDONDO|ESCOTE REDONDO/,'Escote en V':/ESCOTE (EN )?V\b|CUELLO (EN )?V\b/,
 'Solapa':/SOLAPA/,'Breteles':/BRETEL|TIRANTE/,'Cinturón':/\b(CINTO|CINTURON)\b/,
 'Banda de cintura':/CINTURA\b|PRETINA|FAJA/,'Pasacintos':/PASACINTO|PRESILLA CINTURA|TRABILLA/,
 'Panel lateral':/COSTADILLO|PANEL LATERAL|COSTADO|RECORTE LATERAL/,
 'Recorte':/RECORTE|FRANJA|PANEL\b/,'Puño de tobillo':/TOBILLO|PUNO (DE )?(PIERNA|BOTAMANGA)/,
 'Calza interior':/CALZA (INTER|DELANT|TRASER)/,'Volado':/VOLADO|VOLANTE/,
 'Tiras':/TIRA|TIRANTE/,'Manijas':/MANIJA|ASA\b/,'Fuelle':/FUELLE/,'Base reforzada':/REFUERZO (DE )?BASE/,
 'Gajos':/GAJO/,'Visera':/VISERA/,'Banda':/BANDA|DOBLADILLO/
};
const shapeLabels=['Hombro caído','Manga amplia','Cuerpo amplio','Frente cerrado','Pierna amplia','Pierna angosta','Ruedo con vuelo'];
function traitNames(family){
 if(!family)return [...Object.keys(pieceRules),...shapeLabels,'Jogger'];
 if(family==='BOLSOS')return ['Manijas','Fuelle','Bolsillo','Cierre','Base reforzada','Recorte'];
 if(family==='GORROS')return ['Gajos','Visera','Banda','Recorte'];
 if(family==='DELANTALES')return ['Bolsillo','Tiras','Cinturón','Breteles','Recorte'];
 const shared=['Bolsillo','Cierre','Canesú','Panel lateral','Recorte','Banda de cintura','Cinturón'];
 if(lotLower(family))return [...shared,'Pasacintos','Puño de tobillo','Calza interior','Pierna amplia','Pierna angosta',...(family==='PANTALONES'?['Jogger']:[])];
 if(family==='POLLERAS')return [...shared,'Pasacintos','Volado','Ruedo con vuelo'];
 const upper=[...shared,'Capucha','Cartera','Solapa','Cuello redondo','Cuello camisero','Cuello alto','Cuello bajo','Escote en V',
  'Frente cerrado','Breteles','Cuerpo amplio','Ruedo con vuelo','Volado'];
 return lotUpper(family)?[...upper,'Bolsillo canguro','Raglán','Puño','Hombro caído','Manga amplia']:upper
}
function pieceTraits(family,pieces){
 const traits=Object.entries(pieceRules).filter(([,re])=>pieces.some(p=>re.test(p.label))).map(([tag])=>tag);
 if(lotLower(family)&&traits.includes('Puño')&&!traits.includes('Puño de tobillo'))traits.push('Puño de tobillo');
 return traits
}
// Comparar anchos normalizados en el eje de cada pieza, sin deducir centímetros.
// Orientar el cuerpo por el extremo más ancho y recto. Ante dudas, omitir el rasgo.
function shapeTraits(family,pieces,parts,front,split,ratio,tags){
 const inferred=[],has=t=>tags.includes(t);
 if(front.role!=='front'||pieces.filter(p=>p.role==='front').length!==1)return inferred;
 const torso=lotUpper(family)||family==='CHALECOS';
 const open=split||['Cierre','Cartera','Solapa'].some(has);
 const whole=!split&&!has('Panel lateral')&&!/DOBLEZ|MITAD/.test(front.label);
 if(torso&&!open&&whole&&ratio>.5)inferred.push('Frente cerrado');
 if(torso&&!open&&!['Capucha','Cuello camisero','Cuello alto','Cuello bajo','Escote en V','Cuello redondo'].some(has)&&
    pieces.some(p=>/^(TIRA (DE )?(CUELLO|ESCOTE)|CUELLO\b)/.test(p.label)&&
    Math.max(p.width,p.length)>4*Math.min(p.width,p.length)))inferred.push('Cuello redondo');
 if(torso&&whole&&ratio>=.9&&ratio<1.4)inferred.push('Cuerpo amplio');
 const arms=pieces.filter(p=>p.role==='arm');
 if(torso&&arms.length===1&&arms[0].width/front.length>=.7&&arms[0].width/front.length<1.1)inferred.push('Manga amplia');
 if(!whole||(!torso&&!lotLower(family)&&family!=='POLLERAS'))return inferred;
 const m=contourMeasures(parts[front.i],front.i),p=m&&contourProfile(m);
 if(!p)return inferred;
 const spans=(front.vertical?p.y:p.x).map(([a,b])=>b-a);
 if(spans.some(n=>n<=0))return inferred;
 if(lotLower(family)){
  // La boca de pierna solo se estima con tiro identificable y sin paneles.
  if(!/^(DELANTER|FRENTE)/.test(front.label)||ratio>1.3)return inferred;
  const width=Math.min(spans[0],spans[15]);
  if(width<.54)inferred.push('Pierna angosta');
  else if(width>.78)inferred.push('Pierna amplia');
  return inferred
 }
 if(spans[0]>spans[15])spans.reverse();
 if(spans[15]<.78||Math.abs(spans[14]-spans[15])>.06)return inferred;
 if(torso&&arms.length===1&&!has('Raglán')&&spans[0]<.8&&spans[1]*ratio>=.8&&spans[2]*ratio>=.78)
  inferred.push('Hombro caído');
 if((family==='POLLERAS'||torso)&&spans[15]>1.22*spans[8]&&spans[12]>spans[8])inferred.push('Ruedo con vuelo');
 return inferred
}
// Las lecturas anteriores describían varios rasgos únicamente en texto libre.
// Aceptar frases afirmativas breves. Nunca convertir una omisión en una ausencia.
function reviewTraits(family){
 if(['GORROS','BOLSOS'].includes(family))return [];
 return ['Bolsillo lateral','Bolsillo aplicado','Botones','Pinza','Pliegue','Abertura','Dobladillo',
  'Asimetría','Costura visible',...(lotUpper(family)?['Manga montada','Manga tres cuartos','Cuello polo']:[])]
}
function visibleEvidence(family,obj,allowed=traitNames(family)){
 const explicit=Array.isArray(obj.detalles)?obj.detalles.filter(t=>typeof t==='string').map(t=>lotPlain(t.trim())):[];
 const traits=allowed.filter(t=>explicit.includes(lotPlain(t))).map(name=>({name,origin:'lectura estructurada'}));
 const aliases={'Capucha':/\b(CAPUCHA|HOODIE)\b/,'Raglán':/\bRAGLAN\b/,'Puño':/\bPUNOS?\b/,
  'Bolsillo canguro':/\b(?:BOLSILLO (?:TIPO )?|BUZO )CANGURO\b/,'Jogger':/\bJOGGERS?\b/,
  'Puño de tobillo':/\bPUNOS? (?:DE |EN (?:LOS )?)?(?:TOBILLOS?|BOTAMANGAS?)\b/,
  'Calza interior':/\bCALZA (?:INTERIOR|INTERNA)\b/,
  'Cuello bajo':/\bCUELLO (BAJO|CORTO)\b/,'Cuello alto':/\bCUELLO (ALTO|POLERA|CISNE)\b/,'Cuello camisero':/\bCUELLO CAMISERO\b/,
  'Escote en V':/\b(CUELLO|ESCOTE) (EN )?V\b/,'Cierre':/\b(CIERRE|CREMALLERA)\s+(FRONTAL|DELANTER[OA]|CENTRAL)\b/,
  'Cuello redondo':/\b(CUELLO|ESCOTE) REDONDO\b/,'Hombro caído':/\bHOMBROS? CAIDOS?\b/,
  'Manga amplia':/\bMANGAS? (AMPLIAS?|VOLUMINOSAS?|CON VOLUMEN)\b/,'Cuerpo amplio':/\b(CUERPO|TORSO) (ANCHO|AMPLIO|HOLGADO)\b/,
  'Banda de cintura':/\b(BANDA|PUNO) (DE |EN LA )?CINTURA\b/,
  // En «cierre delantero entero», entero califica al cierre. Conservar
  // cualquier otra mención explícita a un frente cerrado en la misma frase.
  'Frente cerrado':/(?<!\b(?:CIERRE|CREMALLERA)\s+)\b(FRENTE|DELANTERO) (LISO|CERRADO|ENTERO)\b/,
  'Pierna amplia':/\bPIERNAS? (ANCHAS?|AMPLIAS?)\b/,'Pierna angosta':/\bPIERNAS? (ANGOSTAS?|AJUSTADAS?)\b/,
  'Panel lateral':/\b(PANELES? LATERALES?|PANEL LATERAL|COSTADILLOS?)\b/,'Ruedo con vuelo':/\bRUEDO CON VUELO\b/};
 for(const tag of reviewTraits(family)){
  const words=lotPlain(tag).split(' ').map(word=>word==='LATERAL'?'LATERAL(?:ES)?':word+'S?');
  aliases[tag]=new RegExp('\\b'+words.join(' ')+'\\b')
 }
 for(const phrase of lotPlain([obj.prenda,obj.rasgos].join(',')).split(/[,.;\n]/)){
  if(/\b(NO|SIN|OCULT[OA]S?|POSIBLES?|PROBABLES?|DUDOS[OA]S?|INCIERT[OA]S?|PARECE|QUIZAS|PODRIA|O|CONFIRMAR)\b|\?/.test(phrase))continue;
  for(const [tag,re] of Object.entries(aliases))
   if(allowed.includes(tag)&&!traits.some(t=>t.name===tag)&&re.test(phrase))traits.push({name:tag,origin:'descripción'})
 }
 return traits.filter(t=>t.name!=='Bolsillo'||!traits.some(other=>other.name==='Bolsillo canguro'))
}
const visibleTraits=(family,obj)=>visibleEvidence(family,obj).map(t=>t.name);
const distinctiveTraits=['Capucha','Raglán','Bolsillo canguro','Jogger'];
const missingConstruction=(profile,query)=>distinctiveTraits.some(tag=>query.tags?.includes(tag)&&!profile.tags?.includes(tag))||
 (query.visual&&query.family==='CAMPERAS'&&query.tags?.includes('Cuello bajo')&&!profile.tags?.includes('Cuello bajo'))||
 // Un canguro cerrado puede compartir capucha, puños y banda con un buzo
 // abierto. Evitar sugerirlo o ajustarlo si la lectura indica cierre.
 (query.visual&&['BUZOS','CAMPERAS'].includes(query.family)&&query.tags?.includes('Cierre')&&!profile.tags?.includes('Cierre'));
const incompatibleTraits=[
 ['Cuello redondo','Cuello alto','Cuello bajo','Cuello camisero','Escote en V'],
 ['Pierna amplia','Pierna angosta'],['Frente cerrado','Cartera'],['Frente cerrado','Cierre'],['Frente cerrado','Solapa']
];
function compareTraits(e,q){
 const seen=q.tags||[],known=e.tags||[],estimated=e.inferred||[];
 const hits=[],near=[],missing=[],conflicts=[];
 for(const tag of seen){
  if(known.includes(tag))hits.push(tag);
  else if(estimated.includes(tag))near.push(tag);
  else missing.push(tag)
 }
 for(const group of incompatibleTraits){
  for(const t of group)if(known.includes(t)&&group.some(other=>t!==other&&seen.includes(other))&&!conflicts.includes(t))conflicts.push(t)
 }
 // Un cuello visible no demuestra que la espalda esté libre. Una capucha
 // queda para revisión en vez de ganar por el ancho del delantero.
 if((seen.includes('Cuello redondo')||seen.includes('Cuello bajo'))&&!seen.includes('Capucha')&&known.includes('Capucha'))conflicts.push('Capucha');
 return {hits,near,missing,conflicts}
}
function traitSummary(e,q){
 if(!q?.tags?.length)return '';
 const {hits,near,missing,conflicts}=compareTraits(e,q);
 return [['Coinciden',hits],['Por forma',near],['Sin confirmar',missing],['Revisar en el molde',conflicts]]
  .filter(([,items])=>items.length).map(([title,items])=>title+' · '+items.join(', ')).join('\n')
}
