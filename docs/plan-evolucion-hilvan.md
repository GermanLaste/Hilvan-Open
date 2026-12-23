# Evolución de Hilván

## Cambios que podés probar en el taller

Abrí **Hilvan.html** y elegí **Probar el calco**. Ocultá y volvé a abrir **Marcar**, aceptá la silueta y elegí **Abrir calco editable**. Mové un punto, deshacé el cambio y guardá la copia. La regla de 480 mm pertenece al dibujo de práctica.

| Área | Cambios desde la versión inicial |
| --- | --- |
| Inicio y navegación | La pantalla inicial ofrece una remera de práctica. El buscador, los atajos, el teclado y los controles compactos facilitan el trabajo en pantallas chicas. |
| Foto y lectura | Se puede aislar una prenda, revisar el contorno y las líneas internas, distinguir dudas de observaciones y conservar las correcciones al cambiar de categoría. |
| Elección de base | Las tarjetas explican por qué se ofrecen hasta tres bases y qué adaptaciones requieren. Las opciones con datos incompletos quedan disponibles para revisión. |
| Calco | Se puede superponer una pieza, dibujar curvas, separar paños y comprobar una segunda distancia. Para obtener medidas reales hay que indicar una referencia conocida. |
| Adaptación y construcción | La vista previa muestra recorridos relacionados. Se pueden contrastar las piezas propuestas con zonas de la foto antes de aplicar cambios. |
| Recortes y costuras | Se conservan los pares, las marcas intermedias y el sentido al volver a dividir paños compatibles. La revisión muestra los tramos y permite ir a sus extremos. |
| Mis moldes | La biblioteca diferencia duplicados, contornos coincidentes y curvas parecidas. Reutiliza resultados al repetir la búsqueda con la misma referencia. |
| Archivos e IA | Se verifican las guías, la escala y la reapertura. La lectura visual incorpora una versión y rechaza claves repetidas o indicaciones incompatibles. |
| Pruebas y documentación | Se incorporaron casos sintéticos, controles de las planillas de 100 referencias y dos guías DXF de ensayo. La compilación prueba cuatro variantes en paralelo y conserva el modo en serie. |

En Edge se verificaron las costuras de 123 bases y la lectura en Hilván de 60 medidas de la campera de ensayo en DXF. Quedan por comprobar la importación en Audaces, el uso con fotos autorizadas y anotadas, la IA real con permiso de envío, la accesibilidad en dispositivos físicos, los talles y el calce de una muestra. Las guías no autorizan el corte.

Consultá la [guía de uso](guia.md), los [ensayos reproducibles](validacion.md) y los [pendientes](pendientes.md). El registro cronológico que sigue conserva el diagnóstico de partida y los resultados de cada pasada.

## Punto de partida · 23/12/2026

Rama local `codex/evolucion-hilvan`. La referencia `codex/hilvan-inicial` apunta a `99d77aff2754dbfabeb1de6bc2a4cb38939f6af6`. Para comparar, abrir esa revisión en otra carpeta sin informe privado. Conservar aparte las notas locales, el plan maestro y los cambios anteriores en .gitignore. No subir compilados, datos del taller ni la rama.

## Diagnóstico

- Hay 123 bases y 864 relaciones documentadas, incluidas proporciones de diseño. Las cifras 113/778 de D101 son históricas. Conservar los generadores, sus identificadores y los ensayos de recorridos. El visor ADS recupera sólo parte de CADZ. El DXF 2D requiere contornos y escala verificados.
- La mesa une scripts clásicos en orden de plantilla. Conservar esa distribución y el modo sin conexión. Separar el cálculo puro de los eventos y del estado global al tocar cada flujo. En particular, prendas.js mezcla consigna, interpretación, proyección de ajustes y tarjetas. test.js concentra muchos escenarios con estado compartido.
- Ya existen reconocimiento por respuestas externas, análisis local de silueta y contraste, correcciones, tres alternativas, prioridad del taller y paneles. Un único borrador pierde las correcciones al alternar categorías. Los indicios de texto y los estructurados se presentan juntos. Una vista puesta puede sugerir un panel para revisar, nunca fijar una medida.
- La biblioteca indexa en memoria y conserva originales por decisión explícita. Una recarga de IndexedDB cambia las identidades que usan las cachés. Los nombres poco descriptivos reducen la cobertura de búsqueda. No descartar el principal ni deduplicar por nombre.
- Hay reglas de incertidumbre repetidas en construcción y clasificación, y una delegación de validación de escala que requiere comprobar sus consumidores. Retirar sólo duplicaciones que superen pruebas de equivalencia. Conservar los lectores anteriores, el flujo de remera de nueve claves y las consultas manuales.
- Privacidad y límites de confianza. Confirmar cualquier envío, reconstruir campos permitidos y revisar la copia antes de aplicar. La edición JSON puede llevar foto y fuente. Usar exclusivamente ilustraciones ficticias aquí. La revisión de código y las respuestas preparadas no acreditan precisión fotográfica.

## Secuencia y aceptación

Cada fila depende del resultado comprobado de la anterior. Aplicar primero las protecciones de datos y compatibilidad. Para cada incremento correr el selector con rutas, la regresión específica y la compilación al cierre. Registrar resultados y pendientes debajo.

| Etapa | Entrega y prueba de aceptación |
|---|---|
| 0 | Auditar flujos y licencias, fijar referencia de tiempo y estado recuperable. |
| 1 | Separar observación, hipótesis, duda y corrección. Alternar categorías y restaurar sin modificar el JSON recibido. Medir clasificación en el banco autorizado. |
| 2 | Seleccionar una región y revisar indicios en coordenadas de imagen. Comprobar zoom, desplazamiento, oclusiones y reemplazo de foto. |
| 3 | Explicar hasta tres bases de cada búsqueda local. Probar contradicciones, datos desconocidos y ninguna base adecuada en catálogo, ADS y biblioteca. Medir aciertos primera y tres primeras. |
| 4 | Calcar prenda sobre foto. Verificar Bézier, tangencias, cierre, cruces, historial y conversión con escala confirmada. |
| 5 | Describir piezas y relaciones con referencias estables. Detectar bordes perdidos, escalas incompatibles y contornos inválidos. Comparar SVG, largos y operaciones al reabrir. |
| 6 | Previsualizar adaptación y dependencias. Conservar proporciones intencionales, rechazar sin efecto y deshacer el conjunto en un paso. |
| 7 | Revisar hipótesis de piezas y uniones. Confirmar, editar o descartar por separado sin inventar espalda ni piquetes. |
| 8 | Indexar variantes y duplicados localmente. Medir búsqueda fría y repetida, invalidación tras cambios y conservación del principal. |
| 9 | Recorrer las tareas con teclado, móvil, texto grande y temas claro y oscuro. Mantener molde a izquierda y foto a derecha. |
| 10 | Versionar y validar contratos, comparar consultas preparadas y manuales. Rechazar claves ajenas o repetidas y evitar envíos implícitos. |

## Compatibilidad

Mantener los lectores Hilvan1–4, HilvanBase1, HilvanDXF1–9 y HilvanADS1, junto con preferencias y calibración. Derivar vistas transitorias en memoria. Antes de cambiar un escritor, reabrir ejemplos anteriores, comparar geometría, escala, marcas, recortes, pares, ajustes e historial y guardar la migración en otra copia. Ver [arquitectura](arquitectura.md), [inventario](inventario-licencias.md) y [protocolo de validación](validacion.md).

## Registro de trabajo

### 0 · Auditoría y plan

Se conservaron las herramientas y los formatos existentes. Se documentaron los formatos 8 y 9 que faltaban en la entrada de desarrollo, las limitaciones de los contornos y los derechos de cada fuente. Sin dependencias nuevas. Las condiciones internas de Zenodo y la reutilización de gráficos requieren revisión. La guía para probar en el taller sigue siendo la de camisa y buzo de AGENTS.md.

Referencia en Windows con Node 20.19.6, una ejecución por comando, tiempo de pared incluyendo arranque. `node fuente/test-rapido.cjs` pasó en 2,81 s. El selector documental verificó 94 archivos. La mesa completa y las pruebas de Edge se registran al terminar la serie. No se usaron API reales ni se ensayaron Audaces, muestra o corte. Siguiente bloque, corregir la memoria por categoría y distinguir indicios de correcciones.

La serie inicial dio OK en mesa completa con fuentes (68,51 s), interfaz (16,87 s) y costuras en 123 bases (117,11 s). La prueba de foto se amplió durante la serie y reprodujo el fallo de manga larga en vez de corta. No comparar ese tiempo.

### 1 · Reconocimiento y corrección local

La lectura distingue datos explícitos, menciones probables, dudas, correcciones y retiros. Hay hasta doce detalles adicionales de revisión. Se reemplazó el único borrador por una memoria de categorías limitada a la respuesta. En Edge, cambiar la manga de una camisa, ocultar espalda, explorar campera y volver conserva ambos cambios. Restaurar y pegar otra lectura reinician los datos. El selector de construcción, lectura, prendas, estilos, consigna y foto pasó con tema, interfaz de 320 a 1440 px y foto a molde. Sin recursos nuevos.

La clasificación depende de lo visible y de la lectura aportada. Falta medir precisión con fotos autorizadas, ampliar familias sin base como enterito y contrastar postura, caída y confección con un modelista. Siguiente incremento, región de interés y marcas sobre la foto.

### 2 · Análisis visual interactivo

En Marcar se puede elegir una prenda, obtener una copia recortada, volver a la foto completa y revisar contrastes, líneas, puntos y oclusiones. La capa comparte cámara con la imagen, sin cambiar las medidas de la base. No se quitó ninguna herramienta ni se añadieron dependencias. Se corrigió una carrera entre la primera notificación de tamaño y la carga del módulo.

Pasaron test-comandos, el selector y Edge para foto, interfaz y temas. Se comprobó recorte de 300 × 420 sobre imagen ficticia de 600 × 600 después del zoom, deshacer, rehacer, recuperación exacta de la foto y ancho móvil. Queda pendiente distinguir semánticamente los indicios, probar gestos táctiles en un dispositivo y medir con fotos autorizadas. Sigue la explicación del comparador.

