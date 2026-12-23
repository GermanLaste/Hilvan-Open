# Arquitectura de Hilván

La referencia de esta auditoría es `99d77af`. La mesa trabaja sobre una copia. El JSON permite continuar la edición y el DXF transporta trazos para revisar. Un largo coincidente no valida la confección.

## De la fuente a la mesa

En [silueta.js](../fuente/silueta.js), `isolatedOutline` opera sobre una copia de hasta 384 px por lado. Estima el fondo en el perímetro, separa componentes conectados y descarta una segunda figura de tamaño comparable. Simplifica el borde exterior y controla cruces y área. `interiorFeatures` agrupa cambios de color por dirección y desplazamiento. Son hipótesis visuales. La conversión a marcas requiere aceptación y permanece fuera de las consultas externas.

Al separar paños se comparten los dos controles del arco con sentido inverso. La identidad de cada recorte y su orden de creación permanecen en el historial de marcas hasta la conversión. Se reconstruyen `walkBook` y el par activo con los nombres definitivos del DXF. Las guías manuales opcionales se guardan como trazos abiertos en el grupo de su pieza. El lector intercala esos trazos con los contornos, por lo que la correspondencia de curvas y pares se calcula exclusivamente sobre las piezas cerradas.

La comparación de variantes de biblioteca normaliza anclas y controles con la escala declarada. Omite vértices estrictamente interiores de tramos rectos colineales y proyecta sobre la cuerda más larga en ambos sentidos. Conserva el signo transversal para distinguir reflejos. Con más de ocho empates usa la orientación del archivo para acotar el trabajo. La búsqueda avanza por tandas sobre la lista filtrada. Al cancelar o cerrar se liberan el índice de coincidencias y la referencia fijada. El criterio de limpieza por contenido idéntico se mantiene separado.

Los contornos que quedan sin emparejar se pueden comparar por muestreo de arco si tienen distinta cantidad de vértices. Se orientan por el área con signo, la esquina más pronunciada y la muestra más lejana a esa esquina. Se admiten hasta seis esquinas empatadas. Se descartan perfiles sin escala declarada, con bordes nulos o perímetro menor a 20 mm. El criterio de 64 muestras y perímetro a 0,5 mm sólo propone una revisión. Las coincidencias estrictas se cuentan primero.

La marca de escala del calco y la segunda distancia opcional tienen valores asociados a cada trazo en memoria. Reemplazar o mover el trazo exige volver a ingresar el valor. Al deshacer se recupera el dato asociado. La pieza superpuesta se dibuja desde la selección actual de la mesa con un factor visual uniforme. Este factor nunca interviene en la escala ni en el DXF.

La subdivisión del calco utiliza `split` del motor y conserva por separado la tangente entrante y la saliente. Antes de abrir, `verifyTrace` reproduce las operaciones sobre los puntos leídos del DXF y compara todas las piezas desde un origen común en mm. Una diferencia de geometría o escala bloquea el reemplazo.

En Mis moldes, `folderIndex` almacena en memoria el texto normalizado, talles y grupo de cada ficha ADS. La búsqueda comprueba nombre, ruta, familia, origen de la clasificación, grupo, manga, talles y etiquetas antes de reutilizar la entrada. La apertura sigue usando el original. La lista de guardados mantiene el filtro por nombre para no cambiar el alcance de la limpieza.

La función `parseResponse` comprueba que la cantidad de claves del JSON recibido coincida con las propiedades leídas en todos los objetos. Los lectores de cada contrato siguen controlando los tipos, campos y límites antes de proponer una edición.

La referencia se procesa en tres niveles. `referencia.js` conserva una capa temporal en coordenadas de imagen y comparte el zoom de `interfaz.js`. El recorte es una imagen nueva para el mismo flujo de análisis. Al convertir un calco, el DXF contiene las anclas y las operaciones de HilvanDXF1 reconstruyen los tiradores. Guardar el JSON preserva las curvas editables.

La consigna visual de `prendas.js` usa HilvanVisual1. El lector valida forma, zona, proporciones y listas antes de construir la consulta. `lectura-visual.js` separa las correcciones por categoría dentro de una respuesta. El comparador utiliza sólo rasgos que pueden contrastarse con los perfiles locales. `revision.js` permite revisar hipótesis sin persistirlas. Las imágenes, los nombres de la biblioteca y las decisiones de revisión no se agregan a la consigna.

[plantilla.html](../fuente/plantilla.html) ordena los scripts locales que también consume la compilación. Comparten el ámbito de la página. [interfaz.js](../fuente/interfaz.js) dirige la apertura y [mesa.js](../fuente/mesa.js) mantiene selección, cámara, operaciones e historial. Una función de cálculo que lee la selección global puede dar otro resultado si cambia la mesa durante una propuesta. Para las operaciones nuevas conviene pasar datos explícitos y comprobar que la edición sigue vigente al confirmar.

