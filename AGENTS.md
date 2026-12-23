# Hilván · Entrada para otra IA

Si existe el proyecto completo diseñoia, leé primero su AGENTS.md y PROYECTO.md en la carpeta superior. Ahí se mantiene la tarea vigente. En un clon público, empezá por [Contribuir](CONTRIBUTING.md) y el [mapa de código](#mapa-mínimo). Los [prompts de desarrollo](trabaja-con-ia/README.md) ayudan a preparar y revisar un aporte.

## Ruta rápida para retomar

Para la evolución integral, consultá el [estado por etapa](docs/plan-evolucion-hilvan.md), la [arquitectura](docs/arquitectura.md) y el [inventario de licencias](docs/inventario-licencias.md). En la copia de desarrollo se conserva el plan maestro local en `trabaja-con-ia/09-evolucion-hilvan.md`. Trabajá con commits locales separados, sin publicar.

1. Ubicá la tarea en el [mapa mínimo](#mapa-mínimo). Leé el flujo de entrada, el cálculo y la prueba correspondiente. Editá las fuentes de `fuente/`. El HTML autónomo se regenera al compilar.
2. Si cambia la geometría, identificá el origen, la escala, los bordes y el formato guardado. Si cambia una consulta, ubicá el contrato en [PROMPTS.md](PROMPTS.md). Si cambia la interfaz, seguí el control desde el HTML hasta los eventos y el estado del proyecto.
3. Comprobá la copia con datos ficticios y documentá qué quedó pendiente. La [guía de uso](docs/guia.md) describe la experiencia esperada. El [inventario de costuras](docs/costuras.md) enumera los casos cubiertos por base.

**Selección automática para la IA.** Antes de editar, revisá `git status --short`. Después de cada cambio funcional, ejecutá `node fuente/test-rapido.cjs --auto` desde la raíz. Si ya había cambios ajenos a la tarea o trabajás sin Git, pasá después de `--auto` las rutas relativas que editaste, incluso las que ya estaban modificadas. Incluí ambos nombres al renombrar. El selector elige las pruebas, explica la relación con cada archivo y se detiene al primer error. Para ver la selección sin correrla, agregá `--plan` justo después de `--auto`.

Si agregás un módulo a la plantilla, actualizá [las reglas](fuente/pruebas-por-cambio.cjs) y ejecutá `node fuente/test-comandos.cjs`. Para investigar un fallo, repetí el comando indicado o elegí el [caso aislado](trabaja-con-ia/README.md#elegir-una-prueba-por-tarea). Al cerrar el bloque conservá las [pruebas de integración](#pruebas-durante-el-desarrollo) y las regresiones específicas de la tarea.

Consultá los [pendientes y próximos ensayos](docs/pendientes.md) antes de elegir una mejora nueva. La práctica de campera, camisa o pantalón está en `jacketLesson` de [ayuda.js](fuente/ayuda.js). Usá siempre el cálculo de la mesa. El tutorial debe poder cerrarse sin perder la edición y sus indicaciones quedan fuera del JSON.

## Interfaz y controles desde D102

Antes de dar por terminada una función, recorré la tarea completa en PC como alguien que nunca usó un molde. Buscá también problemas fuera del botón modificado. Corregí los que afecten el recorrido y agregá una regresión para cada falla reproducible.

- Verificá qué se entiende sin ayuda, cuál es el siguiente paso y qué cambia al pulsarlo. Usá una acción principal por paso y mostrale a la persona el resultado antes de pedirle otra decisión.
- Probá desde un inicio limpio, con una edición abierta, al cancelar, volver, equivocarse, cambiar de foto y deshacer. Comprobá el resultado en el dibujo y al guardar y reabrir. Una vista previa debe ofrecer una salida útil o explicar qué falta.
- Evitá acciones duplicadas y casillas que siempre conviene dejar activas. Poné los controles de cada pieza junto a ella. Distinguí los cambios del molde de los que afectan solo al dibujo.
- Revisá en pantalla con teclado y mouse los estados vacíos, el foco, los textos cortados y los errores. Comprobá la experiencia con y sin las herramientas opcionales. Documentá qué probaste realmente y qué quedó simulado.

- [plantilla.html](fuente/plantilla.html) define el orden de carga después de la marca `Fuentes locales`. [compilar.ps1](fuente/compilar.ps1) reutiliza esa lista. Si agregás un módulo, registralo una vez, verificá que Git lo incluya y conservá `inicio.js` al final.
- [moldes.js](fuente/moldes.js) define `garmentControls`. La mesa, `commandMatches` y `garmentOption` deben coincidir en nombre, clave y posición. Una clave de proyecto guardado puede seguir siendo válida aunque se oculte en una consulta nueva.
- [interfaz.js](fuente/interfaz.js) controla la navegación por tarea y [revision.js](fuente/revision.js) abre el informe. En [ajuste-costuras.js](fuente/ajuste-costuras.js), `propose` opera sobre copias. Invalidá la propuesta si cambian el porcentaje, la selección o la edición. Conservá Deshacer en un solo paso.
- Verificá en Edge con [la prueba de interfaz](fuente/test-interfaz-edge.cjs) y [la prueba de costuras](fuente/test-costuras-edge.cjs). Priorizá el recorrido en PC con teclado, foco y zoom de texto. El comando desde la raíz compilada es `node fuente/test-interfaz-edge.cjs` con playwright-core y Edge disponibles.

## Objetivo y alcance de 0.24

Un modelista recibe una foto y reutiliza bases. Quiere un primer molde editable a la izquierda, con la foto a la derecha y una base automática o fijada. La prioridad es seguir moldeando y detectar diferencias de recorrido. Mantené los retoques locales, sin consultas por cada ajuste, servidor propio ni modelo en la PC.

Hay tres bases sintéticas y un catálogo local de bases nativas de Hilván. La mesa edita contornos cerrados de DXF 2D de texto. Mis moldes recuerda originales solo al elegir Guardar base en Mis moldes o Usar como molde preferido. La limpieza en bloque protege el principal. El visor identifica la cabecera CADZ del ADS. Los ejemplos traen lecturas preparadas. La interfaz manual usa JSON de un chat externo. Con bases propias, el conector de Windows interpreta la foto en una consulta y la mesa compara índices localmente. Con ejemplos, una consulta por defecto y selección local. Solo si se solicita, una segunda llamada elige la base y revisa dudas. Las pruebas del conector son simuladas. Siguen pendientes la prueba del modelista, la API real y la importación en Audaces. DXF es una guía aproximada. Nunca autorices corte ni infieras medidas físicas de una foto sin escala.

La ficha HilvanFicha1 usa el contorno editado de una pieza, un rótulo genérico y el pedido opcional escrito explícitamente para copiar. No incluyas archivos, fotos ni nombres libres del molde. HilvanCambios1 admite desplazamientos en mm con coincidencia de pieza y geometría, vista previa y confirmación. Mantené la aplicación en un único paso deshacible y sin llamadas de red. Solo el conector de Windows permite consultar la API con confirmación. Reconstruí el pedido con los campos permitidos.

## Formatos que deben poder reabrirse

Seguí `saveState` en [mesa.js](fuente/mesa.js), `patternState`, `openPattern` y `checkedTuning` en [moldes.js](fuente/moldes.js) y la entrada `loadProjectFile` en [interfaz.js](fuente/interfaz.js).

| Formato | Qué preservar |
| --- | --- |
| `HilvanDXF1` | Fuente de la base, capa, operaciones y escala. |
| `HilvanDXF2` | Adaptación de remera por foto, lectura y versión del cálculo. Conservar la reproducción de las reglas anteriores. |
| `HilvanDXF3` | Controles de remera o de pieza y precisión de los valores guardados. |
| `HilvanDXF4` | Controles de prenda y base correspondiente. Solo aplicar referencias de vértices al trazado original reconocido. |
| `HilvanDXF5` | Copia de recorte curvo de manga. Verificar la reconstrucción con `sleeveCut.restore`, la escala y los dos bordes. |
| `HilvanDXF6` | Copia doble sin traslado de inserciones intermedias. Recuperar el primer recorte y respetar la escala de cada fuente. |
| `HilvanDXF7` | Copia doble con marcas intermedias. Reconstruir el destino desde la arista de origen antes de abrir. Conservar nombres, vías y el primer estado al deshacer desde disco. |
| `HilvanDXF8` | Conservar posiciones y geometría de bolsillos y el formato de la base. |
| `HilvanDXF9` | Reconstruir el conjunto de piezas antes de validar sus operaciones y posiciones. `pieceSet.multiWalks` es opcional y refiere a las aristas de los paños antes de las operaciones. Preservar el orden y la vía al volver a recortar, al consolidar un cambio de tamaño y al reabrir. |
| `HilvanADS1` | Copia experimental ADS. Comprobar los contornos recuperados, operaciones y procedencia de la calibración. |

Para recortes por color sucesivos en HilvanDXF9, reproducí `photoPanel.root` y `steps` en el marco original y cotejá todos los paños con `verifiedColorPanels`. Los recortes simples no requieren esos campos. Probá el traslado de una pieza, el rechazo de inserciones compartidas y el historial con `fuente/test-recorte-color-edge.cjs`.

Los ajustes de costura D101 producen desplazamientos en `ops` de la edición. El formato depende de la base y los controles activos. Al reabrir comprobá tanto el estado como el dibujo vectorial y los recorridos. Si cambia el catálogo, preservá los trazados anteriores.

Para ADS, mantené la vista previa separada de la edición experimental y conservá la lectura de HilvanADS1. Las copias guardan contornos recuperados y operaciones. El [iniciador local](fuente/Carpeta.cs) lee los ADS de Agregar moldes al abrir en Windows. Mantené la carpeta vacía en el ZIP. El acceso manual admite carpetas sueltas y las listas de 0.20. Mantené los dibujos y su perfil fuera del código, los compilados y la biblioteca persistente. Si falla un archivo de la lista, conservá el lote anterior. Mostrá cm estimados solo al coincidir el trazado inicial. Para DXF usá la calibración individual o una referencia de lote confirmada explícitamente. Solo compartí una calibración de origen registrado sobre la copia sin retoques. Preservá ese dato al deshacer y reabrir. Compartí la conversión de la unidad original y conservá `mm` en cero hasta calibrar la edición individual. No publiques el perfil ni sobrescribas el ADS. No completes piezas que no pasan los controles.

## Comprobación de referencia en un clon aislado

En **Camisa de vestir**, probá **Escote, pie y cuello** con +7 % y luego **Boca de manga y puño** con +5 %. Verificá que se conserven los largos de las dos uniones del cuello, deshacé y rehacé la propuesta, guardá y reabrí el JSON. Repetí con **Buzo con capucha** y su escote. Frená ante pérdida de trazos o escala dudosa.

D101 cubre 778 relaciones en 113 bases, contando lados y proporciones de diseño. El saco sastrero tiene dos relaciones de cuello. No deduzcas las uniones del cuerpo y la manga a partir de longitudes similares. Si faltan referencias, registrá qué borde o piquete hace falta. El ensayo digital puede continuar mientras queda pendiente la evaluación del modelista.

## Mapa mínimo

| Si vas a cambiar | Abrí |
| --- | --- |
| Interfaz, foto e importación | [plantilla.html](fuente/plantilla.html) y [interfaz.js](fuente/interfaz.js) |
| Marcas, calco y superposición | [referencia.js](fuente/referencia.js) comparte la cámara de la foto. Los puntos son relativos a la imagen. La pieza superpuesta usa solo escala visual. Para convertir, verificar ambas tangentes, la medida de control opcional y el contorno reconstruido en mm en [foto a molde](fuente/test-foto-molde-edge.cjs). |
| Detección local y calco | [silueta.js](fuente/silueta.js) extrae indicios sin escala. [referencia.js](fuente/referencia.js) controla las propuestas y convierte las aceptadas. Al separar paños, verificar el orden de creación de los pares, ambos sentidos, curvas y guías abiertas intercaladas con los contornos en [foto a molde](fuente/test-foto-molde-edge.cjs). |
| Inicio y práctica de calco | El ejemplo se dibuja desde `practiceOutline` con una referencia propia de 480 mm. El lienzo `draftCanvas` muestra los puntos, sin intervenir en las medidas. Verificar que la escala no pase a otra imagen en [interfaz](fuente/test-interfaz-edge.cjs). |
| Recortes por color y sus uniones | [piezas.js](fuente/piezas.js) conserva el informe de tramos en la copia. [boceto-color.js](fuente/boceto-color.js) y [costuras.js](fuente/costuras.js) verifican procedencia antes de revisar recorridos del catálogo. Probar [recortes sucesivos](fuente/test-recorte-color-edge.cjs) y [tramos](fuente/test-tramos-edge.cjs). |
| Unidades, texto, favoritos, recientes y ajustes de medida | [preferencias.js](fuente/preferencias.js) · Sin persistir proyectos ni fotos. Conservá la lectura de ajustes enteros y la marca precision para valores fraccionarios compatibles. |
| Estilos de la mesa y panel de referencia | [mesa.css](fuente/mesa.css) · Se incorpora al HTML autónomo al compilar. |
| Visor local ADS y DXF | [cad.js](fuente/cad.js) |
| Lectura de miniaturas, piezas y curvas CADZ | [ads.js](fuente/ads.js) |
| DXF editable, biblioteca y principal | [moldes.js](fuente/moldes.js) |
| Ajustes por prenda y separación de piezas | [ajustes.js](fuente/ajustes.js) · [moldes.js](fuente/moldes.js) |
| Perfiles y adaptación local de remeras DXF | [foto-dxf.js](fuente/foto-dxf.js) |
| Boceto de prenda y consigna para una foto de producto | [producto.js](fuente/producto.js) y [guía](docs/guia.md#ver-prenda) |
| Asistente de moldería en Brave | [Consulta elegida](borrador/mesa.js), [pestaña nueva y lectura](borrador/borrador.js) y [pruebas](fuente/test-borrador.js). Ver prenda automatiza solo bocetos. Interpretar foto y Modificar con IA requieren confirmación para compartir la foto o la ficha. Conservar el envío manual y la revisión antes de aplicar. |
| Comparar una foto con el lote privado y calibrar la copia | [foto-lote.js](fuente/foto-lote.js) y [guía](docs/guia.md#comparar-con-mi-lote) |
| Grupo ADS | [foto-lote.js](fuente/foto-lote.js), [prendas.js](fuente/prendas.js) y [moldes.js](fuente/moldes.js). Separar grupos antes de ordenar por foto. Identificar las estimaciones por talles y conservar el acceso a los casos dudosos. |
| Estimar prendas a partir de contornos sin rótulos | [geometria-lote.js](fuente/geometria-lote.js) y [criterios de uso](docs/guia.md#reconocer-prendas-por-la-forma) |
| Recorridos A y B de DXF y catálogo | [uniones.js](fuente/uniones.js) |
| Revisar molde | [revision.js](fuente/revision.js) y [guía](docs/guia.md#revisar-molde). Los criterios son temporales. No usar centímetros estimados para evaluar tolerancias. |
| Ficha técnica para la muestra | [ficha-tecnica.js](fuente/ficha-tecnica.js) y [prueba de ficha](fuente/test-ficha-tecnica-edge.cjs). Los datos del taller son temporales, por pieza y escala. Al rellenar márgenes, respetá el cero y las excepciones. El historial del molde queda intacto. |
| Costuras sugeridas | [costuras.js](fuente/costuras.js), [recorridos del catálogo](fuente/costuras-catalogo.js) y [guía](docs/guia.md#costuras-sugeridas). Identificar en la base por capa y seguir los bordes en la edición. No cambiar el par manual al revisar. Al modificar un generador, verificar sus extremos y la compatibilidad de los ajustes guardados con y sin armholeFit. |
| Ajuste conjunto de costuras | [ajuste-costuras.js](fuente/ajuste-costuras.js) · `seamFit.options` reúne pares del catálogo y el par manual A/B. `seamFit.propose` prepara una copia y verifica los contornos antes de aplicar. [Guía](docs/guia.md#ajustar-costuras-en-conjunto). |
| Recortes y paneles | [Campera](fuente/campera.js), [recorte plano](fuente/recorte-plano.js), [paneles](fuente/paneles.js), [cálculo de manga](fuente/recorte-manga.js) e [interfaz de manga](fuente/manga-mesa.js). [Práctica](docs/guia.md#recorte-curvo-de-manga). |
| Ficha de una pieza, validación de propuestas y vista previa | [ficha-ia.js](fuente/ficha-ia.js) · [PROMPTS.md](PROMPTS.md) |
| Consultar cambios de una pieza en Windows | [Retoque.cs](fuente/Retoque.cs) · [Conector.cs](fuente/Conector.cs) |
| Catálogo incluido y filtros | [catalogo.js](fuente/catalogo.js) y [ajustes.js](fuente/ajustes.js). Conservar los trazados anteriores de pantalón y falda, reconocidos por contenido completo. Aplicar trueLowerSeams solo al catálogo propio y a los ajustes de prenda, antes de las ediciones manuales. |
| Bases deportivas con piezas y recortes propios | [deportiva.js](fuente/deportiva.js) |
| Remeras, musculosas, tops y abrigos deportivos ajustables | [entrenamiento.js](fuente/entrenamiento.js) y [torso.js](fuente/torso.js) |
| Selector de prenda, comparación y consigna manual | [prendas.js](fuente/prendas.js) · [PROMPTS.md](PROMPTS.md) |
| Contornos ESPECIAL con créditos CC BY-SA 4.0 | [sharewear.js](fuente/sharewear.js) · [Fuentes](README.md) |
| Contornos ESPECIAL con licencia MIT | [freesewing.js](fuente/freesewing.js) · [Fuentes](README.md) |
| Catálogo, validación y geometría | [motor.js](fuente/motor.js) |
| Puntos, curvas, escala, historial y archivos | [mesa.js](fuente/mesa.js) |
| Guía visual sin conexión y búsqueda por tarea | [ayuda.js](fuente/ayuda.js) |
| Lectura y selección en la nube | [PROMPTS.md](PROMPTS.md), [lectura.txt](fuente/lectura.txt) y [Conector.cs](fuente/Conector.cs) |
| Comprobación automática al abrir la mesa | [inicio.js](fuente/inicio.js) · Se carga al final. Usa datos ficticios en memoria. |
| Pruebas y empaquetado | [test.js](fuente/test.js), [test.cs](fuente/test.cs) y [compilar.ps1](fuente/compilar.ps1) |

Editá las fuentes. [Abrir Hilván.html](Abrir%20Hilván.html) abre la plantilla y las fuentes locales para poder usar el catálogo desde la descarga de GitHub. Tras cambios funcionales, ejecutá `./fuente/compilar.ps1` en Windows y distinguí los resultados simulados de los reales. Esto actualiza el HTML local tras comprobar el conector y las cuatro variantes de mesa. La prueba en Edge se ejecuta por separado. La plantilla define el orden de carga para ambas entradas. Para colaborar, trabajá en una rama de tu fork y prepará un pull request. Publicá únicamente con autorización explícita. Reservá las etiquetas y la entrega con `-Empaquetar` para un pedido explícito.

## Regresiones D106

La copia doble usa `HilvanDXF6`. [campera.js](fuente/campera.js) crea la referencia lineal del delantero. [recorte-manga.js](fuente/recorte-manga.js) reconstruye la curva desde los controles y conserva en `sleeve.origin` el estado de la primera división sin foto. La escala del origen se comprueba con su propia fuente. Evitá comparar las coordenadas de pantalla de dos DXF normalizados a tamaños diferentes. [moldes.js](fuente/moldes.js) valida antes de reemplazar la mesa. Los pares completos se guardan en `walkBook` y los recorridos divididos en `multiWalks`. [tramos.js](fuente/tramos.js) exige una cadena inequívoca y mide sobre el contorno actual. Conservá el orden de los tramos y el sentido de cada borde.

Probá [ambos órdenes](fuente/test-doble-edge.cjs), [ajustes y escala](fuente/test-doble-ajustes-edge.cjs), [tramos entre paños](fuente/test-tramos-edge.cjs) y [foco de teclado](fuente/test-foco-edge.cjs). Pasá la ruta del HTML como primer argumento.

Para `HilvanDXF7`, corré además [marcas entre ambos recortes](fuente/test-marcas-doble-edge.cjs). La reversión desactiva `writeMarkedDouble` en [recorte-manga.js](fuente/recorte-manga.js) y conserva el lector.

## Regresiones D105

En [recorte-manga.js](fuente/recorte-manga.js), mantené separadas las referencias del catálogo y los puntos insertados. Reconstruí el origen y validá sus pares antes de abrir la copia. El origen de HilvanDXF5 puede guardar los campos opcionales `walkBook` y `walks` sin foto. La copia activa usa A y B para la curva. [uniones.js](fuente/uniones.js) identifica los pares completos antes de desplazar los paños. Mostrá los nombres con textContent. Probá [ambos laterales](fuente/test-pares-manga-edge.cjs), [los ajustes con marcas](fuente/test-marcas-manga-edge.cjs) y la reapertura de archivos previos. En accesorios, `gapMm` es opcional. Nunca deducir la escala de la foto.

## Regresiones D104

En [campera.js](fuente/campera.js), distinguí el retoque manual de un vértice interior del ajuste que mueve las referencias. Para el segundo, verificá largos y medí por recorrido desde el extremo correcto. El orden de inserción de marcas importa en la espalda. Probá [las once opciones](fuente/test-combinaciones-edge.cjs), [las alturas y porcentajes](fuente/test-alturas-edge.cjs) y [el traslado de pares](fuente/test-traslado-edge.cjs). Usá [la prueba de catálogo](fuente/test-catalogo-edge.cjs) para revisar contacto, giro y cruce de accesorios sobre bordes cóncavos.

## Regresiones D103

Al modificar el recorte del delantero, ejecutá [la prueba 45/57](fuente/test-delantero-edge.cjs) después de ajustar la manga. Conservá los movimientos compatibles y las verificaciones de topología, contorno y costuras. El historial permite volver al original. En el JSON de la mesa, `walkBook` y `placements` son opcionales. Verificá la lectura de archivos anteriores con [pares](fuente/test-pares-edge.cjs) y la ubicación de accesorios con [catálogo](fuente/test-catalogo-edge.cjs). Los índices de pares deben seguir a sus puntos después de una inserción.

## Pruebas durante el desarrollo

| Nivel | Evidencia esperada |
| --- | --- |
| Lógica y regresiones | [test.js](fuente/test.js) usa una mesa simulada. Para una corrección de costuras, comprobá la proporción, la dirección del ajuste y que el original quede intacto. |
| Integración en Windows | [compilar.ps1](fuente/compilar.ps1) prueba la mesa autónoma, la entrega, las bases propias y DXF con foto. Usá una copia aislada de las fuentes sin el informe privado para generar imágenes sintéticas. |
| Navegador | [test-costuras-edge.cjs](fuente/test-costuras-edge.cjs) ejercita la interfaz y la descarga de JSON en Edge. [Cómo repetirlo](docs/guia.md#comprobación-técnica-de-las-costuras). El selector nativo queda fuera de esta prueba. Para otras pantallas verificá también el flujo específico que cambió. |
| Uso externo | Una prueba simulada del conector no comprueba la API real. Una coincidencia numérica no valida la confección ni la importación en Audaces. |

Por cada cambio funcional, agregá o ajustá una prueba reproducible y probá el comportamiento antes de seguir. Para errores, cubrí el caso que fallaba. Antes de cerrar el bloque corré la compilación completa indicada arriba. Si tocaste la interfaz, verificá también el recorrido en el navegador. Para ahorrar contexto, leé el resumen de éxitos y abrí el detalle de los fallos. Diferenciá eventos simulados, uso real y validaciones pendientes.

Usá datos ficticios en pruebas. Los JSON guardados pueden incluir fotos. No publiques material del taller, credenciales ni compilados. Revisá el estado de Git y el diff antes de guardar. Documentá el cambio, su prueba y el siguiente paso. Si cambia una consigna, mantené actualizados los textos de PROMPTS.md.
