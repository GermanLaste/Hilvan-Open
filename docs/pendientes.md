# Pendientes y próximas mejoras

**Hilván 0.24** · 23/12/2026 · [Guía](guia.md) · [Cobertura de costuras](costuras.md) · [Proyecto](../README.md)

## Cambios y comprobaciones digitales

Ya se probaron digitalmente la detección de siluetas aisladas, el calco de práctica, las líneas interiores, los encuadres y el traslado de pares completos y divididos tras dos recortes sucesivos. En **Recorridos entre paños** se pueden comprobar los tramos dibujados en orden. La revisión comprueba guías de un solo paño después de editarlo. Mis moldes reconoce giros y puntos intermedios en rectas.

Se revisan los recorridos declarados del catálogo después de recortes sucesivos por color, incluso al mover un paño completo antes de subdividirlo. Se comprobaron hasta cinco paños de una pieza con el archivo reabierto. Si se pierde un paño, falta el origen en un archivo antiguo o no coincide el contorno, queda pendiente la revisión manual. Tampoco se atribuyen guías sin propietario único.

La biblioteca distingue coincidencias estrictas de posibles variantes con otra cantidad de vértices y reutiliza los recuentos al repetir la consulta con la misma referencia. Queda contrastar las curvas del taller. Para evaluar la detección y la comparación con fotos reales hace falta un lote autorizado y anotado, con perspectiva, pliegues, fondos irregulares y varias prendas.

