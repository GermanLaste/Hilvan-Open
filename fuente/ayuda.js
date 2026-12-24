// Guía local. Los textos y dibujos son fijos, sin fotos ni datos de la edición.
(()=>{
 const shirt='M-20 -46Q0 -24 20 -46L43 -36 61 -8 40 3 32 -10 34 45H-34L-32 -10 -40 3 -61 -8 -43 -36Z';
 const shorts='M-40 -34H40L50 34 7 36 0 4 -7 36 -50 34Z';
 const shape=(path,x,y=78,scale=1)=>`<path d="${path}" transform="translate(${x} ${y}) scale(${scale})" fill="var(--piece)" stroke="var(--edge)"/>`;
 const arrow='<path d="M224 78h48m-10-10 10 10-10 10" stroke="var(--mark)"/>';
 const node=(x,y)=>`<rect x="${x-5}" y="${y-5}" width="10" height="10" rx="1" fill="var(--ink)" stroke="var(--selection)"/>`;
 const label=(x,y,text)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="var(--ink)" stroke="none" font-size="16" font-weight="600">${text}</text>`;
 const card=(x,text)=>`<rect x="${x-56}" y="44" width="112" height="68" rx="10" fill="var(--piece)" stroke="var(--edge)"/>`+label(x,84,text);
 const pages=[
  ['La mesa','Conocé tu mesa de trabajo','El molde a la izquierda y la referencia a la derecha',
   '<rect x="34" y="15" width="432" height="128" rx="8" stroke="var(--measure)"/><path d="M34 42H466M308 42V143" stroke="var(--measure)"/>'+
   label(170,35,'Molde')+label(386,35,'Foto o pieza')+shape(shirt,126,93,.85)+shape(shorts,233,93,.7)+
   '<rect x="344" y="57" width="86" height="70" rx="5" stroke="var(--proposal)"/><path d="m345 112 26-25 17 14 15-25 26 33"/><circle cx="366" cy="73" r="6" fill="var(--proposal)"/>',
   ['En Inicio, elegí <b>Base</b>, <b>Foto</b> o <b>Archivo</b>. En <b>Biblioteca</b> encontrás las bases incluidas y tus moldes.',
    'Elegí una pieza a la izquierda. Ajustá la forma a la derecha. Para ver más controles, activá <b>Avanzado</b>.',
    'Acercá el dibujo con la rueda. <b>Todas</b> vuelve a encuadrar el molde. Usá <b>Foto</b> para comparar con la referencia.'],
   'Buscá herramientas con Ctrl + K. Elegí con las flechas y Enter. D activa Medir y U abre Uniones.'],
  ['Manga y puño','Ajustá dos piezas a la vez','La boca de manga pasa de 220 a 231 mm y el puño de 196 a 205,8 mm',
   '<path d="M92 16h38q8 28 44 42l-34 65H82L48 58Q82 42 92 16Z" fill="var(--ok-bg)" stroke="var(--proposal)"/>'+
   '<path d="M80 123h62M300 55h146v41H300Z" stroke="var(--mark)" stroke-width="4"/>'+
   arrow+label(110,148,'220 → 231 mm')+label(373,125,'196 → 205,8 mm'),
   ['En <b>Prácticas y ejemplos</b>, elegí Campera e iniciá el tutorial. Con el molde abierto, usá <b>Revisar → Ajustar bordes que se cosen juntos</b>.',
    'En <b>Boca de manga y puño</b>, probá <b>+5 %</b>. Revisá en la tabla qué cambia. El puño mantiene la proporción de la base.',
    'Tocá <b>Aplicar a la copia</b>. Compará con <b>Original</b> y usá <b>Guardar</b> para conservar el proyecto.'],
   'Para volver atrás, usá Ctrl + Z. Al cambiar el porcentaje, esperá la nueva comparación antes de aplicar.'],
  ['Agregar foto','Usá una captura o una imagen','Una captura se pega en la mesa con Ctrl + V',
   '<rect x="66" y="18" width="118" height="120" rx="8" stroke-dasharray="6 6"/>'+shape(shirt,125,78,.8)+arrow+card(376,'Ctrl + V'),
   ['En Windows, presioná <kbd>Win + Mayús + S</kbd> y recortá la prenda en pantalla.',
    'En Inicio, elegí <b>Foto</b>, arrastrá la imagen o pegala con <kbd>Ctrl + V</kbd> fuera de un campo de texto. Se admite PNG, JPG o WebP de hasta 8 MB.',
    'Con <b>Elegir un molde</b> podés buscar una base parecida. Para calcar, elegí <b>Dibujar una pieza</b> y marcá el borde.'],
   'En <b>Marcar</b> podés detectar un contorno sobre fondo uniforme. Con Ctrl + K buscá <b>Superponer pieza</b> o <b>Calcar prenda</b>. En <b>Probar el calco</b>, los 480 mm son solo del ejemplo.'],
  ['Interpretar foto','Elegí qué prenda querés copiar','En una foto con dos prendas se selecciona la bermuda',
   shape(shirt,124,43,.69)+shape(shorts,124,108,.7)+'<rect x="76" y="76" width="96" height="65" rx="7" stroke="var(--proposal)" stroke-dasharray="6 4"/>'+arrow+shape(shorts,376,63)+label(376,128,'Bermuda'),
   ['Para una campera, abrí <b>Otras herramientas</b>. Delimitá la prenda a mano o usá SAM 2. Revisá el borde antes de aceptarlo.',
    'Para buscar una base con ayuda, elegí <b>Identificar con IA</b>. Con la extensión, prepará el mensaje, revisalo y envialo. Volvé a <b>Traer respuesta de ChatGPT</b>.',
    'También podés copiar la consigna al chat con una foto autorizada y pegar la respuesta en Hilván. Las bases se comparan en tu equipo.'],
   'Una foto sin escala sirve para comparar formas. Las medidas reales y las partes ocultas quedan por comprobar.'],
  ['Ajustes de forma','Ajustá la prenda o una sola pieza','La cintura queda fija mientras cambia el largo de la bermuda',
   shape(shorts,125,72,1.15)+arrow+shape('M-46 -39H46L58 60 8 62 0 5 -8 62 -58 60Z',375,72)+
   '<path d="M320 111l47 2m16 0 47-2" stroke-dasharray="5 5"/><path d="M452 33v101m-5-101h10m-10 101h10" stroke="var(--proposal)"/>',
   ['Abrí una bermuda. En <b>Forma</b>, usá − o + para ajustar el tiro, la cintura, el largo, el ancho de pierna o la pretina. Con escala, tocá el valor para escribir la diferencia. Doble clic en la barra restaura ese ajuste.',
    'Para retocar solo un bloque, elegí <b>Ajustar pieza</b>. Volvé a <b>Ajustar prenda</b> para trabajar con el conjunto.',
    'En los moldes DXF, <b>Restaurar</b> lleva a cero las barras visibles y conserva los retoques de puntos. Usá <kbd>Ctrl + Z</kbd> para deshacer el último cambio.'],
   'En <b>Medidas por pieza</b> compará el ancho y el alto máximos de la edición con el original. Revisá las costuras después de ajustar.'],
  ['Puntos y curvas','Retocá un borde','Los cuadrados mueven extremos y el círculo naranja controla la curva',
   '<path d="M65 105Q250 -45 435 105" stroke="var(--proposal)" stroke-width="4"/><path d="M65 105 157 30" stroke="var(--mark)" stroke-dasharray="5 5"/><circle cx="157" cy="30" r="7" fill="var(--mark)"/>'+
   node(65,105)+node(435,105)+label(105,134,'Punto')+label(210,28,'Tirador'),
   ['Usá <b>Mover</b> para arrastrar una pieza completa. En <b>Puntos</b>, hacé clic dentro de una pieza y presioná <kbd>F</kbd> para acercarla. Volvé con <b>Todas</b>.',
    'Arrastrá un cuadrado para mover un vértice o un círculo para ajustar una curva. Elegí el ancla por número y usá Entrada o Salida. Afiná con las flechas o con X e Y. La Y crece hacia abajo.',
    'Con <b>Insertar</b>, tocá el borde para sumar un punto. En Puntos, elegí el inicio del tramo para ver su recorrido o convertirlo en recta o curva.'],
   'Imán alinea a la cuadrícula. Espejo mueve también el punto o tirador simétrico si encuentra un par exacto en la misma pieza.'],
  ['Uniones','Compará dos costuras','Dos extremos en cada borde delimitan los recorridos A y B',
   '<path d="M47 103Q126 4 205 103M295 103Q374 19 453 103" stroke="var(--proposal)" stroke-width="4"/><path d="M47 103H205M295 103H453" stroke-dasharray="5 6"/>'+
   node(47,103)+node(205,103)+node(295,103)+node(453,103)+label(126,35,'A')+label(374,35,'B'),
   ['En un DXF o en el catálogo, abrí <b>Uniones</b> con <kbd>U</kbd>. Marcá dos extremos del borde A y después dos del B.',
    'También podés elegir la pieza e ingresar los números de los puntos. En las bases por foto, seleccioná una unión de la lista.',
    'Revisá el trazo resaltado. Hilván elige el camino más corto. Usá <b>Otro lado</b> para tomar el borde complementario.'],
   'Recorrido sigue la curva. Recta une los extremos. Comprobá la capa elegida, los márgenes, el embebido y las tolerancias por separado.'],
  ['Bases y DXF','Adaptá una copia de tu remera','El contorno punteado permite comparar la base y la propuesta',
   shape(shirt,125)+arrow+shape(shirt,375,78,1.28)+'<path d="'+shirt+'" transform="translate(375 78)" stroke="var(--mark)" stroke-dasharray="5 5"/>',
   ['Abrí remeras DXF del mismo talle, con unidades declaradas y piezas identificadas. Para comparar varias, usá <b>Biblioteca → Guardados → Guardar original</b> en cada una.',
    'Agregá una foto y usá <b>Identificar con IA</b>. Dejá que Hilván elija entre los DXF compatibles o fijá uno por nombre. Revisá la sugerencia antes de tocar <b>Adaptar copia DXF</b>.',
    'Usá <b>Superponer</b> para comparar con el original punteado. Verificá las capas y los márgenes. <b>Restaurar original</b> revierte los retoques y se puede deshacer.'],
   'Si usás un lote de Bases de remera, cargalo antes de interpretar la foto. Revisá la base y elegí Aplicar propuesta. Hilvan-Nube.exe permite automatizar la lectura.'],
  ['Visor ADS','Editar una copia de un ADS','Los ADS compatibles se abren directamente en Hilván',
   card(125,'ADS')+arrow+card(375,'Copia'),
   ['Usá <b>Archivo → Abrir molde o edición</b>. Para ver un lote, entrá en <b>Biblioteca → Carpeta ADS</b>. En el visor podés filtrar por <b>Solo ADS editables</b>.',
    'Compará la miniatura con los contornos. Si coinciden, tocá <b>Editar copia del ADS</b>. Si solo hay una imagen o una cabecera, podés asociar un DXF.',
    'Si ves <b>cm estimados</b>, usá <b>Medir</b> en un original sin retoques e ingresá la distancia real en cm. Comprobá otra medida. <b>Escala del lote</b> permite compartir la unidad para exportar DXF de referencia o quitarla. Cada calibración individual tiene prioridad.'],
   'Lectura experimental sin progresión, piquetes ni líneas internas. Comprobá el talle y la escala con una medida conocida. No usar para corte.'],
  ['Modificar con IA','Pedí un cambio en una pieza','La ficha lleva la geometría y el pedido al asistente',
   card(125,'Ficha')+arrow+shape(shirt,375,78,.95)+'<path d="M342 121h66" stroke="var(--proposal)" stroke-width="4"/>',
   ['Seleccioná una pieza en Edición o Propuesta. Abrí <b>Modificar con IA</b> y escribí un pedido concreto, por ejemplo «Alargá el ruedo 20 mm».',
    'La ficha incluye el contorno de esa pieza y tu pedido. Revisala antes de copiarla o preparar un borrador sin enviar.',
    'Pegá los cambios en mm en <b>Respuesta</b>. Revisá la <b>Vista previa</b> y los recorridos antes de aplicar a la copia.'],
   'Compartí solo datos autorizados. Para volver a abrir la edición completa, usá Guardar proyecto.'],
  ['Medidas por pieza','Compará original y edición','La misma distancia en cm y mm',
   card(125,'10 cm')+label(250,85,'=')+card(375,'100 mm'),
   ['Elegí cm o mm en la barra superior. Cambia la unidad visible y se conserva la escala.',
    'Cada fila compara el ancho y alto máximos. Tocá una pieza para verla en la mesa.',
    'Si falta calibrar, usá Medir sobre una distancia conocida del molde.'],
   'Las medidas estimadas del ADS requieren comprobación.'],
  ['Guardar y exportar','Comprobá la escala antes de exportar','Una distancia de 100 milímetros equivale a 10 centímetros',
   card(125,'100 mm')+label(250,85,'=')+card(375,'10 cm'),
   ['<b>Guardar</b> (Ctrl + S) conserva el proyecto con su ficha de taller. Archivo indica si incluye la foto. <b>Biblioteca → Guardados</b> conserva el original.',
    'Si el navegador descarga el proyecto, buscalo en Descargas antes de tocar <b>Ya lo verifiqué</b>. Para reabrirlo usá <b>Archivo → Abrir molde o edición</b>.',
    'En <b>Exportar</b>, revisá los datos pendientes. Elegí <b>DXF para Audaces (cm)</b>, DXF (mm) o SVG. Al importar, comprobá la unidad y las medidas.'],
   'Si falta escala, usá Medir con una distancia conocida. El DXF aproxima las curvas con segmentos. Si las medidas no coinciden, frená y revisalas con el modelista.']
 ];
 const search=$('guideSearch'),list=$('guideTopics'),page=$('guidePage');
 const simplify=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 let active=0;
 function show(i){
  active=i;
  const visible=Array.from(list.children),index=visible.findIndex(b=>b.topic===i);
  $('guideIndex').textContent=index<0?'Sin temas':(index+1)+' de '+visible.length;
  for(const [id,to] of [['guidePrev',index-1],['guideNext',index+1]]){
   const button=$(id),target=visible[to];
   button.disabled=!target;
   button.onclick=()=>{if(target){show(target.topic);page.focus();page.scrollIntoView?.({block:'nearest'})}}
  }
  for(const button of list.children)button.setAttribute('aria-current',String(button.topic===i));
  if(i<0){
   page.scrollTop=0;
   page.innerHTML='<h2>Sin resultados</h2><p>Probá con foto, cintura o DXF. Borrá la búsqueda para ver todos los temas.</p>';
   return
  }
  const [topic,title,alt,drawing,steps,note]=pages[i];
  page.innerHTML=`<div class="guideTag">${topic}</div><h2>${title}</h2>
   <svg viewBox="0 0 500 156" role="img" aria-label="${alt}" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${drawing}</svg>
   <ol>${steps.map(step=>'<li>'+step+'</li>').join('')}</ol><p>${note}</p>`;
  page.scrollTop=0
 }
 function filter(){
  const terms=simplify(search.value.trim()).split(/\s+/);
  list.replaceChildren();
  pages.forEach(([topic,title,alt,,steps,note],i)=>{
   const content=simplify([topic,title,alt,...steps,note].join(' ').replace(/<[^>]+>/g,''));
   if(!terms.every(term=>content.includes(term)))return;
   const b=document.createElement('button');
   b.topic=i;b.textContent=topic;b.onclick=()=>{show(i);page.scrollIntoView?.({block:'nearest'})};list.append(b)
  });
  show(list.children[0]?.topic??-1)
 }
 search.oninput=filter;
 search.onkeydown=e=>{
  if(e.key==='Escape'&&!e.isComposing){e.preventDefault();$('tips').close()}
 };
 $('fileHelp').onclick=()=>{
  $('deskMore').open=false;
  $('deskMore').querySelector('summary').focus();
  search.value='';filter();show(pages.findIndex(p=>p[0]==='Guardar y exportar'));
  $('tips').showModal();page.focus()
 };
 $('guideClose').onclick=()=>$('tips').close();
 for(const [id,topic] of [['homeGuide','La mesa'],['photoHelp','Interpretar foto'],['seamGuide','Manga y puño'],['measureHelp','Medidas por pieza']]){
  $(id).onclick=()=>{
   search.value='';filter();show(pages.findIndex(p=>p[0]===topic));
   $('tips').showModal();page.focus()
  }
 }
 $('guide').onclick=()=>{
  const last=active;
  search.value='';filter();if(last>0)show(last);
  $('tips').showModal()
 }
})();

// Práctica voluntaria sobre una copia del catálogo. El estado del tutorial
// pertenece a la sesión y nunca forma parte del JSON.
const jacketLesson=(()=>{
 const lessons={
  jacket:{name:trackName,pair:'Boca de manga y puño',parts:'la manga y el puño',hint:'Buscá la manga raglán y el rectángulo del puño.',action:'Ajustar manga y puño'},
  shirt:{name:'Camisa de vestir',pair:'Escote, pie y cuello',parts:'el escote y el pie de cuello',hint:'Ubicá el delantero y la espalda. Sus escotes se unen al borde inferior del pie de cuello.',action:'Ajustar escote y pie'},
  pants:{name:'Pantalón de vestir',pair:'Cintura y pretina',parts:'la cintura y la pretina',hint:'Buscá los bordes superiores del delantero y el trasero. La pretina es la tira que se une a ambos.',action:'Ajustar cintura y pretina'}
 };
 let source=null,lesson=null;
 function stop(){
  source=lesson=null;
  $('seamGrow').setAttribute('aria-describedby','');
  $('seamApply').setAttribute('aria-describedby','');
  $('lessonPanel').hidden=$('lessonReview').hidden=true;
  $('lessonNext').onclick=null
 }
 function active(){return !!source&&pattern===source}
 function step(n,title,body,action,run){
  $('lessonProgress').textContent='Paso '+n+' de 3';
  $('lessonTitle').textContent=title;
  $('lessonHelp').textContent=body;
  $('lessonNext').textContent=action;
  $('lessonNext').onclick=run;
  $('lessonPanel').hidden=false;
  $('lessonNext').focus({preventScroll:true});
  $('lessonPanel').scrollIntoView?.({block:'nearest'})
 }
 function review(){
  if(!active())return;
  if(!mm||dxfFit||pattern.sleeve){$('lessonHelp').textContent='Para continuar, volvé a la base original con su escala.';return}
  const index=seamFit.options().findIndex(pair=>pair.title===lesson.pair);
  if(index<0){$('lessonHelp').textContent='La unión no está disponible en esta edición. Deshacé los cambios para continuar.';return}
  step(2,'Compará los dos largos','Podés volver a la propuesta y probar otro porcentaje antes de aplicar.','Ver la unión',review);
  focusReview('seamFit');
  $('seamChoice').value=String(index);
  $('lessonReview').hidden=false;
  $('lessonReview').textContent='Paso 2 de 3 · Elegí +5 % y compará '+lesson.parts+' en la tabla. Si te convence, tocá Aplicar a la copia.';
  $('seamGrow').setAttribute('aria-describedby','lessonReview');
  $('seamApply').setAttribute('aria-describedby','seamResult seamMeasures');
  $('seamGrow').focus()
 }
 function applied(title){
  if(!active()||title!==lesson.pair)return;
  $('lessonReview').hidden=true;
  step(3,'Conservá tu práctica','Compará el dibujo con Original. Podés deshacer con Ctrl + Z. Guardá el proyecto y recuperalo desde Archivo → Abrir molde o edición.','Guardar proyecto',()=>$('save').click())
 }
 $('lessonEnd').onclick=()=>{stop();$('simpleShape').focus()};
 $('startLesson').onclick=()=>{
  const prior=pattern,choice=lessons[$('lessonChoice').value]||lessons.jacket;
  const entry=catalogEntries.find(e=>e.name===choice.name);
  if(!entry)return message('No encontramos esta práctica en el catálogo.');
  openPreset(entry);
  if(prior===pattern||pattern?.shape.preset?.name!==choice.name)return;
  if(completeDesk)switchDeskLayout(false);
  source=pattern;lesson=choice;
  step(1,'Encontrá '+lesson.parts,lesson.hint+' Vamos a ajustar ambas partes a la vez. Después podés repetirlo en Revisar → Ajustar bordes que se cosen juntos.',lesson.action,review)
 };
 return {stop,applied}
})();