### 3 · Comparador de bases

Las tarjetas muestran coincidencias registradas y dificultad estimada. Desconocer la manga deja la adaptación por determinar. Una diferencia conocida pide revisar la construcción. Se evitó una distancia no numérica al faltar la proporción. Se conservan selección manual, tres alternativas y prioridad del taller. Sin recursos nuevos.

Pasaron selección, detalles, silueta y Edge con casos de mangas desconocida y distinta, correcciones, biblioteca y reapertura. Falta evaluar aciertos primera y tres primeras sobre fotos anotadas, cobertura de espaldas y uniones fuera de las tareas verificables. Sigue Calcar prenda.

### 4 · Calcar prenda

Se sumaron anclas rectas y tangentes Bézier, suavizado, cierre, reflejo, varias piezas y marcas auxiliares. Se reutilizan validación, operaciones y formato HilvanDXF1. Los extremos de una distancia conocida y su largo son obligatorios para convertir. No se añadieron dependencias.

Edge rechazó falta de escala y cruce. Una referencia de 300 mm quedó dentro de 0,01 mm y la curva coincidió al reabrir el JSON. Pasaron foto, temas e interfaz. Las líneas internas quedan en la sesión. La inserción de nodos se hace en el editor después de convertir. Faltan ajuste magnético, flujo de recortes internos y pruebas con prendas físicas. Sigue la revisión de referencias geométricas.

### 5 · Geometría y procedencia

Se reconstruyen intervalos sobre la arista de origen y se advierte inversión de sentido o pérdida de correspondencia. Se unificó revisión de cruces entre calco e informe y se retiró checkAdsGuide después de determinar que sólo llamaba a checkGuide. Se migraron las dos llamadas de campera y las tres pruebas de rechazo sin cambiar formatos.

Pasó el selector con intervalos de tres inserciones sucesivas, orientación, aviso de trazado, ficha, foto, archivos en mm y cm, medidas, 45/57 en dos anchos y ocho combinaciones de doble recorte en Edge. Sin dependencias nuevas. Queda ampliar identidad entre paños de topología diferente y representación de hilo y márgenes. Sigue la previsión de uniones relacionadas.

### 6 · Adaptación relacionada

Al ajustar una costura, se muestran las otras relaciones conocidas en las piezas afectadas y sus recorridos A y B previos y propuestos. Se comparte el cálculo por arista de origen, marca y ponderación con la validación de traslados. Aplicar, descartar y deshacer siguen usando una sola propuesta. No se agregaron recursos ni se igualaron largos.

Pasaron referencia, costuras, dos bancos de 400 puños y las 123 bases en Edge con reapertura. Falta ampliar transformaciones combinadas fuera de las uniones reconocidas. Sigue la revisión de hipótesis.

### 7 · Reconstrucción asistida

Construcción probable permite contrastar los rasgos de la propuesta y las piezas de la base con sus uniones identificadas. Cada hipótesis se puede corregir, confirmar o descartar en la sesión. El esquema de revisión se limita a 80 piezas visibles, sin generar geometría oculta. No hay modelos ni recursos externos nuevos.

En Edge se editó y descartó una hipótesis. Al reabrir el informe persistió la decisión y el proyecto fue idéntico. Pasaron también interfaz, tema, avisos y ficha. Pendientes correspondencias entre zonas de imagen y bordes y modelo visual autorizado. Sigue Mis moldes.

### 8 · Biblioteca

Mis moldes agrupa los guardados de contenido idéntico sin borrarlos. Al leer de nuevo la biblioteca se reutilizan perfiles y miniaturas si coinciden clave, nombre y contenido. La búsqueda del grupo no vuelve a analizar geometría. Se conservan original y principal. Sin almacenamiento nuevo ni dependencias.

Pasó la prueba de perfiles renovados, cambio de contenido y dos nombres para el mismo original, junto con archivos, medidas e interfaz en Edge. Falta evaluar bibliotecas grandes y variantes geométricas con distinta codificación. Sigue el acceso por teclado.

### 9 · Acceso y teclado

Ctrl + K encuentra Calcar prenda y lleva el foco a la capa. Flechas, Mayús, Enter y Escape permiten colocar marcas. El historial de marcas tiene prioridad con foco en la capa. Se actualizó la guía interna. Se corrigió un salto del panel que impedía activar Contraste al cambiar el foco.

Pasaron la prueba de teclado en la foto, el buscador, la interfaz de 320 a 1440 px y los temas en Edge. Sin recursos nuevos. Falta evaluar gestos en dispositivos físicos, lectura en voz alta y recorridos largos del taller. Sigue validar el contrato de lectura.

### 10 · Contrato visual

HilvanVisual1 mantiene las respuestas preparadas sin versión y la consulta manual. Antes de comparar se revisan versión, listas, zona, silueta, proporción y tipo de manga. Hay ocho casos de rechazo y una lectura válida de vestido. Las rutas de API, adjuntos, confirmación y guardado no cambian. Se mantuvo la consigna por debajo de 2350 caracteres después de detectar una primera versión de 2386. No se instalaron paquetes ni se incorporaron datos de terceros.

Pasaron selector, extensión simulada, ficha, foto a molde, detalles, diseño por foto y recortes en las 123 bases de Edge. La primera ejecución directa de compilar.ps1 fue bloqueada por falta de firma. Se usó una excepción limitada al proceso de PowerShell. Se corrigió el fallo de longitud de consigna sin flexibilizar la prueba. Sigue validar la compilación, completar métricas y documentar resultados.

### Banco de pruebas · Comparación

El protocolo de 100 anotaciones mide ahora la primera sugerencia además de las tres primeras, cuenta los detalles sin respaldo y calcula correcciones sólo en los casos registrados. Conserva los registros antiguos. Pasó el selector, con 100 anotaciones ficticias, ceros, datos ausentes, rechazos y promedios. Son pruebas del contador, no resultados de una IA.

### Regresión de consigna y banco visual

Una aserción de la mesa completa detectó que al abreviar la consigna se había perdido la frase que diferencia el cuello bajo. Se repuso el criterio explícito manteniendo el límite de caracteres. Pasaron pruebas de foto, ficha IA, selector, extensión simulada, detalles, diseño y recorte de color. La prueba foto a molde suma ocho prendas sintéticas con lecturas preparadas, perturbaciones visuales y controles de proporción según vista. Los ocho casos pasaron en la plantilla de Edge. No miden la precisión de un detector.

## Estado al terminar la primera pasada · 23/12/2026

**Estimación de avance integral del 55 %.** Es una valoración de cobertura funcional y verificación, no una métrica de precisión ni de horas. La auditoría está terminada. Las etapas 1 a 10 tienen un primer incremento funcional en orden, con los límites registrados arriba. La validación de taller y el desarrollo de las funciones restantes siguen abiertos.

### Qué puede probar el modelista

Abrí Hilvan.html local, cargá una foto de prueba y usá Marcar para aislar una prenda. Con una lectura preparada podés alternar categorías, comprobar lo que cambiaste y comparar alternativas. Para ensayar el calco elegí una vista plana con referencia conocida. Cerrá una pieza, indicá la escala y abrí una copia. Guardá el JSON para verificar las curvas. En una base del catálogo revisá las hipótesis de construcción y los recorridos relacionados antes de confirmar. El principal de Mis moldes sigue protegido. No se eliminó ninguna herramienta del taller.

### Resultado de integración

- Windows, Node 20.19.6, Edge 159.0.4402.72. La compilación completa terminó en 325,15 s con ilustraciones sintéticas. Pasaron el conector sin red, la extensión simulada y las variantes autónoma, entrega, bases propias y DXF con foto. El HTML local coincide con el probado. No se generó una entrega ni se publicó nada.
- Sobre el autónomo pasaron interfaz, foto a molde y banco visual, costuras en 123 bases, foco y marcas dobles. En marcas hubo 120 traslados y 48 bloqueos previstos. El selector nativo de Windows no se reensayó en esta pasada.
- Pruebas rápidas finales en 2,79 s frente a 2,81 s iniciales. Una ejecución aislada de cada versión no permite concluir una mejora de velocidad. Sin medición de memoria o ahorro real de tiempo de taller.
- Los permisos revisados y pendientes están en el inventario. No se agregaron pesos, fotos, datasets, dependencias de ejecución ni geometrías externas. Siguen sin verificar licencias internas del archivo de Zenodo y procedencia individual de gráficos. No realizar pruebas comerciales con material de derechos dudosos.

### Para retomar

Partir de la rama local codex/evolucion-hilvan. Consultar el historial desde codex/hilvan-inicial, el plan maestro local y este registro. Hay cambios anteriores del usuario en .gitignore y tres documentos sin seguimiento. Mantenerlos separados. La compilación requiere PowerShell 7 y en este equipo se ejecutó el script no firmado con excepción de proceso, sin modificar la configuración persistente.

1. Ampliar la revisión de evidencias para detalles que se contradicen o cambian con la zona, en especial manga montada y raglán, y completar el tratamiento de prendas sin familia de base. Verificar que retirar un indicio suprima también toda propuesta que dependa de él.
2. Asociar marcas y contornos de la foto con una pieza seleccionada, agregar inserción en el propio calco y verificar escalas con una segunda referencia. Conservar las líneas auxiliares separadas de los bordes de confección.
3. Contrastar la clasificación y las tres primeras opciones con las 100 referencias autorizadas. En paralelo medir índices de bibliotecas grandes y evaluar relaciones de bordes después de recortes generales. No hay evidencia de validación con IA real, modelista, Audaces o confección. Ninguna prueba autoriza corte.

## Segunda pasada · 23/12/2026

### Evidencia y corrección

Se reprodujo en Edge que una campera podía indicar a la vez manga montada y raglán sin aviso. Ahora las contradicciones impiden proponer hasta que se corrijan. Quitar un rasgo descarta sus datos de forma, elementos o paneles relacionados. Se excluyen los indicios de manga en una prenda sin mangas y los de espalda cuando se desconoce. Se conserva la respuesta para restaurar.

Pasó el selector para lectura visual, prendas y foto a molde. Se comprobó con una lectura mixta, retroceso al original y conservación de los datos independientes. Sin recursos externos nuevos. Sigue cubrir familias sin base incluida.

