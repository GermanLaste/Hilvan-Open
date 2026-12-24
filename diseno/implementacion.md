# Hilván · Plan de implementación de la interfaz

Las cinco etapas están aprobadas e integradas en `main`. Las etapas 1 a 3 se publicaron juntas en `52869f2`, la etapa 4 en `bca60be` y la etapa 5 en `79e622f`.

En la integración se corrigió la carga de las tipografías de la mesa en la versión web y en la demo sin servidor. Para comprobar ambas entradas en Edge, ejecutá `node fuente/test-rapido.cjs --auto web/preparar.cjs web/test-web.cjs`. Los [recorridos de la etapa 5](etapa-5/recorridos.md) detallan las pruebas de escritorio y las validaciones externas pendientes.

| Etapa | Alcance | Estado |
| --- | --- | --- |
| 1 | Plan y componentes | Aprobada |
| 2 | Mesa, ajustes y avanzado | Aprobada. Se compactó la barra inferior y se redujeron textos repetidos. |
| 3 | Datos del taller | [Guardado en el proyecto](etapa-3/guardado.md), ficha y aviso de faltantes implementados. |
| 4 | Inicio y biblioteca | [Recorridos integrados](etapa-4/recorridos.md). Incluye el acceso Foto desde Inicio. |
| 5 | Foto a molde, revisión, exportación y ayuda | [Recorridos integrados](etapa-5/recorridos.md). Incluye identificación con IA, comparación de bases, contorno con SAM 2 y corrección manual. |

El [inventario](inventario.md) registra 158 capturas. Este plan reemplaza el orden anterior. Cada fila tiene una etapa responsable de integrar la pantalla. Un componente compartido puede prepararse antes. Las capturas son referencias de lo que Hilván ya hace. La aprobación de la base visual no implica que se hayan aprobado las demás pantallas.

## Condiciones para avanzar

1. Contrastar cada recorrido con la fuente y el inventario. Reservar Penpot para las interfaces principales y esperar aprobación antes de integrarlas. Reutilizar los controles existentes para los avisos y los estados de carga, vacío, error y recuperación. Revisar la app a 1440 × 900 y 1280 px, con teclado, mouse y texto ampliado.
2. Usar una sola apariencia. Cabecera blanco cálido, superficies oscuras, durazno para selección y acción, amarillo con icono y texto para advertencias. Unidad y Exportar en cabecera, también en modo normal. Mantener A+ y A−. Zoom flotante en el lienzo con −, porcentaje, + y Todas. Conservar controles y atajos. Los accesos a Exportar desde la barra y Archivo comparten una sola acción. Grilla de 8 px, texto desde 13 px, contraste AA, una familia de iconos. Revisar foco, teclado, mouse, texto ampliado y nombres largos.
3. Reutilizar los eventos y el estado del proyecto. **Consultar antes de cambiar cálculos, lógica de moldería o formatos**, incluso extensiones opcionales del JSON. No deducir medidas físicas de fotos, mezclar escala con unidad ni autorizar corte. Mantener el trabajo local y las confirmaciones para compartir datos.
4. Por etapa, correr el selector con rutas explícitas, las regresiones del flujo, la compilación de Windows y una prueba en Edge con datos ficticios. Comparar la entrada local con el HTML autónomo. Entregar capturas, resultados reales, simulaciones y pendientes. Publicar las etapas 3 y 4 en sus ramas autorizadas, sin compilados ni material privado. Esperar aprobación para la siguiente etapa.

## Problemas y responsables

| Problema | Etapa | Criterio de aceptación |
| --- | --- | --- |
| Jerarquía y contraste inconsistentes | 1 | Controles nativos reutilizables con estados, foco visible y contraste medido. Un solo esquema de color para las nuevas superficies. |
| Varias mesas | 2 | Una mesa con modo avanzado, sin perder selección, encuadre, historial, herramientas ni comparación. |
| mm y cm mezclados | 2 | Un selector visible en cabecera. Presentar la misma magnitud al alternar. Integrar cada flujo posterior con esa preferencia sin alterar formato, precisión ni unidad de exportación. |
| Panel derecho saturado | 2 | Una tarea por vez. Ver ajustes de pieza o prenda, barras de ajuste y acceso a revisión con contexto. |
| Texto excesivo y diálogos apilados | 2, 3, 4 y 5 | Iniciar el patrón de navegación en la mesa. Volver a la tarea anterior con el foco y la selección preservados. Explicaciones extensas en ayuda contextual. |
| Datos del taller temporales | 3 | Guardado y reapertura por pieza y borde, con revisión si cambió la referencia. |
| Faltantes antes de exportar | 3 y 5 | En 3, aviso con recuento y acceso al próximo pendiente. En 5, integrarlo al flujo de salida. Exportar sin destaque mientras falten datos. No sumar bloqueos por defecto. |
| Demasiadas entradas | 4 | Inicio con Base, Foto y Archivo. Conservar recientes, ejemplos, prácticas, ayuda y teclado. |
| Mis moldes, Mis bases y Carpeta | 4 | Una biblioteca con procedencia, filtros y reglas de persistencia visibles. Distinguir copia, original, preferido y lote privado. |
| IA y SAM 2 ocupan el flujo principal | 5 | Elegir base, trazar y corregir sin integración. Mostrar ayuda opcional, datos compartidos, progreso, cancelar y volver al camino manual. |

