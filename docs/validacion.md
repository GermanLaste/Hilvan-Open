# De la foto al molde · Protocolo para 100 referencias

El ensayo con fotos autorizadas y revisión de un modelista sigue pendiente. La prueba automática usa anotaciones ficticias para comprobar las cuentas. La demo web genera una ilustración local con una lectura preparada. Ninguno de esos ejercicios mide aciertos sobre fotos reales.

## Preparar el lote

### Controles digitales previos

El banco de siluetas de `test-foto-molde-edge.cjs` genera diez contornos originales de ensayo con diez variantes cada uno. En 80 casos mide el área de intersección entre la propuesta y el relleno de referencia dividida por el área de su unión. Una abstención en estos casos computa cero. En los otros 20 se espera que no proponga una silueta por contraste insuficiente o por dos figuras de tamaño parecido. El tiempo incluye dibujo, alteraciones, detección y medición. Este banco no evalúa categorías, talles ni aciertos de IA y es independiente de las 100 fotografías autorizadas previstas.

En Edge, la prueba de foto a molde comprueba la comparación sobre una zona y sobre la imagen entera sin alterar el JSON. El mouse maneja marcas y la inserción de un punto. La prueba de precisión usa posiciones fraccionarias simuladas y compara 41 muestras de una curva. Se comprueba una referencia de 300 mm, un segundo control contradictorio y la detección de una variación simulada del 1 % en la escala del lector. Esos ensayos no miden la precisión de un operador.

La misma prueba construye 1500 fichas ADS ficticias, mide la primera búsqueda y promedia diez repeticiones. Tras modificar tres fichas, la búsqueda pasa de 750 a 747 resultados. Para repetir la comparación con la rama inicial, usar las mismas fichas en ambas versiones, alternar talles M y L, identificar la carpeta como Adultos y buscar «Adultos buzo puño talle M». La consulta común omite la manga, que no era un filtro de la versión inicial.

En un ensayo aparte se extrajeron con `git show` las funciones de filtrado de `foto-lote.js`, `geometria-lote.js` y `moldes.js` de cada revisión. Se alternaron cinco procesos de Node 20.19.6 por versión con `--expose-gc`. En el lote de la prueba, los índices pares llevan talle L y manga corta, los impares M y manga larga. Se midió `process.memoryUsage().heapUsed` después de crear las fichas y después de una búsqueda inicial y 31 repeticiones, con dos llamadas a `global.gc()` antes de cada lectura.

| Revisión | Resultados | Primera búsqueda | Búsqueda repetida | Aumento de memoria retenida |
| --- | ---: | ---: | ---: | ---: |
| 99d77af | 750 | 21,05 ms | 8,20 ms | 50,62 KiB |
| b77d2d0 | 750 | 27,07 ms | 1,94 ms | 1105,17 KiB |

Se informa la mediana de los cinco procesos. Para las repeticiones, cada proceso aporta su mediana. En este ensayo el índice agilizó las consultas siguientes a costa de una primera búsqueda más lenta y unos 1055 KiB adicionales. La diferencia incluye memoria de ejecución y del índice. Quedan fuera el pico de memoria, la interfaz de Edge y la lectura de archivos ADS.

La prueba de variantes compara en memoria 300 DXF de un paño asimétrico de cinco vértices. Por cada giro se prepara el original, su reflejo y una copia con 2,5 % más de ancho. Se alternan mm y cm, sentido del recorrido y punto inicial. Las dos pasadas deben reconocer los cien equivalentes y excluir los doscientos controles. La primera mide lectura y comparación. La segunda reutiliza los 300 recuentos. También se comprueban el límite de 2048 fichas y la invalidación al cambiar el texto. Las miniaturas, el acceso a disco y el tiempo que tarda una persona en elegir quedan fuera. La rama inicial carece de esta búsqueda.

Como segundo control, **Buscar variantes** compara un arco con 32 segmentos y otro con 16, girado y recorrido en sentido inverso. Debe aparecer una sugerencia de forma parecida y cero coincidencias estrictas. El mismo ensayo incluye un reflejo asimétrico y un desvío puntual de 4 mm. Ambos deben quedar fuera. No generalices el resultado a cualquier cambio local que pueda quedar entre dos muestras.

### Práctica sin archivos

Abrí **Probar el calco** con el teclado. Compará la propuesta con el ejemplo y revisá que el foco quede en **Usar como calco**. Tras aceptarla, cerrá y volvé a abrir **Marcar**. El dibujo y la referencia de práctica deben seguir presentes. Al abrir la copia, el ancho entre los extremos de las mangas es de aproximadamente 840 mm. La regla de 480 mm cubre sólo el ancho del cuerpo. Volvé al inicio y elegí otra imagen. La regla del ejemplo no debe pasar a la foto.