### Enteritos y correcciones de categoría

Se incorporó Enterito al selector y al índice de prendas propias con reconocimiento de sinónimos. No hay base incluida ni se trasladan relaciones de torso, pierna o ajustes automáticos. Se evita mantener la categoría raglán cuando se retira ese indicio de una remera de largo de manga conocido.

Pasó el selector automático con lectura, clasificación, contrato y foto a molde en Edge. Se probó la falta de base y el cambio de región a vestido. Pendiente probar con una base real de taller autorizada. Sigue la superposición de una pieza sobre la referencia.

### Foto y pieza activa

Superponer pieza sigue el contorno de la mesa, con sus curvas, y lo centra en el encuadre con un factor uniforme solo visual. Se puede ocultar por separado. Las líneas manuales se pueden clasificar o reclasificar como costura, estampa, sombra, arruga, pliegue, cambio de tela, accesorio o borde. La detección de contraste sigue sin confirmar costuras.

Pasó el selector de interfaz, foto, mesa y tema. En Edge se verificó la extensión de la silueta sobre la imagen completa y sobre una zona, la reversión de un cambio de indicio y la igualdad del proyecto antes y después. Sigue revisar bases propias con manga desconocida.

### Comparación con información incompleta

Las alternativas locales de la misma familia con manga desconocida pueden cubrir lugares disponibles tras las confirmadas. Se respetan los demás filtros, se excluyen contradicciones y se identifica la apertura manual sin ajustes. No se modificó la elegibilidad automática.

Pasó el selector de prendas y foto a molde. Edge comprobó manga confirmada, contraria y desconocida, tarjeta manual, apertura de un DXF ficticio guardado y prioridad del taller. Sigue la edición del calco y la segunda medida.

### Calco y control de escala

Insertar punto usa la subdivisión Bézier del motor y conserva los tiradores independientes. El control opcional de distancia contrasta la escala con otra referencia y una tolerancia explícita sin corregir la geometría. Al mover una referencia se invalidan sus medidas y al deshacer se recuperan. Sin cambios de formato.

Pasó el selector de interfaz, foto y temas. Edge comprobó el historial, 41 muestras del borde, la escala, el rechazo de una segunda distancia contradictoria y la reapertura. Un ensayo inicial de precisión varió con el redondeo del mouse. Se usan ahora coordenadas fraccionarias simuladas para la prueba de 300 mm y el mouse para gestos de interfaz. Sigue verificar el contorno reconstruido antes de sustituir la mesa.

### Reconstrucción geométrica

Antes de abrir el calco se reproducen las operaciones sobre los puntos leídos del DXF y se contrastan las anclas, tangentes, orientación, área, cruces y posiciones relativas de todas las piezas. El margen numérico de 0,0002 mm contempla el redondeo de cuatro decimales del DXF, sin fijar una tolerancia de confección.

Pasó el selector y la prueba de foto. Edge simuló un lector con 1 % de pérdida de escala y comprobó que la mesa no se reemplazara. Con el lector normal se verificó la reapertura. Sigue explicitar el efecto de un ajuste sobre las proporciones de las uniones vecinas.

### Adaptación y uniones relacionadas

En la propuesta de costuras se informa el desvío en mm antes y después respecto de la proporción de cada unión relacionada. Se reutiliza la misma copia para comparar intervalos. No se fuerza la igualdad de largos ni se modifica el cálculo de desplazamientos.

Pasó el selector con las 123 bases de Edge, control de relaciones, descarte, historial y reapertura. También pasaron las regresiones específicas de diseño por foto, recorte por color y detalles. Sigue enlazar las hipótesis con la pieza de la mesa y la foto.

### Hipótesis sobre la referencia

Desde Construcción probable se selecciona la pieza de la hipótesis por identidad, se abre su superposición sin escala y se deja el foco en el control de comparación. Las decisiones se conservan en la sesión de la copia. Se bloquea el acceso desde un informe desactualizado.

Pasó el selector con revisión, ficha y foto a molde. Edge comprobó el contorno seleccionado, el foco, la conservación de la decisión al volver y el JSON sin cambios. Sigue medir búsqueda e invalidación en un lote amplio.

### Índice de biblioteca y variantes de nombre

La comparación por nombre, grupo, manga, familia, talle y etiquetas de la carpeta reutiliza fichas normalizadas. El índice débil en memoria se invalida al cambiar los datos. Guardados y su limpieza mantienen el alcance anterior por nombre. Se reconocen también jeans, mameluco, mono y jumpsuit en nombres de bases.

En una ejecución de Edge con 1500 fichas ficticias, la búsqueda inicial tomó 5,70 ms y las diez siguientes promediaron 0,83 ms. Hubo 750 coincidencias y 747 después de modificar una etiqueta, una manga y un talle. No incluye leer los ADS ni dibujar miniaturas. Se corrigieron una colisión de nombre y la prueba que omitía normalizar el texto. Pasó el selector completo de las rutas cambiadas. Sigue el acceso por teclado.

### Teclado y ayuda

Mayús + Enter fija un ancla y permite mover el tirador con flechas antes de confirmar. Ctrl + K abre Superponer pieza con una copia y una foto, y Calcar prenda recupera la visibilidad de las marcas. Se actualizó la guía de la mesa.

Pasó el selector de teclado, foto e interfaz, incluido el foco al abrir la comparación y deshacer el trazo. En esta repetición, el índice de 1500 fichas tomó 7,10 ms y 1,14 ms de media en las búsquedas siguientes. Sigue validar claves repetidas en respuestas de IA.

### Validación de respuestas

El lector común rechaza claves repetidas en cualquier objeto de una respuesta, también si están escritas con escapes Unicode. La ficha de cambios queda protegida frente a duplicados de unidad o desplazamiento. Los objetos separados pueden reutilizar las mismas claves y se conservan comillas y dos puntos dentro del texto. Se mantiene el contrato de nueve campos mediante checkedAnalysis.

Pasó el selector, con el control del estado anterior a la propuesta, ejemplos válidos de listas, entradas ambiguas y el flujo de foto. No hubo llamadas de IA ni dependencias nuevas. Sigue la integración de Windows y Edge sobre el autónomo.

### Regresión de calcos múltiples

Se añadió un ensayo en Edge con dos piezas reflejadas y una inserción recta en el último borde de la primera. Al convertir con una referencia ficticia de 800 mm se conservaron las cinco anclas de cada pieza, los 250 mm de ancho y la separación de 260 mm. Las distancias fueron idénticas tras guardar y reabrir. Pasó el selector específico sobre las fuentes. Sin cambios del programa.

### Comparación con la versión inicial y estado para retomar

En Node 20.19.6 se comparó el buscador de codex/hilvan-inicial con el de dbc1fb4 sobre 1500 fichas ADS generadas, con la misma consulta sin manga descrita en [validación](validacion.md). Las dos versiones devolvieron las mismas 750 coincidencias. En una ejecución alternada la mediana de 31 repeticiones fue de 6,233 ms en la inicial y 1,942 ms con el índice. En frío se midieron 15,867 ms y 15,794 ms respectivamente. Es una medición de filtrado en memoria, sin lectura de archivos ni miniaturas. Los tiempos de Edge se registraron por separado.

Pasaron las pruebas rápidas y la compilación de Windows de las cuatro variantes en 342,81 s, con fotos ficticias, conector simulado sin red y excepción de firma de PowerShell limitada al proceso. Edge verificó la interfaz de 320 a 1440 px, teclado, calco de dos piezas, foto a molde y costuras en las 123 bases. El HTML de la raíz tiene la misma huella que el autónomo probado. No se empaquetó ni publicó. Sin material o dependencias de terceros nuevos.

Avance global estimado del 71 %. Es una estimación del alcance, no una medida de precisión. La auditoría y el plan están terminados. Hay primeras implementaciones comprobadas en las etapas 1 a 10. Persisten desarrollos y validaciones pendientes. Para continuar, usar la rama local codex/evolucion-hilvan, la referencia 99d77aff y los commits por etapa de esta segunda pasada desde cbe5dbc. Conservar los cambios previos del usuario separados.

1. Ampliar la detección de líneas y regiones y medir primera opción, tres primeras, errores y correcciones con las 100 fotos autorizadas y anotadas de forma independiente. Hasta disponer de ese lote, usar casos ficticios con líneas ambiguas y combinaciones de oclusiones. No se verificó una IA real.
2. Continuar con los recortes internos del calco, la relación entre bordes de origen y paños separados y las propuestas de ajuste entre piezas. Comprobar conservación de marcas, tolerancias, signos, simetría, escala y reapertura. Evitar inferir uniones por similitud de largos.
3. Completar agrupación de variantes geométricas, pruebas de accesibilidad en dispositivos reales y evaluación del tiempo de uso. Pendientes prueba con modelista, importación en Audaces y muestra física. Ningún ensayo autoriza corte.

## Tercera pasada · Detección y construcción local

### Contorno exterior

Se implementó detección local con fondo estimado en el borde, componentes conectados y simplificación del perímetro exterior. La propuesta punteada se puede descartar o añadir al calco en una operación. No se infieren aberturas, costuras ni escala. Se bloquea ante una zona oculta registrada. El encuadre permite aislar una de varias figuras. No se incorporaron recursos externos.

El selector de foto e interfaz pasó en Edge con figuras ficticias, fondo vacío, estampa interior, dos figuras, encuadre inverso, zona oculta, aceptación, descarte y deshacer. Un recorte de mouse de 299 × 419 por redondeo del dispositivo motivó usar eventos fraccionarios en el ensayo exacto de 300 × 420. Sigue la identificación de líneas interiores para revisión.

### Líneas interiores

Se buscan cambios de color sostenidos en el interior de la silueta aislada. Se agrupan trazos cercanos por dirección y distancia. Se presentan hasta cuatro segmentos para descartar o añadir en bloque como marcas por revisar. El resultado no confirma uniones ni envía información. Presupuesto máximo de 384 px por lado y 10000 muestras de contraste.