1. [cad.js](../fuente/cad.js) lee el DXF de texto. En [moldes.js](../fuente/moldes.js), `preparePattern` conserva la fuente, agrupa trazos y mantiene la capa. Requiere al menos un contorno cerrado. El editor admite hasta 500 trazos, 30.000 puntos en total y 10.000 por trazo. Una vista previa legible puede superar esos límites.
2. La normalización DXF aplica `f = 820 / max(ancho, alto)` y transforma cada punto a `[(x − izquierda) × f, (arriba − y) × f]`. La Y crece hacia abajo. La escala inicial en mm por unidad de dibujo es la conversión declarada dividida por `f`, o cero sin unidad reconocida. El zoom y la posición de la cámara quedan fuera de esta conversión. Dos fuentes con máximos distintos requieren factores propios.
3. [ads.js](../fuente/ads.js) separa miniatura y recuperación experimental de contornos CADZ 7.4, 7.6 y 7.8. Al restaurar una fuente HilvanADS1 comprueba versión, límites, coordenadas y parejas de tiradores. Normaliza sobre la caja que incluye los controles. El resultado puede omitir piquetes, líneas internas y progresión. Comparar siempre con el original.
4. En ADS una coincidencia con el perfil local permite mostrar estimaciones. La calibración individual tiene prioridad. Para compartirla, `canShareScale` requiere procedencia registrada y copia sin retoques. Se comparte la conversión de la unidad original con alcance de versión o lote. El valor compartido queda fuera del proyecto y no sustituye a `mm`. Una estimación sola no habilita el DXF ni tolerancias físicas.
5. El perfil de la base determina los ajustes admitidos. Se calculan antes de aplicar `ops` sobre cada pieza. En [motor.js](../fuente/motor.js), cada nodo guarda ancla `p` y, si corresponde, controles de entrada `l` y salida `r`. `operate` traslada, subdivide o convierte un segmento. `checkedOps` reproduce las operaciones en una copia y limita cantidad, coordenadas e índices. Un archivo sintácticamente válido aún puede contener una pieza cruzada.

## Relaciones y cambios de topología

[uniones.js](../fuente/uniones.js) valida pieza, extremos, marca intermedia y sentido con el número de nodos posterior a las inserciones. `walks` contiene la selección A/B, `walkBook` los pares completos y `multiWalks` las cadenas entre paños verificadas por [tramos.js](../fuente/tramos.js). Revisar molde informa A − B, mientras que Uniones muestra B − A. Con marcas intermedias conviene comparar cada tramo, incluso si la suma coincide.

[costuras.js](../fuente/costuras.js) y [costuras-catalogo.js](../fuente/costuras-catalogo.js) distinguen referencias reconocidas y sugerencias. El [inventario](costuras.md) suma 864 relaciones en 123 bases, incluyendo lados y proporciones de diseño. Es el recuento de la tabla. El dato 778 en 113 corresponde al hito D101. El saco sastrero sigue con dos relaciones de cuello. Sin extremos de referencia, la similitud de largos es insuficiente para asociar sisa y copa.

En [ajuste-costuras.js](../fuente/ajuste-costuras.js), `seamFit.propose` resuelve sobre copias y verifica relaciones. Una inserción sobre una recta puede reconstruirse por su fracción sobre la arista madre o por distancia al extremo elegido. Al comprobar las proporciones después del traslado se usa un umbral numérico de 0,001 mm. Conservar el embebido y la proporción previstos requiere revisar la base y el tejido.

El recorte especial de [campera.js](../fuente/campera.js) y [recorte-manga.js](../fuente/recorte-manga.js) reconstruye ambos pasos y controla las marcas. La separación por color guarda los nuevos lados opuestos en Mis pares y traslada A/B y pares guardados completos. Si un lado guardado atraviesa el recorte, HilvanDXF9 conserva el informe de sólo lectura en `pieceSet.multiWalks`. Sus extremos se comprueban contra las piezas activas del conjunto reconstruido. Los recorridos activos que se cortarían bloquean la operación.

Para revisar las uniones de catálogo se reproduce cada recorte por color registrado y se cotejan todas las anclas de los paños antes de sus ediciones. Cada arista original requiere una cadena completa de tramos sin huecos ni solapes. La medición usa los índices de borde de la edición actual y respeta la diferencia original. Si la reconstrucción falla, la relación queda pendiente.

Al subdividir un paño reconocido, el primer paño nuevo lleva la secuencia en `photoPanel.steps`. `root` identifica el primer paño del recorte inicial. Cada paso consume una sola pieza anterior y asigna identificadores crecientes. El lector limita la cantidad de pasos y valida las claves y colores. El boceto reproduce los recortes sin usar traslados de pantalla. Sólo se muestran los colores y recorridos reconstruidos si las etiquetas, cantidad de puntos y posiciones relativas coinciden con todos los paños finales. Un recorte simple conserva el formato anterior.

El informe de tramos conserva el orden de los pares al separar otra vez una pieza. Resuelve los extremos por identidad de borde al abrir la revisión y descarta los accesos si cambia la edición. Al desplegar un par se dibujan sólo sus tramos. Los botones Inicio y Fin abren Puntos mediante `followReview`. Se puede editar la geometría de cada paño sin redefinir el par original.

