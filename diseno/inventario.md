# Hilván · Inventario de interfaz de escritorio

**Inventario revisado · Base de la implementación por etapas**
Revisión visual de **158 de 158 PNG** en 11 tandas del [AtlasPC](../trabaja-con-ia/ensayos-locales/AtlasPC/Abrir%20índice.html). Cada fila corresponde a un archivo, incluso si cambia solo un control. En Ayuda, el Atlas pasa de 13 a 20. El índice HTML sirve para navegar y queda fuera del conteo.

El nombre enlazado identifica la captura original. La columna **Función y estado** reúne lo visible y las acciones relacionadas que se verificaron en las fuentes de cada tanda. **Destino** indica la organización propuesta. Los números y las unidades de las filas reproducen los ejemplos actuales. No se ejecutaron operaciones de taller, consultas externas ni pruebas de importación.

## Cómo se simplifica la app

Las 158 capturas muestran estados y recorridos. **74 se mantienen, 33 se fusionan, 49 se mueven y 2 se retiran** por la decisión de usar un solo tema. Las tablas desplegables conservan la referencia original y la decisión de cada captura.

| Tarea | Qué queda a la vista | Qué aparece cuando hace falta | Estado |
| --- | --- | --- | --- |
| Editar un molde | Piezas, lienzo, ajuste y una barra inferior | Cambios de medida, avisos, precisión y controles por herramienta | Integrado |
| Revisar | Revisar en la cabecera y Revisión por tarea en el panel | Informe general o tarea puntual según el acceso | Integrado en la mesa |
| Completar la ficha | Pieza, borde seleccionado y campos del taller | Usar 2 o 4, copiar a pendientes, revisar excepciones y recuperar datos | [Guardado en el proyecto](etapa-3/guardado.md) |
| Empezar | Base, Foto, Archivo | Recientes, ejemplos y prácticas | Integrado · etapa 4 |
| Elegir una base | Una biblioteca con búsqueda | Procedencia, carpeta, comparación y protección del original | [Integrado · etapa 4](etapa-4/recorridos.md) |
| Trabajar con una foto | Referencia y elección manual | Calco, IA, SAM 2 y revisión de resultados | Propuesta · etapa 5 |
| Preparar una salida | Elegir formato y comprobar escala | Pendientes, vista previa y opciones específicas | Aviso en etapa 3 · Salida en etapa 5 |

**Criterio de diseño.** Reservar Penpot para las interfaces principales. Resolver los cambios de texto, mensajes y estados de una misma tarea con el componente existente y probarlos en la app. Conservar las confirmaciones, la accesibilidad, los avisos de escala y los datos ingresados.

## Mapa propuesto

| Entrada | Qué encuentra la persona | Cómo sigue |
| --- | --- | --- |
| **Base** | Biblioteca con catálogo, favoritos, originales guardados, bases de remera y carpeta ADS. Crear remera y ejemplos. | Elegí una base y trabajá sobre una copia. |
| **Foto** | Carga, pegado, elección manual, calco y ayudas opcionales. | Conservá la foto al elegir el molde. Revisá cualquier sugerencia antes de aplicarla. |
| **Archivo** | Abrir molde o proyecto, recientes y visor ADS/DXF. | Revisá qué se puede editar o retomá la edición guardada. |

**Propuesta de mesa única.** Piezas a la izquierda, lienzo central y una tarea en el inspector derecho. La foto puede quedar a la vista durante el ajuste. El modo avanzado despliega herramientas de precisión en la misma mesa. Cambiar de modo conserva pieza, edición y encuadre. Las tareas con varios pasos vuelven al origen con la selección intacta. Mantener confirmaciones de reemplazo y acciones que afectan piezas o uniones.

**Unidad global.** Mostrar mm o cm en la barra superior y usar esa preferencia en cotas, entradas, comparaciones, ficha y revisión. Mantener la precisión guardada. Distinguir «Sin escala», valores estimados y medidas calibradas. Los porcentajes y ángulos conservan su unidad. Los formatos técnicos mantienen sus contratos y muestran la unidad de salida elegida, incluso si difiere de la de pantalla.

**Tema único.** Barra superior en blanco cálido y resto oscuro. Conservar A+ para ampliar y A− para volver al tamaño normal, búsqueda, ayuda y navegación con teclado. El zoom del lienzo es independiente y flota con −, porcentaje, + y Todas.

**Exportar.** En una edición, dejar Exportar a la vista en la barra superior en modo normal y avanzado. Mantener también Archivo → Exportar. Ambos accesos abren la misma vista, con las mismas restricciones de escala y disponibilidad. Mientras falten datos del taller, mantener la acción visible sin resaltarla. Guardar proyecto conserva la edición.

**Mesa integrada.** [La plantilla](../fuente/plantilla.html) fija el tema. [Preferencias](../fuente/preferencias.js) conserva A+/A− y la unidad. [La interfaz](../fuente/interfaz.js) presenta Exportar en la cabecera y en Archivo. [La mesa](../fuente/mesa.js) sincroniza la disponibilidad de ambos accesos. Al cerrar se recupera el foco.

## Cómo leer las decisiones

**Se retira** identifica el cambio de tema descartado por pedido explícito. Los títulos enlazados son los de las capturas históricas y permiten ubicarlas en el Atlas.

- **Se mantiene** conserva la función y su contexto, incluidos los estados de espera y error.
- **Se fusiona** reúne accesos o vistas equivalentes. Se conservan sus acciones y las diferencias de procedencia, permisos y guardado.
- **Se mueve** cambia la ubicación principal. Los accesos contextuales pueden llevar a la misma tarea.

## 01 · Inicio y navegación (8)

Inicio con Base, Foto y Archivo. Búsqueda y tamaño de texto siguen disponibles. El tema es único.

<details>
<summary>Ver las 8 capturas y sus funciones</summary>

Fuentes en `fuente/` · [interfaz.js](../fuente/interfaz.js) · commandMatches, renderCommands, showLibrary / [preferencias.js](../fuente/preferencias.js) · setupTheme, showRecent / [plantilla.html](../fuente/plantilla.html) · startLesson, lotFolderOpen

| Captura | Decisión | Destino | Función y estado |
| --- | --- | --- | --- |
| [01 Inicio](../trabaja-con-ia/ensayos-locales/AtlasPC/01%20Inicio%20y%20navegaci%C3%B3n/01%20Inicio.png) | Se fusiona | Inicio | Elegir **Base**, **Foto** o **Archivo**. Mantener pegar con Ctrl+V. Los 124 modelos incluidos, Remera boxy, Jogger, Saco de solapa y la campera de ejemplo pasan a Base. Recientes queda en Archivo y la práctica de 480 mm en Ayuda. |
| [02 Archivo](../trabaja-con-ia/ensayos-locales/AtlasPC/01%20Inicio%20y%20navegaci%C3%B3n/02%20Archivo.png) | Se mueve | Archivo | Abrir molde o edición y visor en Archivo. Agregar foto e identificar en Foto. Crear remera y ejemplos en Base. Conservar A+ y A− en la barra. Con una edición abierta, ofrecer Exportar tanto en Archivo como en la barra. |
| [03 Preferencias de tema](../trabaja-con-ia/ensayos-locales/AtlasPC/01%20Inicio%20y%20navegaci%C3%B3n/03%20Preferencias%20de%20tema.png) | Se retira | Tema único | Retirar la elección manual y «Seguir al sistema». Conservar los controles de texto. |
| [04 Prácticas y ejemplos](../trabaja-con-ia/ensayos-locales/AtlasPC/01%20Inicio%20y%20navegaci%C3%B3n/04%20Pr%C3%A1cticas%20y%20ejemplos.png) | Se mueve | Ayuda y Base | Elegir e iniciar una práctica, incluida Campera · Manga y puño. Conservar los accesos a ejemplos, creación y visor en sus destinos. |
| [05 Buscar herramienta](../trabaja-con-ia/ensayos-locales/AtlasPC/01%20Inicio%20y%20navegaci%C3%B3n/05%20Buscar%20herramienta.png) | Se mantiene | Buscador global | Ctrl+K, filtrar herramientas, recorrer con flechas, elegir con Enter o cerrar con Esc. Mantener la ubicación de cada resultado. |
| [06 Búsqueda de costuras](../trabaja-con-ia/ensayos-locales/AtlasPC/01%20Inicio%20y%20navegaci%C3%B3n/06%20B%C3%BAsqueda%20de%20costuras.png) | Se mantiene | Buscador → requisito | «costura» encuentra Uniones (U). Explicar que primero hay que abrir un molde o crear una remera. |
| [07 Texto ampliado](../trabaja-con-ia/ensayos-locales/AtlasPC/01%20Inicio%20y%20navegaci%C3%B3n/07%20Texto%20ampliado.png) | Se mantiene | Barra → Texto | Ampliar y restaurar el texto con A+ y A−. |
| [08 Modo nocturno](../trabaja-con-ia/ensayos-locales/AtlasPC/01%20Inicio%20y%20navegaci%C3%B3n/08%20Modo%20nocturno.png) | Se retira | Tema único | Se retira el interruptor. La mesa oscura y su cabecera cálida se mantienen al cambiar de tarea. |

</details>

## 02 · Catálogo y archivos (18)

Una biblioteca con filtros de origen. Conservar las diferencias entre abrir una copia, vincular una carpeta y guardar un original.

<details>
<summary>Ver las 18 capturas y sus funciones</summary>

Fuentes en `fuente/` · [plantilla.html](../fuente/plantilla.html) · shelfManage, saveOriginal, importBases / [interfaz.js](../fuente/interfaz.js) · showLibrary / [moldes.js](../fuente/moldes.js) · openOriginal, removeOriginals, openLotScale / [cad.js](../fuente/cad.js) · showAds / [preferencias.js](../fuente/preferencias.js)