### Recortes y guías

1. Ejecutá `node fuente/test-recorte-color-edge.cjs Hilvan.html`. Se comprueban las dos aristas de cada separación y el traslado de pares. En el ejemplo de tres paños verificá dos pares de 200 mm y una unión curva de más de 200 mm, antes y después de reabrir. Si no hay espacio para guardar un par nuevo o se divide un lado activo, el proyecto debe quedar intacto. Los recorridos guardados divididos pasan a consulta. Comprobá el sentido, la vía y los totales de 400 y 200 mm tras el segundo recorte.
2. Ejecutá `node fuente/test-foto-molde-edge.cjs Hilvan.html`. En el calco de dos paños se guardan tres guías. Al desplazar los vértices sin mover las guías, sólo debe aparecer el aviso en el paño afectado. Al quitarlo deben desaparecer del DXF únicamente sus líneas. Comprobá la recuperación con Deshacer.
3. Si repetís los casos en una base del taller, verificá aparte las uniones automáticas de catálogo, la orientación del hilo, las marcas y la ubicación de las pinzas. La comparación de contornos por sí sola no comprueba esos datos.
4. Ejecutá `node fuente/test-tramos-edge.cjs Hilvan.html`. Abrí y cerrá los dibujos con el teclado. Seleccioná el inicio y el fin de un tramo inverso antes y después de insertar un punto. Comprobá que la selección siga el borde original y no cambie el JSON. Al deshacer, se debe quitar la inserción, sin un paso adicional por la navegación.

### Preparar las guías para Audaces

Con Edge y la copia compilada, indicá una carpeta nueva en una ubicación existente. Este ensayo usa la campera sintética y no lee archivos del taller.

~~~powershell
node fuente/test-archivos-edge.cjs Hilvan.html --guias "D:\Ensayo privado\Campera"
~~~

El ensayo comprueba guardado, cancelación, reapertura y 60 medidas en Hilván. Si pasa, genera dos DXF con las mismas diez piezas en mm y cm y una ficha de control en mm. Si ya existe la carpeta, elegí otro destino. Sin la opción de guías, la prueba no crea la carpeta.

En Audaces abrí cada archivo por separado y elegí la unidad que indica el nombre. Antes de girar o acomodar, cotejá el ancho, el alto y el perímetro de cada pieza con la ficha. Volvé a abrir la copia y registrá el resultado. Si cambia la escala o falta un trazo, detené el ensayo. El umbral digital de 0,01 mm comprueba la conversión de estas guías dentro de Hilván. La tolerancia de confección la establece el taller.

### Fotos y lecturas

Para el ensayo digital ejecutá `node fuente/test-foto-molde-edge.cjs fuente/plantilla.html`. El banco genera ilustraciones de remera, buzo, campera, camisa, pantalón, short, vestido y calza con franjas, sombra u oclusión. Verifica la categoría y los atributos de respuestas preparadas. En tomas puestas o parciales comprueba que se descarten proporciones y anchos, incluso cuando la respuesta aporta valores. Ningún caso autoriza aplicar una edición automáticamente. Los casos de prenda ambigua, superposición, calco, corrección, descarga y reapertura se prueban en el mismo archivo.

Al registrar la versión, distinguí respuestas antiguas y `HilvanVisual1`. Anotá por separado lo declarado en detalles, lo sugerido por la descripción y lo corregido por el modelista. Medí primera opción y tres primeras antes y después de corregir. Para una foto con varias prendas guardá en el registro privado cuál era el objetivo y si se aisló con un recorte. Una misma prenda con otro encuadre no cuenta como una muestra independiente.

1. Reuní 100 referencias distintas con autorización documentada para el uso previsto. Reservá los códigos F001 a F100 en un registro privado. Una distribución de ensayo posible es 20 buzos, 16 remeras, 16 camperas, 16 shorts, 16 joggers y 16 calzas. Empezá por un buzo con capucha y bolsillo canguro. Incluí fotos ambiguas, prendas con partes tapadas, vistas sin escala y prendas que no tengan una base adecuada. Evitá varias fotos del mismo modelo.
2. Guardá las imágenes y el registro de permisos fuera del repositorio. El consentimiento para trabajar en el taller no implica permiso para enviar imágenes a un servicio externo. Verificalo por separado antes de compartir cada referencia. El comparador sólo lee las anotaciones.
3. Fijá la versión de Hilván, el método de interpretación, la prioridad del taller y el inventario de bases, con un código distinto por original y talle. Conservá la misma configuración durante toda la tanda. Si querés comparar otras opciones, repetí el ensayo por separado.
4. En una carpeta privada vacía que ya exista, generá las dos listas desde la raíz del proyecto. El comando rechaza archivos existentes.