Al quitar el último contorno de una inserción, la mesa oculta también sus líneas abiertas. El lector deriva esta visibilidad a partir de los contornos quitados. La conversión del calco y la revisión posterior comparten la comprobación de interior y contacto con curvas. Se comprueba cada tramo de las polilíneas abiertas con capa reconocida, escala y propietario único, sin unir los extremos. Las demás quedan pendientes.

## Reapertura y recuperación

`saveState` delega a `patternState` para los moldes importados. `openPattern` prepara la siguiente copia y valida ajustes, recorridos, operaciones, escala, capa y ubicaciones antes de reemplazar la mesa. Evitar migraciones que escriban sobre el archivo recibido.

| Familia | Invariante al reabrir |
| --- | --- |
| Hilvan1 a Hilvan4 y HilvanBase1 | `readState` conserva el cálculo de las remeras anteriores. Hilvan1 carece de operaciones y escala. Hilvan4 incluye una base nativa. |
| HilvanDXF1 y 2 | Fuente, capa, operaciones y escala. La segunda conserva adaptación y lectura de foto. |
| HilvanDXF3 y 4 | `checkedTuning` restringe claves y precisión. La cuarta vincula los ajustes de prenda a su base. Conservar la semántica anterior cuando falte `armholeFit`. |
| HilvanDXF5, 6 y 7 | Manga curva, doble división y doble con inserciones respectivamente. Validar cada escala contra su propia fuente. Restaurar el estado previo desde el origen. Las fotos de estas copias son de sesión. |
| HilvanDXF8 y 9 | El 8 añade bolsillos. El 9 guarda `pieceSet` y puede contener bolsillos. Reconstruir las piezas antes de validar las operaciones sobre las activas. Recuperar `baseFormat` para los controles de origen. |
| HilvanADS1 | Guardar contornos recuperados, edición y procedencia de la calibración individual. Mantener separada la referencia del lote. |

`remember` conserva hasta 60 estados anteriores en memoria y vacía Rehacer tras un cambio. `revert` distingue instantáneas y transiciones de manga. El JSON normal conserva operaciones y estado editable, sin serializar las dos pilas completas. Puede contener una foto y el DXF original. Mantenerlo fuera de consultas y registros públicos.

## Salida, precisión y límites

`exportGuide` selecciona el generador según el origen. Las remeras sintéticas tienen su propia distribución por capas. `drawDxf` agrupa en bloques y refleja la Y. `checkGuide` relee el texto, compara unidades, grupos, capas, cierres y coordenadas y devuelve la mayor diferencia de perímetro. La ficha de taller contiene anotaciones temporales. La exportación de contornos no sustituye esa ficha ni conserva el historial.

- `poly` usa por defecto 32 intervalos por curva, `lengthOf` usa 64 y `nearest` usa 90. Una curva pronunciada puede producir diferencias entre selección, medición y polilínea. Comparar un futuro muestreo adaptativo contra perfiles anteriores, con error medido en mm sólo cuando haya escala.
- [revision.js](../fuente/revision.js) incluye detección de posibles contactos por subdivisión acotada. El agotamiento del presupuesto se considera incertidumbre. Mantener la advertencia y probar casos casi tangentes.
- La etapa 5 retiró el alias `checkAdsGuide`. Campera y las pruebas de unidad, escala y trazos ahora llaman directamente a `checkGuide`. Se conservan ambos generadores DXF.
- `reviewGeometry` comparte la detección de cruces entre el informe y Calcar prenda. `edgeIntervals` reconstruye intervalos de parámetro sobre cada arista de la pieza de origen por orden de inserción. El parámetro de una Bézier no es una distancia. La revisión también compara el sentido mediante el signo del área orientada.

## Evolución y pruebas de regresión

Primero derivar una vista de lectura por fuente, grupo, capa, pieza, arista original e intervalo. Al insertar un nodo, `split` conserva la misma `edge` en dos segmentos. Por eso el índice visible y la arista por sí solos no identifican un tramo. Registrar sentido y procedencia de cada subdivisión. Ante reemplazo o ambigüedad indicar una relación pendiente. Validar la vista contra los recorridos actuales antes de cambiar el formato guardado.

Para cada migración, comparar geometría, escala, operaciones, dibujo vectorial, marcas, pares y largos al guardar y reabrir. Probar rechazo de archivos inválidos conservando la mesa anterior. Usar datos ficticios y repetir la comprobación de camisa y buzo descrita en [validación](validacion.md). Las regresiones de Edge incluyen `test-archivos-edge.cjs`, `test-piezas-edge.cjs`, `test-costuras-edge.cjs`, `test-doble-edge.cjs`, `test-marcas-doble-edge.cjs`, `test-tramos-edge.cjs` y `test-ficha-tecnica-edge.cjs` en `fuente/`. La importación en Audaces y la confección de muestras siguen pendientes.