Pasó el selector de foto, silueta e interfaz. Edge distinguió una diagonal interior ficticia de una estampa pequeña, probó aceptación, descarte e historial. La respuesta ante estampas largas, pliegues o sombras sigue requiriendo revisión visual. Sigue separar paños conservando sus recorridos.

### Separación de paños

Se incorporó la separación de una pieza cerrada entre dos anclas no vecinas, con propuesta, confirmación y deshacer. Se comprueban los contornos y su orientación. Se conservan las curvas exteriores, se protegen los extremos compartidos y se asocia cada borde de unión mediante identidad. La pareja se escribe con los campos existentes walks y walkBook de HilvanDXF1. Sin cambios en los lectores ni en los originales.

Pasó el selector de interfaz y foto a molde. En Edge se rechazaron anclas vecinas, se descartó y confirmó el mismo recorte, se verificó deshacer y rehacer, se contrastaron ambas longitudes contra la diagonal de un cuadrado de 600 mm y se reabrieron los dos trazados con el par guardado. Sigue el recorte curvo.

### Unión curva

El control de desvío modifica la propuesta sobre la foto. La normal se calcula en píxeles naturales y la curva se recorre en sentidos opuestos. Se comparten los puntos de control para evitar diferencias de longitud. La vista previa impide confirmar si un paño cruza el borde.

Pasó el selector con interfaz y Edge. Se rechazó un desvío exterior del −20 % y se corrigió al 15 % sin repetir el gesto. Para 700 mm de cuerda se comprobaron los 105 mm centrales, 41 muestras emparejadas, largos y reapertura del proyecto. Sin dependencias nuevas. Sigue la comparación geométrica de guardados.

### Comparación de dos moldes

La vista ampliada permite fijar A y navegar por originales como B. Para DXF con unidades declaradas se comparan posiciones relativas de anclas y tiradores redondeadas a 0,01 mm con independencia del primer punto, sentido y traslación. Se cuentan por separado las repeticiones y los contornos que no pudieron emparejarse. Las medidas estimadas de ADS se excluyen.

Pasó el selector de biblioteca, archivos, medidas, interfaz y foto en Edge. Se contrastaron dos rectángulos trasladados con orden opuesto y unidades distintas, y una tercera pieza con otro ancho. Se verificó el ancho a 390 px, el cierre sin abrir copias y la ausencia de cambios en la mesa. Sigue la búsqueda entre variantes.

### Búsqueda de variantes

Desde la comparación se pueden buscar piezas comunes en todo el resultado filtrado, incluso fuera de la página actual. Se procesan lotes breves, se permite cancelar y se liberan las referencias al cerrar. No se borra ni se modifica ningún guardado. Los originales sin unidad declarada no participan del emparejamiento físico.

Pasó el selector de archivos, medidas, foto e interfaz. Edge comprobó coincidencia en otra unidad, exclusión de un DXF sin escala, elección como B, cancelación y vista de 390 px. Falta validar conjuntos reales grandes con variantes por talle. Sigue ordenar herramientas y revisar anchos de pantalla.

### Interfaz de referencia

Se agruparon las herramientas por tarea y se separaron las capas de los controles de edición. Las acciones de detección dependen del modo y la propuesta desplaza controles inactivos. Se mantuvo visible la advertencia de escala y se añadió ayuda desplegable. En punteros táctiles los controles tienen una altura mínima de 44 px.

Pasó el selector de interfaz, tema y foto, con calco, línea, separación de paños, escala y control en 390 px con texto grande. Sigue probar con un dispositivo físico. Próximo incremento digital, vincular encuadres específicos a las hipótesis de pieza.

### Encuadre por hipótesis

Construcción probable permite asociar una zona delimitada por el usuario a cada pieza, recuperarla en la superposición o desvincularla. Son copias de coordenadas relativas de sesión, separadas del proyecto y del estado de confirmación de la pieza. Al recuperar una zona, Deshacer marca vuelve al encuadre anterior.

Pasó el selector en Edge con foto a molde, avisos de trazado y ficha técnica. Se confirmó el cambio de zona, la recuperación de la seleccionada, su reversión y el JSON intacto. Sigue revisar datos ambiguos en las lecturas.

### Contrato de lectura

Se rechazan paneles repetidos con otro indicio y segmentos duplicados en orden inverso. HilvanVisual1 requiere una manga identificable por el vocabulario de la consigna o null. Las lecturas sin versión mantienen la compatibilidad anterior. Se admiten las mismas coordenadas en paneles sobre piezas diferentes.

Pasó el selector de foto, detalles y contrato de IA en Edge. Se probaron respuestas preparadas válidas e inválidas, sin envío de datos. Sigue el banco geométrico independiente de los casos reales.

### Banco de siluetas sintéticas

Se generaron diez geometrías de prueba con diez variaciones cada una. El selector en Edge verificó los 80 casos de forma visible con intersección sobre unión superior a 0,90. El promedio medido fue 0,98388 y el mínimo 0,94170. Se rechazaron los 20 casos esperados por contraste insuficiente o dos figuras. La ejecución llevó 319,3 ms en esta corrida, incluido el dibujo del banco.

Estos números corresponden únicamente a contornos sintéticos, no a precisión en fotografías ni a reconocimiento de prendas por IA. No se reutilizaron referencias externas. Sigue validar recorridos después de recortes sucesivos y la integración de Windows.

### Orden de los recortes sucesivos

Se reprodujo en Edge que una segunda separación en el primer paño invertía el orden de los pares al recorrer las piezas. Ahora cada recorte conserva su orden de creación y la identidad de los dos lados. Pasó el selector sobre las fuentes con tres paños, una recta de 800 mm y una curva de 820,84 mm, par activo y reapertura. La compilación iniciada antes de la corrección pasó las cuatro variantes, interfaz y costuras en 123 bases, pero su HTML reprodujo el problema de orden. Pendiente regenerar y verificar el HTML con la corrección.

### Guías interiores de construcción

Se pueden conservar explícitamente doblez, pinza y costura interna como trazos abiertos, agrupados por pieza y en capas separadas. El control se inicia desactivado. Los indicios automáticos no se convierten en costuras. Se rechazan trazos vacíos, exteriores o que no puedan asignarse de forma inequívoca. Al leer el DXF se vuelven a localizar los contornos cerrados para no desplazar índices de curvas ni de uniones.

Pasaron foto a molde e interfaz. Edge comprobó el rechazo de una guía transversal a dos paños, las tres capas en DXF en cm, el traslado por grupo, los pares activos y la reapertura. Las guías no siguen los cambios de forma salvo los movimientos del grupo completo. Sigue reforzar la verificación de contacto en curvas.

### Contactos entre guías y curvas

Se reutilizó la subdivisión de envolventes de revisión para impedir que una guía próxima a una Bézier se acepte sólo por el muestreo poligonal. Se rechaza el contacto incierto. El modo de revisión de contorno sin guía mantiene la lógica anterior.

Pasó el selector con avisos, ficha y foto en Edge. Se comprobó una guía casi tangente alrededor de un máximo situado entre dos muestras y otra separada del mismo borde. Las 123 bases pasaron la revisión de avisos y la ficha en mm y cm. Falta terminar la integración completa del autónomo.

### Comparación con la versión inicial

El validador admite una tercera lista opcional de 100 observaciones de la versión inicial. Empareja códigos antes de contar aciertos ganados y perdidos en la primera base, entre las tres primeras y en apertura editable. Para calcular ahorro, excluye de ambos lados los casos en los que falta una copia editable. El informe conserva los resultados negativos y señala el número de exclusiones.

Pasaron el selector y test-validar-fotos con listas ficticias en orden distinto, tiempos iguales, ahorro y demora, pérdida y recuperación de opciones, entradas incompletas y ausencia de casos comparables. No se midió tiempo de taller real.

### Guías y continuidad

Se ordenó la guía por recorrido de uso, se actualizó el mapa para desarrollo y se documentaron el origen de los ensayos, los límites de comparación física y el manejo de curvas y guías. La revisión de documentación y la sintaxis de los 95 archivos pasaron. No hay nuevas obligaciones de atribución por las implementaciones propias. En el autónomo recompilado pasaron los ensayos de detalles, recortes por color, diseño por foto, pares manuales y tramos entre paños. Pendiente registrar la compilación completa y la última regresión integral.

### Flujo integral desde la silueta

Se verificó sobre plantilla y autónomo una prenda ficticia de 380 × 420 píxeles con detalle interior. Tras aceptar el contorno, cambiar el zoom y comprobar las referencias ficticias de 480 y 300 mm, se obtuvo una sola pieza sin hueco por la estampa. El tamaño quedó a menos de 4 mm del previsto para esta imagen y coincidió a menos de 0,001 mm entre unidades. El JSON reabierto reprodujo el contorno, medidas, cantidad de puntos y unidades de exportación. No es una tolerancia de confección ni una medición de exactitud fotográfica.

### Resumen para el taller · Tercera pasada

Con una prenda extendida y fondo uniforme, abrí Marcar y probá Detectar contorno. Si aparece otra prenda, encuadrá una sola. Revisá la propuesta antes de convertirla. También podés pedir indicios de líneas interiores, clasificarlos y comparar cada pieza con su propia zona. Una estampa puede producir una línea sin que exista una unión.

Con el calco cerrado, insertá dos puntos para separar paños. Mové Curva y observá los dos lados compartidos. Podés deshacer el recorte y volver a probarlo. Indicá una medida real y, si la conocés, comprobá otra. Podés conservar guías interiores que hayas trazado a mano. En Mis moldes, ampliá una miniatura y compará dos bases o buscá variantes que compartan piezas. Se conservan las herramientas anteriores. Se agruparon los controles y se reemplazó la numeración por posición de los recortes por el orden en que los hiciste.

Se recompilaron en Windows las cuatro variantes en 307,62 s con el conector simulado sin red. El HTML de la raíz coincide con el verificado en Edge. Pasaron la corrección de los tres paños, el banco de cien siluetas sintéticas, la conversión con zoom, ambas unidades, guías, reapertura, interfaz de 320 a 1440 px y las costuras en las 123 bases. También pasaron las regresiones específicas de detalles, diseño por foto, recortes por color, pares y tramos.