```powershell
node fuente/validar-fotos.cjs --plantillas "D:\Ensayo privado"
```

### Campera extendida · Ensayo del 23 de diciembre de 2026

Se abrió en Edge el frente público de la [Adicolor Classics SST IM4545](https://www.adidas.com.au/adicolor-classics-sst-track-jacket/IM4545.html), con la red bloqueada durante el análisis. El repositorio excluye la foto, los archivos del ensayo y los proyectos con la imagen. La [guía de uso](guia.md#comparar-bases-de-campera) explica el flujo actual con SAM 2.

Se buscaron seis detalles. El detector señaló cierre, cuello bajo, raglán, puño y banda de cintura. El bolsillo quedó para revisión. Tras marcar la abertura a mano, la tarjeta pasó de cinco coincidencias a seis. Reconoció además manga larga y tres franjas por manga. Se eligió la base genérica raglán de cuello bajo. La relación aparente de ancho y largo fue 0,47 frente a 0,82 en la base. Las mangas no permitieron obtener los tres anchos. La copia quedó sin ajuste automático. Se reabrió con la misma escala y dibujo vectorial, y la lectura del DXF devolvió ocho piezas cerradas.

Con la misma foto cuadrada reducida en un lienzo y reabierta como PNG se ensayaron 21 tamaños en píxeles. Hubo lectura en el primer intento a 384, 378, 372, 370, 368 y 366. Otra grilla recuperó 362, 358, 330, 328 y 324. No hubo lectura a 375, 364, 360, 352, 344, 340, 336, 320, 288 y 256. En los casos aceptados se reconocieron cuatro o cinco detalles. El muestreo puede variar entre navegadores. Es una única prenda, sin patrón original ni medidas de referencia. Estos resultados no permiten estimar la exactitud general, el talle ni el calce.

Para la regresión automatizada se utilizan ilustraciones propias en `fuente/test-foto-molde-edge.cjs` y `fuente/test-vision-local-edge.cjs`. La prueba de ajuste reversible en `fuente/test-recorte-color-edge.cjs` usa una lectura ficticia con anchos completos.

### Campera puesta y control extendido

En Edge sin red a 1366 y 390 px se compararon dos prendas. El acuerdo de área es la intersección de los interiores dividida por la unión en la grilla de la foto. Se trazó la referencia visual antes de probar el flujo. No hubo inferencia de SAM 2 ni de SewFormer.

- En el frente puesto de 510 × 500 se reprodujo el aviso sin zonas. Ahora se abre la selección manual. Un segundo trazado de 16 puntos del mismo anotador tuvo un acuerdo de 0,969 y 0,971 con su referencia. Se indicaron manga larga, cierre, puño y banda. Quedó toma puesta sin ajustes. La primera sugerencia fue Campera raglán con paneles, con 8 piezas, 7 controles y 11 relaciones. Esa sugerencia no confirma que existan raglán o paneles en la prenda.
- En el control extendido de 600 × 600, el detector local alcanzó 0,981 con la referencia manual. Se conservaron los cinco detalles automáticos, la abertura manual, las tres franjas y la abstención por falta de anchos. La base raglán de cuello bajo tuvo 8 piezas, 9 controles y 13 relaciones.

En ambas copias HilvanDXF1, reabrir conservó escala, JSON, dibujo SVG, recorridos y DXF. Al releer los ocho contornos cerrados exportados en mm y en cm, la diferencia de ancho, alto y perímetro fue inferior a 0,001 mm. La prueba mide consistencia digital. Quedan el contraste entre anotadores, la inferencia real y el calce sobre una muestra con medidas conocidas.

## Anotar por separado

El modelista completa `modelista.json` antes de ver las sugerencias. Registrá sólo lo visible. Una prenda sin identificar queda en `null`. Enumerá en `bases` todas las opciones aceptables por construcción, piezas, talle de referencia y viabilidad del ajuste. Si ninguna sirve usá `[]`. Usá `autorizada: true` únicamente después de comprobar el permiso.

```json
{"id":"F001","autorizada":true,"prenda":"Buzo","bases":["B07","T12"],"detalles":["Capucha","Bolsillo canguro","Manga larga","Raglán","Puño","Banda de cintura"]}
```

Otra persona completa `mesa.json` sin acceder al criterio del modelista. Iniciá el cronómetro al cargar la foto. Anotá la primera lectura y las tres primeras opciones, en orden y antes de corregir o elegir a mano. Usá `null` para una prenda sin identificar y listas vacías cuando falten propuestas o detalles. Después permití las correcciones y la elección manual. Detené el reloj al tener una copia con la referencia, la escala original y una pieza seleccionable en **Ajustar pieza**. Si el intento falla, anotá `editable: false` y `segundos: null`. Registrá la causa en la bitácora privada.

```json
{"id":"F001","prenda":"Buzo","bases":["B03","B07","T02"],"detalles":["Capucha","Bolsillo canguro","Manga larga","Puño"],"editable":true,"segundos":47.8}
```

Acordá antes las etiquetas exactas de prenda y detalle según las opciones de la mesa. Las etiquetas deben coincidir en tildes y mayúsculas. Usá un solo término por rasgo, por ejemplo «Bolsillo canguro» en lugar de contarlo además como «Bolsillo». Incluí corte, manga, cuello y recortes visibles. Si la espalda está oculta, dejala sin etiquetar. Una afirmación sobre una zona oculta cuenta como detalle sin respaldo. Mantené los nombres, las fotos y los archivos del taller fuera de estas listas.

## Revisar lo que falta sin compartir respuestas

Cada persona puede controlar su archivo en cualquier momento. Para la versión inicial usá el rol de mesa con el nombre de esa planilla.

~~~powershell
node fuente/validar-fotos.cjs --avance modelista modelista.json
node fuente/validar-fotos.cjs --avance mesa mesa.json
node fuente/validar-fotos.cjs --avance mesa inicial.json
~~~

El informe cuenta los códigos completos y enumera los pendientes y sus motivos. Si una fila tiene un código desconocido, indica su posición en la lista contando desde 1. No incluye las respuestas ni abre imágenes. La lista está completa cuando los 100 códigos aparecen una sola vez, pasan los controles y no sobran filas. Una autorización anotada debe estar respaldada en el registro privado. Este control no calcula aciertos ni sustituye la revisión de permisos.

## Calcular y leer los resultados

Para contrastar dos versiones, conservá también la planilla de la mesa inicial con los mismos códigos, protocolo y bases disponibles. Alterná el orden de las versiones para reducir el efecto de la práctica. El tercer argumento es opcional.

```powershell
node fuente/validar-fotos.cjs modelista.json mesa.json inicial.json
```

La sección `cambio` compara cada código contra su propio resultado anterior. Cuenta aciertos ganados o perdidos en la primera base y entre las tres primeras, y copias editables ganadas o perdidas. El cálculo de tiempo incluye solo los casos con copia editable en ambas versiones. Informa cuántos quedaron fuera. El ahorro suma segundos anteriores menos actuales y divide ese total por el tiempo inicial de los mismos casos. Un valor negativo indica que la versión actual tardó más. La mediana se calcula sobre diferencias individuales. Si ningún caso permite la comparación se informa `null`.

```powershell
node fuente/validar-fotos.cjs "D:\Ensayo privado\modelista.json" "D:\Ensayo privado\mesa.json"
node fuente/test-validar-fotos.cjs
```

La primera orden devuelve totales y resultados por categoría del modelista. La segunda verifica las métricas con 100 registros simulados. Cada proporción informa aciertos, denominador y porcentaje. Sin casos evaluables el porcentaje queda en `null`.

Con el archivo inicial, `cambio` también distingue aciertos de prenda, abstenciones en casos ambiguos y ausencia de propuestas si falta una base adecuada. Para los detalles cuenta por separado los visibles recuperados y perdidos, y los que no tienen respaldo agregados o retirados. Así se puede ver si se sustituyó un error por otro aunque el total no cambie. Las correcciones se comparan sólo si hay recuentos en ambas versiones. El ahorro es el total anterior menos el actual. Si falta toda comparación, vale `null`.

| Indicador | Cálculo |
| --- | --- |
| Prenda | Coincidencias sobre las prendas que el modelista identificó. Las ambiguas se informan aparte según si la mesa también se abstuvo. |
| Base entre tres | Casos con al menos una sugerencia adecuada sobre los que tienen una base aceptable. En los demás se cuenta cuántas veces quedó vacía la lista. |
| Primera base | Mismo denominador, contando solo la primera tarjeta. Una lista vacía con base aceptable es un fallo. |
| Correcciones manuales | En mesa.json anotá en `correcciones` cuántos cambios de identificación hizo el modelista. Cero es una observación válida. Si falta el campo o vale null se excluye del promedio. Se informan casos medidos y suma. |
| Detalles sin respaldo | Cantidad de detalles propuestos por la mesa que no figuran en las anotaciones. Revisar posibles omisiones de la referencia antes de atribuir errores. |
| Detalles visibles | Total de detalles coincidentes por foto dividido por el total marcado por el modelista. |
| Precisión de detalles | Mismas coincidencias divididas por el total indicado por la mesa. |
| Copia y tiempo | Copias editables sobre los 100 intentos. Mediana y percentil 90 en segundos sólo de los logrados. El percentil usa la posición superior entera. |

### Comprobar la compilación en paralelo

En un clon aislado ejecutá `./fuente/compilar.ps1 -Serie` y después `./fuente/compilar.ps1`. Guardá las rutas temporales que aparecen al inicio. Compará Hilvan.html, resultado.html, propias.html y dxf.html entre las dos carpetas. Usá la misma carga de máquina para comparar tiempos. Las cuatro variantes deben pasar antes de copiar el HTML local.

Para reproducir el control de errores, en un directorio temporal con espacios copiá sólo el bloque de `compilar.ps1` que comienza en `$mesas=[ordered]` y termina antes de `if(-not $Empaquetar)`. Usá esa carpeta como `$src` y `$t`, activá `$ErrorActionPreference='Stop'` y probá con `$Serie` verdadero y falso. Como `test.js` temporal usá

```js
console.log("Puños · "+require("path").basename(process.argv[2])+"="+(process.argv[3]||""))
```

Comprobá que cada línea empiece con `Puños · ` y que se lean en orden `Hilvan.html=`, `resultado.html=nube`, `propias.html=propias` y `dxf.html=dxfs`. Agregá al final del archivo temporal `if(process.argv[3]==="propias")process.exit(7)` y repetí. Ambos modos deben detenerse señalando propias.html. Conservá intacto el test.js del proyecto.

## Verificaciones independientes

Las pruebas locales se pueden repetir desde la raíz con Node, PowerShell 7, Edge y `playwright-core`. La compilación de Windows comprueba las cuatro variantes de mesa y el conector con respuestas simuladas. Las pruebas de Edge usan archivos de ensayo y la descarga de JSON.

```powershell
node fuente/test-rapido.cjs
./fuente/compilar.ps1
node fuente/test-foto-molde-edge.cjs Hilvan.html
node fuente/test-medidas-pieza-edge.cjs Hilvan.html
node fuente/test-avisos-trazo-edge.cjs Hilvan.html
node fuente/test-ficha-tecnica-edge.cjs Hilvan.html
node fuente/test-interfaz-edge.cjs Hilvan.html
node fuente/test-costuras-edge.cjs Hilvan.html
node web/preparar.cjs
node web/test-web.cjs dist
```

En Edge 159 con datos ficticios se comprobó el buzo canguro de entrenamiento con el bolsillo reducido de 400 a 380 mm y arrastrado sobre el delantero. Se compararon el estado y el boceto tras deshacer, rehacer, descargar el JSON y abrirlo de nuevo. La variante ambigua exigió una elección manual y el DXF sin unidad mantuvo la escala en cero. Las otras cinco familias se comprobaron con respuestas preparadas.

En las 123 bases incluidas y la remera ajustable calibrada, la mayor diferencia de perímetro al releer la guía en mm y cm fue inferior a 0,053 mm. Este valor corresponde a esas geometrías y no fija una tolerancia de confección.

Para comprobar la independencia de los ajustes, abrí **Camisa de vestir** y aplicá **Escote, pie y cuello** al +7 %. Registrá los largos de las dos uniones de cuello y aplicá **Boca de manga y puño** al +5 %. Compará los largos y verificá el historial y la reapertura. Repetí en **Buzo con capucha** con **Escote y capucha**. En el ensayo de referencia el segundo ajuste conservó los recorridos del primero en ambos moldes.

| Ensayo | Estado | Evidencia a conservar en privado |
| --- | --- | --- |
| Comparación con el modelista | Pendiente | Dos listas, configuración, discrepancias resueltas por caso y duración. |
| Importación en Audaces | Pendiente | Versión del programa, DXF de guía, unidad, cantidad de piezas, distancia de control y perímetros al reabrir. Detener el ensayo si cambia la escala o falta un trazo. |
| Muestras confeccionadas | Pendiente | Base revisada, talle, tejido y elasticidad, márgenes, piquetes, hilo, cantidades, uniones, observaciones de calce y devolución profesional. |

La coincidencia digital no autoriza corte. Dejá la progresión para cuando haya una tabla del taller y una base revisada.

Para comprobar la demo y las diferencias con el ZIP de la beta, seguí la [verificación de la web](../web/README.md#comprobación).