| Captura | Decisión | Destino | Función y estado |
| --- | --- | --- | --- |
| [01 Catálogo](../trabaja-con-ia/ensayos-locales/AtlasPC/02%20Cat%C3%A1logo%20y%20archivos/01%20Cat%C3%A1logo.png) | Se fusiona | Base → Biblioteca · Incluidos | Buscar prenda, pieza, carpeta o talle. Filtrar por categoría y favoritos, marcar estrellas, abrir fichas y conservar la búsqueda por atajo. |
| [02 Buscar campera](../trabaja-con-ia/ensayos-locales/AtlasPC/02%20Cat%C3%A1logo%20y%20archivos/02%20Buscar%20campera.png) | Se mantiene | Biblioteca · Resultados | «Campera» devuelve ocho opciones, entre ellas Campera raglán con paneles. Elegir sobre la miniatura. |
| [03 Mis moldes](../trabaja-con-ia/ensayos-locales/AtlasPC/02%20Cat%C3%A1logo%20y%20archivos/03%20Mis%20moldes.png) | Se fusiona | Biblioteca · Sin originales | Ofrecer vincular carpeta, abrir archivo o usar el visor ADS/DXF. |
| [04 Vincular carpeta](../trabaja-con-ia/ensayos-locales/AtlasPC/02%20Cat%C3%A1logo%20y%20archivos/04%20Vincular%20carpeta.png) | Se mueve | Biblioteca → Carpeta | Elegir carpeta local con ADS y subcarpetas. Conservar las instrucciones para el iniciador de Windows y el acceso manual. |
| [05 Mis bases](../trabaja-con-ia/ensayos-locales/AtlasPC/02%20Cat%C3%A1logo%20y%20archivos/05%20Mis%20bases.png) | Se fusiona | Biblioteca · Bases de remera | Cargar archivos de bases, usar ejemplos, fijar Entallada, Recta o Amplia y guardar el molde actual con nombre y talle. Diferenciar base en uso y preferida. |
| [06 Ejemplos](../trabaja-con-ia/ensayos-locales/AtlasPC/02%20Cat%C3%A1logo%20y%20archivos/06%20Ejemplos.png) | Se mueve | Base → Ejemplos | Abrir Ada · Entallada, Jade · Recta o Austin · Amplia con su lectura preparada. |
| [07 Visor de moldes](../trabaja-con-ia/ensayos-locales/AtlasPC/02%20Cat%C3%A1logo%20y%20archivos/07%20Visor%20de%20moldes.png) | Se mueve | Archivo → Visor | Abrir ADS o DXF, elegir carpeta, buscar, filtrar capas, probar y descargar un ejemplo. Volver a la mesa. |
| [08 Ejemplo DXF](../trabaja-con-ia/ensayos-locales/AtlasPC/02%20Cat%C3%A1logo%20y%20archivos/08%20Ejemplo%20DXF.png) | Se mantiene | Visor → DXF | Inspeccionar Campera de prueba.dxf, siete piezas, y editar una copia de los contornos compatibles. |
| [09 Edición de DXF](../trabaja-con-ia/ensayos-locales/AtlasPC/02%20Cat%C3%A1logo%20y%20archivos/09%20Edici%C3%B3n%20de%20DXF.png) | Se fusiona | Mesa · DXF | Seleccionar Delantero x2, ver contorno, medidas, datos del DXF y ajustes por pieza. Conservar el acceso al visor. |
| [10 Guardar un original](../trabaja-con-ia/ensayos-locales/AtlasPC/02%20Cat%C3%A1logo%20y%20archivos/10%20Guardar%20un%20original.png) | Se mueve | Biblioteca → Guardar original | Guardar explícitamente la base sin foto ni retoques en este navegador. Para conservar la edición, guardar proyecto. |
| [11 Biblioteca de originales](../trabaja-con-ia/ensayos-locales/AtlasPC/02%20Cat%C3%A1logo%20y%20archivos/11%20Biblioteca%20de%20originales.png) | Se fusiona | Biblioteca · Guardados | Buscar, abrir copia, marcar preferido, quitar o limpiar en bloque protegiendo el principal. |
| [12 Ampliar original](../trabaja-con-ia/ensayos-locales/AtlasPC/02%20Cat%C3%A1logo%20y%20archivos/12%20Ampliar%20original.png) | Se mantiene | Biblioteca → Detalle | Ampliar original, anterior y siguiente, comparar o abrir copia. Volver a los resultados sin superponer ventanas. |
| [13 Comparar originales](../trabaja-con-ia/ensayos-locales/AtlasPC/02%20Cat%C3%A1logo%20y%20archivos/13%20Comparar%20originales.png) | Se mantiene | Biblioteca → Comparación | Ver A y B lado a lado, siete contornos en cada uno, terminar comparación, buscar variantes o abrir copia. |
| [14 Carpeta ADS vinculada](../trabaja-con-ia/ensayos-locales/AtlasPC/02%20Cat%C3%A1logo%20y%20archivos/14%20Carpeta%20ADS%20vinculada.png) | Se fusiona | Biblioteca → Carpeta vinculada | Ver el lote de tres ADS, cambiar carpeta o desvincularla sin borrar los archivos. |
| [15 Moldes de carpeta](../trabaja-con-ia/ensayos-locales/AtlasPC/02%20Cat%C3%A1logo%20y%20archivos/15%20Moldes%20de%20carpeta.png) | Se fusiona | Biblioteca · Carpeta ADS | Filtrar por procedencia y abrir copia de Campera deportiva.ads, Remera básica.ads o Buzo con capucha.ads. Mantener «Por revisar». |
| [16 Visor ADS](../trabaja-con-ia/ensayos-locales/AtlasPC/02%20Cat%C3%A1logo%20y%20archivos/16%20Visor%20ADS.png) | Se mantiene | Visor → ADS | Consultar miniatura y contorno recuperado, asociar DXF exportado o editar copia experimental de una pieza. |
| [17 Edición experimental ADS](../trabaja-con-ia/ensayos-locales/AtlasPC/02%20Cat%C3%A1logo%20y%20archivos/17%20Edici%C3%B3n%20experimental%20ADS.png) | Se fusiona | Mesa · ADS experimental | Editar BASE. Mostrar procedencia, estado de escala y límites de recuperación. Conservar el original. |
| [18 Escala del lote](../trabaja-con-ia/ensayos-locales/AtlasPC/02%20Cat%C3%A1logo%20y%20archivos/18%20Escala%20del%20lote.png) | Se mueve | Mesa → Escala del lote | Sin escala compartida, medir una referencia sobre el original. Distinguir calibración individual y aplicación al lote con confirmación. |

</details>

## 03 · Foto e identificación (20)

Una referencia con elección manual. Identificación, comparación y corrección comparten el mismo lugar.

<details>
<summary>Ver las 20 capturas y sus funciones</summary>

Fuentes en `fuente/` · [interfaz.js](../fuente/interfaz.js) · loadPhoto, showPhotoStep, parsePhotoResponse, reviewBase, applyReading / [prendas.js](../fuente/prendas.js) / [foto-lote.js](../fuente/foto-lote.js) · openLotPhoto / [sewformer.js](../fuente/sewformer.js) · check, show / [plantilla.html](../fuente/plantilla.html) · photoRoutes, photoFacts, photoClue / [PROMPTS.md](../PROMPTS.md)