Los ensayos usan imágenes y datos ficticios. Ninguna prueba avala la confección ni el corte. No se incorporaron licencias o componentes externos nuevos y siguen aplicando los créditos del inventario. No se publicó, etiquetó ni empaquetó.

### Estado para otra conversación

Rama local codex/evolucion-hilvan. Referencia inicial 99d77aff. La tercera pasada comienza en 9bfe588. Estimación de alcance del 85 %, sin equivalencia con precisión de reconocimiento. Mantener separados los cambios previos en .gitignore, las dos notas locales y el plan maestro sin seguimiento. Leer la guía de desarrollo y el plan maestro local. El último cambio funcional del programa está en 20b4168. Los siguientes son pruebas, mediciones y documentación.

- Pendiente digital. Extender las correspondencias de recortes a las transformaciones generales de una base ya editada, con referencias explícitas por tramo. Conservar guías asociadas ante cambios de forma, volver a validar después de deformaciones y ensayar casos de contornos casi tangentes. En biblioteca queda contrastar variantes rotadas, con otros vértices o progresión por talle.
- Pendiente de datos y taller. Las cien siluetas dibujadas no reemplazan las cien fotos autorizadas con anotaciones independientes. Usar el protocolo de validación para contrastar aciertos y tiempos de ambas versiones. Faltan IA real con autorización, uso en dispositivos físicos, evaluación con modelista, verificación en Audaces y muestras de confección. No hay autorización para usar credenciales, publicar ni obtener material privado.

### Uniones de los paneles por color

Cada línea nueva se sigue punto a punto en ambos sentidos antes de separar las piezas. Se validan los largos con la escala original y se guardan los pares en Uniones junto con los anteriores. Si faltan referencias o espacio para los pares, se conserva la copia. El formato sigue siendo HilvanDXF9.

Pasó el selector por cambio en plantilla, con comprobaciones de cadenas rectas y curvas, historial y reapertura en Edge. Falta trasladar los recorridos existentes de la pieza reemplazada e integrar en las cuatro variantes.

### Traslado de recorridos al separar por color

El verificador de uniones compara cada punto y cada longitud con los paños antes de moverlos. A/B y Mis pares pasan a los nombres definitivos únicamente si se conserva cada lado en un solo paño. Un tramo dividido, una guía de la misma inserción o una ubicación vinculada impiden aplicar la operación. Las reglas de campera y manga siguen en su entrada original.

Se comprobó en Edge la vista previa sin mutación, el sentido inverso con punto intermedio, el conflicto de nombres, el rechazo de un recorrido interrumpido, Deshacer, Rehacer y el JSON reabierto. La prueba usa el orden de campos del lector. Pasó el selector con pares manuales, tramos, piezas y 123 bases. Falta comprobar las guías interiores tras editar y quitar piezas.

### Guías al quitar una pieza

La confirmación indica cuántos trazos abiertos se retiran con el último contorno de una inserción. HilvanDXF9 conserva los datos originales. El filtro de la copia y de la exportación se reconstruye al quitar, reabrir, deshacer y rehacer.

Pasó el selector con la prueba en Edge de dos paños y tres guías. El DXF conservó las líneas del otro paño. Se verificaron también las operaciones anteriores de piezas y revisión. Sigue la comprobación de guías después de modificar los puntos.

### Guías después de una edición

Revisar molde vuelve a comprobar las guías rectas de doblez, pinza y costura interna sobre el contorno editado. La conversión y el informe comparten las pruebas de interior, distancia y posible contacto con una curva. Sin escala, con varios propietarios o si se supera el límite de cálculo, los trazos quedan pendientes. No se modifican los extremos ni se deduce la función por proximidad.

Pasó el selector sobre plantilla. Edge verificó las tres guías iniciales, la advertencia restringida al paño deformado y el informe después de quitar y reabrir. Estimación global del 87 %. Sigue comparar piezas giradas y rectas con vértices adicionales.

### Variantes con otra orientación

Mis moldes compara cada contorno en un sistema de coordenadas propio, con escala física. Admite giros, cambio de sentido y vértices intermedios sobre una recta. Distingue la imagen especular de un paño asimétrico. Si hay más de ocho cuerdas empatadas se conserva la comparación por orientación. Las coincidencias de geometría se muestran al comparar y buscar variantes. No se usan para limpiar la biblioteca.

Pasó el selector en plantilla con giro de un rectángulo, vértice adicional, orden inverso, unidades distintas, escala ausente, reflejo, cambio de tamaño y tiradores. En el índice de texto de 1500 fichas ficticias se midieron 5,10 ms y 0,76 ms en la repetición. Esos tiempos no corresponden al recorrido de contornos. Sigue ampliar la regresión de recortes sucesivos e integrar el bloque.

### Recortes sucesivos y límite de pares

La regresión en Edge separó por segunda vez un paño ya vinculado. Conservó dos pares de 200 mm, comprobó los largos de la nueva curva y verificó las tres relaciones después de deshacer, rehacer y volver a abrir. Al alcanzar los 40 pares, la propuesta se rechazó y no cambió el proyecto. Pasaron el selector y la prueba del HTML autónomo. Sigue cuantificar la búsqueda por forma con datos sintéticos y comprobar la integración.

### Banco de variantes de Mis moldes

La prueba de foto a molde genera 300 dibujos ficticios de un paño asimétrico, en mm y cm, con cien giros, traslados, puntos iniciales y sentidos. En cada pasada se reconocieron 100 de 100 contornos equivalentes. No coincidieron los 100 reflejos ni los 100 cambios de ancho del 2,5 %. Pasaron la plantilla y el autónomo. Se midieron 14,90 ms y 14,90 ms en dos recorridos del autónomo. Incluyen lectura y comparación en memoria, sin miniaturas, almacenamiento ni espera entre cuadros de interfaz.

Estas cifras describen un caso de cinco vértices. No miden la precisión sobre prendas, talles reales o bibliotecas de un taller. Sigue cerrar la integración en Windows y registrar los casos pendientes.

### Protocolo y continuidad

Se actualizó el protocolo con los casos reproducibles y sus límites. La lista de pendientes distingue pares guardados y relaciones automáticas del catálogo. Pasaron la revisión del diff y la sintaxis de 95 archivos.

La prueba rápida llevó 3,75 s con integración en paralelo frente a los 2,81 s iniciales. La carga simultánea impide atribuir la diferencia al programa. En una ejecución aparte de los casos referencia y escala, el máximo de memoria residente de Node fue de 98 820 KiB. Es una medición de la mesa simulada, sin incluir el proceso de Edge. El ensayo de Camisa de vestir y Buzo con capucha conservó las uniones de cuello tras los ajustes, historial, JSON y SVG. Sigue comprobar el HTML generado contra el ensayado.

## Cuarta pasada · Resumen para el taller

Al probar un recorte por color, buscá los dos lados de cada unión nueva en Mis pares. Los recorridos completos se trasladan con su sentido y vía. Si la línea parte un recorrido, se conserva la copia. Podés separar un paño otra vez, deshacer y volver a abrir. Si quitás una pieza, sus guías salen con ella cuando no hay otro contorno en el grupo. En Revisar molde podés detectar cuándo un retoque deja una guía afuera. En Mis moldes probá comparar una pieza con una copia girada. Revisá siempre el hilo y las marcas por separado. Se conservaron las herramientas anteriores.

La compilación de Windows terminó en 353,36 s con cuatro variantes y conector simulado. Se comprobó la identidad del HTML de la raíz y el ensayado. En paralelo pasaron foto, interfaz de 320 a 1440 px, foco, costuras y avisos de 123 bases, pares, tramos, traslado, recortes dobles y marcas, diseño por foto, piezas y ficha técnica. En el control DXF en mm y cm, la mayor diferencia de perímetro fue de 0,05218 mm. Es una medición digital de esos ejemplos. No autoriza corte.

No se añadieron componentes externos. Siguen vigentes las condiciones del inventario de licencias. Sin publicación, empaquetado ni envío de fotos. Los cambios locales anteriores del usuario siguen separados.

### Continuidad · Estimación del 88 % del plan

Rama codex/evolucion-hilvan, referencia inicial 99d77aff, cuarta pasada a partir de 4be46cb y último cambio funcional en 482988b. El porcentaje estima cobertura, no precisión ni tiempo restante. Para ahorrar tiempo, mantener el selector automático por cambio y los commits separados. Ejecutar una sola compilación de cierre por bloque funcional y probar el HTML temporal en Edge mientras se comprueban las demás variantes. Antes de cerrar, cotejar el HTML resultante con el ensayado.

El siguiente trabajo digital es conservar las referencias explícitas de las relaciones automáticas de catálogo y los recorridos divididos entre paños. Siguen pendientes guías de varios tramos y variantes con otras discretizaciones. Para validar el uso de taller se necesitan las 100 fotos autorizadas y anotadas, modelista, dispositivos físicos, Audaces y muestras. La IA real requiere autorización aparte. No sustituir esas pruebas por las cifras de casos ficticios.

### Tiempo de compilación · Verificación en Windows

Con cuatro o más procesadores lógicos se prueban las cuatro mesas en simultáneo. Cada una lee su propio archivo. El HTML sólo se actualiza cuando todas pasaron. En equipos con poca memoria se puede elegir `-Serie`. No se quitaron controles ni se agregaron dependencias. La ejecución paralela usa más memoria al mismo tiempo.

En este equipo de 12 procesadores lógicos la última compilación secuencial llevó 353,36 s con Edge en paralelo. Las dos compilaciones paralelas llevaron 124,88 s y 113,76 s. Se comprobó la identidad de los cuatro HTML de las tres ejecuciones, incluido el autónomo ensayado en Edge. La última también reprodujo correctamente los acentos del informe. La carga concurrente fue distinta entre ensayos, por lo que la reducción observada del 68 % respecto de la ejecución anterior no se puede generalizar.

Pasaron el selector, la revisión de sintaxis, el ensayo de los cuatro argumentos en una ruta temporal con espacios y el rechazo de un fallo deliberado de la variante de bases propias en ambos modos. Los resultados están en el protocolo de validación. Se conserva la estimación de alcance del 88 % y la lista de pendientes del bloque anterior.

