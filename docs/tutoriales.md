# Ejemplos y recorridos de Hilván

[Inicio](../README.md) · [Guía vigente](guia.md) · [Desarrollo](#desarrollo) · [Licencias](../NOTICE.md)

## Guía visual de la mesa actual

Abrí [De la foto al molde](recorrido.html) desde la carpeta descargada. Mantené la carpeta `recorrido` junto a `recorrido.html`. Los ejemplos se pueden seguir sin conexión.

- [Pasos 1 a 4](recorrido.html#paso-01) · Calcar una remera, controlar la escala y mover un punto.
- [Pasos 5 a 10](recorrido.html#paso-05) · Descargar el dibujo de un buzo, copiar la lectura ficticia, corregir detalles y comparar una pieza con la referencia.
- [Pasos 11 a 18](recorrido.html#paso-11) · Ajustar manga y puño, dividir la campera por el delantero y comparar tela y dibujo técnico.
- [Pasos 19 a 22](recorrido.html#paso-19) · Guardar la edición, exportar guías y comparar bases en Mis moldes.

## Otros recorridos

Estos recorridos conservan los ejemplos de las versiones 0.23 y 0.24. En la mesa actual, la primera edición de escritorio abre en B. Consultá la [guía de la mesa](guia.md#cambiar-de-mesa) si un control cambió de lugar.

[Primeros pasos](#primeros-pasos) · [Editar y medir](#editar-y-medir) · [Usar una foto](#de-la-foto-al-molde) · [Guardar y exportar](#qué-archivo-usar) · [Preguntas frecuentes](#preguntas-frecuentes)

## Mesa de trabajo · 0.24

**Delantero y manga en el mismo proyecto.** En **Campera raglán con paneles**, hacé los ajustes de forma antes de dividir las piezas. Aplicá el primer recorte, abrí **Revisar molde** y elegí el otro. Los dos órdenes funcionan. Vas a ver diez piezas, u once si la línea también atraviesa el panel del torso. Guardá la copia en JSON para recuperar los controles de la curva y los pares.

**Recorridos entre paños.** Los pares que permanecen completos se pueden editar en **Mis pares**. Cuando la división atraviesa un recorrido, la revisión muestra los tramos identificados, el sentido y el total por lado. [Guía del doble recorte](guia.md#delantero-y-manga-en-la-misma-copia).

**Pares en el recorte de manga.** Con la campera raglán, guardá tus recorridos en **Uniones → Mis pares**. Abrí **Recorte curvo de manga**, elegí un lateral y tocá **Ver propuesta**. La lista indica qué pares quedan en el original porque cruzan la división. Elegí **Dos paños unidos → Crear copia en la mesa**. El JSON recupera las nueve piezas. Con **Deshacer** podés volver a la manga entera y sus pares incluso después de reabrir el archivo.

**Recorte con ajustes previos.** La campera raglán con paneles admite el recorte de delantero después de cualquiera de sus once ajustes de costura. Por ejemplo, probá **Ruedo y banda** con **+5 %** y aplicá el ajuste. La propuesta usa el largo de cada borde ajustado para ubicar las marcas del panel y la espalda.

**Recorte después del tutorial.** En la campera, salí del tutorial y tocá **Delantero · Definir alturas**. Ingresá 45 % en el cierre y 57 % en el panel. Activá la continuación, tocá **Calcular propuesta** y confirmá el recorte. Elegí **Abrir copia de 10 piezas**. Así ves el recorte en la mesa y conservás la manga y el puño ajustados. **Calcular propuesta** solo actualiza la vista previa. Podés deshacer la división.

El catálogo permite buscar uniones antes de abrir un molde. En la mesa podés guardar hasta 40 pares manuales y ver el contorno de bolsillos y refuerzos sobre la pieza. Si un accesorio toca o cruza el borde aparece un aviso. También podés indicar una distancia mínima al borde en mm. El recorte conserva los pares nombrados cuando se puede identificar el recorrido completo de ambos lados. [Cómo usar las nuevas herramientas](guia.md#uniones-y-accesorios).

Para practicar con otra prenda, buscá **Camisa de vestir** en el inicio. Abrí la tarjeta y elegí **Revisar → Ajustar costuras**. Probá **+5 %** para comparar la manga y el puño. El dibujo y la tabla en mm muestran el resultado antes de aplicarlo. En pantallas chicas, **Ajustes ↓** te lleva a los controles y **Molde ↑** vuelve al dibujo.

El buscador de herramientas comparte los nombres de los controles con la mesa y la consulta de catálogo. Usá **Ctrl + K** para buscar una acción. Encontrá el recorrido completo en la [guía](guia.md#ajustar-costuras-en-conjunto).

## Ajustes de costura

En **Revisar molde → Ajustar costuras en conjunto** elegí la unión, indicá el cambio de largo y compará las piezas antes de aplicar. Para empezar, abrí **Camisa de vestir** y probá **Boca de manga y puño** con 5 %. Conservá el original y guardá la edición en JSON.

- **113 bases** con 778 relaciones de recorrido y proporción, contando los lados declarados por separado. Incluye 20 bases con puños de manga.
- **Escote, pie y cuello** en camisas, con dos comprobaciones de recorrido. También hay ajustes de capuchas, sisas, paneles, costados, pretinas, botamangas y bolsillos según la construcción.
- **Recorte curvo de manga** en la campera raglán con paneles, con copia editable y reapertura.

[Cobertura por prenda](costuras.md) · [Práctica y límites](guia.md#ajustar-costuras-en-conjunto) · [Motor de ajustes](../fuente/ajuste-costuras.js) · [Prueba de navegador](../fuente/test-costuras-edge.cjs)

Las uniones sin correspondencia conocida necesitan identificación manual. El modelista revisa la confección y el calce. No usar para corte.

## Novedades de la 0.24

- Elegí **cm** o **mm** junto al zoom y **A+** para agrandar el texto. Las preferencias y los favoritos del catálogo quedan en el navegador cuando admite almacenamiento local.
- Tocá **+** o **−** para retocar. Las piezas afectadas se destacan en turquesa. En ajustes compatibles con escala, tocá el valor para escribir cuánto querés sumar o restar. [Cómo ajustar una medida](guia.md#ajustes-de-forma).
- Encontrá hasta cinco proyectos de la pestaña en **Proyectos recientes**. Guardá el JSON antes de cerrar. Al deshacer hasta el estado inicial o el último guardado confirmado, desaparece el aviso de cambios pendientes.
- En **Identificar con IA**, ampliá la referencia para comprobar qué prenda estás eligiendo.

## Primeros pasos

**En la rama principal, después de v0.23**, podés buscar por prenda o detalle desde el inicio. La mesa oscura reúne la referencia, las piezas y los ajustes a la derecha. **Buscar herramienta** (Ctrl + K) ubica acciones por palabras de taller. **Archivo** reúne la remera ajustable, los ejemplos y el visor. [Medidas por pieza](guia.md#medidas-por-pieza) compara cada contorno con el original. La descarga fija de v0.23 conserva la interfaz anterior.

1. Extraé el ZIP completo. En Windows, pegá tus ADS en **Agregar moldes** y hacé doble clic en **[Abrir Hilvan con moldes.cmd](../Abrir%20Hilvan%20con%20moldes.cmd)**. Se abre el navegador predeterminado. También podés usar **[Abrir Hilván.html](../Abrir%20Hilván.html)** con Edge o Chrome y elegir la carpeta manualmente. Conservá la carpeta `fuente` junto a los accesos.
2. Elegí **Remera boxy** para seguir este ejemplo. Si ya tenés un ADS, un DXF 2D de texto o una edición JSON, usá **Abrir molde o edición**. El catálogo incluye 113 bases, incluidas 64 deportivas y cinco moldes de autor.
3. Tocá **Manga x2** en la lista de piezas. A la derecha vas a ver el ancho y alto máximos, el perímetro aproximado y los puntos del contorno. Si aparece **u**, usá **Medir** con una distancia real conocida para definir la escala.
4. Probá **Puntos** para retocar el borde y **Superponer** para comparar con el original. Usá **Guardar proyecto** para retomar el trabajo otro día.

## Novedades de Hilván 0.23

### Encontrar y guardar moldes

- **Una búsqueda para la carpeta y el catálogo.** En [Mis moldes](guia.md#buscar-en-mis-moldes) y [Catálogo](guia.md#ver-los-moldes-locales-en-el-catálogo) podés filtrar por origen. La carpeta ADS aparece en azul, los guardados del navegador en violeta y los diseños de autor en verde. Ampliá una miniatura y recorré los resultados con las flechas, incluso entre páginas.
- **Prendas sin rótulo.** Si los nombres no ayudan, Hilván [estima la categoría por los contornos](guia.md#reconocer-prendas-por-la-forma). Compara el escote, las mangas, las tiras, la cintura y los paneles con el cuerpo. Buscá «forma» para revisar las estimaciones. Si las señales se contradicen, el molde queda disponible para elegir a mano.
- **Guardados por elección.** Probar un molde ya no llena la biblioteca. **Guardar base en Mis moldes** y **Usar como molde preferido** conservan la base en el navegador. **Guardar proyecto** conserva los retoques y la foto en un JSON. Podés quitar un original o limpiar los resultados filtrados de todas las páginas sin quitar el principal.

### Elegir una base a partir de la foto

| Si trabajás con… | Qué cambia |
| --- | --- |
| [Tu carpeta ADS](#comparación-con-una-biblioteca-privada) | Al pegar la lectura, una tarjeta azul muestra la copia candidata y sus ajustes. Hilván compara las proporciones y los detalles visibles, respeta la base fijada y calcula los cambios sobre las piezas del ADS. Podés elegir la alternativa del catálogo o deshacer la adaptación. |
| Remeras de manga corta | Si falta la amplitud o el largo, Hilván evita priorizar un ADS con una proporción supuesta. Podés marcar el cuerpo en **Comparar con mi lote**. |
| [Remeras DXF](guia.md#adaptar-remeras-dxf-con-una-foto) | La mesa supera el tope anterior de 30 candidatos. Revisa todos los originales por tandas, reutiliza los perfiles calculados e indica cuántos son compatibles y por qué se excluyeron otros. El selector del conector de Windows mantiene su límite de 30 archivos y 4 MB en total. |

### Escala y retoques

- **[Escala del lote ADS](guia.md#escala-del-lote-ads).** Si calibraste una pieza retocada, esa medida queda en la copia aunque restaures las barras o reabras el JSON. Las ediciones anteriores conservan su escala individual. Para compartirla, calibrá el original sin retoques, contrastá otra distancia y confirmá el alcance.
- **[Modificar con IA](guia.md#modificar-una-pieza-con-ia).** Antes de aplicar una propuesta, Hilván rechaza cruces, pliegues y superposiciones en los bordes modificados. Las curvas se comprueban por aproximación. Revisá la vista previa y las uniones.

### Menos texto y consultas a la IA

El [Asistente de moldería para Brave](guia.md#asistente-de-moldería-en-brave) facilita la búsqueda de una base por foto y los retoques de forma con JSON. En **Identificar con IA** o **Modificar con IA** elegí **Preparar en ChatGPT**. Confirmá qué querés compartir, enviá el mensaje en tu sesión y volvé a **Traer respuesta de ChatGPT** para revisar la propuesta en Hilván. La extensión es opcional y funciona sin clave de API. También conserva **Ver prenda**.

Al cargar la primera foto, Hilván prepara **Detectar por la foto**. También podés elegir una prenda en **Dar una pista**. La [consigna visual](../PROMPTS.md#foto-con-varias-prendas-en-la-mesa) pide rasgos visibles sin enumerar moldes. Podés corregir el tipo de prenda y vincular la carpeta después de pegar la respuesta. Hilván prioriza los ADS compatibles en tu equipo. Si la comparación es incierta, revisá las alternativas o elegí un original de **Mis moldes**.

El **conector opcional de Windows** interpreta la foto en una consulta paga y deja la selección en el equipo. Con los tres ejemplos, podés pedir selección y revisión juntas en una segunda consulta. Si esa revisión falla, la mesa conserva la lectura inicial. Para retocar una pieza, el conector compacta las coordenadas sin perder numeración ni tiradores y muestra los tokens informados por la API.

**Arranque y pruebas.** La biblioteca se inicia después de cargar todas las fuentes. Se redujeron las comparaciones al actualizar guardados y se separaron las [pruebas del empaquetado de Windows](#desarrollo).

## Editar y medir

### Cambiar el conjunto o una pieza

En **Catálogo → Bermuda**, llevá **Largo** a +10 %. El delantero pasa de 53,5 a 58,85 cm y el tiro se conserva. Si cambiás **Cintura**, también se ajusta el largo de la pretina. Podés regular por separado el tiro, el ancho de pierna y el alto de la pretina.

**Ajustar pieza** permite variar el ancho y el alto de un bloque hasta un 10 % por eje. **Ajustar prenda** vuelve al conjunto. Los 113 moldes tienen [controles según su tipo](guia.md#ajustes-de-forma).

Para empezar desde cero, elegí **Crear remera ajustable** al inicio o al cargar tu propia foto. Podés cambiar entre Entallada, Recta y Amplia y usar **Forma** sin interpretar la imagen.

### Trabajar con un DXF propio

1. En **Visor ADS / DXF**, elegí una carpeta y buscá el archivo por nombre. Para ensayar sin archivos propios, usá **Probar DXF**. Si Hilván no recupera los contornos de un ADS, podés asociar manualmente el DXF exportado del mismo molde y talle. El vínculo dura esa sesión.
2. Revisá las capas y abrí una copia en la mesa. Consultá **Datos del DXF** para saber si se omitieron elementos. El [visor](guia.md#visor-de-moldes) reconoce líneas, círculos, arcos, polilíneas 2D y bloques simples.
3. Usá **Mover** para desplazar los trazos de una pieza y **Puntos** para retocar un contorno cerrado en la capa elegida. Si modificás las proporciones de un bloque con **Ajustar pieza**, revisá todas sus capas.
4. Compará con **Superponer**. En los ajustes de DXF, **Restaurar** vuelve las barras visibles a cero, incluidas las propuestas para el catálogo. Conserva los retoques de puntos y la adaptación específica de remera DXF. **Restaurar original** también quita esos cambios.

### Comparar dos costuras

Para revisar el lateral de una remera, seleccioná el delantero, presioná **U** y marcá los dos extremos del costado. Repetí en la espalda para definir el borde B. **Uniones** mide el camino sobre el contorno. Si se resalta el tramo equivocado, elegí **Otro lado**. La recta solo mide la distancia entre extremos.

Retocá un punto y volvé a **Uniones** para ver cuánto cambió la diferencia. El JSON de edición conserva ambos recorridos. El modelista decide si esa diferencia corresponde al embebido previsto o requiere una corrección. [Cómo marcar y revisar bordes](guia.md#comparar-bordes-en-un-dxf-o-en-el-catálogo).

## Ver prenda

**Ver prenda** funciona sin instalar nada. Guardá el boceto en PNG o copiá la imagen y el prompt en ChatGPT o Gemini. Para generar la foto, iniciá sesión en OpenAI o Google según el servicio. Si usás Brave, podés desplegar **Instalar extensión para ChatGPT** para [activar el pegado automático](guia.md#ver-prenda). El envío siempre queda a tu cargo.

## De la foto al molde

Hacé una captura con **Win + Mayús + S** y pegala en Hilván con **Ctrl + V**. También podés arrastrar una imagen o elegirla desde un archivo. Si empezás por la foto, se conserva al abrir el primer DXF o molde del catálogo. Si ya estás editando, **Cambiar foto** conserva el trabajo.

Si la foto muestra un conjunto, elegí la prenda en la mesa. Con **Short** podés comparar las alternativas con la referencia y abrir una copia. En **Catálogo → Deportiva** hay 64 borradores. Probá buscar «bolsillo celular», «medio cierre» o «panel lateral».

Para pedir una sugerencia usá **Copiar consigna**. Aclará cuál te interesa, por ejemplo «la negra de la izquierda». Pegá la foto autorizada y la consigna en un mismo mensaje de ChatGPT. Al pegar el JSON de respuesta, revisá la base, las observaciones y las dudas antes de abrirla. [Alcance y ejemplo](guia.md#elegir-una-prenda).

Desde el inicio, pegá una foto frontal de una sola prenda extendida sobre fondo liso. Si Hilván distingue la silueta, compara el catálogo incluido y la carpeta ADS vinculada y muestra opciones sin pedir marcas ni clave de API. Las tarjetas con **Adaptar copia** indican qué barras van a cambiar. Elegí la copia y revisá la superposición. **Ctrl+Z** revierte la propuesta completa.

**Detectar por la foto** también permite calcular ajustes para la base elegida. **Incluir también los controles del catálogo en la consulta a ChatGPT** sigue disponible si querés que el chat proponga valores específicos de sus controles. [Ejemplo de JSON](../PROMPTS.md#foto-con-varias-prendas-en-la-mesa).

| Etapa | Qué aporta Hilván | Qué revisa el modelista |
| --- | --- | --- |
| Elegir una base | Muestra la sugerencia del catálogo o compara bases propias compatibles. | Que el corte y las proporciones tengan sentido. |
| Adaptar una copia | Muestra los cambios propuestos según la prenda y permite superponer el original en línea punteada. | Qué conservar de la base y qué detalles faltan en la foto. |
| Retocar | Permite mover piezas, insertar vértices, modificar curvas y deshacer. | Cómo se relacionan las piezas, las capas, los márgenes y los piquetes. |
| Controlar | **Uniones** compara recorridos entre puntos y muestra la diferencia. | Si los bordes son los correctos y cuánto embebido o tolerancia admite la prenda. |
| Retomar | **Guardar base en Mis moldes** agrega el molde a **Mis moldes**. **Guardar proyecto** conserva los cambios en un archivo. | Qué versión usar y qué comprobar con una muestra. |

La adaptación por foto de **DXF propios** requiere remeras compatibles con unidades declaradas y piezas identificables. La mesa revisa por tandas todos los originales disponibles, informa cuántos son compatibles y limita los cambios propuestos al 3 % en ancho, 5 % en largo y 7 % en manga. La IA interpreta rasgos visibles y Hilván calcula la geometría localmente. Una foto sin escala no aporta medidas físicas exactas. [Preparar las bases DXF y revisar la propuesta](guia.md#adaptar-remeras-dxf-con-una-foto).

## Probar un retoque sin cuenta ni API

**Objetivo** · Alargar 10 mm la manga de la remera boxy del catálogo sin modificar su copa.

1. Abrí **Remera boxy** desde el inicio y elegí **Manga x2** sin editarla.
2. Entrá en **Modificar con IA → Respuesta**. Pegá esta respuesta de ejemplo y tocá **Vista previa**.

```json
{
  "format": "HilvanCambios1",
  "ref": "Hb2810fad",
  "unidad": "mm",
  "cambios": [
    { "punto": 18, "dx": 0, "dy": 10 },
    { "punto": 19, "dx": 0, "dy": 10 }
  ]
}
```

3. Compará el trazo naranja con el verde. El alto pasa de **250 a 260 mm**, el ancho sigue en **316,69 mm** y los primeros 17 puntos se conservan. Solo se desplazan los dos extremos del ruedo.
4. Elegí **Descartar** o **Aplicar a la copia**. Podés deshacer el conjunto con **Ctrl + Z**.

El ejemplo está ligado a esa geometría. Si la referencia no coincide, verificá la pieza y la edición. No reemplaces la referencia a mano.

### Consultar otra pieza con IA

En **Modificar con IA → Pedido** escribí el cambio y tocá **Copiar JSON**. Pegalo en tu asistente. La ficha incluye el pedido opcional, unidades, dimensiones, vértices numerados, tiradores de curva y formato de respuesta. Si escribís un pedido y la pieza tiene escala en mm, el texto copiado y la extensión usan filas compactas. **Descargar ficha** guarda los mismos datos con las claves de cada vértice para mantener la compatibilidad con versiones anteriores. Para probar con un asistente externo usá material ficticio o expresamente autorizado. Un pedido posible para la manga del ejemplo sería

> Alargá 10 mm la manga desde el ruedo. Conservá la copa y el ancho de la boca. Si no podés identificar el ruedo, preguntame. Devolvé solo el JSON indicado en formatoDeRespuesta.

Con escala definida se admiten hasta 24 vértices distintos por propuesta y hasta 30 mm de desplazamiento por vértice. Si ya marcaste bordes en **Uniones** sobre la pieza DXF, la vista previa compara sus recorridos. Las otras capas y piezas quedan iguales. Hilván verifica el formato y la referencia. El control de la forma y las costuras sigue en manos del modelista.

## Qué archivo usar

**Podés probar moldes sin llenar Guardados.** Para conservar un original en el navegador elegí **Mis moldes → Guardar base en Mis moldes**. **Usar como molde preferido** también lo guarda y lo destaca al iniciar. Para conservar los retoques y la foto usá **Guardar proyecto** y guardá el JSON junto a tu copia de trabajo.

En **Mis moldes → Guardados**, usá **Quitar** para un solo original o **Limpiar guardados** para quitar los resultados de la búsqueda en todas las páginas. La limpieza en bloque protege el principal. Los archivos del disco y la edición abierta se conservan. Los ADS de la carpeta vinculada siguen en azul, separados de los guardados.

| Necesidad | Archivo | Contenido |
| --- | --- | --- |
| Seguir trabajando en Hilván | **Guardar proyecto** · JSON | Geometría o base, cambios, escala y foto si la hay. En DXF conserva el texto original. Mantenelo en privado. |
| Consultar una pieza | **Ficha para IA** · JSON | Pedido opcional, contorno y medidas de una pieza. Excluye foto, archivo de origen y nombres de archivo. La forma sigue siendo información sensible. |
| Revisar una respuesta | **HilvanCambios1** · JSON | Desplazamientos en mm que se pegan en **Modificar con IA → Respuesta**. Requieren vista previa y confirmación. |
| Mostrar la silueta | **SVG** | Contornos editables de las capas visibles. Con escala, el lienzo declara su tamaño en mm. |
| Probar en Audaces | **DXF para Audaces (cm)** | Coordenadas y unidad en centímetros. El nombre termina en `-audaces-cm.dxf`. |
| Usar un CAD en milímetros | **DXF (mm)** | Los mismos trazos en milímetros. El nombre termina en `-guia-mm.dxf`. |

En **Exportar**, compará el ancho y el alto de la pieza seleccionada con la que se abre en el otro programa. Una manga de 260 mm debe medir 26 cm de alto. Si el destino pide unidad, elegí la del archivo. Ante diferencias, detené el intercambio y revisá la escala. La importación en Audaces está pendiente de validación.

Ambas guías DXF requieren escala, aproximan curvas con segmentos y omiten textos y puntos sueltos. Si el molde figura sin escala, usá **Medir** con una distancia conocida en la unidad seleccionada en la mesa. La unidad de la mesa y la edición guardada se conservan.

### Llevar el ejemplo a FashionCraft

Con la modificación aplicada, elegí **Exportar → DXF (mm)**. En FashionCraft 0.2.7, abrí un proyecto vacío y elegí **Importar DXF / SVG → Elegir DXF**. Verificá que reconozca milímetros, los cuatro contornos y la manga de 260 mm de alto antes de añadir las piezas.

En la prueba, las piezas aparecieron sueltas al lado del avatar y sin costuras. La etiqueta «Manga x2» produjo una sola pieza. El importador asignó hilo a 90° por falta de línea de hilo. Para probar el drapeado hay que preparar la segunda manga, revisar el hilo, ubicar las piezas y definir las uniones en FashionCraft. El DXF guía no incluye esas decisiones ni la configuración de la tela.

## Preguntas frecuentes

**¿Por qué veo «u»?** Hilván desconoce la escala. Marcá con **Medir** dos puntos cuya distancia real conozcas, ingresala en la unidad indicada y comprobá otra medida independiente. Si no coincide, frená antes de exportar.

**¿Por qué hay un aviso de cambios después de guardar?** Si el navegador descargó el JSON, comprobá que esté en Descargas antes de pulsar **Ya lo verifiqué**. Para retomarlo, usá **Abrir molde o edición**.

**¿Qué puedo compartir con un asistente?** La ficha de una pieza excluye la foto y el archivo original, aunque conserva la geometría. Revisá qué datos tenés autorización para compartir. El JSON de edición puede incluir la foto y el DXF completo.

## Ejemplos de foto y biblioteca ADS

### Ajustes de forma a partir de una foto

El modo opcional **Incluir también los controles del catálogo en la consulta a ChatGPT** permite ajustar 23 categorías además de la remera de manga corta. La consigna describe las piezas y los controles de las bases incluidas. Por ejemplo, podés comparar el ancho de pierna de dos pantalones o revisar el vuelo de una falda.

| Si querés… | En Hilván |
| --- | --- |
| Ver qué cambiaría | Pegá el JSON en **Identificar con IA**. El resumen muestra la base, los rasgos visibles, las dudas y los valores anteriores y propuestos. |
| Probar la propuesta | Tocá **Aplicar ajustes de forma**. Se superpone la copia al original. Podés mover las barras o deshacer todo el paso con **Ctrl+Z**. |
| Conservar un retoque | En la misma base, un campo omitido o en `null` deja la barra como está. Un `0` la devuelve al valor inicial. Repetir la propuesta no acumula cambios. |
| Usar una respuesta anterior | Los JSON de cinco campos siguen abriendo la base sugerida. Las remeras de manga corta conservan su lectura de nueve campos. |

**Ejemplo para probar sin enviar una foto.** Pegá una imagen de prueba en Hilván, abrí **Identificar con IA**, elegí **Bermuda** y pegá esta respuesta simulada. Antes de confirmar, buscá un aumento del 3 % en el ancho de pierna y una reducción del 2 % en el largo. La cintura queda como estaba.

```json
{"prenda":"Bermuda","visible":true,"base":"Bermuda amplia","rasgos":"Pierna ancha y ruedo algo más corto.","dudas":"Cintura oculta.","ajustes":{"legWidth":3,"legLength":-2,"waist":null},"proporcion":null,"detalles":[]}
```

Los ajustes son posiciones de las barras entre −10 y 10. La unidad depende de la base. Hilván bloquea controles ajenos, valores fuera de rango y claves repetidas. Las pruebas de integración usan respuestas simuladas. El modelista sigue a cargo de verificar el parecido, la escala, las uniones y el calce.

### Comparación con una biblioteca privada

El programa incluye 113 moldes de catálogo y la carpeta **Agregar moldes** vacía. Podés pegar ADS sueltos o subcarpetas completas. Cada vez que abrís el iniciador de Windows, Hilván vuelve a leerlos y muestra las omisiones en **Carpeta de moldes**. Podés usar el catálogo aunque la carpeta esté vacía.

**¿Tus archivos se llaman 001.ads, 002.ads o algo parecido?** Hilván compara los contornos de las piezas con las bases incluidas para estimar la prenda. Buscá **Estimado por forma** en **Mis moldes** o **Catálogo**. Esos moldes también participan en **Identificar con IA**. Si la sugerencia es dudosa, revisá la miniatura. Podés [corregir la categoría con una subcarpeta](guia.md#reconocer-prendas-por-la-forma). Todo el cálculo queda en tu equipo.

El reconocimiento comprueba el escote, las mangas y las proporciones de piezas pequeñas, como las tiras de cuello y cintura. También compara chalecos. Si las señales se contradicen, el molde puede quedar en **Sin clasificar**, disponible para abrirlo a mano.

El iniciador usa Windows PowerShell y .NET Framework. Abre una página temporal local con los archivos de la sesión. Windows la elimina al finalizar el iniciador, normalmente a los 90 segundos. La pestaña sigue funcionando. Para actualizar la biblioteca, guardá la edición y volvé a abrir el iniciador. Mantené en privado la carpeta con tus moldes y tus ediciones.

Con **Empezar con una foto**, el [comparador del taller](guia.md#comparar-con-mi-lote) ordena candidatas por proporciones. Podés corregir el recuadro, filtrar por prenda, calibrar con una distancia conocida en centímetros y adaptar una copia editable. La foto por sí sola no determina medidas reales. Si solo tenés ADS sueltos, podés seguir abriéndolos desde el visor.

**Identificar con IA** compara localmente el catálogo de la prenda, los ADS del grupo activo y los originales guardados que puede identificar. En **Comparación local** revisá cuántos encontró por origen. Si la carpeta está desvinculada, podés vincularla sin repetir la consulta. **Ver opciones de mi carpeta** permite comparar ADS y catálogo.

La [comparación por construcción](guia.md#comparar-con-mi-lote) cubre las 24 categorías del catálogo y las camisolas y bóxers de la carpeta. Abrí **Rasgos de la prenda** para marcar lo que ves. Las explicaciones distinguen rótulos, estimaciones geométricas y detalles pendientes de verificar. Solo se abre una copia cuando la elegís. Los moldes y sus nombres quedan en tu computadora.

En **Ver opciones de mi carpeta**, elegí una tarjeta para ver el **Frente estimado**. Hilván combina los contornos que puede relacionar y compara el ancho a distintas alturas cuando la referencia lo permite. El dibujo es una proyección plana sin escala. [Cómo interpretar la silueta](guia.md#comparar-con-mi-lote).

En las categorías distintas de la remera de manga corta, Hilván usa la relación visual entre ancho y largo y limita los cambios a ±3 % de ancho y ±5 % de largo. Si la proporción falta o cambiás de familia, podés marcarla en la foto. Guardá en privado las ediciones JSON porque pueden contener la imagen y los contornos.

### Lectura directa de ADS

1. Abrí un archivo con **Abrir molde o edición** o una carpeta con **Visor ADS / DXF → Elegir carpeta**. **Solo ADS editables** permite encontrar los archivos en los que se recuperaron contornos.
2. En una fila **Editar**, compará el dibujo con la miniatura. Si faltan piezas o cambia una curva, frená. **Vista** indica que solo se recuperó la miniatura. También podés asociar un DXF exportado del mismo original.
3. Usá **Editar copia del ADS** para retocar puntos y curvas sin abrir Audaces. La copia empieza en unidades de dibujo o en [cm estimados](guia.md#centímetros-en-los-ads) si el trazado pertenece a la biblioteca vinculada. Para exportar DXF, calibrá con **Medir** o usá una [escala del lote](guia.md#escala-del-lote-ads) comprobada para ese grupo. Solo se puede compartir una calibración tomada sobre el original sin retoques. Si el archivo no registra cómo se calibró, volvé a medir antes de compartir.
4. **Guardar proyecto** genera un JSON `HilvanADS1` con los contornos recuperados, los retoques, las uniones, la escala y la foto opcional. Hilván puede reabrirlo sin el ADS. Conservá el original por separado.

El [lector experimental](guia.md#editar-un-ads-sin-abrir-audaces) admite algunos archivos CADZ 7.4, 7.6 y 7.8 de hasta 2 MB. Quedan pendientes de validación la fidelidad de los contornos y las medidas frente al original. No recupera la progresión de talles, las líneas internas ni los piquetes. Revisá los márgenes con el modelista.

### Comprobación automática al abrir

Hilván prueba en memoria los controles principales, una propuesta de forma para una bermuda, el catálogo, la conversión DXF entre cm y mm y la lectura, recuperación y edición de una curva ADS ficticia. Si algo falla, aparece un aviso sobre la mesa. Si persiste al reabrir la carpeta completa, anotá el mensaje y evitá editar o exportar. Esta comprobación no analiza tu biblioteca ni valida las medidas de tus moldes.

## Hacia dónde puede crecer

La meta es reducir el trabajo entre recibir una referencia y tener una primera muestra revisable. Estas son prioridades propuestas, todavía pendientes de prueba en taller.

- **Control de medidas por modelo.** Guardar puntos de medición, valor esperado y tolerancia. Señalar qué se desvió y cuánto después de cada retoque.
- **Biblioteca de bases y variantes.** Buscar por prenda, talle, tejido y calce. Distinguir la última base validada por el modelista de las pruebas en curso.
- **Intercambio con el taller.** Comprobar en Audaces unidades, capas, piquetes y recorridos de una misma pieza antes y después de transferirla.

El criterio de éxito será el tiempo activo y la cantidad de correcciones que requiere un mismo pedido hasta la revisión del modelista. Todavía no se midió ese ahorro.

## Desarrollo

El ZIP de GitHub incluye las fuentes y los accesos para abrir la mesa sin compilar. La carpeta **Agregar moldes** viene vacía. El paquete opcional de Windows incluye un HTML autónomo, tres ejemplos con lecturas preparadas y el conector de análisis de fotos.

Desde la raíz del repositorio, con PowerShell 7, Node.js 20 y el compilador de .NET Framework 4 de Windows de 64 bits, ejecutá

```powershell
./fuente/compilar.ps1
```

El script prueba la mesa, las ediciones anteriores, el catálogo, las propuestas JSON y el conector con respuestas simuladas. Al terminar actualiza `Hilvan.html`. Para generar y verificar también el paquete de Windows con el conector, ejecutá `./fuente/compilar.ps1 -Empaquetar`. En un clon limpio usa ilustraciones de ejemplo. Si encuentra el informe local de demostración, incorpora sus fotos. Revisá el contenido antes de compartir cualquier compilado.

**Privacidad y costos.** El HTML no realiza consultas de red. Para retocar una pieza con el conector opcional, pegá la ficha con el pedido en **Hilvan-Nube → Modificar con IA · JSON**. Al confirmar se envían el pedido y las coordenadas en una consulta paga a OpenAI. Copiá la propuesta de vuelta a la mesa para revisarla. La opción de análisis de fotos envía una imagen reducida en una consulta. Con ejemplos, Hilván elige la base localmente salvo que actives la selección y revisión por IA, que suma una consulta. Ingresá la clave en la ventana o mediante `OPENAI_API_KEY`. Nunca la guardes en el código. Las pruebas automáticas usan respuestas simuladas.

[Mapa de fuentes](../AGENTS.md) · [Consignas y formatos de IA](../PROMPTS.md) · [Manual del paquete Windows](../LEEME.txt)