| Captura | Decisión | Destino | Función y estado |
| --- | --- | --- | --- |
| [01 Foto pegada](../trabaja-con-ia/ensayos-locales/AtlasPC/03%20Foto%20e%20identificaci%C3%B3n/01%20Foto%20pegada.png) | Se fusiona | Foto → Referencia | Pegar o cargar foto, cambiarla, quitarla, acercar o marcar. Elegir molde a mano, calcar o pedir identificación opcional. Conservar la imagen al abrir la primera copia. |
| [02 Identificar con IA](../trabaja-con-ia/ensayos-locales/AtlasPC/03%20Foto%20e%20identificaci%C3%B3n/02%20Identificar%20con%20IA.png) | Se mueve | Foto → Identificar con IA | Copiar consigna y foto por separado, abrir ChatGPT, pegar respuesta o usar extensión opcional. Avisar qué se comparte y que el proyecto puede incluir foto. |
| [03 Pista de prenda](../trabaja-con-ia/ensayos-locales/AtlasPC/03%20Foto%20e%20identificaci%C3%B3n/03%20Pista%20de%20prenda.png) | Se mantiene | Identificar → Pista | Detectar por foto o elegir prenda y precisar cuál interesa si hay varias. |
| [04 Consigna](../trabaja-con-ia/ensayos-locales/AtlasPC/03%20Foto%20e%20identificaci%C3%B3n/04%20Consigna.png) | Se mantiene | Identificar → Consigna | Mostrar, ocultar y copiar el pedido para el chat externo. |
| [05 Respuesta incompleta](../trabaja-con-ia/ensayos-locales/AtlasPC/03%20Foto%20e%20identificaci%C3%B3n/05%20Respuesta%20incompleta.png) | Se mantiene | Identificar → Error | Respuesta incompleta («{»). Conservar foto y texto, explicar cómo pegar la respuesta entera y reintentar. |
| [06 Propuesta de campera](../trabaja-con-ia/ensayos-locales/AtlasPC/03%20Foto%20e%20identificaci%C3%B3n/06%20Propuesta%20de%20campera.png) | Se mantiene | Foto → Resultados | Comparar Campera raglán entallada, Campera de entrenamiento y Campera raglán con paneles. Avisar que ninguna base confirma la construcción. Permitir catálogo o DXF. |
| [07 Corregir lo visible](../trabaja-con-ia/ensayos-locales/AtlasPC/03%20Foto%20e%20identificaci%C3%B3n/07%20Corregir%20lo%20visible.png) | Se mueve | Resultados → Corregir | Revisar prenda, manga larga, espalda desconocida, cierre y cuello alto. Marcar solo lo visible. |
| [08 Explicación de la propuesta](../trabaja-con-ia/ensayos-locales/AtlasPC/03%20Foto%20e%20identificaci%C3%B3n/08%20Explicaci%C3%B3n%20de%20la%20propuesta.png) | Se mueve | Resultados → Motivos | Desplegar cómo se eligió el molde y de dónde proviene. Conservar la selección de otra base. |
| [09 Comparación por tarea](../trabaja-con-ia/ensayos-locales/AtlasPC/03%20Foto%20e%20identificaci%C3%B3n/09%20Comparaci%C3%B3n%20por%20tarea.png) | Se mueve | Resultados → Comparar | Elegir una tarea, por ejemplo forma de la base, y revisar coincidencias. |
| [10 Copia editable](../trabaja-con-ia/ensayos-locales/AtlasPC/03%20Foto%20e%20identificaci%C3%B3n/10%20Copia%20editable.png) | Se fusiona | Mesa → Ajustar con foto | Abrir copia editable de Campera raglán entallada. Comparar Delantero x2 con la referencia y aplicar medidas o ajustes de prenda. |
| [11 Selección manual](../trabaja-con-ia/ensayos-locales/AtlasPC/03%20Foto%20e%20identificaci%C3%B3n/11%20Selecci%C3%B3n%20manual.png) | Se mantiene | Foto → Elegir molde | Ver opciones por silueta sin IA, elegir tipo, crear remera ajustable, explorar catálogo o abrir DXF. |
| [12 Moldes de campera](../trabaja-con-ia/ensayos-locales/AtlasPC/03%20Foto%20e%20identificaci%C3%B3n/12%20Moldes%20de%20campera.png) | Se mantiene | Elegir molde → Campera | Filtrar por Campera. Abrir una copia de Campera con cierre, de running de media estación o raglán entallada. |
| [13 Otras herramientas](../trabaja-con-ia/ensayos-locales/AtlasPC/03%20Foto%20e%20identificaci%C3%B3n/13%20Otras%20herramientas.png) | Se mueve | Foto → Herramientas | Acceder a dibujo sobre foto, delimitación manual, visor externo, ayuda y apertura de molde sin obligar a identificar. |
| [14 Visor externo](../trabaja-con-ia/ensayos-locales/AtlasPC/03%20Foto%20e%20identificaci%C3%B3n/14%20Visor%20externo.png) | Se mueve | Foto → Visor externo | Explicar el alcance del archivo de predicción de SewFormer y abrir archivo sin reemplazar la edición. |
| [15 Delimitar a mano](../trabaja-con-ia/ensayos-locales/AtlasPC/03%20Foto%20e%20identificaci%C3%B3n/15%20Delimitar%20a%20mano.png) | Se mantiene | Foto → Delimitar | Rodear la campera, quitar último punto, volver a trazar, confirmar o cancelar. **Error de identificación.** «Campera puesta» sobre una foto en plano. Usar «Marcá el contorno de la campera». |
| [16 Corrección por marcas](../trabaja-con-ia/ensayos-locales/AtlasPC/03%20Foto%20e%20identificaci%C3%B3n/16%20Correcci%C3%B3n%20por%20marcas.png) | Se mueve | Delimitar → SAM 2 opcional | Corregir con marcas, deshacer y limpiar. Mantener «Guardar imagen», «Guardar pedido» y «Abrir máscara». **Error de identificación** compartido con 03/15. |
| [17 Referencia ampliada](../trabaja-con-ia/ensayos-locales/AtlasPC/03%20Foto%20e%20identificaci%C3%B3n/17%20Referencia%20ampliada.png) | Se mueve | Mesa → Ampliar referencia | Inspeccionar la campera y volver a la misma pieza sin apilar diálogos. |
| [18 Comparar con lote de prueba](../trabaja-con-ia/ensayos-locales/AtlasPC/03%20Foto%20e%20identificaci%C3%B3n/18%20Comparar%20con%20lote%20de%20prueba.png) | Se fusiona | Foto → Comparar con Biblioteca | Lote de prueba de 3 moldes del taller y 124 del catálogo. Ver frente estimado, rehacer trazado, filtrar y paginar, abrir sin ajustes o adaptar copia. |
| [19 Comparar por atributos](../trabaja-con-ia/ensayos-locales/AtlasPC/03%20Foto%20e%20identificaci%C3%B3n/19%20Comparar%20por%20atributos.png) | Se mantiene | Comparar → Atributos | Filtrar por prenda, manga, talle indicado y detalle. Revisar rasgos como cierre y cuello alto. Diferenciar estimación y confirmación. |
| [20 Predicción externa de prueba](../trabaja-con-ia/ensayos-locales/AtlasPC/03%20Foto%20e%20identificaci%C3%B3n/20%20Predicci%C3%B3n%20externa%20de%20prueba.png) | Se mantiene | Visor externo → Resultado | Seleccionar Panel 1 · Delantero, inspeccionar forma sin escala, cambiar predicción o quitar vista. No convertirla en pieza editable. |

</details>

## 04 · Calco y referencia (13)

Calco sobre la foto. Cambia la herramienta activa y se conserva el trazado.

<details>
<summary>Ver las 13 capturas y sus funciones</summary>

Fuentes en `fuente/` · [referencia.js](../fuente/referencia.js) · draft, verifyTrace, divideTrace, tracePairs, comparePiece / [silueta.js](../fuente/silueta.js) / [plantilla.html](../fuente/plantilla.html) · markMode, traceTools, traceCheck, traceGuides / [test-foto-molde-edge.cjs](../fuente/test-foto-molde-edge.cjs)

| Captura | Decisión | Destino | Función y estado |
| --- | --- | --- | --- |
| [01 Dibujar sobre la foto](../trabaja-con-ia/ensayos-locales/AtlasPC/04%20Calco%20y%20referencia/01%20Dibujar%20sobre%20la%20foto.png) | Se fusiona | Mesa → Calcar | Foto y lienzo vacío juntos. Marcar borde con clic, arrastrar para curvar o detectar contorno. |
| [02 Contorno en curso](../trabaja-con-ia/ensayos-locales/AtlasPC/04%20Calco%20y%20referencia/02%20Contorno%20en%20curso.png) | Se mantiene | Calcar → En curso | Vista previa abierta de un contorno con cinco puntos. Continuar, deshacer marca, dibujar otra pieza o cerrar y editar. |
| [03 Pieza cerrada](../trabaja-con-ia/ensayos-locales/AtlasPC/04%20Calco%20y%20referencia/03%20Pieza%20cerrada.png) | Se mantiene | Calcar → Cerrado | Ver relleno y editar sin escala. Indicar la referencia necesaria para exportar con medidas. |
| [04 Herramientas avanzadas](../trabaja-con-ia/ensayos-locales/AtlasPC/04%20Calco%20y%20referencia/04%20Herramientas%20avanzadas.png) | Se fusiona | Calcar → Avanzado | Mostrar opciones de trazado, contraste, marcas, superposición visual, suavizado, reflejo e historial de marcas. |
| [05 Mover](../trabaja-con-ia/ensayos-locales/AtlasPC/04%20Calco%20y%20referencia/05%20Mover.png) | Se mantiene | Calcar → Mover | Arrastrar un extremo o ajustar una curva sobre la foto. |
| [06 Insertar](../trabaja-con-ia/ensayos-locales/AtlasPC/04%20Calco%20y%20referencia/06%20Insertar.png) | Se mantiene | Calcar → Insertar | Agregar un punto sobre el contorno. |
| [07 Borrar](../trabaja-con-ia/ensayos-locales/AtlasPC/04%20Calco%20y%20referencia/07%20Borrar.png) | Se mantiene | Calcar → Borrar | Quitar una marca y permitir deshacer. |
| [08 Escala](../trabaja-con-ia/ensayos-locales/AtlasPC/04%20Calco%20y%20referencia/08%20Escala.png) | Se mueve | Calcar → Escala | Señalar dos extremos e ingresar distancia real. Conservar segunda distancia de control y tolerancia opcionales. |
| [09 Desplazar](../trabaja-con-ia/ensayos-locales/AtlasPC/04%20Calco%20y%20referencia/09%20Desplazar.png) | Se mantiene | Referencia → Desplazar | Arrastrar la foto sin alterar el calco y volver a encuadrar. |
| [10 Ayuda del calco](../trabaja-con-ia/ensayos-locales/AtlasPC/04%20Calco%20y%20referencia/10%20Ayuda%20del%20calco.png) | Se mueve | Calcar → Ayuda contextual | Consultar teclado, curvas, cierre y límites de perspectiva sin salir de la tarea. |
| [11 Calco de práctica](../trabaja-con-ia/ensayos-locales/AtlasPC/04%20Calco%20y%20referencia/11%20Calco%20de%20pr%C3%A1ctica.png) | Se mantiene | Práctica → Silueta propuesta | Revisar los 24 puntos detectados de la remera, usar como calco o descartar. |
| [12 Calco aceptado](../trabaja-con-ia/ensayos-locales/AtlasPC/04%20Calco%20y%20referencia/12%20Calco%20aceptado.png) | Se mantiene | Práctica → Calco aceptado | Mover extremos, comprobar referencia de 480 mm propia del ejemplo y abrir calco editable. |
| [13 Calco editable](../trabaja-con-ia/ensayos-locales/AtlasPC/04%20Calco%20y%20referencia/13%20Calco%20editable.png) | Se fusiona | Mesa → Calco editable | Editar Calco 1 con la referencia al lado. Verificar escala y márgenes antes de exportar. No trasladar la escala a otra foto. |

</details>

## 05 · Mesa y herramientas (20)

Una mesa. El modo avanzado agrega precisión y permite agrupar los paneles.

<details>
<summary>Ver las 20 capturas y sus funciones</summary>

Fuentes en `fuente/` · [interfaz.js](../fuente/interfaz.js) · setDeskB, organizeDesk, chooseDeskPage, switchDeskLayout / [mesa.js](../fuente/mesa.js) · redesk, snapAt, finishPointer / [avisos-trazo.js](../fuente/avisos-trazo.js) · neckline, drawNotice / [uniones.js](../fuente/uniones.js) / [plantilla.html](../fuente/plantilla.html) · pairName, traceKeep

| Captura | Decisión | Destino | Función y estado |
| --- | --- | --- | --- |
| [01 Mesa de trabajo](../trabaja-con-ia/ensayos-locales/AtlasPC/05%20Mesa%20y%20herramientas/01%20Mesa%20de%20trabajo.png) | Se fusiona | Mesa → Ajustar | Campera de entrenamiento · Genérico.dxf, 7 piezas. Elegir en árbol o lienzo, ver cotas, grilla, reglas y estado de guardado. Deshacer, rehacer, revisar, ver prenda y guardar. Exportar visible en barra superior y en Archivo desde el modo normal. |
| [02 Herramientas de vista](../trabaja-con-ia/ensayos-locales/AtlasPC/05%20Mesa%20y%20herramientas/02%20Herramientas%20de%20vista.png) | Se fusiona | Mesa → Vista | Ocultar o mostrar Piezas e Inspector. Comparar Edición, Superponer y Original. Conservar Imán, Vista y acceso a herramientas. |
| [03 Vista completa](../trabaja-con-ia/ensayos-locales/AtlasPC/05%20Mesa%20y%20herramientas/03%20Vista%20completa.png) | Se fusiona | Mesa → Avanzado | Integrar vista completa y simple sin cambiar de documento. Mantener Insertar y usar como preferido cuando corresponda. Exportar sigue en la barra y en Archivo al alternar modos. |
| [04 Puntos](../trabaja-con-ia/ensayos-locales/AtlasPC/05%20Mesa%20y%20herramientas/04%20Puntos.png) | Se mantiene | Mesa → Puntos | Elegir punto por número o en dibujo, editar ancla, entrada, salida y coordenadas, aplicar, hacer recta o usar espejo. |
| [05 Insertar punto](../trabaja-con-ia/ensayos-locales/AtlasPC/05%20Mesa%20y%20herramientas/05%20Insertar%20punto.png) | Se mantiene | Mesa → Insertar | Elegir tramo para agregar un punto sin perder la curva. |
| [06 Mover pieza](../trabaja-con-ia/ensayos-locales/AtlasPC/05%20Mesa%20y%20herramientas/06%20Mover%20pieza.png) | Se mantiene | Mesa → Mover | Arrastrar pieza o desplazar por distancia, acercar selección y recuperar vista de todas. |
| [07 Medir](../trabaja-con-ia/ensayos-locales/AtlasPC/05%20Mesa%20y%20herramientas/07%20Medir.png) | Se mantiene | Mesa → Medir | Marcar dos extremos, consultar distancia recta y usar una medida conocida para definir escala. |
| [08 Uniones](../trabaja-con-ia/ensayos-locales/AtlasPC/05%20Mesa%20y%20herramientas/08%20Uniones.png) | Se mantiene | Mesa → Uniones | Marcar A y B por extremos o números, cambiar de lado, comparar recorridos y limpiar. |
| [09 Biblioteca de uniones](../trabaja-con-ia/ensayos-locales/AtlasPC/05%20Mesa%20y%20herramientas/09%20Biblioteca%20de%20uniones.png) | Se mueve | Uniones → Mis pares | Nombrar y agregar par, cargar, actualizar o eliminar. Guardar con el proyecto. |
| [10 Desplazar vista](../trabaja-con-ia/ensayos-locales/AtlasPC/05%20Mesa%20y%20herramientas/10%20Desplazar%20vista.png) | Se mantiene | Mesa → Vista | Arrastrar el fondo y usar zoom sin desplazar piezas. |
| [11 Mesa anterior](../trabaja-con-ia/ensayos-locales/AtlasPC/05%20Mesa%20y%20herramientas/11%20Mesa%20anterior.png) | Se fusiona | Mesa → Distribución única | Absorber la barra vertical y controles de Mesa anterior. Conservar accesos equivalentes a Ajustar, Piezas y Revisar. |
| [12 Lista de piezas](../trabaja-con-ia/ensayos-locales/AtlasPC/05%20Mesa%20y%20herramientas/12%20Lista%20de%20piezas.png) | Se fusiona | Mesa → Piezas | Unificar lista lateral y pestaña. Seleccionar y acercar, agregar, duplicar o quitar. Consultar dimensiones. |
| [13 Revisar](../trabaja-con-ia/ensayos-locales/AtlasPC/05%20Mesa%20y%20herramientas/13%20Revisar.png) | Se fusiona | Mesa → Revisar | Elegir entre ajustar bordes que se cosen juntos y revisar todo el molde. |
| [14 Datos del archivo](../trabaja-con-ia/ensayos-locales/AtlasPC/05%20Mesa%20y%20herramientas/14%20Datos%20del%20archivo.png) | Se mueve | Archivo → Datos del molde | Ver unidad de origen y datos DXF. Mantener Restaurar original en la mesa. |
| [15 Mesa sin panel izquierdo](../trabaja-con-ia/ensayos-locales/AtlasPC/05%20Mesa%20y%20herramientas/15%20Mesa%20sin%20panel%20izquierdo.png) | Se mantiene | Mesa → Lienzo ampliado | Plegar y recuperar la lista izquierda sin perder selección ni inspector. |
| [16 Remera ajustable](../trabaja-con-ia/ensayos-locales/AtlasPC/05%20Mesa%20y%20herramientas/16%20Remera%20ajustable.png) | Se fusiona | Mesa → Remera ajustable | Delantero, Espalda y Manga x2. Elegir base automática o fija, comparar propuesta con base y señalar «Sin escala» hasta indicar una medida real. |
| [17 Aviso de trazado](../trabaja-con-ia/ensayos-locales/AtlasPC/05%20Mesa%20y%20herramientas/17%20Aviso%20de%20trazado.png) | Se mantiene | Puntos → Aviso de trazado | En Buzo de entrenamiento, localizar punta descentrada del escote en V, previsualizar centrado, aplicar o conservar asimetría. |
| [18 Guía del escote](../trabaja-con-ia/ensayos-locales/AtlasPC/05%20Mesa%20y%20herramientas/18%20Gu%C3%ADa%20del%20escote.png) | Se mantiene | Puntos → Guía | Mostrar quiebre lateral y guía sobre el dibujo. Ir al punto, recorrer avisos o cerrar sin modificar. |
| [19 Foto ampliada](../trabaja-con-ia/ensayos-locales/AtlasPC/05%20Mesa%20y%20herramientas/19%20Foto%20ampliada.png) | Se fusiona | Mesa → Foto ampliada | Dar más ancho a la referencia, mantener lienzo y volver al ancho anterior. |
| [20 Foto con marcas](../trabaja-con-ia/ensayos-locales/AtlasPC/05%20Mesa%20y%20herramientas/20%20Foto%20con%20marcas.png) | Se fusiona | Mesa → Marcas | Usar los mismos controles de calco y referencia con edición abierta. Separar marcar de modificar piezas. |

</details>

## 06 · Piezas y medidas (16)

La selección controla el inspector. La tabla de medidas compara todas las piezas.

<details>
<summary>Ver las 16 capturas y sus funciones</summary>

Fuentes en `fuente/` · [piezas.js](../fuente/piezas.js) · duplicate, remove, checkTransform / [producto.js](../fuente/producto.js) · tryCollar, bandCount / [medidas-pieza.js](../fuente/medidas-pieza.js) / [preferencias.js](../fuente/preferencias.js) · viewUnit / [moldes.js](../fuente/moldes.js) · garmentControls / [plantilla.html](../fuente/plantilla.html) · partMark, compareMeasures

| Captura | Decisión | Destino | Función y estado |
| --- | --- | --- | --- |
| [01 Agregar pieza](../trabaja-con-ia/ensayos-locales/AtlasPC/06%20Piezas%20y%20medidas/01%20Agregar%20pieza.png) | Se mueve | Piezas → Agregar | Buscar y filtrar accesorios, definir dimensiones, pieza de apoyo, ubicación y giro. Bloquear si el bolsillo canguro cruza el borde con la marca activa. |
| [02 Elegir accesorio](../trabaja-con-ia/ensayos-locales/AtlasPC/06%20Piezas%20y%20medidas/02%20Elegir%20accesorio.png) | Se mantiene | Agregar → Accesorio | Seleccionar Bolsillo canguro corto, verificar vista previa y corregir el encaje o desactivar la marca antes de agregar. |
| [03 Duplicar pieza](../trabaja-con-ia/ensayos-locales/AtlasPC/06%20Piezas%20y%20medidas/03%20Duplicar%20pieza.png) | Se mantiene | Piezas → Duplicar | Seleccionar Copia 1 · Delantero x2 como octava pieza independiente. Las marcas y uniones quedan en el original. |
| [04 Quitar pieza](../trabaja-con-ia/ensayos-locales/AtlasPC/06%20Piezas%20y%20medidas/04%20Quitar%20pieza.png) | Se mantiene | Piezas → Quitar | Indicar pieza y efecto sobre las uniones relacionadas. Cancelar, confirmar o deshacer. |
| [05 Cambiar cuello](../trabaja-con-ia/ensayos-locales/AtlasPC/06%20Piezas%20y%20medidas/05%20Cambiar%20cuello.png) | Se mueve | Cuello alto → Cambiar | Ofrecer el cambio a cuello bajo desde la pieza compatible. |
| [06 Comparar cuellos](../trabaja-con-ia/ensayos-locales/AtlasPC/06%20Piezas%20y%20medidas/06%20Comparar%20cuellos.png) | Se mantiene | Cuello → Comparar | Ver actual y cuello bajo. La tira pasa de 16,6 a 5,81 cm y se acorta el tapacierre. Cancelar o aplicar al molde. |
| [07 Cuello aplicado](../trabaja-con-ia/ensayos-locales/AtlasPC/06%20Piezas%20y%20medidas/07%20Cuello%20aplicado.png) | Se mantiene | Cuello → Resultado | Mostrar Cuello bajo en lista, contorno y boceto. Revisar unión y permitir deshacer. |
| [08 Opciones de manga](../trabaja-con-ia/ensayos-locales/AtlasPC/06%20Piezas%20y%20medidas/08%20Opciones%20de%20manga.png) | Se mueve | Manga → Boceto | Elegir franjas por manga, inicialmente sin franjas. Aclarar que solo cambia la vista de prenda. |
| [09 Franjas en el boceto](../trabaja-con-ia/ensayos-locales/AtlasPC/06%20Piezas%20y%20medidas/09%20Franjas%20en%20el%20boceto.png) | Se mantiene | Boceto → Resultado | Ver tres franjas en la campera y conservar la geometría de Manga x2. |
| [10 Bolsillo aplicado](../trabaja-con-ia/ensayos-locales/AtlasPC/06%20Piezas%20y%20medidas/10%20Bolsillo%20aplicado.png) | Se mueve | Piezas → Bolsillo aplicado | Elegir variante, pieza, dimensiones, centro y giro. Previsualizar, agregar a la copia o descartar. La marca se guarda en proyecto, el DXF incluye las piezas. |
| [11 Medidas por pieza](../trabaja-con-ia/ensayos-locales/AtlasPC/06%20Piezas%20y%20medidas/11%20Medidas%20por%20pieza.png) | Se mueve | Mesa → Medidas | Comparar máximos de ancho y alto originales y editados, diferencias y acceso a pieza. Delantero x2 mide 30,20 × 72,40 cm. |
| [12 Medidas en milímetros](../trabaja-con-ia/ensayos-locales/AtlasPC/06%20Piezas%20y%20medidas/12%20Medidas%20en%20mil%C3%ADmetros.png) | Se fusiona | Barra → Unidad global | La misma pieza mide 302,00 × 724,00 mm. Unificar el selector con la barra y conservar la comparación al cambiar de unidad. |
| [13 Ajuste de pieza con foto](../trabaja-con-ia/ensayos-locales/AtlasPC/06%20Piezas%20y%20medidas/13%20Ajuste%20de%20pieza%20con%20foto.png) | Se mueve | Ajustar → Pieza | Con foto, aplicar ancho y alto concretos o ajustar por controles. Mostrar a qué pieza se aplica. |
| [14 Cambiar proporciones de prenda](../trabaja-con-ia/ensayos-locales/AtlasPC/06%20Piezas%20y%20medidas/14%20Cambiar%20proporciones%20de%20prenda.png) | Se mueve | Ajustar → Prenda | Alternar a proporciones de toda la prenda, por ejemplo largo de cuerpo y amplitud. Mantener restablecer. |
| [15 Contorno y dimensiones](../trabaja-con-ia/ensayos-locales/AtlasPC/06%20Piezas%20y%20medidas/15%20Contorno%20y%20dimensiones.png) | Se mantiene | Inspector → Pieza | Ver contorno, cotas, 42 puntos y perímetro del delantero. Alternar con Foto y Boceto. |
| [16 Quitar copia](../trabaja-con-ia/ensayos-locales/AtlasPC/06%20Piezas%20y%20medidas/16%20Quitar%20copia.png) | Se fusiona | Piezas → Quitar | Reutilizar la confirmación para Copia 1 · Delantero x2 sin advertir sobre uniones inexistentes. |

</details>

## 07 · Diseño y boceto (19)

Un boceto con vistas y opciones de diseño. Confirmar antes de compartir una foto o aplicar una propuesta.

<details>
<summary>Ver las 19 capturas y sus funciones</summary>

Fuentes en `fuente/` · [diseno-foto.js](../fuente/diseno-foto.js) · read, preview, open / [producto.js](../fuente/producto.js) / [boceto-color.js](../fuente/boceto-color.js) / [ficha-ia.js](../fuente/ficha-ia.js) · aiProposal, showAIPreview / [plantilla.html](../fuente/plantilla.html) · designConfirm / [PROMPTS.md](../PROMPTS.md)

| Captura | Decisión | Destino | Función y estado |
| --- | --- | --- | --- |
| [01 Modificar piezas con foto](../trabaja-con-ia/ensayos-locales/AtlasPC/07%20Dise%C3%B1o%20y%20boceto/01%20Modificar%20piezas%20con%20foto.png) | Se mueve | Ajustar → Modificar con foto | Elegir frente y manga de campera, división horizontal, franja para fruncir y tela extra. Comparar antes y después sobre la copia. |
| [02 Ajustes de diseño](../trabaja-con-ia/ensayos-locales/AtlasPC/07%20Dise%C3%B1o%20y%20boceto/02%20Ajustes%20de%20dise%C3%B1o.png) | Se mantiene | Modificar → Porcentajes | Editar altura 35 %, centro 52 %, ancho 18 %, extra de franja 25 %, laterales de manga 20 % y muñeca 0 %. |
| [03 Detalles del cálculo](../trabaja-con-ia/ensayos-locales/AtlasPC/07%20Dise%C3%B1o%20y%20boceto/03%20Detalles%20del%20c%C3%A1lculo.png) | Se mantiene | Modificar → Cálculo | Desplegar medidas, pistas de la foto y piezas resultantes. Señalar que las distancias salen del molde y qué uniones hay que revisar. |
| [04 Boceto lateral](../trabaja-con-ia/ensayos-locales/AtlasPC/07%20Dise%C3%B1o%20y%20boceto/04%20Boceto%20lateral.png) | Se fusiona | Mesa → Boceto | Ver la campera junto al patrón, alternar Foto, Pieza y Boceto sin perder el ajuste. |
| [05 Ver prenda](../trabaja-con-ia/ensayos-locales/AtlasPC/07%20Dise%C3%B1o%20y%20boceto/05%20Ver%20prenda.png) | Se mueve | Mesa → Ver prenda | Ampliar boceto, copiar imagen, guardar PNG o volver a la mesa. Separar preparación opcional de foto de producto, presentación, tejido y detalles. |
| [06 Dibujo técnico](../trabaja-con-ia/ensayos-locales/AtlasPC/07%20Dise%C3%B1o%20y%20boceto/06%20Dibujo%20t%C3%A9cnico.png) | Se mantiene | Ver prenda → Técnico | Inspeccionar dibujo de líneas y volver a Tela. |
| [07 Color de tela](../trabaja-con-ia/ensayos-locales/AtlasPC/07%20Dise%C3%B1o%20y%20boceto/07%20Color%20de%20tela.png) | Se mantiene | Ver prenda → Tela | Cambiar color y ver resultado aproximado sin editar contornos. |
| [08 Comparar vistas](../trabaja-con-ia/ensayos-locales/AtlasPC/07%20Dise%C3%B1o%20y%20boceto/08%20Comparar%20vistas.png) | Se mantiene | Ver prenda → Comparar | Arrastrar divisor para contrastar Tela y Técnico. |
| [09 Zonas de color](../trabaja-con-ia/ensayos-locales/AtlasPC/07%20Dise%C3%B1o%20y%20boceto/09%20Zonas%20de%20color.png) | Se mueve | Tela → Zonas | Activar, desactivar o recolorear mangas rojas y hombros amarillos sobre azul. El color por sí solo no confirma una costura. |
| [10 Foto de referencia](../trabaja-con-ia/ensayos-locales/AtlasPC/07%20Dise%C3%B1o%20y%20boceto/10%20Foto%20de%20referencia.png) | Se mantiene | Ver prenda → Foto original | Alternar fuente, copiar foto completa o guardar PNG. Avisar que la foto original no refleja cambios del molde. |
| [11 Consigna de producto](../trabaja-con-ia/ensayos-locales/AtlasPC/07%20Dise%C3%B1o%20y%20boceto/11%20Consigna%20de%20producto.png) | Se mueve | Foto de producto → Consigna | Ver, ocultar o copiar el texto. Copiar imagen y abrir el servicio elegido con aviso de privacidad. |
| [12 Extensión de ChatGPT](../trabaja-con-ia/ensayos-locales/AtlasPC/07%20Dise%C3%B1o%20y%20boceto/12%20Extensi%C3%B3n%20de%20ChatGPT.png) | Se mueve | Ayuda → Extensión opcional | Desplegar instalación para Brave y acceso a la extensión desde la tarea. Mantener copia manual. |
| [13 Modificar con IA](../trabaja-con-ia/ensayos-locales/AtlasPC/07%20Dise%C3%B1o%20y%20boceto/13%20Modificar%20con%20IA.png) | Se mueve | Pieza → Modificar con IA | Paso 1. Ver Delantero x2, 42 puntos, 302 × 724 mm. Perímetro aproximado de 1944,33 mm. Escribir pedido opcional y elegir «Copiar ficha» o «Descargar ficha» sin incluir foto ni archivo original. |
| [14 Respuesta de IA](../trabaja-con-ia/ensayos-locales/AtlasPC/07%20Dise%C3%B1o%20y%20boceto/14%20Respuesta%20de%20IA.png) | Se mantiene | Modificar con IA → Respuesta | Paso 2. «Pegá la respuesta de la IA». Validar pieza y geometría, ver cambios antes de confirmar y deshacer en un paso. |
| [15 Diseño de campera](../trabaja-con-ia/ensayos-locales/AtlasPC/07%20Dise%C3%B1o%20y%20boceto/15%20Dise%C3%B1o%20de%20campera.png) | Se fusiona | Ajustar → Modificar con foto | Mismo flujo que 07/01. Revisar paso de dos referencias a cinco piezas y pérdida de uniones automáticas afectadas. Confirmar revisión sin márgenes, aplicar a copia o cancelar. |
| [16 Dividir pieza](../trabaja-con-ia/ensayos-locales/AtlasPC/07%20Dise%C3%B1o%20y%20boceto/16%20Dividir%20pieza.png) | Se mantiene | Una pieza → Dividir | Separar Delantero x2 en vertical al 49 % desde la izquierda sin agregar tela. |
| [17 Fruncir](../trabaja-con-ia/ensayos-locales/AtlasPC/07%20Dise%C3%B1o%20y%20boceto/17%20Fruncir.png) | Se mantiene | Una pieza → Fruncir | Dividir y agregar 25 % de tela en la zona derecha para recoger al coser. |
| [18 Aumentar volumen](../trabaja-con-ia/ensayos-locales/AtlasPC/07%20Dise%C3%B1o%20y%20boceto/18%20Aumentar%20volumen.png) | Se mantiene | Una pieza → Volumen | Aumentar ancho o alto de la pieza entera. La captura muestra alto +25 %. |
| [19 Dar amplitud](../trabaja-con-ia/ensayos-locales/AtlasPC/07%20Dise%C3%B1o%20y%20boceto/19%20Dar%20amplitud.png) | Se mantiene | Una pieza → Amplitud | **Error de redacción.** Dice «borde derecha». Mostrar «El alto aumenta de a poco hasta un 25 % más en el borde derecho». |

</details>

## 08 · Revisión y costuras (19)

Revisión por tarea. La ficha reúne los datos del taller y conserva una vista previa para imprimir.

<details>
<summary>Ver las 19 capturas y sus funciones</summary>

Fuentes en `fuente/` · [revision.js](../fuente/revision.js) · openReview, reviewPattern, proposeCollar / [ajuste-costuras.js](../fuente/ajuste-costuras.js) · propose, invalidate / [costuras.js](../fuente/costuras.js) / [ficha-tecnica.js](../fuente/ficha-tecnica.js) · pendingField / [taller.js](../fuente/taller.js) · attach, restore, summary / [campera.js](../fuente/campera.js) / [manga-mesa.js](../fuente/manga-mesa.js) / [recorte-manga.js](../fuente/recorte-manga.js) / [recorte-color.js](../fuente/recorte-color.js) / [tramos.js](../fuente/tramos.js)

| Captura | Decisión | Destino | Función y estado |
| --- | --- | --- | --- |
| [01 Tareas de revisión](../trabaja-con-ia/ensayos-locales/AtlasPC/08%20Revisi%C3%B3n%20y%20costuras/01%20Tareas%20de%20revisi%C3%B3n.png) | Se fusiona | Mesa → Revisar | Unificar accesos del inspector y barra. Elegir ajuste conjunto o informe. Mantener el contexto de la pieza seleccionada. |
| [02 Bordes para coser](../trabaja-con-ia/ensayos-locales/AtlasPC/08%20Revisi%C3%B3n%20y%20costuras/02%20Bordes%20para%20coser.png) | Se mueve | Revisar → Ajustar bordes | Elegir Fondo de bolsillo y vista, leer largos, acortar o alargar 5 % o ingresar entre −10 % y +10 %. |
| [03 Comparación de largos](../trabaja-con-ia/ensayos-locales/AtlasPC/08%20Revisi%C3%B3n%20y%20costuras/03%20Comparaci%C3%B3n%20de%20largos.png) | Se mantiene | Ajustar bordes → Vista previa | Con +5 %, Fondo bolsillo x4 pasa de 150,855 a 158,398 mm y Vista cierre x4 de 165,00 a 173,25 mm. Ver ambos dibujos, actual, propuesta y base. Aplicar a copia o descartar. |
| [04 Informe de cambios](../trabaja-con-ia/ensayos-locales/AtlasPC/08%20Revisi%C3%B3n%20y%20costuras/04%20Informe%20de%20cambios.png) | Se mantiene | Vista previa → Detalle | Ver relación B/A, diferencia A − B, piezas afectadas, fijas y sin cambio, y otras uniones. Recalcular si cambia la selección. |
| [05 Reglas de ajuste](../trabaja-con-ia/ensayos-locales/AtlasPC/08%20Revisi%C3%B3n%20y%20costuras/05%20Reglas%20de%20ajuste.png) | Se mueve | Ajustar bordes → Avanzado | Consultar reglas, recuperar proporción con 0 %, elegir piezas fijas, políticas y proporción por tramo A/B. Acceso al ejemplo. |
| [06 Informe del molde](../trabaja-con-ia/ensayos-locales/AtlasPC/08%20Revisi%C3%B3n%20y%20costuras/06%20Informe%20del%20molde.png) | Se mueve | Revisar → Informe | Campera de entrenamiento, 7 contornos. Filtrar Todo (10), Costuras (7) y Comprobaciones (3). Ver bordes, comparar con base y abrir ficha técnica. |
| [07 Configuración de revisión](../trabaja-con-ia/ensayos-locales/AtlasPC/08%20Revisi%C3%B3n%20y%20costuras/07%20Configuraci%C3%B3n%20de%20revisi%C3%B3n.png) | Se mueve | Informe → Criterios | Consultar contornos, simetría, forma y accesorios pendientes. Definir variación, detalles esperados, diferencia A − B, medida objetivo y tolerancias de sesión. |
| [08 Ficha técnica](../trabaja-con-ia/ensayos-locales/AtlasPC/08%20Revisi%C3%B3n%20y%20costuras/08%20Ficha%20t%C3%A9cnica.png) | Se mueve | Revisar → Ficha técnica | Ver piezas y pendientes, ir al próximo, imprimir o guardar PDF sin foto. Campera de entrenamiento, 23/12/2026, 7 de 7 piezas pendientes y 181 bordes sin margen informado. |
| [09 Medidas de la muestra](../trabaja-con-ia/ensayos-locales/AtlasPC/08%20Revisi%C3%B3n%20y%20costuras/09%20Medidas%20de%20la%20muestra.png) | Se mueve | Ficha → Datos del taller | Elegir pieza y borde, cantidad de corte, sentido del hilo, piquetes y posición, margen individual o común. Completar pendientes respetando cero y excepciones. Se guardan en el proyecto. La cantidad se mantiene pendiente aunque el nombre incluya x2 o x4. |
| [10 Recorte del delantero](../trabaja-con-ia/ensayos-locales/AtlasPC/08%20Revisi%C3%B3n%20y%20costuras/10%20Recorte%20del%20delantero.png) | Se mueve | Revisar → Delantero | En Campera raglán con paneles, definir alturas manuales en cierre y panel o buscar línea en foto. Evaluar continuidad al costado. |
| [11 Propuesta de delantero](../trabaja-con-ia/ensayos-locales/AtlasPC/08%20Revisi%C3%B3n%20y%20costuras/11%20Propuesta%20de%20delantero.png) | Se mantiene | Delantero → Vista previa | Revisar 45 % en el cierre y 57 % en el panel. La copia tendría 9 dibujos y se guardaría sin foto. Elegir dividir, ajustar sin recorte, dejar entero por posible estampa o posponer. Conservar apertura y descarga de copia. |
| [12 Recorte de manga](../trabaja-con-ia/ensayos-locales/AtlasPC/08%20Revisi%C3%B3n%20y%20costuras/12%20Recorte%20de%20manga.png) | Se mueve | Revisar → Manga | Elegir borde, inicio y fin desde axila (25 % y 75 %) y controles de curva. Conservar guía sobre foto y opción de manga entera. |
| [13 Propuesta de manga](../trabaja-con-ia/ensayos-locales/AtlasPC/08%20Revisi%C3%B3n%20y%20costuras/13%20Propuesta%20de%20manga.png) | Se mantiene | Manga → Vista previa | Revisar los controles de 80 y 65 mm y la copia de 9 dibujos sin foto. Ampliar curva, revisar traslado de pares y decidir dos paños unidos, manga entera con dibujo o «No sé». Crear copia tras elegir. |
| [14 Ajuste de cuello](../trabaja-con-ia/ensayos-locales/AtlasPC/08%20Revisi%C3%B3n%20y%20costuras/14%20Ajuste%20de%20cuello.png) | Se mueve | Revisar → Cuello y tapacierre | Definir alto doblado, tolerancia, largo opcional de tapacierre y tolerancia. Proteger ajuste actual y solicitar propuesta. |
| [15 Propuesta de cuello](../trabaja-con-ia/ensayos-locales/AtlasPC/08%20Revisi%C3%B3n%20y%20costuras/15%20Propuesta%20de%20cuello.png) | Se mantiene | Cuello → Validación | Alto de cuello doblado **83 mm**. Falta la tolerancia del cuello. Largo opcional del tapacierre y su tolerancia vacíos. Protección desmarcada. Mostrar «Ingresá la tolerancia del cuello» y conservar el alto. Todavía no hay una propuesta calculada. |
| [16 Revisar con foto](../trabaja-con-ia/ensayos-locales/AtlasPC/08%20Revisi%C3%B3n%20y%20costuras/16%20Revisar%20con%20foto.png) | Se fusiona | Informe → Con foto | Mostrar Puño de manga como opcional, con acceso a Agregar. Actualizar totales a 11, 7 y 4 según el caso. |
| [17 Paneles de la foto](../trabaja-con-ia/ensayos-locales/AtlasPC/08%20Revisi%C3%B3n%20y%20costuras/17%20Paneles%20de%20la%20foto.png) | Se mueve | Informe → Paneles de la foto | Evaluar Mangas y Hombros por separado. Probar recorte solo si corresponde. Advertir sobre pliegues, estampas y bolsillos. |
| [18 Recorte por color](../trabaja-con-ia/ensayos-locales/AtlasPC/08%20Revisi%C3%B3n%20y%20costuras/18%20Recorte%20por%20color.png) | Se mueve | Paneles → Recorte por color | Reemplazar el diálogo apilado por un paso con regreso al informe. Elegir Manga x2, zona inferior, 52,2 % desde arriba, inclinación 6 %, curva 2 %. Restablecer o ver paños separados. |
| [19 Confirmar recorte por color](../trabaja-con-ia/ensayos-locales/AtlasPC/08%20Revisi%C3%B3n%20y%20costuras/19%20Confirmar%20recorte%20por%20color.png) | Se mantiene | Recorte → Confirmación | Ver dos paños y unión de 322,17 mm. Habilitar Aplicar recorte al revisar uniones sin márgenes. Conservar cancelación y registro en Uniones. |

</details>

## 09 · Guardado y exportación (5)

Guardar conserva la edición. Exportar prepara una copia y muestra los avisos necesarios.

<details>
<summary>Ver las 5 capturas y sus funciones</summary>

Fuentes en `fuente/` · [mesa.js](../fuente/mesa.js) · showSaveState, saveState, exportControls, saveExport / [moldes.js](../fuente/moldes.js) · patternState, openPattern, writeDesign / [interfaz.js](../fuente/interfaz.js) · loadProjectFile / [plantilla.html](../fuente/plantilla.html) · exports

| Captura | Decisión | Destino | Función y estado |
| --- | --- | --- | --- |
| [01 Exportar copia](../trabaja-con-ia/ensayos-locales/AtlasPC/09%20Guardado%20y%20exportaci%C3%B3n/01%20Exportar%20copia.png) | Se mantiene | Barra superior y Archivo → Exportar | En modo normal y avanzado, abrir la misma vista. Elegir DXF para Audaces (cm), DXF (mm) o SVG. Distinguir todas las capas DXF de la capa visible SVG. Validar escala para DXF, avisar que aproxima curvas y omite textos y puntos sueltos. |
| [02 Contornos para exportar](../trabaja-con-ia/ensayos-locales/AtlasPC/09%20Guardado%20y%20exportaci%C3%B3n/02%20Contornos%20para%20exportar.png) | Se mantiene | Exportar → Contornos | Desplegar los siete tamaños de control. Verificar Delantero x2 de 30,20 × 72,40 cm al importar. Los rótulos x2 o x4 no duplican dibujos ni confirman cantidades de corte. |
| [03 Menú de archivo](../trabaja-con-ia/ensayos-locales/AtlasPC/09%20Guardado%20y%20exportaci%C3%B3n/03%20Men%C3%BA%20de%20archivo.png) | Se fusiona | Archivo → Proyecto abierto | Mostrar «Proyecto editable sin foto» en este caso, el estado de guardado, Exportar y ayuda para reabrir. Mantener Exportar también en la barra superior. Conservar accesos del inicio según contexto. |
| [04 Escala](../trabaja-con-ia/ensayos-locales/AtlasPC/09%20Guardado%20y%20exportaci%C3%B3n/04%20Escala.png) | Se fusiona | Mesa → Medir y calibrar | Escala del DXF lleva a Medir. Seleccionar extremos e indicar distancia conocida. Diferenciar unidad de origen, visualización y salida. |
| [05 Guardar proyecto](../trabaja-con-ia/ensayos-locales/AtlasPC/09%20Guardado%20y%20exportaci%C3%B3n/05%20Guardar%20proyecto.png) | Se mantiene | Barra → Guardar proyecto | Conservar «Guardar proyecto», Ctrl+S y aviso «Sin cambios pendientes». La captura muestra el menú abierto, sin evidencia de descarga ni reapertura. |

</details>

## 10 · Ayuda y prácticas (16)

Una ayuda con búsqueda. Cada práctica vuelve al molde y respeta sus cambios.

<details>
<summary>Ver las 16 capturas y sus funciones</summary>

Fuentes en `fuente/` · [ayuda.js](../fuente/ayuda.js) · jacketLesson, lessonReview, lessonEnd / [plantilla.html](../fuente/plantilla.html) · startLesson, lessonChoice / [interfaz.js](../fuente/interfaz.js) · focusReview / [ajuste-costuras.js](../fuente/ajuste-costuras.js)

| Captura | Decisión | Destino | Función y estado |
| --- | --- | --- | --- |
| [01 Guía visual](../trabaja-con-ia/ensayos-locales/AtlasPC/10%20Ayuda%20y%20pr%C3%A1cticas/01%20Gu%C3%ADa%20visual.png) | Se mueve | Ayuda → Guía visual | Conservar los 12 temas sin conexión, índice, búsqueda, anterior, siguiente y cierre con Esc. Actualizar el mapa de la mesa única. |
| [02 Manga y puño](../trabaja-con-ia/ensayos-locales/AtlasPC/10%20Ayuda%20y%20pr%C3%A1cticas/02%20Manga%20y%20pu%C3%B1o.png) | Se mantiene | Guía → Manga y puño | Explicar ajuste conjunto +5 %. Manga de 220 a 231 mm y puño de 196 a 205,8 mm. |
| [03 Agregar foto](../trabaja-con-ia/ensayos-locales/AtlasPC/10%20Ayuda%20y%20pr%C3%A1cticas/03%20Agregar%20foto.png) | Se mantiene | Guía → Agregar foto | Capturar, pegar con Ctrl+V, arrastrar o abrir PNG, JPG o WebP de hasta 8 MB. |
| [04 Interpretar foto](../trabaja-con-ia/ensayos-locales/AtlasPC/10%20Ayuda%20y%20pr%C3%A1cticas/04%20Interpretar%20foto.png) | Se mantiene | Guía → Interpretar foto | Elegir prenda o zona, calcar, separar paños o usar identificación opcional. Distinguir la escala del ejemplo. |
| [05 Ajustes de forma](../trabaja-con-ia/ensayos-locales/AtlasPC/10%20Ayuda%20y%20pr%C3%A1cticas/05%20Ajustes%20de%20forma.png) | Se mantiene | Guía → Ajustes de forma | Explicar alcance de prenda y pieza, ajuste numérico, restauración y deshacer. |
| [06 Puntos y curvas](../trabaja-con-ia/ensayos-locales/AtlasPC/10%20Ayuda%20y%20pr%C3%A1cticas/06%20Puntos%20y%20curvas.png) | Se mantiene | Guía → Puntos y curvas | Distinguir punto y tirador. Mover, insertar, cambiar recta o curva y ajustar con teclado. |
| [07 Uniones](../trabaja-con-ia/ensayos-locales/AtlasPC/10%20Ayuda%20y%20pr%C3%A1cticas/07%20Uniones.png) | Se mantiene | Guía → Uniones | Marcar A y B, comparar recta y recorrido, elegir otro lado y comprobar márgenes. |
| [08 Bases y DXF](../trabaja-con-ia/ensayos-locales/AtlasPC/10%20Ayuda%20y%20pr%C3%A1cticas/08%20Bases%20y%20DXF.png) | Se mantiene | Guía → Bases y DXF | Adaptar una copia de remera, conservar original, elegir base y superponer. |
| [09 Visor ADS](../trabaja-con-ia/ensayos-locales/AtlasPC/10%20Ayuda%20y%20pr%C3%A1cticas/09%20Visor%20ADS.png) | Se mantiene | Guía → Visor ADS | Comparar miniatura y contornos, asociar DXF, editar copia experimental y calibrar. |
| [10 Modificar con IA](../trabaja-con-ia/ensayos-locales/AtlasPC/10%20Ayuda%20y%20pr%C3%A1cticas/10%20Modificar%20con%20IA.png) | Se mantiene | Guía → Modificar con IA | Preparar una ficha de pieza, revisar qué se comparte, validar respuesta y previsualizar. |
| [11 Medidas por pieza](../trabaja-con-ia/ensayos-locales/AtlasPC/10%20Ayuda%20y%20pr%C3%A1cticas/11%20Medidas%20por%20pieza.png) | Se mantiene | Guía → Medidas por pieza | Ilustrar 10 cm = 100 mm y explicar por qué cambiar la unidad no cambia la escala. |
| [12 Guardar y exportar](../trabaja-con-ia/ensayos-locales/AtlasPC/10%20Ayuda%20y%20pr%C3%A1cticas/12%20Guardar%20y%20exportar.png) | Se mantiene | Guía → Guardar y exportar | Diferenciar base, proyecto y contornos. Reabrir el proyecto y comprobar unidad al importar. |
| [13 Buscar en la guía](../trabaja-con-ia/ensayos-locales/AtlasPC/10%20Ayuda%20y%20pr%C3%A1cticas/13%20Buscar%20en%20la%20gu%C3%ADa.png) | Se mantiene | Guía → Búsqueda | «costura» filtra a dos temas, Ajustes de forma y Uniones. Conservar la navegación del resultado. |
| [20 Tutorial de Campera](../trabaja-con-ia/ensayos-locales/AtlasPC/10%20Ayuda%20y%20pr%C3%A1cticas/20%20Tutorial%20de%20Campera.png) | Se mueve | Ayuda → Práctica de campera | Paso 1 de 3. Ubicar manga raglán y puño, abrir ajuste de Boca de manga y puño. |
| [21 Tutorial de Camisa](../trabaja-con-ia/ensayos-locales/AtlasPC/10%20Ayuda%20y%20pr%C3%A1cticas/21%20Tutorial%20de%20Camisa.png) | Se mueve | Ayuda → Práctica de camisa | Ubicar delantero y espalda de Camisa de vestir. Ajustar Escote, pie y cuello en conjunto. |
| [22 Tutorial de Pantalón](../trabaja-con-ia/ensayos-locales/AtlasPC/10%20Ayuda%20y%20pr%C3%A1cticas/22%20Tutorial%20de%20Pantal%C3%B3n.png) | Se mueve | Ayuda → Práctica de pantalón | Reconocer delantero, trasero y pretina del Pantalón de vestir. Ajustar Cintura y pretina. |

</details>

## 11 · SAM 2 local (4)

SAM 2 queda como ayuda opcional al delimitar la foto. La corrección manual sigue disponible.

<details>
<summary>Ver las 4 capturas y sus funciones</summary>

Fuentes en `fuente/` · [sam2.js](../fuente/sam2.js) · samRefine, samUse / [plantilla.html](../fuente/plantilla.html) · scanJacket, samMode, samFiles / [vision-local.js](../fuente/vision-local.js)

| Captura | Decisión | Destino | Función y estado |
| --- | --- | --- | --- |
| [01 Herramientas con SAM 2](../trabaja-con-ia/ensayos-locales/AtlasPC/11%20SAM%202%20local/01%20Herramientas%20con%20SAM%202.png) | Se mueve | Foto → SAM 2 opcional | Con integración local disponible, analizar campera en esta PC. Conservar dibujo, marcado a mano, visor externo y selección manual. |
| [02 Análisis en curso](../trabaja-con-ia/ensayos-locales/AtlasPC/11%20SAM%202%20local/02%20An%C3%A1lisis%20en%20curso.png) | Se mantiene | SAM 2 → En curso | Informar que se está separando la campera y permitir cancelar sin perder la foto. |
| [03 Resultado local](../trabaja-con-ia/ensayos-locales/AtlasPC/11%20SAM%202%20local/03%20Resultado%20local.png) | Se fusiona | Delimitar → Resultado local | Revisar borde propuesto, quitar último punto, volver a trazar, confirmar o cancelar. **Error de identificación.** Dice «Campera puesta» en una toma en plano. Mostrar «Revisá el contorno propuesto. No se ajustan las proporciones». |
| [04 Revisión del contorno](../trabaja-con-ia/ensayos-locales/AtlasPC/11%20SAM%202%20local/04%20Revisi%C3%B3n%20del%20contorno.png) | Se mueve | Delimitar → Corregir | Usar recuadro o foto completa, marcar prenda y fondo, deshacer o limpiar marcas y recalcular. Cerrar el desplegable para seguir a mano. **Error de identificación** compartido con 11/03. |

</details>

## Verificación de valores del Atlas

Los valores siguientes son ejemplos de pantalla. Conservar la unidad y precisión de la captura al documentarlos. Los porcentajes de ajuste y los largos físicos son campos distintos.

| Referencia | Lectura verificada |
| --- | --- |
| 04/11–12 | Un contorno y 24 puntos. La referencia de 480 mm pertenece a la remera de práctica. |
| 06/06 y 08/15 | La tira cambia de 16,6 a 5,81 cm en la comparación de cuellos. En el otro ejemplo se pide un alto doblado de **83 mm**. La tolerancia está en blanco. No se obtuvo una propuesta válida. |
| 06/11–12 y 07/13 | Delantero x2 de 30,20 × 72,40 cm, equivalente a 302,00 × 724,00 mm. La ficha de la pieza muestra 42 puntos y perímetro aproximado de 1944,33 mm. |
| 07/02 y 07/16–19 | División 35 %, centro 52 %, ancho 18 %, extras de franja, manga y muñeca de 25 %, 20 % y 0 %. En la pieza individual, división al 49 % y extra del 25 % cuando corresponde. |
| 08/03, 08/06 y 08/16 | Con +5 %, la vista del cierre pasa de 165,00 a 173,25 mm. El informe reúne 7 costuras y 3 comprobaciones. Con foto hay 7 y 4, respectivamente. |
| 08/08 y 08/11–13 | 7 de 7 piezas pendientes y 181 bordes sin margen informado. Delantero al 45 % y 57 %. Manga del 25 % al 75 %, con controles de **80 y 65 mm**. El 80 corresponde aquí a la curva de manga. |
| 08/18–19 | Desde arriba 52,2 %, inclinación 6 % y curva 2 %. Dos paños, una unión de 322,17 mm. |
| 10/02 y 10/11 | Manga de 220 a 231 mm. Puño de 196 a 205,8 mm. La guía de unidades muestra 10 cm = 100 mm. |

## Errores verificados y textos propuestos

**07/19 · Concordancia.** [La función `effect`](../fuente/diseno-foto.js#L770) ya muestra «borde derecho» y «borde izquierdo». Conserva «parte derecha» y «parte izquierda» al fruncir. No cambia la zona elegida ni el porcentaje.

**03/15–16 y 11/03–04 · Identificación de la foto.** La campera está en plano y el mensaje dice «Campera puesta». [La carga](../fuente/interfaz.js#L836) conserva la lectura de [`scanPhoto`](../fuente/foto-lote.js#L659). Si falla la primera lectura de silueta, [`lotTorso`](../fuente/foto-lote.js#L548) puede devolver `worn: true`. [La vista manual](../fuente/vision-local.js#L219) ahora muestra «Campera detectada» sin afirmar que está puesta. El texto se muestra al [delimitar](../fuente/vision-local.js#L204) y al [revisar el resultado de SAM 2](../fuente/vision-local.js#L222). La captura no demuestra por qué la estimación se activó. Para una toma sin confirmar, usar «Marcá el contorno de la campera» o «Revisá el contorno propuesto. No se ajustan las proporciones». Conservar los límites actuales. Cualquier cambio del detector requiere una consulta aparte.

## Textos para la interfaz

| Dónde | Texto propuesto |
| --- | --- |
| Guardado, recientes y ayuda | «Guardar proyecto», «Abrir proyecto», «Buscá el proyecto en Descargas». |
| Archivo y vistas previas de recorte | «Proyecto editable con foto» o «Proyecto editable sin foto», según el archivo. «La copia se guarda sin foto» cuando corresponda. |
| Biblioteca y visor de predicciones | «Cargar bases» y «Abrir predicción». Una predicción es solo una vista de referencia. |
| Modificar con IA | «Copiar ficha», «Descargar ficha», «Pegá la respuesta de la IA» y «Ver cambios». Si falla la lectura, «Copiá la respuesta completa y volvé a pegarla». |
| SAM 2 por archivos | «Guardar imagen», «Guardar pedido» y «Abrir máscara». |
| Exportación | «Exportar copia». Mantener DXF, SVG, PDF y la unidad cuando determinan qué archivo elegir. |

**Nota técnica para desarrollo.** Sustituir solo las etiquetas, ayudas, avisos y nombres accesibles. Mantener intactos los identificadores internos `HilvanDXF1` a `HilvanDXF9`, `HilvanADS1`, `HilvanFicha1` y `HilvanCambios1`, la extensión `.json`, el contenido y la validación. Conservar el nombre real de cada archivo en el selector.

## Datos del taller y salida

[La ficha técnica](../fuente/ficha-tecnica.js) guarda los [datos del taller](etapa-3/guardado.md) dentro del proyecto editable. El aviso de exportación incluye las piezas y los bordes pendientes.

**Cantidad de corte.** En 08/08, Delantero x2 abre con el campo vacío y la acción «Usar 2». Para Fondo bolsillo x4 se ofrece «Usar 4». También se puede escribir una cantidad distinta.

- Solo una confirmación explícita para esa pieza o una carga manual válida completa el campo. Hasta entonces sigue pendiente en la ficha y el aviso previo a la salida.
- Si hay una cantidad manual diferente, conservarla. Si el rótulo es ambiguo o carece de multiplicador, pedir el dato sin sugerencia. No cambiar el nombre ni multiplicar contornos o dibujos de exportación.
- [La ficha](../fuente/ficha-tecnica.js) conserva la cantidad elegida al volver a abrir la pieza.

**Guardar con el proyecto.** Al editar cantidad de corte, sentido del hilo, piquetes y posición o margen por borde, mostrar «Cambios sin guardar». Guardar los datos en el archivo del proyecto y recuperarlos al reabrir. Mantener la ficha independiente del original de Biblioteca y de los contornos DXF/SVG. En proyectos anteriores, mostrar «Pendiente» donde falten datos. Conservar el cero explícito y las excepciones por borde. Si cambia la escala o se divide una pieza y ya no se reconoce un borde, señalar qué dato requiere revisión antes de reutilizarlo.

**Aviso previo.** En Exportar copia y antes de imprimir la ficha, mostrar en la misma vista el resumen y la primera acción útil. Ejemplo de 08/08 para la Campera de entrenamiento.

> **Faltan datos del taller**
>
> 7 de 7 piezas pendientes · 181 bordes sin margen informado
>
> **Revisar pendientes** · Continuar con el borrador · Cerrar

«Revisar pendientes» abre la pieza y el campo correspondientes. Al volver se actualiza el recuento. El aviso permite continuar sin levantar las restricciones de escala del DXF. Completar datos no agrega margen al dibujo ni autoriza el corte. La salida sigue siendo un borrador para verificar con el modelista.

## Funciones y estados que también hay que conservar

Estos casos surgen del código. No se cuentan como capturas adicionales.

| Destino propuesto | Alcance a preservar | Referencia |
| --- | --- | --- |
| Biblioteca | Separar originales persistidos por elección, bases importadas y lote privado. Mantener el grupo ADS, los casos dudosos y el lote anterior si falla la carga. Distinguir carga, vacío, búsqueda sin coincidencias y error de acceso. | [Moldes](../fuente/moldes.js), [Foto y lote](../fuente/foto-lote.js), [Visor](../fuente/cad.js) |
| Foto | Elegir zona, punto, zona oculta o línea a revisar. Detectar líneas y clasificar indicios. Conservar reinicio de lectura por zona, ajuste de base, alternativas, lectura manual y recuperación ante respuesta inválida. | [Referencia](../fuente/referencia.js), [Interfaz](../fuente/interfaz.js), [Prendas](../fuente/prendas.js) |
| Calco avanzado | Separar paños con recta o curva, marcar doblez, pinza o costura interna, verificar segunda medida y conservar guías interiores en el proyecto y en el DXF cuando corresponda. La superposición es visual. | [Plantilla](../fuente/plantilla.html), [Prueba de calco](../fuente/test-foto-molde-edge.cjs) |
| Ayudas opcionales | Distinguir intercambio manual, extensión de Brave y conector de Windows. Pedir confirmación antes de compartir foto o ficha. Mantener la vía manual si falta la integración. SAM 2 admite corrección local o intercambio de archivos, cancelación, error de separación y demora excesiva. | [Contratos](../PROMPTS.md), [Ficha de IA](../fuente/ficha-ia.js), [SAM 2](../fuente/sam2.js) |
| Revisar | Conservar construcción probable, ubicación de accesorios, autocorrección de paneles, recorridos entre paños y pares manuales. Revisar recortes sucesivos, marcas y traslado de pares antes de crear copias. Separar criterios temporales de revisión de los datos de taller. | [Revisión](../fuente/revision.js), [Construcción](../fuente/construccion.js), [Tramos](../fuente/tramos.js), [Piezas](../fuente/piezas.js) |
| Archivo | Diferenciar preparación, cancelación, error, descarga por verificar y guardado confirmado. Proteger cambios al reemplazar la edición. Conservar la reapertura de proyectos nativos, de DXF y de ADS, incluidas versiones anteriores y archivos con foto. | [Mesa](../fuente/mesa.js), [Moldes](../fuente/moldes.js), [Entrada](../fuente/interfaz.js) |
| Prácticas | En los tres tutoriales, comparar +5 % en el segundo paso y en el tercero comparar con Original, deshacer o guardar. Salir conserva la edición. El tutorial queda fuera del proyecto guardado. | [Ayuda](../fuente/ayuda.js) |

## Alcance de la revisión

Las capturas documentan la interfaz anterior. Las correcciones y sus etapas se detallan en el [plan de implementación](implementacion.md). La mesa ya incorpora cambios de jerarquía, escala visible, textos de proyecto y correcciones de concordancia. La etapa 3 incorpora los datos del taller al proyecto. La etapa 4 integra Inicio y Biblioteca. Sigue pendiente la etapa 5.
