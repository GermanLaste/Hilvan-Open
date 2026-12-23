# Guía de la mesa de Hilván

[Volver al README](../README.md) · [Ficha y propuestas de IA](../PROMPTS.md#retoques-de-una-pieza)

Para practicar con capturas de la mesa, abrí [De la foto al molde](recorrido.html) en el navegador desde la carpeta descargada. Conservá la carpeta `recorrido` junto al HTML. Incluye una remera de práctica, un buzo con lectura preparada y una campera que pasa de ocho a diez piezas. Podés avanzar con las flechas, ampliar las imágenes e imprimir el recorrido.

## Al abrir Hilván

Pegá la foto con **Ctrl + V** o usá **Foto**. Para obtener un molde editable seguí estos pasos.

1. Elegí **Identificar con IA**. Si se ven varias prendas, indicá cuál en **Dar una pista o elegir prenda**.
2. Copiá la consigna a ChatGPT. Volvé a Hilván, tocá **Copiar foto** y pegala en el mismo mensaje antes de enviarlo. Si usás la extensión, podés preparar el mensaje desde Hilván.
3. Pegá la respuesta en Hilván. Revisá las opciones y elegí **Abrir copia editable** en la tarjeta más parecida. **Cómo se eligió el molde** explica la propuesta.
4. Elegí una pieza en la lista de la izquierda para editarla. **Boceto** muestra cómo quedaría armada la prenda. **Guardar proyecto** guarda el trabajo con la foto.

También podés trabajar sin ChatGPT.

- **Elegir un molde** abre el catálogo para buscar una prenda parecida. Seleccioná el tipo de prenda y tocá una tarjeta. Probá **Boceto** para ver cómo quedaría armada.
- **Otras herramientas → Dibujar una pieza sobre la foto** te permite dibujar sobre la imagen. Una prenda puesta cambia de forma con la postura. Para ese caso, empezá con un molde del catálogo.
- **Otras herramientas → Analizar campera con SAM 2** aparece en la ventana de Windows con el complemento. Revisá el borde y los detalles, tocá **Comparar bases** y elegí la más parecida.
- Si ya tenés una predicción de SewFormer, **Otras herramientas → Ver piezas de un archivo externo (JSON)** abre un visor para comparar.

En la mesa, **Más herramientas** muestra los controles de vista y el imán. **Ver menos** los vuelve a plegar. **Guardar proyecto** conserva la edición para seguir otro día.

La versión 0.24 comprueba los controles principales, los ajustes de forma, el catálogo, la conversión entre cm y mm en DXF y la lectura y edición de una curva ADS ficticia. Si todo funciona, la mesa se abre sin pedir confirmación. Si queda un aviso, cerrá la aplicación y volvé a abrirla desde la carpeta completa. Si persiste, anotá el mensaje y evitá editar o exportar hasta resolverlo. Este control trabaja en memoria y no verifica tus archivos ni su escala.

## Tema claro y nocturno

La primera vez, Hilván sigue el tema del sistema. Si el navegador no indica una preferencia, abre en claro. Usá **Tema** en la barra superior o en el cuadro abierto. La luna activa el modo nocturno y el sol vuelve al claro. También podés usar Enter, Espacio o buscar **Tema** con Ctrl K. En pantallas angostas el botón puede mostrar sólo el icono.

Para volver al cambio automático, abrí **Archivo → Preferencias → Seguir al sistema**. La elección manual se guarda en el navegador cuando está permitido. Puede variar según el perfil y la entrada local. Si aparece el aviso de almacenamiento, dura hasta recargar o cerrar la pestaña. El tema queda fuera de la edición, la foto, los colores de producto, las consultas y los archivos exportados.

## Guardar y reabrir en la mesa B

Abrí **Archivo** para ver qué contiene el JSON, el formato de la copia y el estado del guardado. En la vista simple, **Exportar** está en ese menú. En la completa está en la barra superior. **Ayuda para guardar y reabrir** abre el tema correspondiente. Esc cierra la guía aunque hayas escrito en el buscador.

| Qué querés conservar | Acción | Qué queda |
|---|---|---|
| Base original | Archivo → Biblioteca → Guardados → Guardar original | Base sin foto ni retoques, en el navegador. Si el almacenamiento está bloqueado, sólo en la sesión. |
| Edición para retomar | Guardar proyecto o Ctrl + S | JSON con los cambios y la referencia admitida por el formato. Las fotos de sesión y la escala compartida del lote quedan afuera. |
| Contornos | Exportar | SVG o DXF. Verificá escala y unidad. Exportar no guarda la edición. |

**Cambios sin guardar** indica que hay retoques pendientes. Con un destino elegido, esperá a que termine la escritura. Si se inicia una descarga, buscá el JSON en Descargas, comprobalo y recién entonces elegí **Ya lo verifiqué**. Una cancelación o un error mantiene el último estado válido. Si editaste durante la escritura, comprobá cuál de las versiones quedó pendiente.

Para retomar, usá **Archivo → Abrir molde o edición**. La indicación **Reabierta** muestra el formato leído. Si una edición anterior necesita otro formato para guardarse, Hilván te avisa antes de generar el JSON. Elegí un nombre nuevo. Recientes corresponde a la pestaña actual.

Para una consulta de pieza, revisá la ficha antes de compartirla. Podés copiar el JSON y pegar la respuesta a mano. Una respuesta de una consulta anterior no reemplaza el pedido actual. Verificá la vista previa antes de decidir si aplicás los cambios.

### Comprobar el guardado en Windows

Usá una carpeta de ensayo, un nombre nuevo y una imagen ficticia. Si Edge inicia una descarga, seguí el procedimiento de Descargas indicado arriba. Para esta comprobación tiene que aparecer el cuadro de Windows.

1. Abrí **Campera raglán con paneles** y agregá la imagen. En **Revisar → Ajustar bordes que se cosen juntos**, elegí **Boca de manga y puño** y **+5 %**. En la base de ensayo los largos pasan de 220 a 231 mm y de 196 a 205,8 mm. Elegí **Aplicar a la copia** y cerrá la revisión.
2. Elegí **Guardar proyecto**. Guardá el JSON en la carpeta de ensayo y esperá el aviso **Edición guardada**.
3. Usá **Deshacer** para volver a los largos iniciales. Presioná **Ctrl + S** y elegí **Cancelar** en el cuadro de Windows. Hilván debe mostrar **Guardado cancelado · Cambios sin guardar**. El cambio sigue en la mesa y el archivo conserva el ajuste del +5 %.
4. En esta prueba, usá **Rehacer** para recuperar la edición guardada. Cerrá el navegador, volvé a abrir Hilván y buscá el JSON con **Abrir molde o edición**. Comprobá que aparezca **Reabierta · HilvanDXF1**, con los ocho dibujos, la referencia y el ajuste guardado.

En Edge para Windows se comprobó este recorrido en los dos sentidos entre la entrada portátil y el HTML autónomo. También se intercambiaron el botón y el atajo de guardado. En ambos recorridos se verificó que el archivo permaneciera idéntico tras cancelar.

## Cómo orientarte

En **Inicio** elegí **Base** para abrir la biblioteca, **Foto** para empezar con una imagen o **Archivo** para abrir una edición o un molde. Si ya sabés qué buscás, escribí «campera» en Inicio. Elegí una miniatura o presioná Enter para ver todos los resultados. **Campera de ejemplo** abre la raglán con paneles sin guía.

En **Prácticas y ejemplos → Práctica guiada** elegí campera, camisa o pantalón y tocá **Iniciar tutorial**. Si cerrás la revisión, podés retomarla desde el panel del tutorial. Al cerrar el tutorial conservás los cambios en la mesa. Guardá la edición antes de volver a Inicio. Al iniciar otra práctica empezás con una copia nueva. Las indicaciones no se guardan en el archivo.

En la vista simple, **Ajustar** modifica la forma, **Piezas** recorre los dibujos y **Revisar** abre las herramientas de comprobación. En pantallas chicas, **Ajustes ↓** y **Molde ↑** permiten saltar entre el dibujo y las barras.

Para encontrar un control, abrí **Buscar herramienta** con **Ctrl + K**. Si necesitás más herramientas de edición, elegí **Vista completa**.

## Precisión y teclado en la mesa B

Si estás en la mesa anterior, abrí **Más herramientas** y elegí **Mesa B**. En la lista de piezas, ↑ y ↓ eligen la anterior o la siguiente. Inicio y Fin van a los extremos. La fila seleccionada se acerca y se identifica también en el dibujo y el inspector. Con → pasás al dibujo. Allí las flechas mueven la pieza o el punto activo según la herramienta. El paso es 1 mm con escala conocida y 5 mm con Mayús. Sin escala se trabaja en unidades de dibujo. Una escala estimada sigue siendo orientativa.

En **Puntos**, elegí el borde sobre el dibujo o escribí el número de ancla y presioná Enter. El cuadrado es el ancla. Los círculos son los tiradores. Si se superponen, se elige el centro más cercano. También podés elegir **Entrada** para el tramo que llega al ancla o **Salida** para el que parte de ella. Un anillo identifica el destino activo. El botón para convertir a recta o curva indica los extremos del borde que va a cambiar.

La caja indica ancho y alto máximos. El perímetro recorre la pieza entera. El largo del borde sigue sólo el tramo indicado por la flecha. En una curva se aproxima siguiendo el trazado. No equivale a una distancia recta ni incluye márgenes inferidos.

Para evitar el arrastre, ingresá X e Y en la unidad de la mesa y elegí **Aplicar**. La Y crece hacia abajo. En **Mover**, abrí **Desplazar por distancia** y escribí los desplazamientos con signo. Por ejemplo, con la mesa en cm, ΔX de 1,25 y ΔY de −0,75 mueven 12,5 mm a la derecha y 7,5 mm hacia arriba. Deshacé con Ctrl + Z y rehacé con Ctrl + Y.

**Ctrl + K** busca por nombre o atajo. En Mesa B, Enter sobre **Activar herramienta** cambia el modo. **Ir al control** sólo lleva el foco. Usá V para Puntos, I para Insertar, M para Mover, D para Medir, U para Uniones, H para Vista y F para Ver pieza. Ctrl + S desde la mesa inicia el guardado. Buscar Ctrl + S lleva al botón Guardar proyecto. Verificá la descarga antes de cerrar.

## Cambiar de mesa

Cuando abrís la primera prenda o edición de la pestaña con una ventana de al menos 961 píxeles de ancho, empezás en **Mesa B**. Con menos espacio empezás en la mesa anterior. Para cambiar sin cerrar el proyecto, abrí **Más herramientas** y usá **Mesa anterior** o **Mesa B**. La elección se mantiene al volver al inicio en esa pestaña. Al recargar, el ancho vuelve a definir la mesa inicial. La elección de mesa no forma parte del archivo. **Vista completa** y **Vista simple** siguen cambiando las herramientas disponibles.

En escritorio, la lista de piezas queda a la izquierda. El molde está al centro y la referencia encima de las propiedades. Sin foto se muestra el contorno acotado. El nombre del archivo puede abreviarse en pantalla. Para leerlo completo, llevale el foco con Tab. La barra de herramientas indica la unidad y el estado de la escala. El pie muestra medidas, cambios pendientes y la advertencia de corte.

- Llegá con Tab a los botones **Piezas** e **Inspector** junto a **Mesa anterior**. Enter o Espacio pliegan o recuperan cada columna. **Plegar** en la referencia deja más lugar para los ajustes. Esc sale de la foto ampliada.
- Elegir una fila acerca esa pieza. Usá **Todas** para ver el conjunto. Cambiar de tarea, volver a la otra mesa o modificar el tamaño de la ventana conserva el centro y el aumento. Si achicás la ventana, parte del dibujo puede quedar fuera de vista.
- Con texto grande podés recorrer las barras con Tab o desplazarlas horizontalmente. En pantallas angostas las secciones se apilan debajo del molde. La revisión detallada sigue abriéndose en su cuadro.

## Uniones y accesorios

- **Biblioteca → Incluidos.** En **Filtros → Buscar unión**, probá «puño», «pie de cuello» o «diseño». Cada resultado indica qué se puede ajustar. Una proporción de diseño relaciona dimensiones y requiere revisión antes de interpretarla como costura.
- **Uniones → Mis pares.** Marcá A y B, escribí un nombre y tocá **Agregar par**. Para editar uno de los 40 pares posibles, seleccionalo, tocá **Cargar**, cambiá los extremos y tocá **Actualizar**. Limpiar los recorridos activos conserva la lista. Podés deshacer una eliminación. Usá JSON para conservar los pares del proyecto.
- **Revisar molde → Ubicación de accesorios.** Elegí un bolsillo, canguro o refuerzo disponible y su pieza de destino. Indicá el centro en porcentajes del rectángulo de la pieza desde la izquierda y desde arriba, y el ángulo entre −180° y 180°. Revisá el contorno punteado, la flecha y el contador de pendientes. Si el accesorio toca o cruza el borde, aparece en rosa con la palabra **Revisar**. Cambiá el centro o el ángulo y volvé a comprobarlo. El análisis aproxima las curvas y puede pedir una revisión manual en contornos complejos. Se conserva una ubicación por accesorio en el JSON. En **Distancia mínima al borde (mm)** podés indicar la separación que buscás. Con escala, Hilván mide la menor distancia aproximada entre los dos contornos y avisa si no alcanza el valor pedido. Si dejás el campo vacío solo verifica contacto o cruce. El valor queda guardado en el JSON. La marca no modifica el DXF. Faltan márgenes y validación física.

## Tutorial de manga y puño

En **Elegí una práctica**, seleccioná campera para seguir este ejemplo. También podés practicar con el escote, pie y cuello de camisa o la cintura y pretina de pantalón. Con teclado, usá las flechas para elegir, Tab para avanzar y Enter para activar.

1. **Encontrá las piezas.** En el inicio abrí **Prácticas y ejemplos** y tocá **Iniciar tutorial**. Se abre una copia de la campera raglán. Buscá la manga y el puño rectangular. En el panel del tutorial, tocá **Ajustar manga y puño**.
2. **Compará antes de aplicar.** Probá **+5 %**. En la campera sin retoques, la boca de la manga pasa de 220 a 231 mm y el puño de 196 a 205,80 mm. Mirá la tabla y los dibujos. Hasta que elijas **Aplicar a la copia**, el molde sigue igual. Si cerrás la propuesta, podés volver con **Ver la unión**.
3. **Guardá tu trabajo.** Alterná entre **Edición** y **Original**. **Guardar proyecto** crea el JSON. Confirmá que el archivo se haya guardado antes de dejar la mesa. Para recuperarlo, usá **Archivo → Abrir molde o edición**.

**Salir del tutorial** quita las indicaciones y conserva la edición. Para revertir el ajuste usá **Deshacer** o **Ctrl + Z**. El JSON conserva el molde y los cambios. Las indicaciones del tutorial pertenecen solo a la sesión.

En **Ayuda**, buscá **Manga y puño** para volver a ver el ejemplo. **Anterior** y **Siguiente** recorren los temas que coinciden con tu búsqueda. Borrá la búsqueda para volver a los once temas.

[Ver pendientes y próximas mejoras](pendientes.md)

## Primera práctica con una campera

1. En el inicio elegí **Campera de ejemplo**. Para usar tu referencia elegí **Foto**. Para practicar sin archivos, elegí **Probar el calco**. Mirá el borde punteado de la remera y pulsá **Usar como calco** y **Abrir calco editable**. La regla de 480 mm pertenece sólo al ejemplo. Al cargar otra foto tenés que marcar tu propia medida. La remera ajustable, los demás ejemplos y el visor están en el menú desplegable del inicio.
2. En **Ajustar** mové una barra. **Sin recorte nuevo** significa que el delantero sigue entero. La base de ocho piezas ya incluye un panel lateral. En **Superponer**, la línea punteada muestra el contorno original.
3. Tocá **Delantero · Definir alturas**. Ingresá los porcentajes en el cierre y en el panel. Con una foto, usá **Delantero · Buscar línea en foto**. Mirá la propuesta antes de descargarla. Esta prueba busca una línea en el frente de la campera compatible. No separa curvas de manga.
4. Tocá **Abrir copia de 10 piezas** para ver la división directamente en la mesa. **Deshacer** vuelve al proyecto previo. También podés abrir la copia descargada desde **Abrir molde o edición**. Buscá **Copia con recorte** y entrá en **Piezas** para identificar el frente superior y el inferior. Hay nueve piezas si se dividió el delantero y diez si también se dividió el panel lateral.
5. En **Revisar** elegí la tarea que te interesa o **Revisar todo el molde**. Dentro de una tarea podés volver con **Ver toda la revisión**.

En la mesa de moldes, **Vista completa** recupera las herramientas avanzadas, incluida la exportación. Volvé con **Vista simple**. Cambiar de vista conserva la edición. Un recorte digital sigue pendiente de validación de escala, costuras y calce.

## Accesos desde la mesa

**A+** agranda el texto y **A−** restaura el tamaño inicial. La estrella de una base incluida la agrega a **Biblioteca → Favoritos**. Tocala otra vez para quitarla. Para fijar una base propia usá **Usar como molde preferido**. Si tu navegador lo permite, recuerda las estrellas, la unidad y el tamaño del texto.

**Proyectos recientes** reúne hasta cinco JSON abiertos o guardados en la pestaña. Al descargar, primero comprobá que el archivo exista y tocá **Ya lo verifiqué**. Si dos archivos tienen el mismo nombre se muestra el más reciente. **Limpiar lista** quita los accesos sin borrar tus archivos. Al recargar o cerrar la página se pierde la lista. Para retomar otro día, usá **Abrir molde o edición**. La foto queda en el JSON si estaba en la mesa.

En la referencia, tocá **Ampliar referencia** para ver la referencia sin perder lo escrito.

En el buscador de Inicio podés escribir una prenda, pieza o detalle. Aparecen las tres primeras coincidencias del catálogo incluido. **Buscar** o **Enter** lleva la consulta a la biblioteca. **Base** abre el listado sin filtros. La sección **Prácticas y ejemplos** reúne los tutoriales, las bases sugeridas y los ejemplos.

Pegá la captura, elegí **Bermuda** y tocá **Bermuda de entrenamiento**. Si elegís otra opción desde **Biblioteca → Incluidos**, la casilla **Mantener la foto** conserva la referencia. Antes de cambiar guardá la edición si querés conservar también los ajustes del primer molde.

En **Exportar**, desplegá la lista para controlar el ancho y alto máximos de cada contorno visible en centímetros. Incluso desde la vista Original se exporta la edición. El SVG declara el tamaño del lienzo en milímetros cuando la mesa tiene escala. Al terminar, el cuadro confirma si se guardó el DXF o SVG o se inició una descarga. Cancelar permite volver a intentar.

**Guardar proyecto** conserva el proyecto como JSON. Si preferís compartirlo sin la imagen, usá **Quitar foto** en el panel de referencia antes de guardar la copia. Podés recuperarla con **Deshacer** mientras la edición siga abierta.

- Usá **Agregar foto** o pegá una captura con **Ctrl + V**. Cuando hay una imagen, el botón cambia a **Cambiar foto** y se habilita **Identificar con IA**. Elegí la prenda y agregá una pista si la imagen muestra varias.
- **Archivo** reúne **Abrir molde o edición**, **Crear remera ajustable**, los ejemplos de remeras y **Visor ADS / DXF**. Ahí también encontrás **Biblioteca → Bases de remera** al editar una remera ajustable y **Abrir principal** cuando hay uno elegido. La remera ajustable conserva la referencia actual. Los ejemplos de las fuentes se abren sin foto. Guardá tu trabajo antes de cambiar de base.
- En **Buscar herramienta** (Ctrl + K), probá «costura», «ruedo», «escala» o «Audaces». Recorré los resultados con las flechas. Enter abre el panel correspondiente o lleva el foco al control. Esc cierra la búsqueda. Si una tarea requiere una foto o un molde específico, el resultado explica qué falta.
- En el panel derecho, **Plegar** libera espacio para las piezas y los ajustes sin quitar la referencia. **Mostrar** la recupera. En pantallas angostas el panel pasa debajo del dibujo.
- Desde el visor, **Volver a la mesa** recupera la edición que tenías abierta.
- En **Ayuda**, buscá por palabras como «tiro», «curvas» o «Audaces». Cerrá con **Esc**. Al volver a abrirla, la guía recuerda el último tema de la sesión.

## Ajustar piezas que se unen

En **Forma**, cada base del catálogo tiene al menos un control que mueve varias piezas. En una camisa, mové **Escote, pie y cuello**. Al profundizar el escote, Hilván mide el recorrido junto con el de la espalda y ajusta el borde inferior del pie. Después mide el borde superior del pie y adapta la hoja del cuello. Conserva las alturas de ambas piezas. El porcentaje indica cuánto cambia la profundidad del escote. **Alto de cuello**, cuando aparece, cambia solo la altura de la hoja.

En otras bases buscá **Escote y capucha**, **Cintura y pretina**, **Costados de frente y espalda** o el control que nombra las piezas vinculadas. En el delantal, **Pechera y tiras** conserva una proporción de diseño. Verificá el largo de las tiras para el uso previsto. Los controles individuales siguen disponibles. **Medidas por pieza** permite identificar qué dibujos cambiaron.

Tocá **Revisar molde** y buscá la fila **Ajuste conjunto**. En una camisa hay dos filas, una por unión. En cada fila se muestran los dos recorridos y la diferencia respecto de la proporción original. Una tira más corta en la base conserva esa proporción. Revisá el resultado si moviste puntos, cambiaste el tamaño de una sola pieza o si la confección pide otra proporción. Guardá la copia en **Guardar proyecto** y reabrila desde **Abrir molde o edición**.

El control aparece cuando Hilván reconoce los bordes de unión del trazado original. Los moldes importados y las construcciones sin una correspondencia comprobada se revisan a mano. Si buscás otra construcción, elegí una base que ya tenga el cuello, la capucha o la pretina que necesitás. No usar para corte.

## Ajustar costuras en conjunto

[Consultar las uniones de cada base](costuras.md)

### Revisión en la mesa B

**Revisar molde** y **Revisar todo el molde** abren el informe centrado. El resumen y los resultados aparecen antes que las herramientas. **Revisar → Ajustar bordes que se cosen juntos** abre directamente la unión. Los recortes de delantero y manga conservan el inspector lateral para comparar con el dibujo.

Elegí los bordes y usá **Acortar** o **Alargar**. Compará los largos antes y después sin cambiar todavía el molde. Desplazate en el mismo diálogo para leer los sentidos por número de punto, las marcas, las piezas que cambian y las que quedan fijas. El punteado corto identifica la base, los guiones la copia actual y la línea continua la propuesta. B/A es la relación de largos. En el par manual se toma de la copia. Con una vía en cada recorrido, revisá los tramos aunque la diferencia total sea cero. La revisión expresa A − B en milímetros. El panel **Uniones** indica B − A en la unidad elegida.

**Aplicar a la copia** confirma el conjunto. **Descartar** permite seguir revisando y habilita los demás ajustes. **Cerrar** o Esc sale sin aplicar. Si cambia la selección, el objetivo o la edición, revisá la causa y volvé a calcular. Sin escala, calibrá primero con **Medir**. Una coincidencia de largos no valida la forma ni el calce.

### Ejemplo de camisa

1. Abrí **Camisa de vestir**. En **Forma**, probá **Escote, pie y cuello** con 7 %. Abrí **Revisar molde** y desplegá **Ajustar bordes que se cosen juntos**.
2. También podés entrar por **Revisar → Ajustar bordes que se cosen juntos**. Elegí **Boca de manga y puño** y tocá **+5 %**. Para otro porcentaje, ingresá un entero entre −10 y 10 y esperá la nueva comparación. También podés presionar **Enter**. La tabla compara el largo actual y el propuesto para cada recorrido. El primer recorrido aumenta un 5 % respecto del actual. El segundo sigue la proporción del molde de origen. Por ejemplo, una boca de 230 mm y un puño de 250 mm pasan a 241,5 y 262,5 mm. El puño conserva el alto. Si cambiaste el escote, se conserva su recorrido.
3. Compará el dibujo actual en rosa con la propuesta en verde. También pueden cambiar otras piezas conectadas. Revisá todas las que aparecen. **Aplicar a la copia** registra el conjunto como una sola edición. Usá **Ctrl + Z** para volver atrás.
4. **Guardar proyecto** conserva los desplazamientos de puntos y las barras en el JSON. Después de reabrir, volvé a calcular si modificás la forma. Si elegís 0 %, se mantiene el primer recorrido seleccionado y se intenta recuperar la proporción original de las relaciones conocidas.
5. Para una unión ausente, marcá los dos bordes con [Uniones](#comparar-bordes-en-un-dxf-o-en-el-catálogo). El selector incorpora **Recorridos A y B** con la proporción actual. Las marcas intermedias requieren revisión propia.

El cálculo usa el largo de contornos. En el delantal, por ejemplo, vincula la pechera y las tiras por proporción de diseño. En piezas al doblez puede contar medio ancho, o repetir recorridos según la cantidad de piezas. Revisá las líneas de costura, las posiciones interiores de bolsillos, piquetes, márgenes y elasticidad. Las ubicaciones interiores sin referencia no se deducen del borde. En piezas con curvas editadas, conflictos, cruces o desplazamientos excesivos, la mesa puede bloquear la propuesta. Trabajá con puntos o probá un cambio menor.

### Comprobación técnica de las costuras

El [motor](../fuente/ajuste-costuras.js) conserva el mapa de uniones por molde, calcula las variaciones de longitud y resuelve las restricciones juntas. Antes de aplicar comprueba las diferencias de los recorridos y los contornos modificados. El control numérico de 0,001 mm sirve para detectar regresiones. La tolerancia de confección queda a criterio del modelista.

La [compilación](../fuente/compilar.ps1) incluye la comprobación de 877 relaciones en 124 bases con modelos del catálogo. La [prueba opcional de Edge](../fuente/test-costuras-edge.cjs) usa Node, playwright-core y Microsoft Edge. Desde la raíz del repositorio compilado, ejecutá `node fuente/test-costuras-edge.cjs`. Usa un perfil temporal, prueba los cambios de −10, +5 y +10 %, y guarda las descargas de prueba y el informe en una carpeta temporal nueva. El selector de destino de Windows se desactiva para probar la descarga del navegador.

## Revisar molde

Con foto y una base de hasta 80 piezas, desplegá **Construcción probable**. Los rasgos recibidos con la propuesta se identifican según la lectura, la descripción o tu corrección. Las piezas se muestran como hipótesis de la base con las uniones que conoce el ajuste conjunto. Podés editar el nombre de cada hipótesis y confirmarla o descartarla. La decisión dura en la sesión de esa copia. No agrega piezas ocultas ni se escribe en el JSON.

En cada pieza, **Ver sobre foto** cierra la revisión, selecciona esa pieza y muestra su contorno sobre la referencia. Podés encuadrarla con **Elegir prenda** y volver al informe. La coincidencia visual no confirma una hipótesis ni aplica un ajuste.

En la barra superior, tocá **Revisar molde** o buscá la herramienta con Ctrl + K. Se analiza la **edición** de la capa elegida aunque estés mirando el original. Volvé a tocar el botón después de editar para recalcular. El análisis es local y no modifica las piezas. Si hay una foto con zonas de contraste, desde acá podés [aplicar paneles de color al molde](#aplicar-paneles-de-color-al-molde).

1. Mirá **Avisos** para ubicar posibles cruces, contactos, repliegues, tramos sin longitud, áreas nulas y medidas fuera del límite que definiste. **Ver tramo** acerca la pieza y selecciona el primer tramo señalado. Las curvas se muestrean y pueden quedar detalles sin detectar.
2. En **Cambios** revisá las diferencias de ancho máximo, alto máximo y perímetro, piezas agregadas o reemplazadas y cambios de simetría. Se compara la distribución de puntos y tiradores que ya eran simétricos en la base. Insertar un punto de un solo lado puede cambiar esa distribución sin alterar la silueta. Mover una pieza entera por la mesa no cambia sus medidas.
3. Abrí **Criterios de revisión**. Podés fijar una variación máxima respecto de la base y comparar una medida con la ficha. Por ejemplo, elegí una manga, alto máximo, 250 mm y tolerancia de 2 mm. Si mide 253 mm, el desvío es +3 mm y aparece un aviso. El ejemplo solo sirve si la ficha usa ese mismo eje y esos límites. Los campos del control están en mm incluso con la mesa en cm. Sin escala, usá **Medir** y verificá una segunda distancia. Las estimaciones ADS quedan en unidades de dibujo para esta revisión.
4. Para DXF, catálogo y ADS, mirá las [costuras sugeridas](#costuras-sugeridas). Si falta una, podés marcar dos recorridos en **Uniones**. Volvé al control e indicá la diferencia esperada **A − B** y su tolerancia. Si A debe medir 3 mm menos que B, escribí -3. En la remera ajustable se comparan los pares conocidos con sus diferencias originales. El modelista decide qué bordes se cosen y qué márgenes y embebido corresponden.
5. Si marcaste un [punto intermedio por borde en Uniones](#comparar-bordes-en-un-dxf-o-en-el-catálogo), buscá en **Avisos** las diferencias entre tramos. Con A de 100 + 100 mm y B de 105 + 95 mm, **Revisar molde** muestra −5 y +5 mm aunque el total dé cero. **Uniones** usa el orden inverso, B − A. El botón **Uniones** te lleva a las marcas para revisar el sentido. Si solo hay una, **Pendientes** indica cuál falta.
6. Escribí los detalles esperados separados por comas, por ejemplo «capucha, bolsillo, puño». Al aplicar una referencia con rasgos disponibles, Hilván puede proponer esa lista. Busca coincidencias en los rótulos. Un nombre compatible no acredita cantidad, ubicación ni construcción. Si falta el nombre, el detalle queda pendiente.

La tolerancia del total se aplica al recorrido completo. Las diferencias visibles por tramo se informan por separado, incluso si el total está dentro de tolerancia. Una diferencia puede ser intencional. Verificá las marcas y el embebido antes de cambiar el dibujo.

**¿La diferencia ya estaba en la base?** En cada tramo, **Base A − B** muestra la diferencia original y **Cambio** indica cuánto varió al editar. Si el informe muestra −8 mm, la base tenía −5 mm y el cambio es −3 mm, el retoque agregó 3 mm a la diferencia. Si las marcas ahora coinciden, buscá la comparación en **Comprobaciones**. Hilván reproduce las inserciones en una copia de la base usando el mismo parámetro de cada tramo, sin trasladarle los retoques. Si no puede identificar los bordes equivalentes, deja la referencia en **Pendientes**.

Tocá **Actualizar revisión** para aplicar los criterios. Se mantienen durante el trabajo en la copia y quedan fuera del JSON. Al cambiar de par de recorridos, volvé a definir la diferencia y la tolerancia. En **Pendientes** se indica qué falta comprobar. En ADS no se recuperan piquetes, progresión de talles ni líneas internas. Solo el modelista valida medidas, costuras, muestra y calce. No usar para corte.

### Ficha técnica para la muestra

En **Revisar molde → Ficha técnica · PDF**, mirá el estado de la escala, los esquemas y las medidas de la capa activa. La ubicación marcada de un bolsillo se expresa respecto del rectángulo de la pieza de destino. Una sugerencia que todavía no moviste ni confirmaste no es una marca guardada.

1. Usá **Próximo pendiente** para abrir los datos del taller y enfocar lo que falta. Empieza por la pieza seleccionada, en orden de cantidad de corte, sentido del hilo, piquetes y márgenes. Al completar la pieza, el botón busca en las siguientes y vuelve al principio si hace falta. También podés elegir la pieza a mano. Si la pieza termina en x2 o x4, confirmá la sugerencia o escribí la cantidad que corresponda.
2. Para asignar un margen común, elegí **Todos los bordes** y escribí el valor en la unidad de la mesa. Al escribir se reemplazan los márgenes de esa pieza. Si querés conservar excepciones, elegí un borde individual en la lista. Se destaca en el esquema. Por ejemplo, si anotás 7,5 mm y faltan 80 bordes, pulsá **Copiar 7,5 mm a 80 bordes pendientes**. Se conservan los valores anteriores, incluido el cero, que indica sin margen. Podés **Deshacer relleno de márgenes** hasta volver a editar un margen de esa pieza o cerrar la ficha. Verificá si el contorno ya incluye el margen. Estas anotaciones no desplazan los bordes.
3. Revisá los avisos de costuras y la comprobación en memoria del DXF en mm y cm. Se verifican unidades, trazos, agrupación, capas y coordenadas. La ficha informa la mayor diferencia de perímetro por la aproximación de curvas. Si falta escala, calibrá con una distancia conocida antes de exportar.
4. Con **Guardar** o **Ctrl + S** guardás el proyecto aunque falten datos. En **Vista previa** comprobá la ficha antes de imprimir o guardar un PDF sin foto. Si falta información, podés revisarla o seguir con el borrador. Desactivá los encabezados del navegador si muestran la ruta local.

Al reabrir un proyecto, Hilván verifica la pieza, la capa, el contorno y la escala. Si cambiaron, revisá los datos anteriores antes de volver a ingresarlos. En archivos anteriores los campos sin informar aparecen pendientes. Las versiones antiguas de Hilván pueden perder la ficha al guardar. Conservá el original. Los datos de taller no modifican los contornos DXF ni SVG. Verificá la guía en Audaces y validá la muestra y el calce con un modelista.

### Autocorrección de paneles

Un panel es una pieza que se cose a otras para formar la prenda. Si movés un punto interior de un borde, puede quedar desparejo con la pieza vecina. En **Revisar molde → Autocorrección de paneles**, tocá **Revisar paneles**. La vista previa marca en rosa el borde actual y en verde la propuesta. Revisá las piezas y los milímetros indicados. **Aplicar corrección de paneles** traslada los cambios juntos. Podés deshacerlos con **Ctrl + Z** y volver a comprobar los bordes.

La herramienta reconoce 17 bases del catálogo con paneles laterales o costados separados. Sigue el sentido de cada borde, los lados en espejo y los bolsillos que comparten puntos. Por ejemplo, en la calza ciclista con bolsillo, mover un punto del panel puede requerir ajustar tanto el delantero como el bolsillo. En las camperas también se revisa el costado que une el panel con la espalda.

Usá la escala de la base. Se conservan extremos y marcas compartidas con extremos de otras uniones. Si hay cambios incompatibles en ambos lados, inserciones, ajustes individuales, cruces o un traslado pendiente de más de 12 mm, revisá el dibujo a mano. Los 12 mm son un límite experimental. Este control empareja bordes existentes. La división a partir de una foto sigue disponible solo en la campera raglán con paneles.

### Delantero y manga en la misma copia

1. Abrí **Campera raglán con paneles**. Ajustá las costuras y guardá los pares que quieras seguir en **Uniones → Mis pares**. Conservá el JSON original por separado.
2. En **Revisar molde**, elegí **Recorte curvo de manga** o **Autocorrección y recorte del delantero**. Para la manga, usá **Ver propuesta → Dos paños unidos → Crear copia en la mesa**. Para el delantero, probá 45 % en el cierre y 57 % en el panel, calculá y abrí la copia.
3. Volvé a **Revisar molde** y elegí el otro recorte. Entre los dos pasos podés mover piezas completas y guardar más pares. Dejá los retoques de puntos y las inserciones para después de aplicar ambos recortes. Si la geometría es incompatible, Hilván detiene la operación y conserva la edición.
4. Contá los dibujos. Con el panel del torso entero hay diez. Si también dividiste el panel hay once. En **Costuras** revisá los bordes nuevos. La selección A/B muestra la última división. Podés recuperar la primera desde **Ver bordes**.
5. Abrí **Recorridos entre paños** si aparece en la revisión. La lista muestra el total de A y B en mm, cada paño y los números de los extremos en orden. Se actualiza al volver a revisar después de editar. Si un recorrido no tiene una correspondencia completa y única, consultá el original. Los informes son de lectura. Los pares que siguen completos conservan sus marcas en **Mis pares**.
6. Usá **Guardar proyecto**. Abrí el JSON con D106 o posterior. **Deshacer** después de reabrir recupera la primera división con sus pares. **Rehacer** vuelve a los dos recortes. La foto queda fuera del archivo. Guardá aparte el proyecto anterior si querés conservar su historial de trabajo.

**Teclado.** Con Tab avanzá entre controles. En un campo de altura o profundidad, Enter calcula la propuesta. Si hay un error, el foco pasa al aviso. Escape cierra la revisión. Después de abrir la copia, el foco vuelve al dibujo.

### Referencia y recortes en la mesa B

En la campera compatible, entrá por **Revisar** o buscá la tarea con **Ctrl + K**. La foto ayuda a comparar formas. Una transición de color puede ser estampa, pliegue o sombra. No permite confirmar costuras ni medir lo oculto. Usá **Informe** para ampliar los dibujos y **Inspector** para volver.

- **Delantero · Buscar línea en foto** intenta detectar una línea frontal. Si no se distingue, usá **Delantero · Alturas a mano**. La entrada manual conserva los retoques y permite calcular sin ajustar la forma a la foto. Indicá las alturas desde arriba, por ejemplo 45 % en el cierre y 57 % en el panel. El recorrido va de 1 a 2 y, si se eligió continuar y la recta llega, hasta 3 en el costado. La espalda sigue entera. Comprobá la alternativa si la propuesta difiere de lo pedido.
- **Manga · Curva a mano** define dos extremos en el mismo borde de la manga desplegada, desde la axila hacia el puño. Para el ensayo, usá 25 % y 75 %, con controles de 80 y 65 mm. **Manga · Marcar sobre foto** permite buscar una guía tras marcar los cuatro puntos. Sólo trasladala si reconocés el borde y la costura.
- La vista previa no divide la prenda. Para confirmar, elegí dos paños y abrí la copia. También podés conservar la pieza entera como posible estampa o dejar la decisión pendiente. Estas últimas opciones no cambian el archivo. Esc cierra la revisión. Deshacer y Rehacer vuelven al dibujo.

**Guardá la edición de origen antes de dividir si querés conservar su foto.** El recorte se abre o descarga sin foto. En la misma sesión, Deshacer recupera la referencia de la edición anterior. El recorte de delantero genera una copia HilvanDXF1. Si agregás otra foto después, esa nueva referencia se incluye al guardar. En las copias de manga y dobles HilvanDXF5, HilvanDXF6 y HilvanDXF7, una foto agregada después es sólo de sesión. El archivo tampoco guarda la foto del paso anterior. La indicación junto a Foto distingue JSON de sesión.

### Recorte curvo de manga

Abrí **Campera raglán con paneles** del catálogo con su escala original. En **Revisar la manga**, elegí el borde derecho o izquierdo del dibujo. Los porcentajes se miden sobre el lateral desde la axila hasta el puño. Los dos controles en mm llevan la curva hacia el interior. Podés usar el ejemplo inicial sin foto.

Antes de recortar, guardá los recorridos que te interesan en **Uniones → Mis pares**. La propuesta identifica por nombre los pares que quedarían en la manga entera. Podés mantener un par en el panel separado si sus extremos y la marca intermedia están sobre el tramo recto que pasa al panel. Si el recorrido atraviesa los dos paños, buscá su medición en **Recorridos entre paños**. Para editarlo como par completo volvé al original. Las marcas insertadas tienen que seguir sobre la recta original.

1. Tocá **Ver propuesta**. Las líneas punteadas marcan los bordes nuevos y los puntos correspondientes. El ejemplo pasa de ocho a nueve dibujos. Las cantidades de tela quedan pendientes.
2. Elegí **Dos paños unidos**, **Manga entera con dibujo** o **No sé**. Solo la primera opción habilita **Crear copia en la mesa**. Si la curva deja un panel demasiado angosto, podés revisar una alternativa con los mismos extremos antes de elegir.
3. Revisá el recorte en **Revisar molde → Costuras → Recorte nuevo · manga**. **Ver bordes** muestra la pareja. Los tres tramos del cierre de manga también se pueden revisar. Usá **Guardar proyecto** para guardar la edición sin foto. **Deshacer** recupera la manga entera y **Rehacer** devuelve la copia de dos paños. En un JSON de manga creado con D105 también podés deshacer la división tras reabrirlo. Se recuperan los pares del original y su selección A/B. Las fotos quedan fuera del archivo.

Si hay una foto, **Marcar la manga sobre la foto** deja elegir cuatro puntos. Marcá los dos extremos del borde a revisar y después los del borde opuesto según las indicaciones. La búsqueda dibuja una posible línea. Usá **Ocultar línea** para mirar la imagen original. Pasá la guía al molde solo si reconocés el mismo borde desplegado. Si la manga está tapada o ves un pliegue, podés mantenerla entera.

La herramienta admite dos extremos en un mismo lateral y una manga de la base reconocida. La línea del dibujo y las longitudes orientan la edición. El hilo, el margen, la confección y el calce requieren revisión. **No usar para corte**.

### Autocorrección y recorte del delantero

Este ensayo se ofrece en **Revisar molde** al abrir **Campera raglán con paneles** del catálogo, con su escala original. La vista previa deja el original intacto. Sin foto, definí las alturas a mano. Para repetir el ensayo, ingresá 45 % y 57 % y activá la continuación por el panel.

1. Con una foto frontal plana, centrada y sobre fondo liso, elegí **Buscar línea en la foto**. El piloto busca una sola transición de color recta y simétrica a ambos lados del cierre. Necesita mangas largas separadas. Si pierde la silueta por un cierre claro, vuelve a buscar el contorno suavizando la franja central en una copia temporal. Siempre busca la línea de recorte en la imagen original. Revisá que sea una unión real y no una estampa, una sombra o un vivo. Una línea dudosa se deja para revisión manual.
2. La línea amarilla muestra por dónde se dividiría el molde. Alterná **Ocultar línea** y **Mostrar línea** para mirar la referencia. Si querés esa división, marcá **Sí, quiero este recorte en la copia**. Si parece una sombra o un dibujo, elegí **Ajustar sin recorte** y después **Corregir sin recortar** para conservar las ocho piezas. Cada nueva búsqueda o cambio de recorrido borra la elección.

   La búsqueda usa las proporciones de la imagen que acabás de revisar. Para calcular sin buscar una línea, Hilván también puede usar una lectura compatible de **Identificar con IA** de esta sesión. Compara la proporción general y tres anchos relativos. Conserva los ajustes ya elegidos y evita cambiar el largo del cuerpo cuando hay objetivos de cuello o tapacierre.
3. Para definir el recorte a mano, marcá **Dividir el delantero** e indicá las alturas en el cierre y en el panel desde arriba, sin banda inferior. El ensayo admite del 32 al 88 %. **Intentar continuar la recta por el panel hasta el costado** permite dividir además el panel lateral y marcar el cruce en ambos costados de la espalda. La espalda queda entera. Tocá **Calcular propuesta** después de cambiar una opción.
   Si la prolongación sale por arriba o por abajo del costado, Hilván propone automáticamente **Alternativa de 9 piezas**. Mantiene ambas alturas y termina la línea en la unión del delantero con el panel. La casilla de continuación conserva el pedido original para que puedas probar otras alturas. Para descargar la alternativa, marcá **Sí, dividir solo el delantero en la copia de 9 piezas**. Si la descartás con **Ajustar sin recorte**, quedan ocho piezas. Los errores de escala, alturas o contornos siguen bloqueando el cálculo.

   Si la diagonal cruza el propio delantero, puede aparecer **Diagonal cercana**. Hilván mantiene fijo el extremo del cierre. Si ningún punto interior del segmento pedido sirve, prueba el vértice más cercano por el borde del panel, hasta un punto porcentual de altura. Ese límite es experimental. El detalle ampliado muestra la marca pedida en rosa y la propuesta en verde. La distancia por el borde y el desplazamiento vertical se expresan en milímetros. Para descargar, elegí **Sí, usar la diagonal ajustada en la copia**. Si el vértice tampoco sirve, se conserva el bloqueo.

4. **Corregir sin recortar** modifica la copia abierta y permite deshacer. Si cambiaste un punto interior del borde curvo en una sola de las piezas, Hilván puede trasladar ese desplazamiento a la otra. El límite de esta corrección manual es de 12 mm por punto. Si aplicaste una de las once uniones de **Ajustar bordes que se cosen juntos**, Hilván usa la posición actual del cierre y mide el recorrido desde la parte superior del delantero hasta la marca. Traslada esa distancia al panel y hace lo mismo en cada costado de la espalda. Las piezas pueden tener vértices distribuidos de forma diferente. Si los largos no coinciden o hay cruces, se bloquea la operación. El límite de 12 mm corresponde al cálculo y no determina la tolerancia del taller.
5. **Abrir copia** muestra el resultado directamente en la mesa. **Descargar copia con recorte** genera directamente un JSON independiente con el ajuste propuesto y las piezas separadas. Podés abrirlo desde **Archivo → Abrir molde o edición**. Quedan marcados los dos bordes nuevos del delantero en **Uniones**. La nueva copia se edita por puntos y no lleva la foto, las barras de catálogo, los objetivos ni el historial del proyecto de origen. En **Mis pares** se mantienen los pares nombrados cuyos dos recorridos se pueden identificar íntegramente, con su sentido y punto intermedio. El aviso de la propuesta indica cuántos se trasladan y nombra los que quedan pendientes. Un par que atraviese la división queda editable en el proyecto de origen y puede figurar en el informe de tramos de la copia. Guardá ese proyecto por separado.

6. En la copia, entrá a **Revisar molde → Costuras**. Hay nueve comparaciones si dividiste solo el delantero y doce si también dividiste el panel. En **Recorte nuevo · panel**, tocá **Ver bordes**. Cada color señala un borde que se vuelve a unir. El aviso por tramo te permite detectar una marca corrida aunque coincidan los largos totales. **Reemplazar par en Uniones** carga los dos recorridos con sus marcas y su sentido. Si no se puede confirmar la correspondencia de la copia, revisá los recorridos a mano.

Las alturas inferidas son aproximadas. El control verifica el dibujo y no acredita márgenes, elasticidad, confección o calce. No usar para corte.

### Objetivos de cuello y tapacierre

Abrí una copia de **Campera raglán con paneles** desde el catálogo. En **Revisar molde → Objetivos de cuello y tapacierre**, ingresá el alto nominal del cuello doblado y su tolerancia en mm. Si también pedís un largo de tapacierre, indicá su tolerancia. Podés proteger el ajuste de cuello actual. **Ver propuesta** compara las medidas actuales y propuestas de cuello, tira plana y tapacierre. Podés usar este control con o sin foto.

**Aplicar y guardar objetivos** confirma el cambio en la copia. **Forma** muestra las medidas actuales junto con los objetivos. Deshacer y Rehacer recuperan tanto el dibujo como los objetivos de ese paso. **Guardar proyecto** conserva los valores y tolerancias en el JSON. Al abrirlo, Hilván vuelve a medir el dibujo y muestra si cumple los intervalos.

El control requiere el trazado exacto del catálogo, su escala nominal y las piezas de referencia sin retoques de forma. El tapacierre es la pieza de tela. Verificá por separado el largo comercial del cierre.

### Comparar la forma alcanzable de una campera

En **Identificar con IA**, una lectura de campera con proporción, perfil de anchos y tipo de manga permite comparar el frente que quedaría después de los ajustes permitidos. Abrí la lectura desde una mesa sin molde para que Hilván pueda sugerir una base. La comparación incluye Catálogo, Carpeta ADS y Guardados. Si abriste una campera del catálogo directamente y sigue intacta, podés pegar la lectura y usar **Aplicar ajustes a mi copia** cuando haya una propuesta comprobada. Una copia con retoques u objetivos aceptados se conserva y se puede seguir editando a mano.

Las tarjetas indican qué forma se pudo comprobar en el dibujo y qué falta revisar, por ejemplo si hay una pieza de bolsillo pero queda pendiente verificar la boca y el fondo. Una escala sin confirmar mantiene la base disponible para revisarla a mano. Si dos opciones quedan muy cerca o falta evidencia suficiente, elegí una explícitamente. Los cocientes de ancho y largo salen de perfiles visuales y no definen medidas físicas, uniones ni calce.

## Costuras sugeridas

En la vista previa de **Ajustar bordes que se cosen juntos** buscá **Otras uniones en las piezas que cambian**. Cada fila muestra A y B en mm antes y después. El desvío compara B con A multiplicado por la proporción de diseño. Por ejemplo, si la proporción es 1,1 y A mide 100 mm, un B de 110 mm da desvío cero. Se respetan los factores de repetición. Si la manga cambia por el puño, revisá las otras uniones de esa manga que la base tenga identificadas. Una unión ausente del listado puede requerir control manual.

En los moldes del catálogo, Hilván reconoce la base por su contenido y usa los extremos previstos para ese trazado cuando están disponibles. **De la base** identifica esos pares. **Sugerida** indica que se usaron los nombres y la geometría. En el delantal y el saco sastrero, revisá las uniones a mano. Las tres remeras ajustables tienen comparaciones propias.

Si dos recorridos ya tienen largos distintos al abrir la base, aparecen en **Pendientes**. Cuando dos bordes se trazaron para medir lo mismo, Hilván avisa si pierden la coincidencia al editar. Para descartar el redondeo del dibujo, ignora hasta 0,01 mm en ese control automático. Ese valor no define una tolerancia de taller. Si indicás una variación máxima, el aviso usa ese límite respecto de la base.

En las bases genéricas de pantalón, bermuda, short, calza, jean y jogger con dos piernas sencillas, Hilván toma el delantero como referencia de largo. Al ajustar la prenda, acomoda el ruedo trasero para igualar entrepierna y costado sin alterar el ancho de boca elegido. En las cuatro faldas, ajusta la curva de cadera trasera y mantiene el vuelo. Los retoques individuales siguen siendo libres. Las ediciones guardadas con los trazados anteriores los conservan, incluso si presentan diferencias. Para empezar con el trazado corregido, elegí la base del catálogo en un trabajo nuevo.

En **Especial**, comprobá la línea de costura y los piquetes antes de decidir si sobra largo. En la remera de manga larga de Atacac se midió el borde exterior. La copa puede llevar embebido. En el buzo Hugo verificá las marcas de la manga raglán en el original. En el pantalón Paco, el costado comparado va desde abajo del bolsillo hasta el ruedo. Las diferencias pequeñas también quedan visibles. Hilván no decide por sí solo qué embebido admite la tela.

Los nuevos ajustes de pecho conservan la curva de sisa en las bases con ese trazado. Al reabrir una edición antigua con ajustes, Hilván conserva el cálculo anterior para respetar el trabajo guardado. Podés revisar si quedaron diferencias en esas uniones.

Abrí **Revisar molde**. Cuando Hilván reconoce recorridos en una base importada, los mide sin que tengas que marcar puntos. Elegí **Costuras** para verlos juntos, incluidos los que también figuran en **Avisos** o **Cambios**. En **Ver bordes**, el recorrido A se dibuja en verde y el B en naranja. Los números junto a cada pieza identifican sus extremos. Los dibujos se ajustan por separado al espacio disponible. Para comparar largos, usá las cifras.

- Según los nombres y las curvas, puede proponer hombros, costados, cierre de manga, copa frente a las dos sisas, canesú con espalda, entrepierna y costado de pierna. «Lado 1» y «Lado 2» distinguen los lados del dibujo. No indican el lado del cuerpo.
- La columna de resultados muestra la diferencia **A − B** en la edición, la diferencia de la base y cuánto varió. Si la copa ya tenía 8 mm más que las sisas y ahora tiene 11 mm más, la variación es +3 mm. Una variación máxima de 2 mm activa el aviso. La diferencia original puede ser intencional o requerir revisión. Sin escala solo se comparan unidades de dibujo.
- En pares de dos bordes, **Usar en Uniones** lleva los extremos a la mesa para ajustarlos o definir una diferencia esperada. Si ya hay una selección, el botón ofrece reemplazarla. Se puede deshacer. La copa y las dos sisas se muestran juntas en el informe porque abarcan tres recorridos.
- La detección se hace en la base por capa y sigue los mismos bordes al retocar. Volvé a abrir el control para recalcular. Si no hay rótulos suficientes o la construcción es ambigua, puede quedar sin sugerencias. Usá **Uniones** para cualquier otro par.

Antes de tomar una sugerencia como referencia, verificá que coincidan la pieza, el lado y los extremos. Los contornos recuperados pueden incluir margen y no representar la línea real de costura. El control no interpreta piquetes, elasticidad, frunces ni embebido.

## Agregar un bolsillo aplicado

1. Abrí **Remera boxy** y elegí **Agregar detalle · Bolsillo aplicado**. También podés buscar «bolsillo» con Ctrl + K. La opción está disponible en remeras de catálogo compatibles con delantero reconocido.
2. Elegí el delantero y revisá el ancho y el alto en mm. Ubicá el centro en porcentajes medidos desde el borde izquierdo y el superior del dibujo. El giro se indica en grados. La vista previa muestra la marca y la pieza suelta. Verificá lado, distancias y márgenes.
3. **Agregar a esta copia** incorpora ambas cosas juntas. **Descartar** deja la copia intacta. Para un segundo bolsillo elegí **Agregar otro bolsillo** y ubicá su centro sin superponer las marcas. La mesa admite hasta dos parches nuevos. Para mover una marca existente, elegila en **Editar o agregar bolsillo**. Si ya retocaste el contorno, conservá sus puntos y ajustá la forma en la mesa.
4. Guardá el proyecto en JSON. Una copia con parches nuevos usa **HilvanDXF8** y requiere esta versión del lector. La vista **Original** conserva la base. La guía DXF exporta las piezas y deja la marca de ubicación en el JSON. Usá **Deshacer** para volver al paso anterior.

Si una lectura indica solo «Bolsillo», confirmá de qué tipo es. Con un bolsillo aplicado visible y localizado en un frente plano, la mesa puede proponer una ubicación al elegir la base. Las proporciones se aplican al dibujo calibrado. La foto no proporciona medidas físicas. Una vista dudosa, un ADS o una base sin referencias suficientes quedan para revisión manual.

## Medidas por pieza

La barra inferior muestra la pieza activa, su ancho y alto máximos y cuánto cambió cada uno respecto del original. El selector junto al título de **Medidas por pieza** arranca en cm. También podés buscar **Unidad de la mesa** con Ctrl + K. La tabla se actualiza sin cerrarse. Con escala, cm o mm se aplica a las cotas, coordenadas, piezas, recorridos y barra inferior. Ingresá la medida real de calibración en la unidad indicada junto al campo. El selector conserva el tamaño del molde. Las fichas de IA calibradas usan mm y la exportación tiene su propia unidad. En **Original** o **Base** la barra muestra solo las medidas de partida. Las cotas sobre la mesa se ocultan si no hay espacio, al insertar puntos, al medir o al comparar uniones. Podés seguir consultándolas en la barra.

1. Abrí **Bermuda de entrenamiento** y mové **Largo** a +10 %. El delantero pasa de 50,80 a 55,88 cm de alto. El trasero también aumenta 5,08 cm. La pretina mantiene su tamaño.
2. Abrí **Medidas por pieza**. La tabla compara los contornos editables de la capa elegida, incluso mientras mirás el original. Un guion indica que la pieza falta en una de las versiones, como puede ocurrir al agregar un canesú. En pantallas angostas desplazá la tabla hacia los costados.
3. Tocá el nombre de una pieza para acercarla en la edición. Revisá las curvas con **Superponer** y los recorridos con **Uniones**. Una pieza puede cambiar de forma aunque conserve el mismo ancho y alto.

Si ves **u**, son unidades de dibujo. **Falta indicar una medida real** activa **Medir**. En un ADS con centímetros estimados, verificá la escala antes de usar esas cotas. La barra distingue la calibración individual de la escala de lote. El archivo de edición JSON no incluye la referencia del lote.

## Ajustes de forma

Al aplicar la interpretación de una foto o abrir una tarjeta de resultado, Hilván muestra **Ajustar pieza** con el ancho y el alto de la selección. También funciona cuando la lectura sugiere la base sin cambiarla. Las bases con barras individuales abren ese modo automáticamente. **Ajustar prenda** permite volver a los controles generales. Tus ajustes anteriores se conservan salvo los que aceptes cambiar con la propuesta.

Escribí las medidas finales en la unidad indicada. Con **u** estás trabajando en unidades de dibujo. Usá **Medir** y una distancia real conocida para calibrar la escala. La interpretación de la foto no determina medidas físicas. [Ejemplo con un bolsillo canguro](#cambiar-medidas-y-mover-bolsillos).

Debajo de las barras, **Cambios por pieza** muestra cuánto varían el ancho y el alto máximos de cada pieza visible respecto del original. Incluye el efecto combinado de la propuesta y los retoques. Si hay escala usa cm o mm del molde. Sin calibración usa porcentajes, incluso si el ADS muestra medidas estimadas en otra vista. **Contorno** indica que cambió el dibujo sin una diferencia visible en esas dos medidas. **Pieza nueva** indica que falta una referencia original.

Tocá una fila para seleccionar la pieza. Si la base permite ajustes individuales, se abren sus barras. **Ajustar prenda** vuelve al conjunto. En un plano girado, el largo de una manga puede verse en la columna **Ancho**. La vista **Original** oculta los cambios.

Usá los botones **−** y **+**, arrastrá una barra o movela con las flechas. El contorno turquesa y la lista inferior indican qué piezas responden al ajuste. Dejá el puntero sobre el control para leer la ayuda. Hacé doble clic en la barra o pulsá Supr con la barra enfocada para restaurar solo ese ajuste.

Con escala, podés escribir el cambio de ancho o alto de una pieza, o de amplitud y largos en remeras DXF compatibles. Tocá el valor en cm o mm y escribí la diferencia **respecto del ajuste en cero**, manteniendo los demás retoques. En Remera boxy elegí Manga x2, tocá el valor de Largo de manga y escribí **+0,6** en cm. Al aplicar, el alto pasa de 25 a 25,60 cm. Para quitar ese cambio, escribí **0**. El intervalo de la barra se mantiene. Cuando la forma impide obtener el cambio pedido, la mesa lo avisa.

Los demás controles usan porcentajes o índices. Sin una escala definida no se admite escribir un cambio físico. Conservá la versión 0.24 para reabrir proyectos con ajustes fraccionarios que las versiones anteriores pueden rechazar.

- **Crear remera ajustable** abre la base Recta. Cambiá a Entallada o Amplia en el selector superior. Podés arrancar sin imagen o pegar tu propia foto antes o después. Las seis barras usan índices de 0 a 100. El canesú trasero se puede activar en estas tres bases. Para exportar DXF, calibrá con una distancia conocida.
- **Catálogo y DXF** muestran seis barras cuando se identifican delantero y espalda enteros de pie y mangas compatibles. Amplitud, caída de hombro, largo de cuerpo, largo de manga, escote delantero y curva del ruedo parten de cero. Son ajustes relativos de −10 a +10. La tira del cuello y los puños se mantienen. Revisá sus uniones, las sisas y los márgenes en todas las capas.
- Las **barras de Ajustar pieza** permiten variar el ancho y el alto hasta un 10 % por eje en todas las capas del mismo bloque. Los campos de medida final actúan sobre el contorno seleccionado y se aplican en un paso independiente. **Ajustar prenda** vuelve al conjunto. Los DXF externos sin un perfil reconocido conservan los controles por pieza.

### Asistente de moldería en Brave

La extensión opcional de Hilván ayuda a pasar de la foto a una base editable y ajustar su forma. Usa la sesión de ChatGPT abierta en ese perfil. No requiere una clave de API. Se mantienen la copia y el pegado manuales.

**Si la prenda está puesta**, en movimiento o parcialmente tapada, usá la foto para reconocer la construcción. En la lectura general y la de catálogo, ChatGPT indica el tipo de toma. Si dice «puesta», «parcial» o expresa dudas con `null`, Hilván conserva la forma del molde y muestra qué comprobar. Para comparar proporciones, pedí una foto frontal de la prenda extendida, con el ruedo completo y las mangas estiradas. Usá **Revisar respuesta** si necesitás corregir la lectura. Los centímetros siguen viniendo del molde calibrado.

**Para buscar una base** abrí **Identificar con IA** y elegí **Detectar por la foto** o una prenda. Si hay varias, indicá cuál. La consigna ya incluye los controles del catálogo público disponibles para esa consulta. La comparación con los moldes del taller se hace en tu computadora.

**Para modificar una pieza** elegí la pieza en Edición o Propuesta. Abrí **Modificar con IA** y especificá la distancia en mm y qué conservar. Por ejemplo, «Alargá 10 mm desde el ruedo sin cambiar el ancho». Si falta escala, usá **Medir** con una referencia conocida.

En ambos casos seguí estos pasos.

1. Tocá **Preparar en ChatGPT** y revisá qué se va a compartir. Para buscar se adjunta la foto completa, reducida a un máximo de 1600 px por lado, con la consigna. El sitio puede recibir la imagen al adjuntarla. Para retocar se incluye el pedido y la geometría de una sola pieza. Usá material autorizado.
2. Revisá el borrador, tocá **Enviar** en ChatGPT y esperá la respuesta. Dejá abiertas las dos pestañas. Conservá el mensaje original y una sola consulta por chat para que Hilván pueda identificarla.
3. Volvé a la misma mesa y tocá **Traer respuesta de ChatGPT**. La lectura de la foto permite comparar las bases compatibles y revisar los ajustes que tengan respaldo visual. Si hay dudas, elegí la base. En una pieza, compará ambos contornos y las uniones.
4. Solo si la propuesta te sirve, confirmá la aplicación en Hilván. En una pieza podés usar **Descartar** y, después de aplicar, **Ctrl + Z**. Las medidas físicas y el calce requieren validación del modelista.

**Si falla la lectura** revisá si el chat terminó de responder o pidió una aclaración. Podés pegar el JSON a mano en **Identificar con IA** o **Modificar con IA → Respuesta**. Si cambiaste la foto, la consigna, la pieza o el pedido, prepará otra consulta. La extensión no toma respuestas de otras pestañas.

**Para actualizar el asistente** guardá tu edición. Si instalaste la carpeta del proyecto, abrí `brave://extensions`, tocá **Volver a cargar** en la tarjeta de Hilván y recargá la mesa. Si instalaste una copia del ZIP, actualizá los tres archivos de esa carpeta con la descarga actual antes de recargar. Comprobá que figure **Hilván · Asistente de moldería 1.1.1**. Esta versión reconoce también conversaciones con los controles **Copiar mensaje** y **Copiar**. Las opciones de [instalación](#ver-prenda) también aparecen en Interpretar foto y Modificar con IA cuando el asistente no está activo.

### Avisos al editar puntos

En **Puntos**, mové un vértice o un tirador y soltalo. Si el trazo muestra una posible asimetría, un quiebre nuevo, un zigzag o un cruce, aparece un aviso junto al dibujo. El círculo naranja señala el punto a revisar. **Ver punto** acerca la zona y **Otro aviso** recorre las recomendaciones. La **×** descarta el aviso de esa edición. Las sugerencias no cambian el molde y no se guardan en el JSON, el SVG ni el DXF. En **Revisar molde** podés volver a consultar los desvíos de forma y visitar el punto.

Probalo en **Buzo de entrenamiento → Delantero**. Bajá el punto central del escote y desplazalo un poco hacia un costado. **Ver V centrada** muestra el trazado propuesto. **Aplicar centrado** corrige solo la posición horizontal de la punta y permite deshacer en un paso. Si la asimetría es intencional, elegí **Conservar asimetría**. El boceto conserva el desplazamiento en delanteros compatibles. Si quedan quiebres a los lados, la guía punteada muestra la recta entre la punta y el hombro. Para una V recta, alineá los puntos intermedios con esa guía. **Espejo** ayuda a mover pares que todavía coinciden.

La comparación toma como referencia el contorno ajustado antes de los retoques de puntos. Solo compara lados cuando encuentra un eje de simetría en ese contorno. Agregar un punto sobre el mismo borde o trasladar una pieza entera no genera por sí solo un aviso. La identificación del escote requiere un torso entero reconocido. En otros moldes se señalan cambios del contorno sin presumir la forma del cuello.

Para simetría, el umbral orientativo es de 0,5 mm con escala o del 0,2 % de la dimensión mayor sin calibrar. Las diferencias sin escala se muestran en unidades del dibujo. Los avisos de giro comparan los ángulos antes y después del retoque. Son ayudas visuales y pueden señalar decisiones de diseño intencionales. Para comprobar curvas y contornos complejos usá también **Revisar molde**. Confirmá uniones, márgenes y calce con el modelista.

### Ver prenda

Abrí una base o cargá una foto. Tocá **Ver prenda** junto a **Exportar**. También podés buscar «Ver prenda» con Ctrl + K.

En **Boceto**, elegí **Técnico** para revisar líneas, pespuntes y puntos de referencia. **Tela** muestra el color y una textura ilustrativa. **Comparar** superpone las dos vistas del mismo dibujo. Arrastrá el control o usá las flechas. **Ver en la mesa** mantiene el estilo elegido al editar y **Guardar PNG** exporta la vista actual sin el control.

En **Piezas**, seleccioná **Cuello alto**. En camperas y buzos con cuello doble y vista de cierre rectangulares, **Cambiar a cuello bajo** muestra una alternativa al 35 % del alto actual. Es una proporción de diseño. **Aplicar al molde** modifica la tira y acorta el tapacierre o la vista por la diferencia de alto terminado. Se deshace en un paso. Revisá las uniones y el largo del cierre. La opción se oculta si hay retoques incompatibles. El dibujo y la lista muestran **Cuello bajo** al confirmar. El archivo conserva la identidad original de las piezas.

En delanteros reconocibles de una pieza se sigue el contorno editado desde el escote y el hombro hasta la sisa y el bajo. En pantalones y shorts con delantero reconocido se proyectan el tiro, la entrepierna y la botamanga. En faldas se sigue la curva de cintura y del ruedo. Las bases con paneles, recortes o geometría ambigua usan la proyección del frente. En **Campera raglán con paneles** el boceto sigue el encuentro entre delantero y lateral si se reconoce la disposición de los vértices. En **Tela** se estima el tono dominante para cualquier prenda. En un pantalón se muestrean ambas piernas. Si hay contraste suficiente, **Paneles de color de la foto** permite cambiar u ocultar cada sugerencia de hombros, mangas, laterales, franjas horizontales y terminaciones. Para corregir las líneas claras repetidas elegí una **Manga** en **Piezas** y cambiá **Franjas por manga**. Se actualiza el boceto de ambas mangas sin modificar los contornos del molde. Ante una estampa, un fondo complejo o varias prendas, revisá el resultado y elegí **Color de tela** a mano si hace falta. La detección es local. Los colores sugeridos se ven en **Tela** y son temporales. Para crear paños, usá **Revisar molde → Paneles de la foto**. Cuando el boceto puede reconstruir la pieza, **Técnico** muestra las uniones aplicadas y **Tela** conserva el color del panel. Las guías, las franjas, los pliegues de tela, los botones y las posiciones sin marca son ilustrativos. No equivalen a piquetes, márgenes ni a una simulación del calce.

**Sin instalar nada.** Podés guardar el boceto localmente o preparar el mensaje a mano. Elegí ChatGPT o Gemini, tocá **Copiar imagen y abrir** y pegá la imagen en el chat. Volvé a Hilván, tocá **Copiar prompt** y pegalo en el mismo mensaje. Revisá los dos antes de enviar. Este recorrido también sirve en una computadora de trabajo con instalación de extensiones restringida.

**ChatGPT con el complemento de Brave.** Abrí Hilván en el perfil donde iniciaste sesión con tu cuenta de OpenAI. Con un molde reconocido, **Ver prenda** abre un chat nuevo y coloca el boceto y el prompt. Verificá que aparezcan la miniatura y el texto y tocá **Enviar**. El sitio puede recibir el PNG en cuanto se adjunta. Usá solo material autorizado.

Para cambiar la tela, el color o la presentación antes de adjuntar, tocá **▾** junto a **Ver prenda** y después **Preparar borrador**. Desde ahí también podés elegir Gemini. Si falta identificar la prenda, elegila primero. Si el chat ya tiene un borrador, se conserva. Si el sitio cambia o falta el complemento, usá la copia manual.

**Instalación opcional en Brave, una vez por perfil.** En **Ver prenda**, elegí ChatGPT y desplegá **Instalar extensión para ChatGPT**. Si tenés el HTML autónomo, conservá el nombre `Hilvan.html` para que la extensión lo reconozca. Descargá el ZIP desde la mesa y extraé la carpeta **borrador** en un lugar permanente. El ZIP está incluido en el HTML y se puede guardar sin conexión. Si ya tenés la carpeta [borrador](../borrador) junto a las fuentes, podés usarla directamente.

Abrí `brave://extensions`, activá el modo desarrollador, elegí **Cargar descomprimida** y seleccioná la carpeta **borrador** que contiene `manifest.json`. En **Detalles** de Hilván habilitá el acceso a URL de archivo. Guardá tu edición y recargá la mesa en ese perfil. El complemento prepara el mensaje desde Hilván en una pestaña nueva de chatgpt.com. Conservá la carpeta en su ubicación. Si ya ves la flecha junto a **Ver prenda**, la extensión está activa. Podés desactivarla en Brave para volver al modo manual.

**Boceto mientras editás.** En el panel de referencia elegí **Boceto**, junto a **Pieza**. También podés entrar por **Ver prenda**, elegir el color y tocar **Ver en la mesa**. Al modificar un contorno, mover una barra, deshacer o rehacer, la vista lateral vuelve a dibujar la edición. Tocá la imagen para ampliarla o guardar el PNG. Si mirás el original, el boceto sigue mostrando la edición.

- **Bolsillos.** Elegí **Piezas → + Agregar** o seleccioná el bolsillo existente. Con **Mover**, arrastrá su marca sobre el delantero. Para precisar el giro o la separación mínima, usá **Revisar molde → Ubicación de accesorios**. El dibujo usa el contorno, el centro y el giro de la marca del delantero. Mover la pieza suelta solo cambia su posición en la mesa. Sin marca, algunos bolsillos del catálogo se muestran en un lugar aproximado. Los extras sin destino, las marcas fuera de la pieza y las de espalda no se dibujan en el frente.
- **Mangas y recortes.** El boceto usa el largo, la amplitud y la boca de la manga, además del puño, cuando reconoce las piezas. En la campera raglán con paneles reconstruye los paños del delantero, la continuación por el lateral y el recorte curvo de manga, incluso en copias dobles. Las líneas compartidas se representan con un promedio de ambos bordes. Para comprobar que coinciden usá **Uniones**.
- **Otros cambios.** Según la base, se actualizan el escote, el cuello alto, la capucha, la banda inferior, los breteles y las proporciones de los accesorios. Los detalles de espalda, los interiores y los acabados sin referencias suficientes quedan fuera de esta vista frontal.
- **Límites.** Si hace falta, elegí la prenda en **Ver prenda**. Si no se puede reconstruir el frente, se avisa que el boceto es genérico. La vista y el color son temporales. El cálculo es local y no requiere enviar otra consulta. La ilustración no verifica medidas, caída ni calce.

**Foto original** usa la referencia completa, sin incorporar los retoques del molde. Si solo cargaste una imagen, esta es la opción inicial. Revisá que tengas permiso para compartirla. Mantené las fotos privadas y los datos del taller en el equipo.

**Copia manual para Gemini, fotos, resultados o equipos sin el complemento**

1. Elegí la imagen que querés copiar. Elegí presentación y tejido para el pedido. Podés agregar un detalle como «paneles laterales en gris». Revisá el prompt con **Ver texto**.
2. Seleccioná la IA y tocá **Copiar imagen y abrir ↗**. En la otra pestaña pegá la imagen y esperá a que se adjunte. Volvé a Hilván sin enviar el mensaje.
3. Tocá **Copiar prompt**, pegalo al lado de la imagen y enviá el mensaje. Cada copia reemplaza el contenido del portapapeles. Si la pestaña no se abrió, usá el enlace inferior. Si falla la copia, adjuntá el PNG guardado y copiá el texto seleccionado con Ctrl + C.
4. Copiá la imagen que generó la IA. Con la ventana **Ver prenda** abierta, pegala con Ctrl + V. Podés alternar entre imágenes. **Resultado** es temporal y admite una imagen PNG, JPG o WebP de hasta 8 MB. Guardala antes de cerrar la ventana o de pegar otra. El molde, el historial y la foto de referencia se conservan.

Hilván deja el envío a tu cargo y no usa una clave de API para esta función. Para generar imágenes, [Gemini](https://support.google.com/gemini/answer/14286560?hl=es) requiere una sesión iniciada con una cuenta de Google y [ChatGPT](https://help.openai.com/en/articles/11084440-images-in-chatgpt) con una de OpenAI. Se aplican los límites de cada servicio. Revisá los detalles antes de presentar una imagen como representación del producto.

### Interpretar la forma de cada prenda

Si la respuesta indica a la vez manga montada y raglán, se abre **Corregir lo visible**. Quitá el dato equivocado o desmarcá ambos si la unión está tapada. Hasta resolver el conflicto no se propone una base. Elegir **Sin mangas** retira sus atributos y líneas. Quitar **Recorte** descarta los paneles de esa lectura. Las señales locales de contraste siguen disponibles por separado.

En **Prenda para comparar**, probá una categoría, abrí **Corregir lo visible** y cambiá un rasgo. Si explorás otra categoría y volvés, recuperás las correcciones de la primera. La manga de una remera puede cambiar su categoría y se lleva las correcciones. **Restaurar lectura** borra los cambios de todas las categorías de esa respuesta. Una foto o respuesta nueva inicia otra revisión.

**Observado en la lectura** reúne datos explícitos de la respuesta. **Probable por descripción** indica que Hilván encontró una frase en el texto. **Corregido por vos** y **Retirado por vos** distinguen tus cambios. Una duda queda sin confirmar. Los detalles del grupo **Para revisar**, como pinzas y abertura, son apuntes temporales sin peso en la elección de la base. Revisá siempre la imagen. La aplicación no verifica por sí sola que la respuesta sea correcta.

En **Identificar con IA**, usá **Detectar por la foto** o elegí la prenda antes de copiar la consigna. Al pegar la respuesta, buscá **Forma observada** y **Forma por confirmar** en el resumen. Solo aparecen si hay información en la [lectura de forma](../PROMPTS.md#forma-según-la-prenda).

En un pantalón podés ver tiro alto y pierna amplia. En una campera, fijate por separado en la caída del hombro, la inclinación, el alto del cuello y las mangas. Si la manga es raglán, Hilván descarta la lectura de hombro. Si la prenda está puesta, usá la descripción como referencia. Para obtener sugerencias de ajuste, sacá otra foto de frente con la prenda extendida. Revisá qué controles ofrece la base antes de elegirla. La foto no determina el talle ni las medidas reales.

### Aplicar paneles de color al molde

Con una foto frontal y una base abierta en **Edición**, entrá en **Revisar molde → Paneles de la foto**. El cálculo es local y no requiere un JSON de IA. Hilván compara el color, los bordes, los surcos y la textura de la tela. Busca continuidad a lo largo de la línea y descarta tramas repetidas. Las zonas de color que ocultaste en **Ver prenda** siguen ocultas.

Si además usaste **Identificar con IA**, podés recibir [líneas propuestas por ChatGPT](../PROMPTS.md#paneles-para-revisar). La revisión indica si la línea proviene de la foto, del chat o de ambos. Sin una respuesta nueva funcionan las sugerencias locales. Si la prenda ya tiene una pretina, una banda o un lateral, revisá si esa pieza resuelve el diseño antes de volver a dividirlo.

Una costura clara, una costura decorativa y un pliegue pueden parecerse. El porcentaje de una línea indica su posición aproximada en la pieza, sin convertir píxeles en centímetros. En un medio delantero, la curva se proyecta sobre la mitad correspondiente. Si el recorrido roza un vértice, la propuesta puede desplazarse hasta dos puntos porcentuales. El aviso aparece junto a la longitud. Comprobá los dos extremos antes de aplicar.

1. Tocá **Probar recorte** junto a una zona. Compará la foto con la pieza propuesta. Podés cambiar **Pieza** para trabajar sobre otro contorno, por ejemplo la espalda, si tenés una referencia para esa cara.
2. Elegí la zona que querés separar. El resaltado de una línea sin cambio de color sirve para identificar el paño en la vista previa. Para una manga con cambio de tela usá **Inferior**. Para una tira entre dos paños elegí **Franja horizontal**. Si se detectaron varias franjas, elegí una por vez. Para los costados comprobá si la pieza representa medio delantero o el delantero entero antes de usar **Ambos laterales**.
3. Ajustá los porcentajes sobre el ancho o alto de la pieza tal como está orientada en la mesa. **Inclinación** cambia la dirección de la línea y **Curva** su arqueo. Usá cero en ambas para una recta horizontal o vertical. **Restablecer propuesta** recupera los valores sugeridos.
4. Alterná **Ver paños separados** y comprobá las longitudes. Hilván verifica que los bordes nuevos coincidan en sentidos opuestos y que se conserve la superficie. La escala proviene del molde. No se agregan márgenes, piquetes ni tolerancias de confección.
5. Marcá **Revisé las uniones sin márgenes** y tocá **Aplicar recorte**. Se reemplaza solo la pieza elegida en la copia por dos o tres paños. En **Uniones**, los pares **Panel de foto** conservan los dos lados de cada recorte, incluidos los segmentos curvos. Las relaciones automáticas del catálogo sobre la pieza original pueden perderse. Revisá esas uniones por separado. **Deshacer** revierte la operación completa. Guardá el JSON para conservar los pares o exportá los contornos a DXF.

Los recorridos activos A y B deben quedar enteros. Los pares guardados que quedan enteros conservan su vía, sentido y nombre en **Mis pares**. Si un lado guardado atraviesa el recorte, la vista previa avisa cuántos pares pasarán a **Revisar molde → Recorridos entre paños**. Se consultan en orden, con la suma de cada lado. Guardá el original para poder volver al par editable. Si toca un recorrido activo, usá **Agregar par** y después **Limpiar** en Uniones. Si faltan extremos o sobra un tramo, se conserva la edición.

Después de separar una pieza del catálogo por color, abrí **Revisar molde**. Si se reconoce el recorte, **Ver bordes** muestra en orden los tramos de cada lado y suma sus largos actuales. Conserva la diferencia de la base, incluso cuando se diseñó con holgura. Si falta un tramo, se indica qué relación revisar a mano. No se ajustan automáticamente los paños.

Podés mover un paño entero antes de volver a recortarlo. La mesa usa la posición actual y separa las piezas nuevas. Con **Deshacer** recuperás el paño en el lugar donde lo dejaste. Si el traslado también mueve otras piezas de una misma inserción DXF o retocaste puntos individuales, deshacé esos cambios antes de recortar.

Si volvés a dividir un paño, los porcentajes se miden sobre ese paño. La propuesta indica el número del recorte en la pieza y cuántos recorridos guardados se actualizarán. Revisá los puntos y el sentido en la nueva copia. Si no se pueden reconstruir todos los tramos, se conserva la copia anterior. En los recortes por color reconocidos, el boceto y las relaciones del catálogo siguen la secuencia de divisiones desde la pieza de origen. Si falta un paño o su geometría inicial cambió, revisá los recorridos a mano.

En **Recorridos entre paños**, desplegá los tramos de una unión para reconocerlos en cada pieza. Se muestran en el orden de costura, con el punto inicial, el final, la vía si la hay y la longitud de cada tramo. La diferencia **A − B** puede ser intencional por el diseño. Abrir el dibujo no cambia los recorridos activos.

Elegí **Inicio** o **Fin** bajo el dibujo de un tramo para enfocar ese punto en la mesa. El orden respeta el sentido de la costura, también en recorridos inversos. Ajustá el punto con las herramientas habituales y volvé a **Revisar molde** para medir el resultado. Seleccionar un extremo no agrega un paso al historial.

**Si el recorte no está disponible**, comprobá que la edición permita agregar piezas, tenga una sola capa y una escala calibrada. Elegí un contorno cerrado de segmentos sin curvas manuales, retoques de puntos, guías interiores ni marcas de ubicación vinculadas. Si la línea cruza más de dos bordes o las curvas se tocan, probá otra posición o inclinación. Cancelar vuelve a la revisión sin cambiar la copia.

**Al volver a ver la prenda**, Hilván intenta reunir los paños del delantero o de la manga para dibujar la costura. El boceto es orientativo. Puede perder esa unión si volvés a dividir un paño, cambiás su contorno o quitás una parte. Verificá siempre las piezas en la mesa.

### Modificar piezas con la foto

Después de aplicar **Campera · delantero y manga**, tocá **Boceto** para ver el frente armado. La línea horizontal separa la parte superior. Si elegiste la franja fruncida, las dos líneas verticales de cada lado muestran dónde se une una vez recogida la tela. La mesa conserva el largo extra en las piezas. Podés moverlas sin perder la vista. Si falta un paño o cambiaste la forma de su borde, el boceto puede dejar de reconocer la unión.

1. En **Inicio**, tocá **Foto** y elegí la imagen frontal de la prenda extendida. Conviene un fondo liso.
2. Para trabajar localmente, elegí **Elegir un molde**. Tocá una tarjeta o abrí **Biblioteca → Incluidos**, buscá una base como **Campera de entrenamiento** y elegila. También podés usar un DXF compatible. Si partís de una lectura externa, la propuesta puede aparecer al elegir la base.
3. En **Edición**, buscá **Modificar piezas con la foto** junto a **Ajustar pieza**, en el panel de referencia. Si estás en **Original**, **Medir** o **Uniones**, volvé a **Edición** y elegí **Puntos**. Comprobá que la foto siga cargada, que la copia tenga escala y que admita cambios de piezas.
4. Revisá los indicios junto al botón y abrí la propuesta. En un pantalón o short, Hilván busca una posible unión de cintura, pliegues más concentrados cerca de la pretina que en el resto de la tela y cambios de amplitud. Un recorte tentativo puede coincidir con el límite de la pretina. Si sólo hay textura, comprobá si es una estampa. No se deducen medidas físicas de la imagen.

#### Por pieza

Elegí el paño por su nombre y verificá la orientación. El molde puede estar girado con respecto a la foto. El análisis local busca líneas continuas, sombras repetidas y ensanche de la silueta. La guía naranja indica la división y la verde señala la zona de desarrollo. Las guías se ubican sobre la prenda completa. Un estampado o una sombra pueden parecer una costura. Si no hay señales útiles, elegí la operación y la posición a mano.

| Cambio | Resultado |
| --- | --- |
| Recorte recto | Divide la pieza en dos por una línea horizontal o vertical. La posición se mide desde arriba o desde la izquierda del contorno. |
| Recorte con frunce | Amplía el paño elegido en dirección paralela a la unión. Hay que recoger su borde hasta la medida de la otra pieza. |
| Volumen uniforme | Aumenta el ancho o el alto de toda la pieza, incluidos sus bordes. |
| Amplitud progresiva | Da vuelo hacia el extremo elegido y mantiene el extremo opuesto. El porcentaje es el del extremo, no el de toda la pieza. |

Para una falda con frunce, elegí el delantero, **Recorte con frunce**, **Horizontal** y **Abajo**. Con 25 % extra, una unión de 40 cm requiere recoger 50 cm hasta los 40 cm originales. El aumento afecta a todo el paño inferior. Revisá los costados y repetí la operación en la espalda sólo si corresponde. Para un pantalón podés dividir una pierna en vertical y trabajar sobre el panel resultante.

#### Campera · delantero y manga

En una base como **Campera de entrenamiento**, podés elegir la propuesta conjunta. Se necesita un medio delantero con cierre recto a la izquierda y, para la manga, una pieza montada con costados rectos simétricos y boca horizontal.

1. Ajustá la altura desde el punto superior del delantero. El recorte genera dos paños. Al sumar frunce, la parte inferior se divide en centro, franja y costado. El eje y el ancho se expresan como porcentajes del ancho del medio delantero. La franja se alarga para recoger ambos bordes al largo original. El cierre se conserva.
2. En la manga regulá por separado el excedente de costado para fruncir y la amplitud de boca. Cero anula ese excedente. La copa queda intacta.

#### Confirmar y seguir trabajando

Cada operación requiere revisar la vista previa y confirmar los porcentajes. Son valores de prueba. Las medidas salen de la escala del molde. **Aplicar a la copia** reemplaza sólo las piezas elegidas. Podés volver a abrir el modo por pieza y transformar otro paño, incluso uno recién creado. **Deshacer** revierte una operación. El JSON HilvanDXF9 conserva los contornos y rótulos. Tras nuevos retoques, volvé a medir.

Usá una copia de catálogo o DXF de una sola capa, con piezas cerradas sin marcas, recorridos manuales ni retoques de puntos en las piezas elegidas. Las copias especiales con recortes vinculados y los ADS quedan fuera. Para dividir, la línea debe cruzar el contorno en sólo dos puntos. El recorte y el vuelo requieren segmentos rectos. Si una posición invade un entrante, mové la línea o elegí otra pieza.

Las piezas reemplazadas pierden sus pares automáticos. Revisá uniones, sostén del frunce, hilo y terminaciones en una muestra. La propuesta no agrega márgenes ni habilita el corte.

Para repetir las pruebas en Edge con fotos ficticias, usá `node fuente/test-diseno-foto-edge.cjs fuente/plantilla.html`. Agregá `--catalogo` al final para recorrer las bases incluidas y comprobar su reapertura.

#### Agregar un puño u otra pieza faltante

Entrá en **Revisar molde**. Si una pieza esperada no figura por nombre y hay una plantilla compatible, tocá **Agregar** en ese aviso. Si la lectura no la incluyó, abrí **Criterios de revisión**, completá **Detalle o pieza esperada** (por ejemplo, «puño, bolsillo canguro») y tocá **Actualizar revisión**. Con foto y una manga larga de boca recta también puede aparecer un puño como opción. Comprobá si la terminación ya está integrada o tiene otro nombre.

Revisá el dibujo, elegí la variante si hay varias y ajustá las medidas. **Agregar a la copia** vuelve al informe actualizado. **Ver pieza** la selecciona en la mesa. Podés cancelar con **Cerrar** o revertir el agregado con **Deshacer**. La biblioteca completa sigue en **Piezas → + Agregar**. Para agregar piezas necesitás una copia editable de una sola capa con escala conocida.

Cuando hay una sola manga reconocible con boca recta abajo, Hilván muestra el ancho de la boca en el molde actual. Desde la revisión, el puño empieza con ese ancho. Si vas a transformar la manga, hacelo primero. Elegí la proporción y tocá **Usar ancho propuesto** para copiar el resultado a **Ancho (mm)**. El 100 % equivale a la boca sin reducción. La proporción depende del tejido, del estiramiento y del calce. Si no hay una boca inequívoca, medí la unión y escribí el ancho a mano.

Completá **Alto (mm)** considerando el doblez y tocá **Agregar a la copia**. Queda una pieza suelta, editable y sin márgenes. No hay una unión automática con la manga. Si después cambiás esa manga, revisá el puño. **Deshacer** retira la pieza y **Guardar proyecto** conserva el resultado.

### Organizar piezas

Abrí una base del catálogo y desplegá **Piezas**. Los tres botones están arriba de la lista.

1. Con **+ Agregar** buscá por nombre o elegí entre 32 moldes de bolsillos, cuellos, capuchas, terminaciones y detalles deportivos. Por ejemplo, en **Buzo de entrenamiento** buscá «canguro», elegí el entero, el corto o el medio y ajustá ancho y alto en mm. Las medidas iniciales son ejemplos sin margen.
2. Para un bolsillo o refuerzo, activá **Marcar ubicación** y elegí el delantero u otra pieza. Los porcentajes ubican el centro desde el borde izquierdo y el superior del rectángulo que contiene la pieza. Revisá el giro y la vista previa. Si la marca sale del borde o toca otra, corregila o desactivala para agregar solo el contorno. Confirmá con **Agregar a la copia**. Una marca sobre un delantero reconocido puede aparecer en el boceto frontal. Mover el contorno suelto en la mesa no mueve la marca.
3. Para una **Tira de cuello**, buscá «tira», indicá las medidas que correspondan al recorrido y a la elasticidad, y agregala. Cada pieza aparece a la derecha del conjunto y admite retoques con **Puntos**. La indicación x2 en un rótulo señala la cantidad prevista. Se agrega un contorno por vez.
4. Seleccioná una pieza y usá **Duplicar** para copiar su forma actual. La copia es independiente y no hereda marcas ni uniones. Con **Quitar** revisá las referencias afectadas y confirmá. Siempre queda al menos una pieza. **Deshacer** recupera el cambio con sus marcas.

El original queda intacto. Guardá el JSON y reabrilo en una versión que lea **HilvanDXF9**. El DXF de guía incluye los contornos de la edición. Para los detalles agregados, verificá recorridos con A y B y revisá el calce con el modelista. El boceto es una vista orientativa del frente.

Estas acciones están disponibles en bases de catálogo y DXF de una sola capa sin adaptación por foto ni recortes divididos. Para agregar se necesita escala. Si también necesitás una adaptación por foto o dividir en paños, guardá esas variantes en copias separadas. La [prueba de Piezas en Edge](../fuente/test-piezas-edge.cjs) usa datos del catálogo y una pantalla de celular simulada.

### Cambiar medidas y mover bolsillos

Seleccioná una pieza agregada o duplicada en **Piezas** o sobre la mesa. En **Ajustar pieza** escribí el **Ancho** y el **Alto** finales y tocá **Aplicar**. Podés usar coma o punto decimal. Se mantienen el centro y la forma de las curvas al escalar cada eje. El original y las otras copias siguen iguales. Comprobá las uniones y la elasticidad después de cambiar el tamaño.

Por ejemplo, en **Buzo de entrenamiento** agregá un bolsillo canguro con **Marcar ubicación** en el delantero. Si trabajás en cm, probá **32,5** de ancho y **16** de alto. Para ubicar una pieza suelta, elegí el bolsillo, seleccioná el destino y tocá **Ubicar**. Si ya está marcado, **Ver ubicación** acerca el destino.

Con **Mover**, arrastrá la marca punteada sobre el molde. El boceto frontal sigue el movimiento en los delanteros reconocidos. La espalda y otros destinos se comprueban en el molde. Arrastrar el contorno suelto solo cambia el orden de las piezas en la mesa. Algunas bases muestran una **Sugerencia** de ubicación que se guarda al moverla o al elegir **Ubicar**.

Presioná **Esc** para cancelar. Si soltás fuera de la pieza o sin respetar la separación mínima configurada, se recupera la posición anterior. **Deshacer** revierte cada arrastre o cambio de tamaño en un paso. El proyecto JSON guarda las medidas y las ubicaciones. El DXF de guía incluye los contornos sueltos. Revisá los márgenes con el modelista.

### Deportiva

Las incorporaciones incluyen buzos canguro de entrenamiento y de básquet, remeras de pádel y de trail, campera de running, musculosa de básquet, top largo, jogger de entrada en calor, short con calza y calza de trail con cierre.

En **Base → Incluidos → Deportiva** hay 75 bases. Filtrá por prenda y escribí un detalle, por ejemplo «canesú», «cierre» o «calza interna». Si ya tenés la imagen en la mesa, dejá marcado **Mantener la foto**.

En las doce remeras de la colección de entrenamiento, **Pecho** es el ancho plano de axila a axila y **Largo** va desde la parte más alta del delantero hasta el ruedo. La remera de equipo arranca en 54 × 70 cm. Subí **Largo delantero** a +5 % para llevarlo a 73,5 cm. La mesa muestra los máximos del delantero. Si el ruedo se ensancha, el ancho máximo puede superar el de pecho. Medí cada recorrido en **Uniones**. En una raglán la manga empieza en el escote.

**Agregar a la copia** permite elegir un bolsillo antes de abrir cualquiera de las 50 bases compatibles. La miniatura incorpora las piezas nuevas y conserva las existentes. El bolsillo de celular incluye un vivo, el cargo trae tapa y el de cierre trae fondos y vistas. Seleccioná una pieza agregada y usá **Ajustar pieza** para cambiar su tamaño. Revisá la posición sobre la prenda y las aberturas con el modelista. Las marcas de montaje, cierres y aberturas para pulgar quedan por definir.

Guardá la edición JSON para conservar la prenda, los agregados y los controles. El **DXF para Audaces (cm)** contiene contornos de guía. Comprobá una distancia conocida al abrirlo y frená si cambia la escala. Las proporciones son propuestas sin talle. Revisá medidas, elasticidad, márgenes, costuras, muestra y calce con el modelista. No usar para corte.

### Ajustes del catálogo

Las barras de prenda de la versión 0.16 expresan cambios relativos al trazado de partida, de −10 % a +10 %. Un valor positivo de tiro baja la entrepierna. En la Bermuda, subir **Largo** a +10 % lleva el delantero de 53,5 a 58,85 cm sin alargar el tiro. El ancho de pierna modifica la abertura hacia el ruedo. **Cintura** también modifica el largo de la pretina.

| Familia | Ejemplos de ajustes |
| --- | --- |
| Bermudas, pantalones, calzas y shorts | Largo, cintura, tiro, ancho de pierna y alto de pretina |
| Faldas y polleras | Largo, cintura, cadera, vuelo y alto de pretina |
| Vestidos, camisas y abrigos | Largo, amplitud y, según el diseño, cintura, ruedo, manga, cuello, puño o capucha |
| Tops deportivos | Busto, alto del top, elástico y bretel cuando corresponde |
| Accesorios | Copa y banda del gorro, pechera y tiras del delantal, fuelle y manijas del bolso |

Los perfiles se activan al identificar el molde original del catálogo. Los cambios se aplican a las piezas asociadas antes del retoque por pieza. Hilván puede separar las piezas para darles espacio. Los movimientos manuales posteriores pueden volver a superponerlas. Verificá las uniones, los márgenes y los accesorios antes de usar el borrador.

En DXF, **Restaurar** en el panel de ajustes vuelve esas barras a cero, incluidas las propuestas para el catálogo. Conserva las ediciones de puntos y la adaptación específica de remera DXF. **Restaurar original** también elimina esos retoques. Usá **Deshacer** para recuperar el estado anterior. Los ajustes se aplican antes de los desplazamientos manuales. Compará siempre con **Superponer**.

## Panel de piezas y referencia

### Marcar sobre la foto

En la barra de zoom de la foto tocá **Marcar**. En **Elegir prenda**, arrastrá un rectángulo alrededor de la que querés interpretar. **Usar zona y reiniciar lectura** crea una referencia local y descarta la lectura y las marcas anteriores. Solo se analiza esa zona. Volvé a **Marcar → Volver a foto completa** para recuperar la imagen durante esa sesión. Si guardás mientras está recortada, la foto del proyecto será el recorte. La fuente del disco queda intacta.

Elegí **Punto de referencia**, **Zona oculta** o **Línea a revisar**. Podés mover extremos, quitar una marca o deshacer y rehacer. **Ver marcas** alterna la superposición. **Desplazar foto** permite arrastrarla ampliada. **Contraste** resalta en amarillo cambios de color u opacidad, incluidas posibles estampas, arrugas y sombras. Comprobá la construcción antes de proponer una unión. Los trazos son temporales, no cambian la escala ni se copian al molde o al chat.

Desde el inicio o con la mesa abierta, hacé una captura con **Win + Mayús + S** y pegala con **Ctrl + V** fuera de los campos de texto. También podés arrastrar una imagen a la ventana o elegir un archivo. Se admite una imagen PNG, JPG o WebP de hasta 8 MB. Si al arrastrar desde otra página llega solo un enlace, usá **Copiar imagen** y después pegala en Hilván.

Si cargás la referencia primero, elegí un molde del catálogo o abrí un DXF para verla al lado. Una edición JSON recupera su propia referencia. Si ya estás editando, **Ctrl + Z** deshace el cambio de foto. **Guardar proyecto** incluye la imagen en el JSON. Mantenelo en privado.

Tocá una fila para acercar la pieza. Cada fila muestra la forma actual y el ancho y alto máximos del dibujo en la capa elegida. La vista **Pieza** incluye las cotas, el perímetro aproximado del contorno y la cantidad de puntos. Si figura **u**, primero calibrá con **Medir**. Revisá los elementos omitidos en **Datos del DXF**.

Con una imagen cargada podés alternar **Foto** y **Pieza** sin cambiar el trabajo. El botón de las cuatro esquinas amplía la referencia junto al molde. **Esc** recupera la vista anterior.

En **Línea a revisar**, elegí un indicio como sombra, estampa o costura y arrastrá. Para reclasificarlo, elegí otra opción y tocá uno de sus extremos. Son anotaciones tuyas y podés deshacerlas.

**Superponer pieza** dibuja en rosa el contorno seleccionado en la mesa. Usá **Elegir prenda** para ajustar el encuadre sin recortar la foto. La pieza mantiene su proporción y se centra en esa zona o en la imagen completa. Podés ocultar las marcas y dejar visible la pieza. Esta comparación visual no calibra distancias.

Para recordar dónde se ve una pieza, trazá su encuadre con **Elegir prenda** y abrí **Revisar molde → Construcción probable**. En esa pieza, elegí **Vincular zona actual**. Al usar **Ver zona vinculada**, la silueta se centra en ese rectángulo. **Deshacer marca** recupera el encuadre anterior y **Desvincular zona** quita la asociación. La zona es temporal y no confirma la hipótesis.

### Calcar prenda

Pegá una captura con **Ctrl + V** y pulsá **Otras herramientas → Dibujar una pieza sobre la foto**. En la barra podés alternar entre **Calcar**, **Mover**, **Insertar**, **Borrar**, **Desplazar** y **Escala**. Tocá el primer punto para cerrar una pieza con al menos tres puntos. **Deshacer marca** permite reabrirla. En **Más opciones** encontrás las otras herramientas de dibujo. **Identificar con IA** conserva los puntos hasta que cambies de imagen o cierres la mesa.

En **Marcar**, el selector agrupa las herramientas de referencia, calco, construcción y edición. Debajo de la herramienta se muestran los controles que corresponden al paso actual. **Teclado y límites del calco** reúne las indicaciones de uso.

#### Elegir el contorno

Con **Marcar → Detectar contorno**, Hilván busca una silueta aislada sobre fondo uniforme. Si hay varias prendas, usá **Elegir prenda** y dejá un poco de fondo en los cuatro lados. La línea punteada es una estimación local. Descartala si sigue una sombra o una parte del cuerpo. **Usar como calco** agrega un contorno editable que podés deshacer de una vez. No se generan piezas ocultas, aberturas interiores, márgenes ni escala. Marcá las zonas ocultas antes de detectar para evitar completar esos sectores.

En **Línea a revisar → Detectar líneas**, se proponen hasta cuatro trazos rectos interiores por contraste de color en una silueta aislada. Revisá las líneas punteadas. Podés descartarlas o agregarlas como marcas temporales, corregir los extremos y clasificar cada una. Una arruga, sombra o estampa puede producir la misma señal que una costura.

#### Dibujar y abrir la copia

1. En **Marcar → Calcar prenda**, tocá las esquinas de la primera pieza. Para una curva, arrastrá al poner el punto. La dirección y el largo del tirador controlan la tangente. Usá **Mover extremo** para corregirlo o **Quitar marca** para borrar el punto.
2. Tocá **Cerrar pieza** y, si corresponde, **Suavizar**. Podés iniciar otra pieza, por ejemplo un bolsillo, o reflejar una copia respecto del centro vertical de la imagen. Los dobleces, pinzas y costuras internas son anotaciones de la foto. Los botones de deshacer y rehacer actúan sobre los trazos.
3. Con **Insertar punto en calco**, tocá un borde lejos de sus extremos. La curva conserva la forma. Después podés mover cada tirador por separado. **Suavizar** vuelve a calcular las tangentes de la última pieza. Si necesitás separar paños, hacelo antes de abrir el calco y antes de trazar las guías interiores.
4. Con **Referencia de escala** arrastrá sobre una distancia conocida en el mismo plano y escribí su longitud en mm. No uses el alto aparente de la persona. Sin referencia, podés editar los contornos y dejar la escala pendiente.
5. Si conocés otra distancia, usá **Comprobar otra distancia** y escribí su valor y tu tolerancia en mm. Si la diferencia supera el límite, revisá la perspectiva y la posición de ambas marcas. El control no cambia la escala. Al mover o reemplazar una referencia, volvé a ingresar su medida.
6. Para conservar dobleces, pinzas o costuras internas trazadas a mano, activá **Conservar guías interiores en JSON y DXF**. Cada línea debe estar dentro de una única pieza sin tocar bordes. Se guarda como trazo abierto en su propia capa y acompaña el traslado de la pieza. Al cambiar la forma, revisá su posición. Las líneas detectadas por contraste y los demás indicios quedan fuera del archivo.
7. Si quitás el último contorno de un grupo, sus trazos abiertos también salen de la copia y del DXF exportado. **Deshacer** recupera el conjunto. Los demás grupos conservan sus trazos.
8. Después de mover puntos, abrí **Revisar molde**. Con escala y una pieza por grupo, se comprueba cada guía de doblez, pinza o costura interna. Si la guía tiene varios tramos, el informe identifica el primero que sale del contorno, queda sin longitud o puede tocar una curva. Las guías conservan su posición al deformar la pieza. El control no certifica su ubicación de confección.

Al calcar sin una base abierta, la mesa muestra el contorno sin la foto. Compará el dibujo con la referencia mientras movés los puntos. La línea punteada es una propuesta. Si elegís **Identificar con IA**, podés volver al dibujo sin perder los puntos mientras mantengas la misma foto.

**Cerrar y editar** completa el último contorno y abre la edición con sus curvas. Si ya lo cerraste, usá **Editar sin escala** o **Abrir calco editable** según tengas una medida real. Podés editar y guardar sin escala, pero para exportar necesitás calibrar. Guardá el JSON y verificá las medidas.

#### Separar paños

**Separar paños del calco** permite unir dos anclas no vecinas de una pieza cerrada. Insertá puntos primero si necesitás otros extremos. Arrastrá entre ellos y revisá la línea punteada antes de confirmar. Cada paño conserva sus curvas exteriores. Los extremos compartidos quedan protegidos en la foto. Si necesitás cambiarlos, deshacé el recorte. Al abrir el calco, el último par queda activo en **Uniones** y los pares se guardan en el JSON. Los paños se tocan en la línea de unión y podés separarlos en la mesa. Agregá los márgenes que correspondan después de verificar los recorridos.

Para un recorte curvo, en **Separar paños del calco** mové **Curva** antes o después de elegir los extremos. El porcentaje indica el desvío en el centro respecto de la distancia recta. El signo cambia el lado y depende del sentido del trazo. Volvé a cero para una recta. Si la curva cruza el borde, reducí el desvío. Los dos paños comparten la misma curva en sentidos opuestos.

Si volvés a dividir un paño, **Uniones** conserva los pares por orden de creación. El último recorte queda activo y los anteriores mantienen el sentido de cada lado, aunque cambie la numeración de las piezas. Para que Hilván sepa cuál dividir, marcá dos puntos que pertenezcan juntos a un solo paño.

#### Atajos de teclado

Podés abrir **Calcar prenda** desde **Ctrl + K** con una foto cargada. Si la capa tiene el foco, las flechas mueven la cruz y Mayús aumenta el paso. Enter marca un punto. Para un rectángulo o una línea, usá Enter en cada extremo. Escape cancela y vuelve al selector. Ctrl + Z y Ctrl + Y en la capa actúan sobre las marcas.

Para crear una curva con teclado, marcá el ancla con **Mayús + Enter**, mové el tirador con las flechas y confirmá con **Enter**. Para comparar una copia abierta con su foto, buscá **Superponer pieza** con **Ctrl + K**.

Una foto en perspectiva, una prenda puesta o los pliegues pueden distorsionar el resultado incluso con una referencia. Faltan márgenes, elasticidad, holgura y partes ocultas. Revisá con el modelista antes de cualquier uso físico.

## Elegir una prenda

Si la lectura indica el largo de manga y quedan lugares entre las tres alternativas, una base propia sin manga identificada puede aparecer para **revisión manual**. Se abre sin ajustes automáticos y no cuenta como coincidencia confirmada. Una manga de largo conocido y contrario sigue fuera de esa selección del taller.

**Enterito** permite revisar la prenda completa, incluso si la lectura dice «mameluco» o «jumpsuit». No hay un enterito en el catálogo incluido. Podés calcarlo o revisar una base propia de esa familia. Al cambiar a vestido, torso o pantalón, Hilván descarta las proporciones de la otra categoría.

**Camperas con recortes.** Si la lectura describe cierre, manga raglán y panel lateral, revisá **Campera raglán con paneles**. Cuando el chat nombra una base distinta sin proponer cambios, Hilván puede sugerir esta alternativa y explicar el motivo. El selector **Catálogo incluido** permite volver a la otra base.

Con un largo a la cintura y un ruedo ajustado, la mesa puede proponer acortar el cuerpo y reducir el ancho de ruedo. Son valores iniciales de diseño que podés cambiar en **Forma**. **Ancho de panel** modifica el recorte y su borde correspondiente en el delantero. Verificá la espalda, las uniones, la elasticidad de banda y puños y la presencia de bolsillos con el modelista.

Si al pegar la respuesta aparece **Base de reemplazo**, el nombre devuelto no identifica un molde del catálogo de esa prenda. Revisá los rasgos y elegí una opción de la lista. Podés conservar la foto y abrir una copia sin trasladar ajustes de un molde desconocido. Para un buzo ancho, de cuerpo relativamente corto, hombro caído y cuello redondo, compará con **Buzo boxy**. Si el cuerpo se ve más recto, probá **Buzo de entrenamiento**. No deduzcas el largo de una manga arremangada.

Pegá una foto al inicio y elegí **Elegir un molde**. Con una sola prenda de frente, extendida sobre fondo liso, Hilván busca la silueta y compara el catálogo y la carpeta ADS vinculada. Si encuentra opciones cercanas, muestra hasta tres tarjetas en total. Cuando veas **Adaptar copia**, revisá los cambios indicados y tocá la tarjeta para aplicarlos. **Ctrl+Z** revierte los ajustes juntos. Las demás tarjetas abren una copia sin retoques. Todo este recorrido funciona sin conexión ni clave.

Si la categoría es dudosa, elegí **Short**, **Bermuda**, **Calza** u otra prenda en el selector central. Para filtrar más opciones usá **Comparar con mi lote**. Si ya estabas editando, cambiar la foto conserva la copia y sus ajustes.

Al pegar, arrastrar o abrir la primera imagen, tocá **Identificar con IA** para preparar el mensaje. No se envía nada al cargar la foto. Si estás editando, abrí **Identificar con IA**. Si hay varias prendas parecidas, usá **Dar una pista** para indicar color y ubicación, por ejemplo «la azul del centro». La aclaración forma parte del texto copiado. No escribas datos personales. Usá **Copiar consigna**, pegala en ChatGPT, volvé a Hilván y usá **Copiar foto**. Pegá la foto en el mismo mensaje antes de enviarlo. Compartí únicamente imágenes autorizadas. Para preservar la privacidad podés recortar solo la prenda antes de pegarla.

Si falta el largo de manga de una remera, revisá **Prenda para comparar**. La mesa puede sugerir manga larga por la silueta. Si no alcanza la información, ofrece las dos variantes sin ajustes. Con capucha y cierre, verificá si hay puños y banda de cintura o señales de abrigo como el acolchado. La mesa puede mostrar también una alternativa de la otra categoría. Esa tarjeta abre una copia sin ajustes. Al elegir el tipo a mano, la búsqueda se limita a tu elección.

Si no sabés el nombre de la prenda, elegí **Detectar por la foto**. Al pegar la respuesta, revisá **Prenda para comparar**. El chat puede indicar qué parte de la imagen ocupa la prenda. Ese recuadro ayuda a ordenar opciones, incluso si la pose impide ajustar. Al cambiar de torso a pantalón se descartan las proporciones de la zona anterior.

Usá **Vincular carpeta de moldes** antes o después de pegar la respuesta. En **Cómo se eligió el molde** buscá **Comparación local** y revisá las cantidades de la prenda elegida. **Biblioteca → Incluidos** incluye las bases de la app, **Carpeta ADS** corresponde al grupo activo y **Guardados** cuenta originales adicionales con un perfil legible. Si aparece **Sin carpeta vinculada en esta pestaña**, volvé a vincularla. En **Elegir de Mis moldes** podés abrir a mano un original sin aplicar la propuesta. La categoría específica de remera corta conserva su lectura para adaptar DXF.

Si elegís una base en **Catálogo incluido**, Hilván vuelve a calcular los ajustes para esa base. Compara la proporción, el perfil del frente, el ruedo y la manga extendida cuando se distinguen. Revisá la propuesta y tocá **Aplicar ajustes de forma**. El modelista define los avíos, la elasticidad, los márgenes, las uniones y el calce.

En una copia nueva, compará **Ancho/largo estimado** de la base, la copia y la foto. Son proporciones sin unidad. Hilván prueba las barras en memoria y vuelve a medir el frente. Si ves **Aproximación parcial**, la forma se acercó pero todavía hay una diferencia importante. Podés elegir otra base antes de aplicar. Una manga doblada o una zona oculta no aportan un largo fiable.

Una coincidencia del catálogo puede quedar primera aunque haya opciones en tu carpeta. En ese caso usá **Adaptar copia del catálogo** para aplicar los cambios que muestra. Si la lectura describe una campera corta a la cintura y amplia pero la proporción resulta demasiado angosta, Hilván descarta ese valor y propone retoques de diseño según los controles disponibles. Verificá el talle, la construcción y los detalles pendientes. **Grupo ADS** solo filtra la carpeta.

En las 23 categorías además de la remera de manga corta, revisá qué barras propone mover y los valores anteriores y nuevos. Por ejemplo, una propuesta de **Ancho de pierna 0 % → +3 %** aumenta el ancho del short y deja la cintura como estaba. Tocá **Aplicar ajustes de forma** para superponer la copia al original. Podés retocar las barras o deshacer el conjunto con **Ctrl+Z**. Pegar la misma propuesta dos veces mantiene los valores. Las tarjetas con **Adaptar copia** también aplican los ajustes indicados al abrir.

Si ya tenés abierta esa base, solo se reemplazan las barras indicadas. Se conservan la escala, las ediciones de puntos y las demás barras. Los campos en null quedan como estaban y el valor 0 vuelve la barra a su posición inicial. Guardá antes de cambiar de molde. Si hay cambios pendientes, Hilván pide confirmación. El análisis de fotos del conector de Windows sigue limitado a remeras compatibles.

## Adaptar remeras DXF con una foto

1. Abrí las remeras de un mismo talle y elegí **Archivo → Biblioteca → Guardados → Guardar original** para cada DXF que quieras comparar. Buscá DXF de texto con unidades declaradas, delantero y espalda enteros y verticales, una o dos mangas cortas y nombres de pieza reconocibles. Hilván admite un contorno por bloque o las capas 1 y 14 agrupadas. Los archivos incompatibles siguen disponibles para edición manual.
2. Agregá una foto autorizada y tocá **Identificar con IA**. Elegí la búsqueda entre tus DXF o fijá uno por nombre. Usá la consigna con la foto en ChatGPT y pegá la lectura. Si ya hay una lectura para la foto, podés reutilizarla.
3. Revisá el nombre y los porcentajes. **Adaptar copia DXF** abre la superposición con el original punteado. Con el mismo archivo se conservan las operaciones manuales y las uniones. Si cambiás de base, guardá la edición actual antes de continuar.

El [cálculo local](../fuente/foto-dxf.js) compara proporciones de ancho, cintura, hombro y manga con los rasgos visuales. Prioriza el hombro y la amplitud. La mesa revisa por tandas todos los originales disponibles, indica cuántos son compatibles y permite elegir al terminar. Se mantienen los límites por archivo del lector. La selección no determina el talle. Los ajustes tentativos de ancho, largo y manga están limitados al 3 %, 5 % y 7 % respectivamente. El largo usa como referencia el índice visual 55. Un campo desconocido conserva el ajuste original de ese rasgo. Los cambios se aplican a los trazos agrupados. Revisá posición, márgenes y piquetes. La herramienta conserva el cuello y no agrega recortes ni canesú.

En Windows, **Hilvan-Nube.exe** admite un lote de hasta 30 DXF o bases JSON del mismo tipo, hasta 4 MB en conjunto. Envía la foto reducida con la consigna en una consulta paga. El HTML local incluye el lote y la foto. Guardalo en privado. Las pruebas de API usan respuestas simuladas. Con ejemplos elige la base en el equipo. Pedir selección y revisión a la IA suma una segunda consulta opcional.

**Guardar proyecto** conserva la adaptación, la foto y el DXF elegido. Los nuevos ajustes de prenda usan HilvanDXF4 y requieren Hilván 0.16 o posterior para reabrirlos. Los controles anteriores de remera y pieza siguen usando HilvanDXF3. Sin esos ajustes se conservan HilvanDXF2 para las adaptaciones por foto y HilvanDXF1 para las demás ediciones DXF.

## Modificar una pieza con IA

Si tenés el [asistente de Brave](#asistente-de-moldería-en-brave), podés preparar el pedido y traer la respuesta directamente. Para el recorrido manual seguí estos pasos.

1. En **Edición** o **Propuesta**, seleccioná la pieza. Abrí **Modificar con IA** y comprobá el dibujo, la capa y las unidades. Si dice «Sin escala», usá **Medir** con una distancia conocida antes de pedir cambios físicos.
2. Escribí un pedido, por ejemplo «Alargá la manga 10 mm desde el ruedo. Conservá la copa y el ancho». **Copiar JSON** copia la ficha y el pedido. Con escala en mm y un pedido escrito, tanto el botón como la extensión usan filas compactas para ahorrar tokens. Se conservan los puntos y las curvas. Si usás un conector anterior, **Descargar ficha** conserva el formato original. Si el navegador bloquea la copia, presioná **Ctrl + C** sobre el texto que queda seleccionado. El campo vacío deja la ficha sin pedido.
3. Pegá la ficha en un asistente externo autorizado. En Windows también podés usar **Hilvan-Nube → Modificar con IA · JSON** con una clave de API. Requiere un pedido, escala en mm y hasta 800 vértices. Antes de una consulta paga se muestra el pedido y la cantidad de puntos. Si faltan datos, revisá el pedido en la mesa y copiá una nueva ficha. La mesa rechaza respuestas que crucen o superpongan los bordes modificados. Las curvas se comprueban por aproximación. Revisá el contorno y las uniones aunque pase el control.
4. Copiá el JSON devuelto, elegí **Respuesta** y pegalo. En **Vista previa**, compará el contorno actual en naranja con la propuesta en verde. Revisá las medidas y los bordes marcados en **Uniones**. **Aplicar a la copia** agrupa los movimientos para deshacer con **Ctrl + Z**. Si algo no coincide, descartá la propuesta.

Usá solo geometría autorizada y evitá datos personales en el pedido. La ficha excluye la foto, el archivo de origen y las demás piezas. **Guardar proyecto** conserva el proyecto completo. **Exportar** ofrece DXF guía y SVG.

## Comparar bordes en un DXF o en el catálogo

1. Elegí la capa y la pieza. En **Uniones** (U), tocá dos vértices del borde A o escribí sus números debajo de la mesa. Si falta un punto, agregalo con **Insertar**.
2. Marcá el borde B en la misma pieza o en otra. La mesa sigue el recorrido más corto. **Otro lado** cambia al recorrido complementario. La recta es la distancia directa entre los extremos.
3. Revisá la diferencia. Si ves **u**, falta definir la escala con **Medir**. El modelista debe identificar las líneas de costura y evaluar márgenes y embebido. Una diferencia nula por sí sola no valida la unión.

4. Para comparar dos tramos, tocá un cuadrado interior de cada borde o elegí el número en **Punto intermedio**. Los rombos indican las marcas elegidas. Si falta un vértice, agregalo con **Insertar** y volvé a **Uniones**. Elegí **Sin marcar** para quitar la marca.
5. Comprobá que ambos recorridos empiecen en extremos equivalentes. **Invertir sentido** lee el mismo borde al revés. **Otro lado** cambia de borde y borra la marca de ese lado.
6. El tramo 1 va del inicio al rombo. El tramo 2 sigue hasta el final. La columna **B − A** muestra cuánto le sobra o falta a B en el dibujo. Por ejemplo, 100 + 100 mm frente a 105 + 95 mm da +5 y −5 mm aunque el total coincida. La tabla no aplica tolerancias ni embebido. En **Revisar molde**, la diferencia esperada del total se ingresa en el orden **A − B**.

La edición JSON conserva el [par de recorridos](../fuente/uniones.js), sus marcas intermedias y el sentido de lectura. Volvé a **Uniones** después de retocar la pieza para ver la diferencia actualizada. Si el navegador inicia una descarga, comprobá el JSON en Descargas antes de pulsar **Ya lo verifiqué**. El aviso de cambios pendientes sigue activo hasta que confirmes.

## Comparar bases de campera

Si la campera está puesta, usá la foto para elegir una base. El calco reproduce la pose y los pliegues. Reservá **Abrir calco editable** para contornos cerrados con una distancia conocida en el mismo plano.

Con el [complemento opcional](sam2.md), abrí **Abrir Hilvan con SAM 2.cmd**, pegá la foto con **Ctrl+V** y tocá **Otras herramientas → Analizar campera con SAM 2**. También podés hacerlo desde el calco y volver con **Otras herramientas → Dibujar una pieza sobre la foto** sin perder los puntos. En el HTML común, elegí **Delimitar campera a mano** y tocá los puntos en orden alrededor de la prenda, sin repetir el primero.

Revisá el borde visible. Tras **Confirmar contorno**, indicá la manga y marcá únicamente los detalles visibles. Tocá **Comparar bases** y elegí una tarjeta para abrir el molde con sus proporciones originales. Las franjas y los escudos no demuestran cómo se unen las piezas.

Para una toma plana seguí estos pasos.

1. Elegí **Foto**. Usá el frente completo de una campera con cierre y manga larga, extendida sobre fondo uniforme. Dejá espacio entre las mangas y el torso. Trabajá con una sola prenda y sin una respuesta ya pegada.
2. En la ventana opcional, pulsá **Analizar campera con SAM 2**. Si la silueta coincide con las zonas reconocidas, el color señala zonas aproximadas y las líneas amarillas muestran posibles recorridos del cierre y del raglán. Usá **Inspeccionar zona** para aislar una parte.
3. Corregí las casillas según la foto. Si distinguís una abertura, elegí **Marcar boca del bolsillo** y tocá sus dos extremos en el torso. Con el teclado usá las flechas y Enter. Escape cancela. La marca queda en el informe como referencia, sin mover la bolsa del molde ni estimar su profundidad. **Guardar análisis sin foto** descarga el contorno, las zonas y la lectura revisada. Para guardar un proyecto editable usá **Guardar proyecto** desde la mesa.
4. Pulsá **Comparar bases**. Revisá las diferencias de construcción y de proporción. Si faltan anchos fiables, elegí una tarjeta para abrir la base tal como está. Si hay una propuesta comprobable, revisala antes de aplicarla. En **Ver prenda** podés cambiar las franjas del boceto.
5. En la [base raglán de cuello bajo](costuras.md#campera-raglán-de-cuello-bajo) ajustá puños, cuello, banda y bolsa, y verificá los recorridos. La foto no da centímetros. Antes del corte hacen falta medidas, revisión del modelista y una muestra.

Si ya tenés una predicción externa, abrí **Otras herramientas → Ver piezas de un archivo externo (JSON)** después de pegar la foto. El [visor de paneles](sewformer.md) muestra las piezas y permite comparar dos bordes propuestos sin modificar la base.

## De una foto a una copia editable

Las tarjetas cuentan coincidencias directas entre rasgos de la lectura y datos de la base. Las aproximaciones por forma se muestran aparte. La dificultad estimada es alta ante una contradicción, queda por determinar si faltan datos, es media si hay que verificar inferencias o proporciones, y baja cuando concuerdan los rasgos comparables. No mide horas ni probabilidad de acierto. La lista prioriza tu elección y, si lo pedís, las alternativas compatibles del taller. El orden tiene en cuenta también la silueta y la tarea elegida.

Para practicar con una ilustración sin enviar datos, abrí la [demo del buzo](../web/README.md#comprobación). También podés cargar una foto de ensayo y pegar la [lectura ficticia](../PROMPTS.md#foto-con-varias-prendas-en-la-mesa) en **Detectar por la foto**.

1. Revisá **Prenda para comparar** y **Corregir lo visible**. Podés modificar la manga, la visibilidad de la espalda y los rasgos de construcción. Desmarcá lo que sea dudoso. **Restaurar lectura** recupera los rasgos del JSON original. Si hay dos prendas y no se distingue una, elegí sin IA o precisá cuál te interesa.
2. Compará hasta tres tarjetas. Mirá qué coincide, qué se estima por forma y qué falta verificar. Si hay originales de la misma familia, **Priorizar bases del taller** adelanta las alternativas compatibles y abre esas copias sin ajustes de forma. Confirmá el talle de origen. Si ninguna te sirve, elegí otra en **Catálogo incluido**, **Biblioteca** o **Explorar catálogo**.
3. Elegí **Buzo canguro de entrenamiento**. En **Piezas → Bolsillo canguro**, cambiá el ancho a 38 cm como ejercicio. Usá 380 si la mesa está en mm. La escala corresponde a la base. Si figura **u**, necesitás una referencia física para calibrar.
4. Tocá **Todas** y arrastrá la marca sobre el delantero en **Mover**. Verificá el boceto, deshacé y rehacé. Guardá el JSON y volvé a abrirlo para comprobar el ancho y la posición. Conservá el archivo en privado porque puede incluir la foto.
5. Abrí la [ficha técnica](#ficha-técnica-para-la-muestra) y registrá lo pendiente. No uses la guía para corte.

En la mesa, **Biblioteca → Bases de remera** guarda el molde actual sin foto. Cargá juntas las bases de un mismo talle. **Cambiar foto** conserva el trabajo y **Identificar con IA** permite aplicar una nueva lectura. **Superponer** compara con el original. La selección prioriza los índices de hombro y amplitud, no recalcula esos índices a partir de los puntos. La copia conserva los retoques y la escala de la base.

En Windows, elegí los JSON de base en el conector antes de elegir la foto. Con lote propio, la IA lee la foto en una consulta y la mesa elige y adapta la base localmente. El HTML resultante contiene el lote y la foto. El JSON de edición con base propia conserva solo la base elegida, la propuesta y la foto.

<a id="buscar-en-mis-moldes"></a>

## Buscar en la biblioteca

Al ampliar una miniatura, **Comparar con otro** fija la primera vista como A. Usá las flechas para cambiar B. Las vistas se encuadran por separado. Si ambos DXF declaran escala, Hilván compara los contornos cerrados a centésimas de mm. Admite cambios de posición, giro, punto inicial, sentido y puntos intermedios en rectas. Los redondeos, distintas aproximaciones de una curva o muchas aristas iguales pueden impedir una coincidencia. Revisá aparte el hilo, los nombres, márgenes y marcas internas. No se combinan ni eliminan archivos.

Con una referencia A de escala declarada podés **Buscar variantes** entre los resultados del filtro actual, incluidas las páginas siguientes. Se listan copias que comparten al menos un contorno cerrado y se indica cuántos coinciden. Una pieza pequeña en común no garantiza que se trate de la misma prenda. Elegí una fila para verla como B. La búsqueda se puede cancelar y se elimina al cerrar la vista.

**Parecidos** ayuda a encontrar curvas exportadas con otra cantidad de vértices. Se comparan 64 puntos a lo largo del contorno y el perímetro, con una diferencia de hasta 0,5 mm en cada control. Puede haber diferencias entre los puntos. El resultado orienta la búsqueda y no define una tolerancia de taller. Verificá la curva completa, el hilo y las marcas. Estas sugerencias no intervienen en la limpieza de duplicados.

En **Carpeta ADS**, combiná características como «buzo manga larga puño talle M». La manga se busca según lo que indica la ficha o el nombre del archivo. Una manga sin identificar requiere revisar el dibujo. El índice de búsqueda se prepara en memoria y se actualiza si cambian los datos. La búsqueda en **Guardados** conserva el filtro por nombre que también se usa al limpiar.

**Contenido repetido** aparece si dos o más guardados tienen exactamente el mismo contenido, aunque sus nombres difieran. Buscá por nombre dentro del grupo para revisar cada original. Una diferencia en el archivo, incluso de formato, puede dejarlo fuera. La detección no borra nada y la limpieza en bloque no aparece en esa vista. El principal sigue protegido.

Abrir un molde, probar ajustes o reabrir una edición no agrega guardados. Para conservar la base en el navegador, elegí **Archivo → Biblioteca → Guardados → Guardar original** con el molde abierto. **Usar como molde preferido** también guarda el original y le da un acceso directo al iniciar. **Desmarcar** quita el acceso y conserva el original. En **Ver originales y carpeta** se muestra primero el principal, después la carpeta y al final los otros guardados.

En **Guardados**, **Quitar** permite eliminar una entrada. **Limpiar guardados** quita todos los resultados de la búsqueda en todas las páginas salvo el principal. Borrá el texto de búsqueda para limpiar la lista entera. Revisá la cantidad y confirmá. Se conservan la edición abierta, las descargas y los archivos del disco. Para conservar tus retoques, usá **Guardar proyecto**.

1. Abrí **Biblioteca**. Si ya pegaste los archivos en **Agregar moldes** y usaste el iniciador de Windows, los ADS editables aparecen al terminar la lectura. También podés elegir **Vincular carpeta → Elegir carpeta** desde esta ventana.
2. Elegí **Guardados** para los originales del navegador o **Carpeta ADS** para los de la carpeta. **Ver originales y carpeta** reúne ambos orígenes cuando están disponibles.
3. Buscá por nombre. En la carpeta también podés combinar una subcarpeta, la prenda, un detalle reconocido y el talle si está identificado. Por ejemplo, probá `pantalon bolsillo talle M`. Las mayúsculas y las tildes son opcionales. Las flechas recorren hasta 20 resultados por página.
4. Tocá la miniatura para ampliar los contornos originales. Usá **Anterior**, **Siguiente** o las flechas del teclado para comparar los resultados de tu búsqueda, incluso al cambiar de página. **Esc** vuelve a la lista. La vista previa muestra las piezas cerradas del original, sin los retoques de las ediciones. El tamaño del dibujo en pantalla no indica la escala física.
5. Elegí **Abrir copia**. Revisá las piezas y la escala. Para conservar tus cambios usá **Guardar proyecto**. Podés marcar un original de **Guardados** como principal y quitarlo del navegador. Los de **Carpeta ADS** permanecen en tu equipo y se vuelven a leer al iniciar con la carpeta.

Si cambiás de carpeta y no se recupera ningún ADS editable, se conserva la anterior. **Desvincular** saca sus filas de la lista. Los archivos del disco, el molde que estás editando y los originales guardados se conservan.

### Ver los moldes locales en el catálogo

Entrá por **Base** en Inicio o **Archivo → Biblioteca** en la mesa. La navegación reúne **Incluidos**, **Guardados**, **Carpeta ADS**, **Bases de remera** y **Favoritos**. En Incluidos podés filtrar por categoría o unión. **Ver detalles** amplía las descripciones. En **Especial** se conservan los créditos y las licencias de los diseños de autor.

En **Todas las categorías** aparecen hasta cuatro ejemplos de la carpeta junto a las 124 bases incluidas. Con más de cuatro, **Ver toda la carpeta** abre la lista completa. El buscador de **Todas las categorías** compara el texto con las bases incluidas, el principal y los ADS de la carpeta. Para buscar o limpiar los demás originales del navegador, elegí **Guardados**. En los resultados locales, tocá el dibujo para ampliarlo o **Abrir copia** para editar. Con una foto en la mesa podés elegir **Mantener la foto** antes de abrir la copia.

## Editar un DXF

**Abrir molde o edición** carga una copia de un DXF 2D de texto. **Mover** desplaza los trazos de una inserción. **Puntos** edita un contorno cerrado en la capa elegida. El JSON de edición guarda el texto DXF original, operaciones, escala, capa y foto opcional.

En **Exportar**, elegí **DXF para Audaces (cm)** o **DXF (mm)**. Hilván convierte las coordenadas y declara la unidad elegida. Para un archivo sin escala, primero calibrá con **Medir** en la unidad seleccionada. Las guías incluyen los trazos de todas las capas por bloque, aproximan las curvas y omiten textos y puntos sueltos. Al importar, elegí la unidad del archivo y comprobá el ancho y el alto indicados en el panel. Falta probar la importación en Audaces. [Implementación](../fuente/moldes.js).

## Visor de moldes

En **Visor ADS / DXF**, usá **Elegir carpeta** para buscar moldes por nombre o ruta. Si hay nombres repetidos, la lista muestra las carpetas para distinguirlos. **Probar DXF** abre una remera ficticia.

### Editar un ADS sin abrir Audaces

1. Elegí **Abrir molde o edición** y seleccioná un ADS. Para trabajar con varios, entrá en **Visor ADS / DXF → Elegir carpeta**. El recuento avanza mientras se leen los archivos. Activá **Solo ADS editables** para filtrar el lote.
2. Seleccioná una fila **Editar**. Compará la miniatura del archivo con los contornos recuperados. Si coinciden, usá **Editar copia del ADS**. Si faltan piezas o una curva se ve distinta, detené la edición.
3. Elegí una pieza. **Puntos** permite mover vértices y tiradores. **Forma** cambia el ancho y el alto de la pieza en los ejes del dibujo. Si aparece acostada, el ancho en pantalla puede corresponder al largo de la prenda. Usá **Superponer** para revisar los cambios.
4. **Guardar proyecto** genera un JSON HilvanADS1 con los contornos recuperados, los retoques, las uniones marcadas, la escala que definas y la foto opcional. Hilván 0.23 lo reabre sin pedir el ADS. **Biblioteca** puede recordar los contornos recuperados de un ADS suelto en **Guardados**. Los de la carpeta vinculada se muestran en azul durante la sesión. Conservá el ADS original en el disco.

El [lector experimental](../fuente/ads.js) ensaya archivos CADZ 7.4, 7.6 y 7.8 de hasta 2 MB. **Vista** indica que solo se recuperó la miniatura. **ADS** puede indicar que el análisis está pendiente o que no se pudo comprobar el dibujo. En esos casos podés usar **Asociar DXF exportado**. La marca **ADS + DXF** indica un vínculo manual de esa sesión y el dibujo proviene del DXF. **Volver al ADS sin el DXF** quita el vínculo.

### Centímetros en los ADS

Al abrir un dibujo reconocido por el perfil local, la mesa muestra **cm estimados** en la lista, el esquema, el perímetro, la regla, las coordenadas, **Medir** y **Uniones**. Se toma la distancia del dibujo antes de ajustarlo a pantalla y se supone 1 cm por unidad del ADS. El ancho y el alto corresponden a los ejes del dibujo. Cambiar el zoom o mover una pieza no cambia su tamaño.

Los cm estimados sirven para consultar y comparar. Sin perfil o si el dibujo es desconocido, la mesa muestra **u**. Para establecer la escala en un ADS, usá **Medir** entre dos puntos conocidos e ingresá la distancia real en **cm**. La ficha de IA y el SVG requieren calibración individual para usar medidas físicas.

### Reconocer prendas por la forma

Podés pegar los ADS compatibles tal como están, incluso si se llaman `001.ads` y sus piezas se llaman `Pieza 1`, `Pieza 2`, etc. Hilván [compara los contornos](../fuente/geometria-lote.js) con los de las bases nativas incluidas. Busca dos piezas principales y compara sus proporciones. Prueba giros de 90 grados y reflejos.

Para distinguir prendas parecidas, comprueba si las curvas del escote concuerdan con los hombros y si hay una posible manga del tamaño esperado. También compara piezas más chicas que podrían formar un cuello, una cartera o una cintura. Son indicios para estimar la categoría. La escala física y el talle se verifican aparte.

En la biblioteca, escribí **forma** para encontrar las estimaciones o combiná palabras, por ejemplo **pantalón forma**. **Identificar con IA** también las usa y muestra un aviso. Revisá la miniatura antes de abrir o adaptar la copia. Los cortes similares, como remeras y chombas, pueden confundirse. Los moldes con muchas divisiones, piezas oblicuas o sin dos piezas principales pueden quedar sin clasificar.

Si la categoría es incorrecta, guardá tu edición y ubicá la copia del ADS en una subcarpeta reconocida, por ejemplo `Agregar moldes/PANTALONES/001.ads`. Volvé a abrir el iniciador. La subcarpeta tiene prioridad sobre el nombre del archivo. Si la forma no permite reconocer las piezas, podés seguir abriendo el molde a mano. La estimación se vuelve a calcular al leer la carpeta. Hilván conserva los archivos originales y no necesita una lista preparada.

### Comparar con mi lote

**Grupo ADS** separa los moldes de **Adultos**, **Infantil / Junior** y **Por revisar** cuando hay más de un grupo en la carpeta. Si hay adultos, se muestran primero. Al comparar una foto, elegí el grupo en la referencia o en el comparador. El cambio vuelve a ordenar las opciones con la misma lectura y se mantiene hasta que cambies de carpeta o cierres la pestaña. La foto no indica la edad ni el talle.

Con **Identificar con IA**, Hilván puede desempatar dos bases cercanas de una prenda superior. Compara los tres anchos y la proporción de la lectura con la silueta que mide en la foto. Si ambas comparaciones favorecen el mismo molde del grupo, hay al menos dos detalles confirmados y la proporción del frente difiere menos de aproximadamente un 1 % de cada lectura, puede preseleccionarlo sin ajustes. Revisá las alternativas y confirmá con **Abrir copia ADS**. Si el contorno está oculto, la manga es dudosa o las opciones empatan, elegí la base a mano. Una misma foto puede distorsionar las dos lecturas.

Hilván busca rótulos en el archivo y en sus carpetas. Si faltan, puede estimar el grupo por una serie de talles, como S a XL o 4, 6, 8, 10, 12. Las tarjetas indican **estimado por talles**. Un talle aislado o rótulos en conflicto quedan **Por revisar**. Verificá la línea y el talle en el molde. En **Biblioteca** y **Biblioteca → Incluidos** seguís teniendo la carpeta completa. Para acotar la búsqueda de ADS, escribí por ejemplo **buzo adultos**, **buzo infantil** o **buzo revisar**.

En Windows, extraé el ZIP completo y pegá los archivos ADS o sus subcarpetas en **Agregar moldes**. Hacé doble clic en **Abrir Hilvan con moldes.cmd**. En el inicio vas a ver el progreso y la cantidad de moldes disponibles. Los nombres de carpetas como REMERAS o PANTALONES ayudan a clasificarlos. Si faltan rótulos, Hilván intenta [reconocer la prenda por la forma](#reconocer-prendas-por-la-forma). Si no encuentra una categoría, buscá en **Sin clasificar** o **Todas**.

El iniciador admite hasta 1500 ADS, 2 MB por archivo y 128 MB en total. Omite enlaces y los archivos que no puede leer. Abrí **Carpeta de moldes** para revisar los avisos. La página se prepara en la carpeta temporal del usuario y se borra al terminar el iniciador, normalmente después de 90 segundos. Para incorporar cambios, guardá el trabajo y volvé a abrir el iniciador en lugar de recargar esa página.

Si usás el acceso HTML manual, elegí **Carpeta de moldes → Elegir carpeta**. Si la carpeta tiene la lista de control de la versión 0.20, esta selección manual sigue validándola. Si ya hay una foto en la mesa, también podés usar **Vincular carpeta**. El navegador puede decir «Subir». Hilván lee esos archivos en el equipo, sin mandarlos a un servidor.

La carpeta se desvincula al cerrar la pestaña o elegir **Gestionar carpeta → Desvincular**. Para pasarla a otra computadora, copiá la carpeta completa. Los ADS vinculados aparecen en **Biblioteca → Carpeta ADS** durante la sesión sin copiarse al almacenamiento del navegador. Las ediciones JSON guardadas expresamente contienen los contornos y la foto y pueden reabrirse por separado. Mantenelas en privado.

Desde el comparador, tocá **Interpretar foto con ChatGPT**. También podés entrar con **Identificar con IA** desde la mesa. Elegí la prenda o **Detectar por la foto**, usá la consigna actual y pegá la respuesta. Hilván busca en tu equipo sin incluir los nombres ni los trazados de tus ADS en el texto copiado.

Si hay una coincidencia cercana, la tarjeta azul muestra la miniatura, el archivo, las proporciones estimadas y los cambios propuestos. Hilván compara los rasgos disponibles, como el tipo de manga y los detalles visibles, con las piezas que pudo identificar. En remeras de manga corta estima la proporción a partir de la amplitud y el largo. El ajuste de manga requiere una manga inequívoca.

La lectura visual compara la carpeta con el catálogo y respeta una base fijada a mano. Si dos ADS empatan, quedan para tu revisión. Usá **Adaptar copia ADS** o **Abrir copia ADS** para elegir el molde local. Los ajustes de una base del catálogo solo se aplican a esa base. Si faltan datos o querés revisar más opciones, tocá **Ver opciones de mi carpeta** y usá los filtros sobre los ADS y el catálogo.

En **Rasgos de la prenda** marcá lo visible o corregí la lectura. Podés comparar hombro, manga, escote, cartera, recortes, cintura o pierna según la categoría. Para bolsos podés marcar manijas o fuelle y para gorros, gajos o visera. Los botones ordenan los moldes. El filtro **Detalle** limita la lista a los que tienen ese rótulo. **Releer** restaura la lectura inicial.

En **Ver opciones de mi carpeta**, seleccioná una tarjeta y mirá el **Frente estimado** debajo de la foto. La tarjeta ADS conserva la pieza original y su línea naranja para calibrar. El esquema aparte muestra los anchos exteriores en 32 alturas. La manga aparece plegada en una posición de referencia cuando se identifica una sola pieza de manga.

El armado contempla mitades, dobleces, delanteros separados, laterales y series de franjas numeradas con bordes compatibles. Un lateral compartido aporta la mitad de su ancho a cada lado del frente. Una banda reconocida como doble suma la mitad de su alto. Revisá estas suposiciones en el molde. En pantalones se toma el ancho de ambas piernas sin el espacio entre ellas. Para bolsos se usa la cara sin manijas y para gorros, la mitad de los gajos indicados en plano.

Las tres líneas verdes marcan el 35 %, 60 % y 90 % del alto. Si la foto aporta los tres anchos, el mayor vale 100 y los otros dos se expresan en relación a ese ancho. Así se puede distinguir un ruedo con vuelo de uno recto aunque coincidan el ancho y el largo totales. Si la pose tapa los bordes, dejá el perfil sin completar. Al marcar dos esquinas solo indicás la proporción general.

Si faltan piezas o hay versiones ambiguas, revisá el molde manualmente. El esquema sirve para ordenar opciones. La caída de la tela, el estiramiento de las bandas, los márgenes, las uniones, el talle y el calce requieren comprobación en el taller.

**Coinciden** indica rasgos reconocidos en los rótulos. **Por forma** muestra estimaciones del contorno o de las proporciones de las piezas. **Sin confirmar** significa que falta evidencia. **Revisar en el molde** indica una posible incompatibilidad. Una tira de cuello, por ejemplo, puede sugerir un escote redondo pero hay que revisar la curva del delantero. No deduzcas la ausencia de una pieza que queda oculta.

Se pueden comparar las 24 categorías del catálogo y las camisolas y bóxers de la carpeta. Para archivos sin clasificar usá los filtros manuales. Los originales guardados con nombre de la misma familia también se ordenan por los rasgos disponibles. La copia que ya está en la mesa conserva su lugar.

El comparador usa la relación visual entre ancho y largo. Calcula sobre el ADS una propuesta independiente de hasta ±3 % de ancho y ±5 % de largo si identifica piezas compatibles. Si cambiás de familia o falta esa proporción, podés marcarla a mano. **Releer** recupera la lectura inicial. Verificá los resultados en **Forma** y calibrá con una medida conocida.

Al comparar una foto con rasgos y proporción fiables, un frente reconstruido que se aleja demasiado de esa proporción pierde prioridad y queda para revisión manual. En prendas superiores, Hilván comprueba si reducir un punto el ajuste de ancho o largo acerca más el frente al objetivo. En ese cálculo conserva el alto de la banda doblada. Revisá la unión de la banda con el cuerpo y el recorrido de la manga en la copia.

1. Elegí **Foto** o pegá una imagen desde el inicio. Con una edición abierta, usá **Comparar con mi lote** junto a la foto. Guardá tu trabajo antes de cambiar de base.
2. Probá con una sola prenda extendida, derecha, de frente y sobre fondo liso contrastante. Hilván busca una silueta con mangas o piernas. Si ya interpretaste la foto de una remera, puede aprovechar esa lectura. Revisá el tipo de prenda. Para corregir la referencia marcá dos esquinas opuestas, de hombro a ruedo sin las mangas, o de cintura a botamanga. En una prenda puesta, la pose y la perspectiva alteran las proporciones.
3. Filtrá por manga, detalle o talle y compará las primeras tres opciones. Las flechas muestran las demás. El talle solo filtra etiquetas. No genera una progresión ni demuestra qué talle se recuperó. El orden estima parecido por proporciones y piezas identificadas. No evalúa tela, caída ni construcción completa.
4. Para calibrar, tomá en el molde original la dimensión total indicada en naranja, de extremo a extremo sobre ese eje. Medí en línea recta entre límites. Escribila en cm antes de abrir la copia. Cambiar de opción borra el valor. Sin una referencia real, dejá el campo vacío y usá **Medir** más adelante. La escala ya confirmada para el lote sigue disponible.
5. **Adaptar una copia** superpone los cambios al original. Los ajustes afectan al ancho y largo de las piezas identificadas y, si se reconoce una sola manga, a su largo. Revisá sisa, copa, cuellos y recorridos en **Uniones**. Si faltan referencias o ya coinciden las proporciones, usá **Abrir sin ajustes**. **Deshacer** revierte la propuesta y la medida ingresada juntas. Comprobá otra distancia antes del DXF. Solo el modelista valida medidas, costuras, muestra y calce.

### Escala del lote ADS

1. Abrí una copia reconocida sin retoques. En **Medir**, marcá dos puntos de una pieza e ingresá la distancia real en la unidad indicada. Tocá **Definir escala** y comprobá otra medida independiente del mismo molde.
2. Abrí **Escala del lote** en los datos del ADS. La opción predeterminada se limita a la versión CADZ del molde. Elegí **Todo el lote reconocido** solo si los archivos comparten la misma unidad original. Si hay dudas, conservá la escala individual.
3. Confirmá el alcance y tocá **Aplicar escala**. Las copias reconocidas sin calibración propia mostrarán **ESCALA DEL LOTE**. Revisá las dimensiones antes de exportar un DXF en cm o mm. El nombre sugerido incluye `-lote`. Los DXF muy densos se pueden consultar en el visor. Para seguir editando conservá el JSON.

Una medida tomada sobre una copia con retoques queda en esa edición. Restaurar las barras no permite compartirla. Las ediciones anteriores sin registro de cómo se midió también mantienen su escala individual. Para compartir, volvé a calibrar sobre una copia sin retoques y verificá otra distancia.

La referencia sustituye la anterior para ese perfil. Se guarda en el navegador cuando está disponible, o solo durante la sesión si el navegador impide guardarla. El JSON conserva la calibración individual, que siempre tiene prioridad. **Quitar escala del lote** devuelve los demás archivos a cm estimados. Los DXF ya exportados permanecen sin cambios.

La edición recupera una serie de contornos, sin progresión de talles, líneas internas, piquetes ni garantías de márgenes. Verificá la escala sobre el original. Solo el modelista valida medidas, costuras y calce. No usar para corte.

### Consultar un DXF

Al elegir una capa, el visor cuenta los trazos y contornos cerrados visibles. Varias capas pueden repetir la misma pieza. Si la capa solo tiene líneas abiertas, queda disponible para consulta. Para editar una copia en la mesa, elegí una capa con contornos cerrados. El procesamiento es local.

El [lector](../fuente/cad.js) admite líneas, círculos, arcos, polilíneas 2D y bloques simples con límites de tamaño. Para curvas se usó la documentación de Autodesk sobre [polilíneas](https://help.autodesk.com/cloudhelp/2023/ESP/AutoCAD-DXF/files/GUID-ABF6B778-BE20-4B49-9B58-A94E64CEFFF3.htm) y [curvatura de vértices](https://help.autodesk.com/cloudhelp/2023/ESP/AutoCAD-DXF/files/GUID-0741E831-599E-4CBF-91E1-8ADBCFD6556D.htm). El visor no certifica contenido, escala ni aptitud para corte.