## Quinta pasada · Acceso a las herramientas

El inicio ahora presenta la mesa, la apertura de fotos y archivos, el catálogo y una práctica de calco. El botón Probar el calco utiliza el mismo detector que una foto sobre una ilustración propia. La distancia de 480 mm se conoce por construcción y está ligada a la marca del ejemplo. Se corrige la inicialización para conservarla al repintar y se borra al dejar la práctica. No se le asigna escala a una foto real.

El selector en plantilla pasó con interfaz, temas y foto. En Edge se comprobó el inicio de 320 a 1440 px y la práctica con teclado, vista previa, aceptación, conversión y salida en 320 y 1366 px. Se conservan la importación y los accesos anteriores. Sigue el dibujo de control en la mesa antes de abrir un calco.

### Vista previa de calco

La mesa sin molde muestra la silueta sobre una retícula a la izquierda y la referencia con sus marcas a la derecha. El dibujo comparte anclas y tiradores con la capa de la foto. Indica si faltan cierres o una medida conocida antes de convertir. Al ocultar Marcar, se recupera la selección anterior.

Pasó el selector en plantilla. Se verificó en Edge la separación de vistas, la escala al cargar una nueva imagen, la vista con y sin referencia, el regreso al selector y la conversión en 320 y 1366 px. Se revisó visualmente el inicio y la práctica. El alcance estimado llega al 90 %. Sigue trasladar los recorridos de catálogo en recortes por color.

### Uniones automáticas al separar por color

El boceto y el informe comparten la comprobación de procedencia de los paños. El informe busca cada arista de catálogo en las piezas antes de sus traslados. Sólo admite particiones completas y mide sobre los bordes actuales. Respeta diferencias intencionales. Si falta parte del recorrido lo indica en Pendientes.

Pasó el selector con boceto, recortes, ficha, avisos y costuras. En seis casos se trasladaron 25 relaciones y 14 necesitaron más tramos. Se verificaron los dos largos con menos de 0,001 mm de diferencia, las proporciones originales y la reapertura. La compilación de Windows terminó en 130,78 s. El HTML local coincide con el probado en Edge, ya incluye el nuevo inicio y la vista de calco. El avance estimado es del 91 %. Siguen los pares guardados que atraviesan la línea de separación.

### Recorridos entre paños

Al dividir por color, una unión guardada cuyo lado queda en más de un paño se traslada al informe de tramos. La propuesta indica cuántos pares pasan a consulta. El informe sigue las aristas, el punto intermedio y el sentido. Los lados activos que se cortarían requieren Agregar par y Limpiar. La copia guarda las referencias en el campo opcional pieceSet.multiWalks de HilvanDXF9. Las versiones anteriores no muestran este informe. Conservá el original.

Pasó el selector de piezas, recortes, pares y tramos. En Edge se conservó un recorrido inverso de 400 mm y otro de 200 mm, con vista previa sin mutación, Deshacer, Rehacer y reapertura. Se rechazó una referencia al contorno retirado sin reemplazar la mesa. Sigue controlar las guías de varios segmentos y los recorridos divididos por segunda vez.

### Guías de varios tramos

Se revisa toda la polilínea de dobleces, pinzas y costuras internas sin cerrar sus extremos. La advertencia señala el primer tramo fuera, en contacto o sin longitud. Con más de un contorno en el grupo o sin escala, la guía permanece pendiente.

Pasó el selector con seis casos de guía, incluida una pinza sobre una concavidad, y la revisión de avisos, ficha y exportación en las 123 bases. Sigue conservar los informes al dividir por segunda vez.

### Un recorrido entre tres paños

Al separar por segunda vez un paño, la vista previa informa cuántos recorridos del informe anterior se actualizan. Los tramos siguen su orden y conservan el sentido inverso y la vía. Se bloquea una operación que deje huecos, pierda una referencia o exceda el límite del informe. No se permite quitar una pieza con tramos vinculados.

Pasó el selector en Edge. El ejemplo de dos recortes, uno curvo, produjo cuatro tramos repartidos entre tres paños y mantuvo los totales de 400 y 200 mm tras deshacer, rehacer y reabrir. La verificación de las 25 relaciones de catálogo también pasó. Sigue verificar la integración y la presentación de los informes.

### Vista de los tramos

En Recorridos entre paños ahora se muestran la diferencia total A − B y los dibujos de los bordes numerados en orden. Se dibujan al desplegar el par para evitar generar todas las vistas de una biblioteca de recorridos. Las etiquetas se presentan como texto. Los dibujos se pueden abrir y cerrar con teclado sin modificar la edición ni los recorridos A y B.

El selector verificó los recortes del delantero y manga, inserción, apertura de las vistas y reapertura de archivos. También se comprobó una diferencia intencional de 200 mm en HilvanDXF9. Alcance estimado del 93 %. Sigue cerrar la compilación y la regresión en el autónomo.

### Comparación de reconocimiento entre versiones

El informe local de las 100 referencias compara por código la identificación de prenda, la abstención ante ambigüedad y las sugerencias sin base adecuada. Separa los detalles recuperados y perdidos de las sugerencias sin respaldo que se agregan o se retiran. Cuenta las correcciones ahorradas únicamente en los casos medidos en ambas versiones.

Pasó el selector con cien anotaciones ficticias, órdenes distintos, inversiones de comparación y valores ausentes. No se leyeron fotos reales. La herramienta de evaluación es externa al HTML y no cambia las consultas. Sigue documentar el resultado integrado y las condiciones para medir el trabajo real.

### Integración de la quinta pasada

La compilación completa de Windows terminó en 150,17 s. El autónomo coincide con el HTML de las pruebas de Edge. Pasaron recortes por color, recorridos entre paños, avisos, ficha técnica, piezas, pares, medidas y diseño por foto. El informe de DXF en mm y cm registró una diferencia máxima de perímetro de 0,05218 mm en esta muestra.

Se documentaron la práctica, los límites de las guías y las referencias de HilvanDXF9. La ilustración de la remera se dibujó para Hilván y no requiere créditos de terceros adicionales. Sin cambios de licencia, consultas ni dependencias. La revisión de documentos y sintaxis de 95 archivos pasó. Sigue la comparación de polilíneas con distinta cantidad de vértices.

### Curvas con distinta cantidad de vértices

En Mis moldes las coincidencias estrictas aparecen primero. Para los contornos de distinta cantidad de puntos que quedan sin emparejar, se revisan el perímetro y 64 posiciones del recorrido con escala declarada. Las sugerencias se señalan como Parecidos. Los 0,5 mm de esta búsqueda no son tolerancia de costura. No intervienen en la limpieza de duplicados ni en la edición.

El selector en Edge confirmó que un arco representado con 16 segmentos y otro con 32 aparecen como parecidos incluso al girar y cambiar el sentido. El reflejo y una desviación local de 4 mm quedaron fuera en este ejemplo. Los 300 dibujos del banco anterior conservan sus resultados. Faltan ensayos con geometrías de taller, que podrían diferir entre las muestras.

### Edición de cada paño desde el informe

Inicio y Fin en cada dibujo de tramo enfocan el vértice correspondiente con la herramienta Puntos. Se conserva el sentido aunque se inserten anclas. El acceso comprueba la revisión vigente antes de cambiar la selección. El lector de proyectos y los archivos no cambian.

Pasó el selector con tramos, pares y las referencias de camisa y buzo. Edge comprobó ambos extremos con teclado, recorridos inversos, inserción de un punto, reapertura de copias simples y dobles, y que la selección no alterara el JSON ni consumiera un paso de Deshacer. Sigue actualizar el HTML autónomo con este último acceso.

### Resumen para el taller · Quinta pasada

Al abrir Hilvan.html se ve la nueva pantalla inicial. **Probar el calco** utiliza una remera dibujada para practicar sin buscar una foto. Revisá la silueta a la izquierda y los puntos sobre la referencia. Al aceptar y abrir la copia podés mover puntos, medirla y guardarla. Con tu foto necesitás una distancia conocida. El ejemplo no autoriza corte.

Después de un recorte por color, **Revisar molde** muestra los recorridos del catálogo que se pudieron reconstruir. Cuando un par guardado atraviesa varios paños, se puede desplegar cada lado y elegir Inicio o Fin para retocar la pieza. La suma se vuelve a medir en la próxima revisión. Si hay una guía que sale de la pieza, revisá el tramo indicado. En **Mis moldes** las curvas parecidas aparecen aparte de las coincidencias de contorno.

Se reemplazaron la lista inicial de tres bases por tarjetas y la consulta exclusivamente textual de tramos por una vista con dibujos y acceso al punto. Se mantienen las herramientas y los lectores anteriores. No hay recursos externos nuevos. Se revisó el inventario y no cambiaron los créditos ni los contratos de IA.

### Verificación final de esta pasada

La compilación con la comparación de curvas tardó 191,58 s. Pasaron foto, interfaz entre 320 y 1440 px y costuras en 123 bases. Después se agregó la navegación a los extremos. La última compilación de las cuatro variantes en Windows duró 140,28 s. El HTML sólo difiere de la prueba anterior en el módulo de tramos. Su contenido coincide con el instalado en la raíz. El conector se probó sin red.

En ese último HTML pasaron tramos, recorte por color, pares, foco, las ocho copias dobles y los 88 casos de ajustes dobles con cuatro rechazos previstos. La diferencia máxima de este último ensayo fue inferior a 0,000202 mm. El inicio con texto ampliado no presentó desbordes horizontales en siete anchos de 320 a 1366 px. Las mediciones corresponden a pruebas digitales.

### Continuidad · 94 % estimado

Rama local codex/evolucion-hilvan desde 99d77aff. Esta pasada empieza en 3d8e70a. Último cambio del programa en 6469080. Los cambios previos de .gitignore, las dos notas locales y el plan maestro continúan separados. No se publicó, empaquetó ni etiquetó.