## Correcciones del inventario por etapa

Las denominaciones del Atlas en la tabla de asignación se mantienen para localizar cada captura. Los rótulos que verá la persona están en el [inventario revisado](inventario.md#textos-para-la-interfaz).

| Etapa | Capturas y cambio | Prueba de aceptación |
| --- | --- | --- |
| 2 · Mesa y 4 · Inicio | 01/02–03, 01/07–08 y 05/01. Fijar el tema único al migrar la mesa. Completar Inicio, Archivo y búsqueda en 4. Retirar `themeInit` como selector, `setupTheme`, la preferencia automática y `toggleThemeCommand` sin quitar `applyTextSize`. | Probar con sistema claro y oscuro, elección anterior guardada y almacenamiento bloqueado. Sin botones de tema en barra, diálogos ni buscador. A+ y A− siguen funcionando sin alterar unidad o zoom. |
| 2 · Accesos, 4 · Archivo y 5 · Salida | 05/01, 05/03 y 09/01–03. Exportar queda en la barra normal y avanzada, además de Archivo. Revisar `organizeDesk` y la ocultación en `mesa.css`. Compartir `exportControls` y el diálogo de salida. | Verificar ambos accesos a 1440 y 1280 px. Volver al control de origen al cerrar. Con datos pendientes, sin resalte. Para DXF sin escala, mantener el requisito de calibración. |
| 2 · Proyecto, 4 · Biblioteca y 5 · Foto y ayuda | 02/05, 03/14–16, 07/13–14, 08/11, 08/13, 09/03–05 y 10/12. Usar «Proyecto editable», «Copiar ficha», «Pegá la respuesta de la IA», «Guardar pedido» y «Abrir máscara». Revisar también errores, títulos y etiquetas accesibles. | Comprobar el texto en `mesa.js`, `plantilla.html`, `ficha-ia.js`, `campera.js`, `manga-mesa.js` y `ayuda.js`. Reabrir proyectos previos y validar respuestas con los mismos contratos y extensiones. |
| 3 · Ficha y 5 · Exportación | 08/08–09 y 09/02. Mostrar «Usar 2» o «Usar 4» junto al campo vacío cuando el nombre lo permite. | La cantidad requiere confirmación o entrada manual. Se conserva aunque difiera del nombre. No se crean dibujos adicionales. |
| 5 · Foto | 03/15–16 y 11/03–04. **Error** «Campera puesta» con prenda en plano. En `vision-local.js`, usar una indicación neutral ante una estimación de `photoScan.worn`. | Probar delimitación manual y revisión con SAM 2 en vista plana e incierta. Mantener los límites de ajuste. No cambiar el detector sin autorización. |
| 5 · Diseño con foto | 07/17 y 07/19. **Error** «borde derecha». Corregir la concordancia en `effect` de `diseno-foto.js`. | Verificar «borde derecho», «borde izquierdo», «parte derecha» y «parte izquierda», sin cambiar la zona ni el 25 % del ejemplo. |
| 5 · Revisión | 08/15. Alto de cuello doblado de **83 mm**, sin tolerancia. El valor de 80 mm en 08/13 pertenece a la curva de manga. | Conservar 83 mm al pedir la tolerancia faltante. No mostrar una propuesta válida mientras falte el dato. Ver los [valores cotejados](inventario.md#verificación-de-valores-del-atlas). |

## Orden de trabajo y pruebas de salida

### 1 · Componentes base y plan

- Implementar estilos aislados en [mesa.css](../fuente/mesa.css) y símbolos compartidos en [plantilla.html](../fuente/plantilla.html). Los controles se apoyan en elementos HTML nativos. No activar el rediseño sobre pantallas sin aprobar.
- Probar [componentes en Edge](../fuente/test-componentes-edge.cjs) sobre las fuentes y el compilado. Verificar teclado, selección, edición numérica, rango, avisos y estados de espera, error y deshabilitado. Capturar las muestras y el estado real de la app por separado.
- En las pantallas migradas hay un solo tema. No ofrecer un selector de apariencia. El código de la interfaz anterior sigue activo hasta integrar el rediseño.

#### Cómo reutilizar los componentes

El alcance se activa con `.hv` en la superficie migrada. Usar `.hv.hv-barra` en la cabecera y mantener las demás superficies oscuras. Cada control conserva su elemento nativo, su nombre accesible, el identificador que usa el código y sus eventos. La muestra de prueba no se incorpora a la interfaz de producción.

| Componente | Uso y estados |
| --- | --- |
| Tipografía | [Hoja local](../fuente/tipografia.css) con IBM Plex Sans para controles, Lora para títulos e IBM Plex Mono para cifras. Las fuentes latinas y sus licencias viajan en el HTML autónomo. |
| Texto | `.hv-titulo`, `.hv-nota` y `.hv-cifra`. Mantener los rótulos fuera de los dibujos cuando no entren a 13 px. |
| Acciones | `.hv-grupo` agrupa controles. En botones usar `.hv-boton` y, según prioridad, `.hv-principal` o `.hv-plano`. Usar `disabled` para inhabilitar, `aria-busy` durante espera y `aria-pressed` para selección persistente. |
| Iconos | 28 símbolos SVG con identificador `hv-…`. Usar `.hv-icono` y ocultar el dibujo decorativo a tecnología asistiva. Si no hay texto visible, nombrar el botón. |
| Entrada | `.hv-campo` para selector y medida con rótulo asociado. Aplicar `.hv-ajuste` a la fila de `attachTune` con −, rango, + y valor con unidad. Conservar la lectura física de `syncTuning`, el control numérico y la precisión existentes. |
| Avisos | `.hv-aviso` con icono y texto. Para un dato incorrecto sumar `.hv-error` y vincular el mensaje al campo con `aria-invalid` y `aria-describedby`. |

Las capturas locales de la etapa 1 se regeneran con `node fuente/test-componentes-edge.cjs Hilvan.html diseno/etapa-1` después de compilar. Los archivos `app-actual` y `componentes` muestran la Campera de entrenamiento en la aplicación vigente y en la muestra de controles. La prueba verifica la variación con ambos botones y el teclado, vuelve a cero y compara el proyecto y la selección con su estado inicial.

#### Cierre de la etapa 1

- Cobertura verificada por identificador y título contra el inventario. Las 158 capturas están asignadas una vez.
- Selector automático y compilación de Windows correctos en las cuatro variantes. El conector se probó con datos ficticios sin red. Se verificó que el HTML autónomo incluye las tres tipografías.
- Edge automatizado sobre la plantilla y el HTML compilado. La prueba de la muestra pasó a 1440 y 1280 px, con contraste de texto de al menos 4,5 a 1, mínimo de 13 px, texto ampliado al 125 %, foco de teclado, mouse y proyecto intacto. Las capturas locales están en `diseno/etapa-1/`.
- La interfaz vigente pasó las regresiones de navegación, teclado e historial. Costuras pasó para 124 bases con descarga, reapertura y comparación de JSON y dibujo vectorial.
- En esta etapa se probaron los controles aislados. No se ensayó la API real, la importación en Audaces ni el uso por un modelista.

### 2 · Mesa, ajustes y avanzado

#### Integración en el programa

- Abrí `Hilvan.html` o `Abrir Hilván.html`. En Inicio, buscá «Campera de entrenamiento» y abrí el resultado. La mesa de escritorio se activa al abrir el molde. Inicio y Biblioteca siguen en la etapa 4.
- En [interfaz.js](../fuente/interfaz.js) se reubican los controles existentes. La barra reúne Archivo, deshacer y rehacer, A+/A−, ayuda, búsqueda, unidad, modo, revisión, vista de la prenda, estado, guardado y exportación. Archivo conserva el acceso a Exportar y reúne Catálogo, Mis moldes y el molde preferido. El zoom está en el lienzo.
- En [mesa.css](../fuente/mesa.css) se definieron la cabecera cálida, el lienzo oscuro, las reglas, la barra vertical y los paneles. Avanzado amplía las herramientas. Para conservar la posibilidad de agrupar los paneles, se mantuvo la disposición compacta como opción «Paneles juntos» y para pantallas angostas.
- En [preferencias.js](../fuente/preferencias.js) se sincronizan las unidades de la barra y de Medidas por pieza. Con Mover y «Ajustar pieza», [medidas-pieza.js](../fuente/medidas-pieza.js) presenta ancho y alto reutilizando el ajuste de medidas existente. Los pasos − y + y los rangos conservan los cálculos de la base. Sin calibración se siguen indicando unidades del dibujo.
- Se corrigieron también «borde derecho» y la indicación de la campera en [diseno-foto.js](../fuente/diseno-foto.js) y [vision-local.js](../fuente/vision-local.js). Se cambiaron textos de proyecto y ficha sin alterar los formatos, el detector ni el intercambio de datos.

#### Cómo comprobarlo

Ejecutá `node fuente/test-componentes-edge.cjs Hilvan.html diseno/etapa-2/pruebas`. En 1440 y 1280 px abre la campera desde la búsqueda de Inicio. Comprueba los dos accesos a Exportar y el retorno del foco, el tamaño del texto, el zoom, el modo avanzado y los ajustes. Cambia el ancho del delantero de 30,2 a 31,2 cm y lo deshace. El ancho inicial corresponde a 302 mm.

Las capturas locales con prefijos `prenda`, `app-actual`, `archivo`, `avanzado` y `medidas` muestran el programa. El prefijo `componentes` identifica la muestra aislada. No se guarda una cantidad de corte a partir de x2 o x4. El aviso de faltantes y la persistencia se implementaron en la etapa 3.

#### Verificación y pendientes

- Pasaron el selector automático, la compilación de Windows de las cuatro variantes y la prueba de la mesa en Edge sobre las fuentes y el HTML autónomo. También pasaron las pruebas de escritorio, foco y pares. El recorrido de costuras en Edge pasó en las 124 bases antes del retoque final de presentación y foco. El conector y las máscaras se probaron con simulaciones.
- La mesa se verificó con capturas de la aplicación. La barra reúne las acciones de escala y medidas. En Mover, si el panel ya muestra las medidas, abajo se destacan los cambios frente al original. No se verificaron la API real, Audaces ni el uso en taller.

### 3 · Datos del taller

- La ficha admite datos parciales y conserva cero y excepciones al completar pendientes. En la campera de 08/08 se pasa de 7 piezas y 181 bordes pendientes a 6 y 139 al completar el delantero.
- [Ficha](../fuente/ficha-tecnica.js) y [datos del taller](../fuente/taller.js) comparten los datos por pieza. [Mesa](../fuente/mesa.js) incorpora el bloque opcional aprobado. [Archivo y exportación](../fuente/moldes.js) verifica la copia y avisa antes de exportar. [Revisión](../fuente/revision.js) abre la ficha y permite volver sin apilar ventanas.
- [Prueba en Edge](../fuente/test-ficha-tecnica-edge.cjs) con descarga y reapertura, proyecto anterior, error de escritura simulado, unidades, márgenes, PDF y comparación de contornos DXF y SVG. La reorganización general de Exportar queda en la etapa 5.

### 4 · Inicio y biblioteca

- Inicio reúne Base, Foto y Archivo. La ilustración de Base muestra trazos de construcción e hilo. La de Foto usa una cámara con encuadre. La búsqueda rápida, recientes y prácticas reutilizan las acciones de la aplicación.
- Desde la mesa se entra por Archivo → Biblioteca. La barra de navegación compartida permite cambiar de origen y volver de una ampliación sin apilar ventanas. La guía conserva los accesos al visor, la carpeta local y la edición de originales sobre copias.
- [Prueba de la biblioteca](../fuente/test-biblioteca-edge.cjs) con navegación, favoritos, filtros, errores y cancelación con una ficha parcial. [Prueba del catálogo](../fuente/test-catalogo-edge.cjs) con contenido de las tarjetas y aviso al redibujar una marca que toca el borde.

#### Alcance del inventario

- Diseñar inicio limpio y con recientes, biblioteca vacía, filtros, sin resultados, carga, fallo de carpeta, reemplazo con edición abierta, detalle, comparación y visor. Mantener la procedencia de las bases y los créditos.
- Integrar [catálogo](../fuente/catalogo.js), `showLibrary`, `commandMatches`, `loadProjectFile`, `openOriginal`, [visor CAD](../fuente/cad.js) y [lote](../fuente/foto-lote.js). Conservar los originales solo por decisión de la persona. Mantener separados ADS experimental, DXF y bases ajustables.
- Probar búsqueda y favoritos, lote anterior ante error, preferido protegido, desvinculación, escala individual y de lote, reapertura y regreso a la mesa.

### 5 · Foto, revisión, exportación y ayuda

Implementada sobre las vistas aprobadas de Foto y Revisión. La salida y la guía reutilizan los cuadros de la mesa. El [informe](../fuente/test-informe-edge.cjs) y la [prueba de salida](../fuente/test-salida-edge.cjs) comprueban el cambio de unidad sin alterar el proyecto. Ver [decisiones, estados y límites de las pruebas](etapa-5/recorridos.md).

La persona puede elegir la base y corregir el contorno sin IA. Al pedir ayuda, distinguir identificar la prenda, sugerir bases y separar el contorno. Mostrar qué se envía antes de compartir datos y qué queda en la PC. La segmentación no establece medidas físicas. Esta etapa rediseña los controles y la revisión de resultados. Cambiar la precisión del detector o las reglas de ajuste requiere una decisión aparte.

- Diseñar por tandas y aprobar antes de implementar cada recorrido. Foto sin archivo, cargando, formato inválido, lectura incompleta y corrección manual. Revisión sin pares, cálculo, propuesta inválida y cancelación. Salida sin escala, con faltantes, preparando, cancelada, fallida y confirmada. Ayuda sin resultados, ejemplo ausente y salida de práctica.
- Integrar [referencia](../fuente/referencia.js), [SAM 2](../fuente/sam2.js), [producto](../fuente/producto.js), [revisión](../fuente/revision.js), [ajuste conjunto](../fuente/ajuste-costuras.js), `saveExport` y [ayuda](../fuente/ayuda.js). Respetar [contratos](../PROMPTS.md), filtros de privacidad, rutas manuales y herramientas opcionales. Separar dibujo, cambios de molde y exportación.
- Probar cambio de foto, calco con y sin escala, contornos propuestos, pares, recortes, historial, aviso antes de exportar, PDF, DXF y SVG. Ensayar prácticas y cierre sin perder edición. Distinguir pruebas simuladas del conector, validación del modelista e importación real en Audaces.

## Asignación de las 158 capturas

Los números conservan el orden del Atlas, incluido el salto de 10/13 a 10/20. El destino identifica el área que integra la función. En 01/03 y 01/08 se registra la transición al tema único. En 05/11 se absorben los controles de la mesa anterior. La integración completa de cada pantalla tiene una sola etapa responsable.

### 01 · Inicio y navegación (8)

Fuentes en `fuente/` · [interfaz.js](../fuente/interfaz.js) · commandMatches, renderCommands, showLibrary / [preferencias.js](../fuente/preferencias.js) · setupTheme, showRecent / [plantilla.html](../fuente/plantilla.html) · startLesson, lotFolderOpen

| Atlas | Pantalla o estado | Etapa | Destino |
| --- | --- | --- | --- |
| 01/01 | Inicio | 4 | Inicio |
| 01/02 | Archivo | 4 | Archivo |
| 01/03 | Preferencias de tema | 4 | Tema único · retirar el selector anterior |
| 01/04 | Prácticas y ejemplos | 5 | Ayuda y Base |
| 01/05 | Buscar herramienta | 4 | Buscador global |
| 01/06 | Búsqueda de costuras | 4 | Buscador → requisito |
| 01/07 | Texto ampliado | 4 | Barra → A+ y A− |
| 01/08 | Modo nocturno | 4 | Tema único · retirar el selector anterior |

### 02 · Catálogo y archivos (18)

Fuentes en `fuente/` · [plantilla.html](../fuente/plantilla.html) · shelfManage, saveOriginal, importBases / [interfaz.js](../fuente/interfaz.js) · showLibrary / [moldes.js](../fuente/moldes.js) · openOriginal, removeOriginals, openLotScale / [cad.js](../fuente/cad.js) · showAds / [preferencias.js](../fuente/preferencias.js)

| Atlas | Pantalla o estado | Etapa | Destino |
| --- | --- | --- | --- |
| 02/01 | Catálogo | 4 | Base → Biblioteca · Incluidos |
| 02/02 | Buscar campera | 4 | Biblioteca · Resultados |
| 02/03 | Mis moldes | 4 | Biblioteca · Sin originales |
| 02/04 | Vincular carpeta | 4 | Biblioteca → Carpeta |
| 02/05 | Mis bases | 4 | Biblioteca · Bases de remera |
| 02/06 | Ejemplos | 4 | Base → Ejemplos |
| 02/07 | Visor de moldes | 4 | Archivo → Visor |
| 02/08 | Ejemplo DXF | 4 | Visor → DXF |
| 02/09 | Edición de DXF | 2 | Mesa · DXF |
| 02/10 | Guardar un original | 4 | Biblioteca → Guardar original |
| 02/11 | Biblioteca de originales | 4 | Biblioteca · Guardados |
| 02/12 | Ampliar original | 4 | Biblioteca → Detalle |
| 02/13 | Comparar originales | 4 | Biblioteca → Comparación |
| 02/14 | Carpeta ADS vinculada | 4 | Biblioteca → Carpeta vinculada |
| 02/15 | Moldes de carpeta | 4 | Biblioteca · Carpeta ADS |
| 02/16 | Visor ADS | 4 | Visor → ADS |
| 02/17 | Edición experimental ADS | 2 | Mesa · ADS experimental |
| 02/18 | Escala del lote | 4 | Mesa → Escala del lote |

### 03 · Foto e identificación (20)

Fuentes en `fuente/` · [interfaz.js](../fuente/interfaz.js) · loadPhoto, showPhotoStep, parsePhotoResponse, reviewBase, applyReading / [prendas.js](../fuente/prendas.js) / [foto-lote.js](../fuente/foto-lote.js) · openLotPhoto / [sewformer.js](../fuente/sewformer.js) · check, show / [plantilla.html](../fuente/plantilla.html) · photoRoutes, photoFacts, photoClue / [PROMPTS.md](../PROMPTS.md)

| Atlas | Pantalla o estado | Etapa | Destino |
| --- | --- | --- | --- |
| 03/01 | Foto pegada | 5 | Foto → Referencia |
| 03/02 | Identificar con IA | 5 | Foto → Identificar con IA |
| 03/03 | Pista de prenda | 5 | Identificar → Pista |
| 03/04 | Consigna | 5 | Identificar → Consigna |
| 03/05 | Respuesta incompleta | 5 | Identificar → Error |
| 03/06 | Propuesta de campera | 5 | Foto → Resultados |
| 03/07 | Corregir lo visible | 5 | Resultados → Corregir |
| 03/08 | Explicación de la propuesta | 5 | Resultados → Motivos |
| 03/09 | Comparación por tarea | 5 | Resultados → Comparar |
| 03/10 | Copia editable | 5 | Mesa → Ajustar con foto |
| 03/11 | Selección manual | 5 | Foto → Elegir molde |
| 03/12 | Moldes de campera | 5 | Elegir molde → Campera |
| 03/13 | Otras herramientas | 5 | Foto → Herramientas |
| 03/14 | Visor externo | 5 | Foto → Visor externo |
| 03/15 | Delimitar a mano | 5 | Foto → Delimitar · error de identificación |
| 03/16 | Corrección por marcas | 5 | Delimitar → SAM 2 opcional · error de identificación |
| 03/17 | Referencia ampliada | 5 | Mesa → Ampliar referencia |
| 03/18 | Comparar con lote de prueba | 5 | Foto → Comparar con Biblioteca |
| 03/19 | Comparar por atributos | 5 | Comparar → Atributos |
| 03/20 | Predicción externa de prueba | 5 | Visor externo → Resultado |

### 04 · Calco y referencia (13)

Fuentes en `fuente/` · [referencia.js](../fuente/referencia.js) · draft, verifyTrace, divideTrace, tracePairs, comparePiece / [silueta.js](../fuente/silueta.js) / [plantilla.html](../fuente/plantilla.html) · markMode, traceTools, traceCheck, traceGuides / [test-foto-molde-edge.cjs](../fuente/test-foto-molde-edge.cjs)

| Atlas | Pantalla o estado | Etapa | Destino |
| --- | --- | --- | --- |
| 04/01 | Dibujar sobre la foto | 5 | Mesa → Calcar |
| 04/02 | Contorno en curso | 5 | Calcar → En curso |
| 04/03 | Pieza cerrada | 5 | Calcar → Cerrado |
| 04/04 | Herramientas avanzadas | 5 | Calcar → Avanzado |
| 04/05 | Mover | 5 | Calcar → Mover |
| 04/06 | Insertar | 5 | Calcar → Insertar |
| 04/07 | Borrar | 5 | Calcar → Borrar |
| 04/08 | Escala | 5 | Calcar → Escala |
| 04/09 | Desplazar | 5 | Referencia → Desplazar |
| 04/10 | Ayuda del calco | 5 | Calcar → Ayuda contextual |
| 04/11 | Calco de práctica | 5 | Práctica → Silueta propuesta |
| 04/12 | Calco aceptado | 5 | Práctica → Calco aceptado |
| 04/13 | Calco editable | 5 | Mesa → Calco editable |

### 05 · Mesa y herramientas (20)

Fuentes en `fuente/` · [interfaz.js](../fuente/interfaz.js) · setDeskB, organizeDesk, chooseDeskPage, switchDeskLayout / [mesa.js](../fuente/mesa.js) · redesk, snapAt, finishPointer / [avisos-trazo.js](../fuente/avisos-trazo.js) · neckline, drawNotice / [uniones.js](../fuente/uniones.js) / [plantilla.html](../fuente/plantilla.html) · pairName, traceKeep

| Atlas | Pantalla o estado | Etapa | Destino |
| --- | --- | --- | --- |
| 05/01 | Mesa de trabajo | 2 | Mesa → Ajustar · Exportar visible en modo normal y en Archivo |
| 05/02 | Herramientas de vista | 2 | Mesa → Vista |
| 05/03 | Vista completa | 2 | Mesa → Avanzado |
| 05/04 | Puntos | 2 | Mesa → Puntos |
| 05/05 | Insertar punto | 2 | Mesa → Insertar |
| 05/06 | Mover pieza | 2 | Mesa → Mover |
| 05/07 | Medir | 2 | Mesa → Medir |
| 05/08 | Uniones | 2 | Mesa → Uniones |
| 05/09 | Biblioteca de uniones | 2 | Uniones → Mis pares |
| 05/10 | Desplazar vista | 2 | Vista y zoom flotante |
| 05/11 | Mesa anterior | 2 | Mesa → Distribución única |
| 05/12 | Lista de piezas | 2 | Mesa → Piezas |
| 05/13 | Revisar | 2 | Mesa → Revisar |
| 05/14 | Datos del archivo | 2 | Archivo → Datos del molde |
| 05/15 | Mesa sin panel izquierdo | 2 | Mesa → Lienzo ampliado |
| 05/16 | Remera ajustable | 2 | Mesa → Remera ajustable |
| 05/17 | Aviso de trazado | 2 | Puntos → Aviso de trazado |
| 05/18 | Guía del escote | 2 | Puntos → Guía |
| 05/19 | Foto ampliada | 5 | Mesa → Foto ampliada |
| 05/20 | Foto con marcas | 5 | Mesa → Marcas |

### 06 · Piezas y medidas (16)

Fuentes en `fuente/` · [piezas.js](../fuente/piezas.js) · duplicate, remove, checkTransform / [producto.js](../fuente/producto.js) · tryCollar, bandCount / [medidas-pieza.js](../fuente/medidas-pieza.js) / [preferencias.js](../fuente/preferencias.js) · viewUnit / [moldes.js](../fuente/moldes.js) · garmentControls / [plantilla.html](../fuente/plantilla.html) · partMark, compareMeasures

| Atlas | Pantalla o estado | Etapa | Destino |
| --- | --- | --- | --- |
| 06/01 | Agregar pieza | 2 | Piezas → Agregar |
| 06/02 | Elegir accesorio | 2 | Agregar → Accesorio |
| 06/03 | Duplicar pieza | 2 | Piezas → Duplicar |
| 06/04 | Quitar pieza | 2 | Piezas → Quitar |
| 06/05 | Cambiar cuello | 2 | Cuello alto → Cambiar |
| 06/06 | Comparar cuellos | 2 | Cuello → Comparar |
| 06/07 | Cuello aplicado | 2 | Cuello → Resultado |
| 06/08 | Opciones de manga | 2 | Manga → Boceto |
| 06/09 | Franjas en el boceto | 2 | Boceto → Resultado |
| 06/10 | Bolsillo aplicado | 2 | Piezas → Bolsillo aplicado |
| 06/11 | Medidas por pieza | 2 | Mesa → Medidas |
| 06/12 | Medidas en milímetros | 2 | Unidad global en la cabecera |
| 06/13 | Ajuste de pieza con foto | 5 | Ajustar → Pieza |
| 06/14 | Cambiar proporciones de prenda | 5 | Ajustar → Prenda |
| 06/15 | Contorno y dimensiones | 2 | Inspector → Pieza |
| 06/16 | Quitar copia | 2 | Piezas → Quitar |

### 07 · Diseño y boceto (19)

Fuentes en `fuente/` · [diseno-foto.js](../fuente/diseno-foto.js) · read, preview, open / [producto.js](../fuente/producto.js) / [boceto-color.js](../fuente/boceto-color.js) / [ficha-ia.js](../fuente/ficha-ia.js) · aiProposal, showAIPreview / [plantilla.html](../fuente/plantilla.html) · designConfirm / [PROMPTS.md](../PROMPTS.md)

| Atlas | Pantalla o estado | Etapa | Destino |
| --- | --- | --- | --- |
| 07/01 | Modificar piezas con foto | 5 | Ajustar → Modificar con foto |
| 07/02 | Ajustes de diseño | 5 | Modificar → Porcentajes |
| 07/03 | Detalles del cálculo | 5 | Modificar → Cálculo |
| 07/04 | Boceto lateral | 5 | Mesa → Boceto |
| 07/05 | Ver prenda | 5 | Mesa → Ver prenda |
| 07/06 | Dibujo técnico | 5 | Ver prenda → Técnico |
| 07/07 | Color de tela | 5 | Ver prenda → Tela |
| 07/08 | Comparar vistas | 5 | Ver prenda → Comparar |
| 07/09 | Zonas de color | 5 | Tela → Zonas |
| 07/10 | Foto de referencia | 5 | Ver prenda → Foto original |
| 07/11 | Consigna de producto | 5 | Foto de producto → Consigna |
| 07/12 | Extensión de ChatGPT | 5 | Ayuda → Extensión opcional |
| 07/13 | Modificar con IA | 5 | Pieza → Copiar ficha |
| 07/14 | Respuesta de IA | 5 | Modificar con IA → Pegá la respuesta de la IA |
| 07/15 | Diseño de campera | 5 | Ajustar → Modificar con foto |
| 07/16 | Dividir pieza | 5 | Una pieza → Dividir |
| 07/17 | Fruncir | 5 | Una pieza → Fruncir |
| 07/18 | Aumentar volumen | 5 | Una pieza → Volumen |
| 07/19 | Dar amplitud | 5 | Una pieza → Amplitud · corregir «borde derecho» |

### 08 · Revisión y costuras (19)

Fuentes en `fuente/` · [revision.js](../fuente/revision.js) · openReview, reviewPattern, proposeCollar / [ajuste-costuras.js](../fuente/ajuste-costuras.js) · propose, invalidate / [costuras.js](../fuente/costuras.js) / [ficha-tecnica.js](../fuente/ficha-tecnica.js) · sessions, pendingField / [campera.js](../fuente/campera.js) / [manga-mesa.js](../fuente/manga-mesa.js) / [recorte-manga.js](../fuente/recorte-manga.js) / [recorte-color.js](../fuente/recorte-color.js) / [tramos.js](../fuente/tramos.js)

| Atlas | Pantalla o estado | Etapa | Destino |
| --- | --- | --- | --- |
| 08/01 | Tareas de revisión | 5 | Mesa → Revisar |
| 08/02 | Bordes para coser | 5 | Revisar → Ajustar bordes |
| 08/03 | Comparación de largos | 5 | Ajustar bordes → Vista previa |
| 08/04 | Informe de cambios | 5 | Vista previa → Detalle |
| 08/05 | Reglas de ajuste | 5 | Ajustar bordes → Avanzado |
| 08/06 | Informe del molde | 5 | Revisar → Informe |
| 08/07 | Configuración de revisión | 5 | Informe → Criterios |
| 08/08 | Ficha técnica | 3 | Revisar → Ficha técnica |
| 08/09 | Medidas de la muestra | 3 | Ficha → Cantidad de corte con confirmación por pieza |
| 08/10 | Recorte del delantero | 5 | Revisar → Delantero |
| 08/11 | Propuesta de delantero | 5 | Delantero → Vista previa |
| 08/12 | Recorte de manga | 5 | Revisar → Manga |
| 08/13 | Propuesta de manga | 5 | Manga → Vista previa |
| 08/14 | Ajuste de cuello | 5 | Revisar → Cuello y tapacierre |
| 08/15 | Propuesta de cuello | 5 | Cuello → Validación · 83 mm, falta tolerancia |
| 08/16 | Revisar con foto | 5 | Informe → Con foto |
| 08/17 | Paneles de la foto | 5 | Informe → Paneles de la foto |
| 08/18 | Recorte por color | 5 | Paneles → Recorte por color |
| 08/19 | Confirmar recorte por color | 5 | Recorte → Confirmación |

### 09 · Guardado y exportación (5)

Fuentes en `fuente/` · [mesa.js](../fuente/mesa.js) · showSaveState, saveState, exportControls, saveExport / [moldes.js](../fuente/moldes.js) · patternState, openPattern, writeDesign / [interfaz.js](../fuente/interfaz.js) · loadProjectFile / [plantilla.html](../fuente/plantilla.html) · exports

| Atlas | Pantalla o estado | Etapa | Destino |
| --- | --- | --- | --- |
| 09/01 | Exportar copia | 5 | Barra superior y Archivo → Exportar |
| 09/02 | Contornos para exportar | 5 | Exportar → Contornos |
| 09/03 | Menú de archivo | 4 | Archivo → Proyecto editable y Exportar |
| 09/04 | Escala | 2 | Mesa → Medir y calibrar |
| 09/05 | Guardar proyecto | 2 | Barra → Guardar proyecto |

### 10 · Ayuda y prácticas (16)

Fuentes en `fuente/` · [ayuda.js](../fuente/ayuda.js) · jacketLesson, lessonReview, lessonEnd / [plantilla.html](../fuente/plantilla.html) · startLesson, lessonChoice / [interfaz.js](../fuente/interfaz.js) · focusReview / [ajuste-costuras.js](../fuente/ajuste-costuras.js)

| Atlas | Pantalla o estado | Etapa | Destino |
| --- | --- | --- | --- |
| 10/01 | Guía visual | 5 | Ayuda → Guía visual |
| 10/02 | Manga y puño | 5 | Guía → Manga y puño |
| 10/03 | Agregar foto | 5 | Guía → Agregar foto |
| 10/04 | Interpretar foto | 5 | Guía → Interpretar foto |
| 10/05 | Ajustes de forma | 5 | Guía → Ajustes de forma |
| 10/06 | Puntos y curvas | 5 | Guía → Puntos y curvas |
| 10/07 | Uniones | 5 | Guía → Uniones |
| 10/08 | Bases y DXF | 5 | Guía → Bases y DXF |
| 10/09 | Visor ADS | 5 | Guía → Visor ADS |
| 10/10 | Modificar con IA | 5 | Guía → Modificar con IA |
| 10/11 | Medidas por pieza | 5 | Guía → Medidas por pieza |
| 10/12 | Guardar y exportar | 5 | Guía → Guardar y exportar |
| 10/13 | Buscar en la guía | 5 | Guía → Búsqueda |
| 10/20 | Tutorial de Campera | 5 | Ayuda → Práctica de campera |
| 10/21 | Tutorial de Camisa | 5 | Ayuda → Práctica de camisa |
| 10/22 | Tutorial de Pantalón | 5 | Ayuda → Práctica de pantalón |

### 11 · SAM 2 local (4)

Fuentes en `fuente/` · [sam2.js](../fuente/sam2.js) · samRefine, samUse / [plantilla.html](../fuente/plantilla.html) · scanJacket, samMode, samFiles / [vision-local.js](../fuente/vision-local.js)

| Atlas | Pantalla o estado | Etapa | Destino |
| --- | --- | --- | --- |
| 11/01 | Herramientas con SAM 2 | 5 | Foto → SAM 2 opcional |
| 11/02 | Análisis en curso | 5 | SAM 2 → En curso |
| 11/03 | Resultado local | 5 | Delimitar → Resultado local · error de identificación |
| 11/04 | Revisión del contorno | 5 | Delimitar → Corregir · error de identificación |

**Control de cobertura.** Etapa 1 transversal, sin pantallas integradas. Etapa 2 con 36 capturas, etapa 3 con 2, etapa 4 con 24 y etapa 5 con 96. Total de 158 identificadores únicos.