El [registro de evolución](plan-evolucion-hilvan.md#registro-de-trabajo) distingue las funciones incorporadas en la rama local y los ensayos que siguen abiertos. Priorizar fotos autorizadas con más de una prenda, mangas parcialmente tapadas, pinzas y líneas de contraste sin costura. Comparar una segunda distancia real en calcos y revisar las uniones con un modelista.

| Tarea | Resultado en Edge con datos ficticios | Prueba reproducible |
|---|---|---|
| Forma por prenda | La lectura separa observaciones, dudas y propuestas para bases compatibles. Falta cotejar respuestas de ChatGPT con fotos anotadas de forma independiente. | [Controles por base](../fuente/test.js) y [lectura de pantalón en Edge](../fuente/test-foto-molde-edge.cjs) |
| Paneles desde Revisar molde | Detección local de una diagonal y un cambio de textura. Lecturas de chat simuladas con y sin catálogo. División de una pieza en cada una de las 123 bases. Ensayos con franjas, laterales, manga y hombro, vista móvil, deshacer, reapertura y DXF de una capa. Falta contrastar los límites propuestos con costuras identificadas a mano, en especial en estampas y paneles asimétricos. | [Recortes desde la foto](../fuente/test-recorte-color-edge.cjs) |
| Foto a copia deportiva | Lectura simulada, correcciones, hasta tres alternativas, prioridad de taller, buzo con bolsillo de 38 cm, historial, descarga, reapertura y DXF sin escala. Se incluyen remera, campera, short, jogger y calza. | [Foto a molde](../fuente/test-foto-molde-edge.cjs) |
| Ficha técnica y guía DXF | Foco en el próximo dato pendiente, relleno y deshacer de márgenes por pieza conservando el cero, anchos de 320 y 360 px con texto grande, PDF y contornos en mm y cm. Falta comprobar los anuncios con lector de pantalla y contrastar la ficha con el taller. | [Ficha técnica](../fuente/test-ficha-tecnica-edge.cjs) |
| Revisar la forma al mover puntos | Escote en V, desvío lateral, zigzag, curvas y cruces, inserciones y traslados, historial y pantalla angosta. Pendiente contrastar el umbral visual con los criterios de un modelista. | [Avisos de trazado](../fuente/test-avisos-trazo-edge.cjs) |
| Cambiar medidas y arrastrar bolsillos | Tamaños finales, duplicados con curvas, arrastre y cancelación, boceto en vivo, lectura simulada con y sin ajustes, historial y reapertura. Pendiente validar la interpretación con fotos y respuestas reales del taller. | [Ajustar pieza](../fuente/test-medidas-pieza-edge.cjs) |
| Organizar piezas y elegir detalles | Se comprobaron 32 contornos, la marca en el boceto, historial, lectura de la copia y DXF. Pendiente probar tamaños y uniones con un modelista. | [Piezas](../fuente/test-piezas-edge.cjs) |
| Seguir la edición en el boceto frontal | Vista lateral, color, PNG, mangas, puños, bolsillos, recortes dobles, historial y reapertura. Pendiente contrastar la ubicación y la caída con prendas confeccionadas. | [Mesa](../fuente/test-boceto-edge.cjs) · [Bolsillos](../fuente/test-boceto-bolsillos-edge.cjs) · [Mangas](../fuente/test-boceto-mangas-edge.cjs) · [Recortes](../fuente/test-boceto-recortes-edge.cjs) |
| Delantero y manga en una copia | Ocho combinaciones de orden, lateral y continuación por el panel. Cuatro pares con marcas y sentido, dos curvas, historial y descarga con reapertura idéntica. | [Recorte doble](../fuente/test-doble-edge.cjs) |
| Ajustar antes de dividir | 88 pruebas con las once opciones a ±5 %, dos laterales y dos órdenes. Se probó también una marca insertada en la manga y cuatro archivos incompatibles. | [Ajustes previos](../fuente/test-doble-ajustes-edge.cjs) |
| Medir un recorrido dividido | Totales A/B, tramos, sentido, inserción y reapertura después de ambos recortes. Solo se muestran las correspondencias completas. | [Recorridos entre paños](../fuente/test-tramos-edge.cjs) |
| Recortar con teclado | Enter calcula, el foco pasa al error de altura, Escape vuelve al control y el foco regresa al dibujo tras aplicar. Falta verificar la lectura en voz alta. | [Teclado](../fuente/test-foco-edge.cjs) |
| Trasladar pares al separar la manga | En ambos laterales se conservaron tres de cuatro pares. Se avisó por nombre cuál cruzaba la división. Deshacer tras reabrir recuperó los cuatro y la comparación activa. | [Pares de manga](../fuente/test-pares-manga-edge.cjs) |
| Conservar puntos insertados y ajustes | 88 casos. Se verificaron la marca en el paño separado, la marca de espalda, el sentido, los tramos y la recuperación. Diferencia máxima entre uniones inferior a 0,000138 mm. | [Marcas de manga](../fuente/test-marcas-manga-edge.cjs) |
| Recortar después de cualquiera de las 11 uniones | 22 cambios de ±5 % a 45/57. Diez piezas, doce pares, deshacer, rehacer y reapertura idéntica en cada caso. | [Combinaciones](../fuente/test-combinaciones-edge.cjs) |
| Probar otros porcentajes y alturas | 1540 propuestas en memoria. Once uniones, veinte porcentajes enteros distintos de cero entre −10 y +10 y siete configuraciones de altura y continuación. Diferencia máxima de 0,000243 mm entre recorridos. | [Alturas](../fuente/test-alturas-edge.cjs) |
| Trasladar pares nombrados | Copias de 9 y 10 piezas. Con cinco pares, cuatro pasaron al dividir el delantero y tres al dividir también el panel. Se informaron por nombre los omitidos. | [Traslado](../fuente/test-traslado-edge.cjs) |
| Recortar después de cambiar el puño | Se conserva el ajuste del tutorial. Con 45 % y 57 % se abren diez piezas. Deshacer recupera ocho. La descarga se vuelve a abrir con el mismo estado y 12 pares reconocidos. | [Delantero](../fuente/test-delantero-edge.cjs) |
| Elegir la práctica y usar el teclado | Campera, camisa y pantalón. Desde el selector hasta guardar, reapertura y comparación de JSON y SVG. | [Interfaz](../fuente/test-interfaz-edge.cjs) |
| Consultar uniones antes de abrir | Búsquedas por puño, diseño y pie de cuello. Los pares manuales se indican por separado. | [Catálogo](../fuente/test-catalogo-edge.cjs) |
| Conservar pares nombrados | Hasta 40 pares. Se probaron dos, cambios de extremos, inserción, historial y compatibilidad anterior. | [Pares](../fuente/test-pares-edge.cjs) |
| Marcar accesorios | Se dibuja el contorno completo. Se comprobó la separación mínima opcional en mm, escala ausente, giro, contacto, borde cóncavo, cruce, historial y reapertura. | [Accesorios](../fuente/test-catalogo-edge.cjs) |
| Probar guardado y escala | Selector simulado con escritura real en almacenamiento privado de Edge. Cancelación y recuperación en otra pestaña. DXF en cm y mm con dos perímetros de 990,526 y 1065,195 mm. | [Archivos](../fuente/test-archivos-edge.cjs) |
| Guardar con el selector nativo de Windows | Edge 159, con cuadros reales operados por automatización. Se guardó una campera con foto ficticia y se canceló el segundo intento con cambios pendientes. Al cerrar Edge y reabrir en un proceso nuevo coincidieron el JSON, la geometría, el SVG, la escala y la imagen. Se probaron ambas entradas. | [Repetir en Windows](guia.md#comprobar-el-guardado-en-windows) |

Para repetir cada prueba, usá el entorno de [comprobación técnica](guia.md#comprobación-técnica-de-las-costuras) y reemplazá el nombre del script por el de la tabla. Indicá el HTML autónomo como primer argumento.

## Próxima prueba

Aplicar el [protocolo de 100 referencias](validacion.md) cuando estén disponibles fotos autorizadas, bases identificadas y criterio independiente de un modelista. La demo y las anotaciones ficticias comprueban el recorrido y las cuentas. La beta pública es anterior a la demo. Antes de anunciar otra descarga, [verificar el ZIP](../web/README.md#comprobación). La progresión de talles requiere una tabla del taller y una base revisada.

En Windows, repetir el [guardado de la campera](guia.md#comprobar-el-guardado-en-windows) con lector de pantalla. Verificar qué anuncia al guardar, cancelar y reabrir, y dónde queda el foco al volver del selector. Las pruebas en teléfonos físicos quedan postergadas.

## Verificaciones externas pendientes

- **Audaces.** Importar las [dos guías de la campera](validacion.md#preparar-las-guías-para-audaces), comprobar ancho, alto y perímetro de las diez piezas y registrar la versión al reabrir. Ante una diferencia de escala, detener el ensayo y conservar el original.
- **Conector.** Usar una imagen sintética autorizada con el servicio real. Confirmar envío, respuesta válida y recuperación ante un error. La compilación emplea respuestas simuladas.
- **Saco sastrero.** El [plano AS 1 de Atacac](https://atacac.com/book/download/AS-1-Tailored-jacket.pdf) identifica delantero, costadillo, espalda, bajomanga y manga superior como piezas 1 a 5. Los [contornos locales](../fuente/sharewear.js) omiten las marcas internas. Como referencia para investigar, el borde 20 → 60 del costadillo y el 100 → 66 de la espalda miden aproximadamente 582 y 580 mm en los vértices originales, numerados desde cero. La cercanía de largos es insuficiente para automatizarlos. Cotejar piquetes, líneas de unión, márgenes y sentido en el plano antes de ampliar los dos pares del cuello.

## Próximas mejoras

1. Admitir más tipos de retoques entre el primer recorte y el segundo. Hoy se conservan los movimientos de piezas completas y los pares compatibles. Si se modificó un vértice, se detiene la segunda división.
2. El informe permite medir los tramos y enfocar cualquiera de sus extremos para retocar cada paño. Redefinir el par entero todavía requiere volver a la copia de origen.
3. Incorporar líneas de costura y márgenes cuando haya referencias verificadas. La distancia mínima al borde es un control visual elegido por quien edita.

Solo el modelista valida costuras, muestra y calce. No usar para corte.