La estimación refleja la cobertura de las funciones, no un porcentaje de aciertos ni una previsión de horas. La auditoría está terminada y se probaron recorridos locales de las etapas 1 a 10. Para evaluar los resultados de reconocimiento, comparación y tiempo en condiciones reales hacen falta las 100 fotos autorizadas, anotaciones independientes, bases aceptables por caso y registros de las dos versiones. No usar material privado del taller sin autorización. Para los ensayos de IA real se necesita confirmación del envío. Quedan el contraste de giros y aproximaciones sobre archivos propios autorizados, la prueba de dispositivos físicos y lector de pantalla, importación en Audaces, evaluación de modelista y muestra de confección.

En recortes que ya no conservan las referencias necesarias se omite la relación automática. Para ampliar esa cobertura, conservar un origen verificable de cada subdivisión y cotejar sus dos cadenas con los piquetes de la base. No reasignar costuras por parecido. La progresión requiere una tabla de talles revisada. Consultar el protocolo y los pendientes antes de elegir otro caso.

## Sexta pasada · Biblioteca, calco y recortes

### Etapa 8 · Búsqueda repetida

Mis moldes conserva en memoria hasta 2048 recuentos por referencia. Si se reemplaza un candidato se vuelve a calcular. Si cambia la referencia se pide elegirla de nuevo. Al cerrar se libera la comparación.

Pasaron el selector y la prueba de foto en Edge. En esta corrida con 300 DXF ficticios la primera búsqueda tardó 13,60 ms y la segunda 0,30 ms. Se reutilizaron los 300 recuentos y hubo 100 coincidencias estrictas en ambas. Se comprobó la invalidación, la cancelación y el límite. Queda medir con originales autorizados del taller.

### Etapa 4 · Calco de práctica

Al ocultar Marcar se mantiene la silueta pendiente del ejemplo. Descartar sí la elimina y permite volver a detectarla o trazar a mano. La indicación se adapta a la visibilidad del dibujo. La distancia de práctica se limpia al salir.

Pasaron el selector y la prueba en Edge a 320 y 1366 px con cierre, reapertura, descarte, detección y aceptación. Falta comprobar el gesto en una pantalla táctil física.

### Etapa 5 · Recortes sucesivos de una misma pieza

HilvanDXF9 conserva el origen y los pasos del recorte en la copia. El boceto hereda el color de cada paño y Revisar molde vuelve a medir los tramos del catálogo sólo cuando coincide toda la geometría inicial. No se cambia la escritura de recortes simples.

Pasaron el selector, el boceto, los detalles y el recorte por color en Edge. En Buzo de entrenamiento se subdividió tanto el primer paño como el último de una franja. Se comprobaron cuatro paños, tres uniones, vista previa sin efectos, historial, archivo reabierto, boceto y recorridos de catálogo con diferencia inferior a 0,001 mm. Se rechazaron referencias ajenas, identificadores repetidos, color inválido y posición no numérica sin cambiar la mesa. Siguiente prueba en el diálogo de recorte con más de una subdivisión.

### Etapa 7 · Revisión de una subdivisión

La vista previa indica qué recorte se está probando y recuerda que el porcentaje corresponde al paño seleccionado. Al volver a Revisar molde se distingue una zona de color aplicada en una subdivisión. Las líneas con posición propia requieren coincidencia geométrica.

Pasaron el selector y el diálogo de Edge con una franja y dos terminaciones sucesivas. Se comprobaron cinco paños, confirmación sin edición anticipada, reapertura y rechazo de un paso que intentaba reutilizar un paño retirado. El ensayo en 123 bases verificó las propuestas y en los seis ejemplos de aplicación se recuperaron 25 relaciones de catálogo, 14 con más tramos. Falta cotejar el sentido y los piquetes en el taller.

### Etapa 6 · Traslado antes de recortar

Una pieza que se movió entera admite un recorte por color. Al confirmar se retiran las operaciones de la pieza sustituida, incluidas listas vacías de archivos anteriores. Deshacer restaura sus traslados en un solo paso. Si el movimiento arrastra otra pieza del mismo grupo o se retocó un vértice, el recorte se bloquea.

Pasaron el selector, la prueba de piezas y el recorte en Edge. Se verificaron dos traslados acumulados, el rechazo de un grupo compartido simulado y el de un punto retocado, además de los largos antes y después de reabrir. Falta cotejar las inserciones del taller con originales autorizados.

### Etapa 8 · Coste del índice de búsqueda

La comparación con 99d77af conservó las 750 coincidencias para la consulta común en 1500 fichas ficticias. En cinco procesos por versión la mediana de la búsqueda repetida bajó de 8,20 a 1,94 ms. La primera pasó de 21,05 a 27,07 ms y el incremento de memoria retenida pasó de 50,62 a 1105,17 KiB. Método y alcance en [Validación](validacion.md). Estos datos sólo cubren el filtrado de fichas en Node. Queda medir la biblioteca completa con archivos autorizados y miniaturas en el equipo del taller.

### Sexta pasada · Resumen para el taller

Al abrir **Hilvan.html** probá ocultar y volver a mostrar **Marcar** en el calco de práctica. La silueta sigue disponible hasta que la aceptes o la descartes. En **Mis moldes**, repetir la búsqueda de variantes con la misma referencia aprovecha los recuentos anteriores. En **Revisar molde**, un paño separado por color se puede mover entero y volver a dividir. La mesa indica el número del recorte y mantiene los colores y recorridos cuando logra reconocer la pieza completa. Revisá siempre los bordes, la escala y los piquetes.

Se reemplazaron el recálculo repetido de variantes, el descarte involuntario al ocultar la práctica y la restricción que impedía recortar después de mover un paño aislado. Se conservan las herramientas, los originales y los lectores anteriores. La secuencia nueva se guarda en HilvanDXF9. Se revisó el inventario de licencias. Sólo se usaron fuentes existentes y figuras ficticias propias. Siguen vigentes los avisos y créditos anteriores. No cambiaron los contratos de IA.

### Integración y continuidad · 96 % estimado

La compilación de las cuatro mesas en Windows tardó 156,98 s. Pasaron el conector simulado sin red, las pruebas rápidas, el selector y las métricas sobre 100 registros ficticios. La primera ejecución en Edge apuntó por error a un HTML temporal anterior, que falló en las tres funciones nuevas. Se repitió con el archivo correcto y se verificó su identidad con el HTML instalado en la raíz.

Pasaron en Edge foto a molde, interfaz de 320 a 1440 px, costuras de 123 bases con descarga y reapertura, recortes, bocetos de 24 familias, piezas, tramos y archivos con destino simulado. La diferencia numérica de los dos perímetros exportados en mm y cm fue inferior a 0,001 mm. La interfaz también pasó en la plantilla.

Retomar en codex/evolucion-hilvan. Referencia inicial 99d77af, comienzo de esta pasada 013962d y último cambio del programa b77d2d0. La estimación describe avance funcional. Quedan fuera los cambios ajenos de .gitignore, las notas locales y el plan maestro. No hubo publicación, etiqueta ni paquete.

El siguiente paso es aplicar el [protocolo de validación](validacion.md) a las 100 fotos autorizadas con anotación independiente y bases aceptables. Comparar las dos versiones en los mismos casos. Quedan las pruebas con material real del taller, lector de pantalla y teléfono físico, la IA real con autorización de envío, importación en Audaces, tabla de talles revisada, evaluación del modelista y muestra confeccionada. La simulación no acredita esos resultados. Consultar [pendientes](pendientes.md) para los casos de geometría que requieren referencias adicionales.

## Séptima pasada · Preparación de ensayos externos

### Etapas 1 y 3 · Control de planillas independientes

Cada persona puede comprobar su propia lista con `--avance` antes de reunir los 100 casos. Se marcan permisos pendientes, filas desconocidas, faltantes, repetidas y campos incompletos sin imprimir las respuestas. El cálculo de resultados sigue exigiendo los 100 códigos válidos. Al crear plantillas se comprueban ambos destinos antes de escribir.

Pasaron el selector y las métricas con 100 registros ficticios, incluidos rechazos y control de privacidad. Se crearon las tres planillas vacías fuera del repositorio y se comprobó el rechazo de una segunda escritura. Falta reunir las fotos autorizadas y anotar las dos versiones por separado. Ver [protocolo](validacion.md).

### Etapa 5 · Prueba de las dos guías DXF

El ensayo de archivos ahora compara ancho, alto y perímetro de las diez piezas de la campera en ambas unidades. Reemplaza el control anterior limitado a dos perímetros. La opción `--guias` deja las dos guías y una ficha de medidas en una carpeta nueva. Se comprobó que rechaza un destino existente. No se modificó la interfaz ni se incorporaron dependencias o material externo. Se conserva el régimen de licencias de la geometría sintética de Hilván.

Pasaron el selector sobre la plantilla y la prueba sobre Hilvan.html en Edge. Se usó un destino simulado para el guardado, con escritura y reapertura del JSON. Se generaron los dos archivos de ensayo en disco. Las 60 diferencias al leer los DXF en Hilván fueron inferiores a 0,001 mm. Las cuatro mesas compilaron en Windows en 115,39 s con conector simulado sin red.

### Continuidad · 96 % estimado

Quedaron listas las planillas de ensayo y la campera de diez piezas. Abrí los DXF de a uno con la unidad del nombre y cotejá las medidas con Control.txt. No usar para corte. No se encontró Audaces en los registros de programas instalados de Windows. La importación sigue pendiente. También faltan las referencias autorizadas, el criterio independiente del modelista, el ensayo de IA con permiso de envío, la prueba en dispositivos físicos y con lector de pantalla, la tabla de talles revisada y la muestra confeccionada. Estos resultados requieren evidencia externa. La preparación de los ensayos no se cuenta como validación realizada.

### Guía visual de la mesa actual

[De la foto al molde](recorrido.html) reúne 22 pasos con capturas numeradas y ampliables. Incluye la remera de calco, una ilustración de buzo y su lectura ficticia para comparar bases, la campera de 8 a 10 piezas, el guardado de la edición, la exportación y Mis moldes. Se puede abrir desde la documentación descargada y usar sin red. Para actualizar las capturas, conservar la vista de escritorio de 1360 × 850 y revisar la posición de las marcas.

Se recorrieron los ejercicios en Edge con ejemplos sintéticos. Se verificaron navegación y zoom, la apertura local y descarga del dibujo, la lectura preparada con portapapeles simulado, los anchos de 360, 768, 1280 y 1450 px y el PDF de 23 páginas A4 apaisadas. Pasó el selector de documentación. Se conservan los límites de las pruebas digitales. No cambió el programa ni se enviaron archivos.

### Camperas 1 · Base editable de cuello bajo

El catálogo reúne 124 bases y 877 relaciones. La nueva base deportiva incorpora tapacierre, banda, cuello, puño y bolsa lateral con boca vinculada al costado. Se comprobaron los largos en 512 combinaciones de los nueve controles, la reapertura y la continuidad de los 17 modelos de torso anteriores. Es una base propia de prueba. Faltan la tabla de talles, la evaluación del modelista y la muestra.

### Camperas 2 · Interpretación y comparación

Se corrigió la falsa contradicción entre «cierre delantero entero» y «frente cerrado». La mesa da prioridad a la construcción compatible y compara anchos y proporción, también al ordenar opciones sin ajuste. En Edge se verificó el rechazo de contradicciones reales y una propuesta con perfil sintético completo, deshacer y rehacer. Con perfil incompleto se ofrecen copias sin cambiar las medidas.

### Camperas 3 · Lectura de píxeles

El detector local busca un frente aislado con manga larga, separación bilateral y un posible cierre. Mide zonas relativas y comprueba indicios de raglán, cuello, puño, cintura y franjas. Devuelve los tres anchos únicamente cuando hay evidencia suficiente. Pasaron en Edge diez ilustraciones y el banco de cien siluetas. Quedan pendientes la validación en prendas variadas y las posiciones poco visibles de los bolsillos.

### Camperas 4 · Inspección, corrección y descarga local

La pantalla de foto permite analizar una campera extendida sin consultar un servicio, aislar las zonas dentro del perímetro con D3, revisar rasgos y comparar el catálogo. El informe HilvanZonas1 conserva la detección y la lectura revisada con identificadores de Fashionpedia, sin la foto. Las franjas pasan al boceto. Pasaron el selector, test-comandos y Edge en escritorio y vista móvil. La primera verificación con una foto pública de frente reconoció cinco de seis rasgos de interés, con el bolsillo pendiente. No se incluyeron la foto ni sus archivos derivados.

### Camperas 5 · Compatibilidad de controles

La integración encontró que la sugerencia del puño no alcanzaba el nuevo control de altura. Se vinculó al rasgo existente. El alto de banda de esta campera y la profundidad interior de la bolsa quedan manuales. La prueba comprueba ambas exclusiones y el mapeo de controles en el catálogo. No cambió el contrato del chat.

### Camperas 6 · Corrección de zonas y guía manual

Cuando ambas diagonales son visibles, el mapa distingue hombros y torso siguiendo el raglán. La boca del bolsillo puede indicarse con dos puntos por teclado o puntero. Se rechazan extremos fuera del torso y las marcas manuales quedan separadas en el informe, sin alterar la bolsa de la base. Se verificaron cancelar, borrar, corregir y descargar sin foto en Edge. La posición y profundidad reales requieren control en la prenda.

### Camperas 7 · Verificación a otra resolución

Si el primer análisis falla con al menos 320 píxeles en el lado mayor, se vuelve a muestrear una sola vez desde el original. Se mantienen los umbrales y se informa la grilla utilizada. En el [ensayo de una campera](validacion.md#campera-extendida--ensayo-del-23-de-diciembre-de-2026) se recuperaron cinco tamaños de la misma imagen. Pasaron la prueba de reintento, el selector de lógica y Edge, las pruebas rápidas y la integración local de Windows. Se comprobó el HTML compilado con la foto original y las variantes, sin enviarlas a terceros. Quedan la evaluación independiente en prendas nuevas, las fotos de baja resolución y la validación de confección.

### Camperas 8 · Pegar y calcar

Al pegar una captura, el foco va a Calcar foto. La barra indica la herramienta activa y permite cerrar tocando el primer punto. Se probó el evento de pegado con una imagen sintética en Edge, el cierre y el historial a 390 y 1366 px. Falta contrastar la comodidad del gesto en una pantalla táctil física.

### Camperas 9 · Prenda puesta

La lectura local permite delimitar la silueta, corregir, confirmar el borde y elegir los rasgos visibles. La toma puesta o parcial bloquea proporción, tres anchos y ajustes. La regresión de Edge simula el indicador de pose con una ilustración y prueba teclado, cruces, cancelación y comparación. El [ensayo local](validacion.md#campera-puesta-y-control-extendido) comprobó también la detección de pose sobre una foto real. Falta comparar con otro anotador y una muestra medida.

### Camperas 10 · Adaptador de SAM 2.1

La mesa exporta un PNG privado y su pedido identificado con recuadro y marcas. El [adaptador local](sam2.md) verifica imagen y pesos antes de ejecutar el predictor externo. La mesa contrasta la respuesta con el pedido y muestra la silueta para confirmar o descartar. Pasaron las pruebas de Python con predictor simulado y las de intercambio en Edge con una máscara ficticia. Queda ejecutar con pesos reales y medir memoria, tiempo y acuerdo frente a referencias independientes.

### Camperas 11 · Revisar paneles de SewFormer

El [visor local](sewformer.md) valida contornos, curvas y pares de bordes del JSON de predicción. Permite comparar los recorridos sin asignar escala ni modificar la base. Se ensayaron paneles ficticios en la mesa simulada y en Edge. Antes de probar el modelo faltan permisos claros para código y pesos y un entorno aislado.

En el cierre de las etapas 8 a 11 pasaron el selector, las cuatro variantes de Windows con conector simulado y los recorridos de Edge para escritorio, interfaz, foto a molde, visión local, ambos adaptadores, recortes por color y costuras en 124 bases. Las dos fotos de control se verificaron localmente en el HTML compilado y quedaron fuera del repositorio.

### Camperas 12 · SAM 2.1 con pesos reales

Se verificó el [flujo local completo](sam2.md#qué-se-probó) con CUDA y dos camperas. El adaptador entrega a TorchVision una copia RGB escribible y la regresión comprueba que mantenga los píxeles. La mesa sigue funcionando sin el entorno opcional. Quedan otros fondos, prendas distintas y el contraste entre anotadores.

### Camperas 13 · Pegar y analizar en la ventana de Windows

En la [ventana opcional](sam2.md#pegar-y-analizar-en-windows) se puede pegar la foto y pedir el contorno a SAM 2 en memoria. Se retiró el análisis automático sin el complemento. El calco indica qué pieza está abierta y permite pasar al análisis conservando los puntos. Si falla SAM 2 se ofrece corrección manual. Solo se proponen zonas en una toma plana cuando coinciden con la máscara.

Se probó el pegado simulado con el modelo real en WebView2 y con el canal simulado en Edge. Con las dos referencias manuales previas, el acuerdo de área fue del 97,9 % para la campera puesta y del 98,4 % para la extendida. Ambas bases conservaron ocho piezas y la escala. El ensayo mide el borde visible. Quedan la prueba del atajo desde distintas aplicaciones, otras poses y la validación del calce con una muestra.

### Camperas 14 · Boceto del delantero con frunce

La vista reconstruye el frente después de transformar una campera. Repite el cálculo sobre el delantero de origen y coteja los vértices de todos los paños antes de dibujar las uniones. Se probó en Edge con banda y puños, recorte simple y franja fruncida de una campera de doce piezas, deshacer, rehacer, reapertura y rechazo de paños incompletos o modificados. El boceto conserva la forma terminada y la mesa mantiene el desarrollo para fruncir. Queda comprobar la caída de la tela con una muestra.

### Camperas 15 · Primer uso y herramientas por tarea

La revisión encontró decisiones de dibujo, elección de molde y consulta externa mezcladas al agregar una foto. Ahora se elige una tarea primero. Las consultas y archivos quedan en **Más opciones**. El calco empieza con una guía y permite volver a la foto. En la mesa simple se pliegan los controles secundarios y en la transformación se ocultan los valores que no corresponden al cambio elegido.

En Edge de escritorio a 1366 × 825 se comparó la etapa 13 con la 15. Se contaron botones, campos, enlaces y desplegables visibles de cada grupo, incluidos los deshabilitados. Se usó el HTML común, con una imagen ficticia para las dos primeras filas.

| Grupo | Antes | Ahora |
| --- | ---: | ---: |
| Panel al pegar la foto | 14 | 5 |
| Herramientas al entrar al calco | 19 | 12 |
| Barras de vista y herramientas al abrir Campera de entrenamiento | 15 | 7 |

En esa versión la ventana con el complemento agregaba el botón de análisis al pegar.

### Etapas 16 a 18 · De la foto al molde en PC

La primera acción es **Identificar con IA**. La consigna incluye los controles públicos disponibles. Las tarjetas abren la copia con los cambios que muestran. La comparación técnica y las herramientas de dibujo se despliegan a pedido. El calco permite cerrar y editar una pieza sin escala, pero la exportación requiere calibrarla. El visor de predicciones externas sigue siendo de consulta.

La lista de piezas de la izquierda concentra los cambios específicos. El cuello ofrece una comparación antes de cambiar dos piezas juntas. Las franjas de las mangas son temporales y solo cambian el boceto. La revisión de bordes y la modificación de piezas con foto muestran el resultado antes de confirmar.

En Edge, [escritorio](../fuente/test-escritorio-edge.cjs) simula el pegado y las respuestas del chat, comprueba la apertura de la copia con los ajustes mostrados y prueba deshacer y rehacer. [Calco](../fuente/test-calco-edge.cjs) verifica las curvas al reabrir y el bloqueo de exportación sin escala. [Boceto](../fuente/test-boceto-edge.cjs) comprueba la selección de manga, la comparación del cuello y la reapertura. La compilación completa verifica las cuatro variantes de mesa con el conector simulado.

La ventana de Windows se probó además con el modelo SAM 2.1 Tiny instalado y dos fotos locales, una con la prenda puesta y otra en plano. Se comprobó la inferencia desde el evento de pegado y la posibilidad de revisar el contorno. Queda observar a una persona que use Hilván por primera vez, contrastar los bordes con referencias independientes y validar las medidas con un modelista.
