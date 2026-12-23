# Inicio y biblioteca

Etapa 4 implementada. Las dos pantallas principales comparten el estilo de la cabecera de la mesa. Los estados secundarios ocupan el espacio del contenido que reemplazan.

## Inicio

| Acción | Resultado |
| --- | --- |
| Base | Abrir la Biblioteca en Incluidos. Desde ahí se puede cambiar de origen sin volver al inicio. |
| Foto | Elegir una foto o pegarla con Ctrl + V. Conservar el recorrido actual de lectura manual y las ayudas opcionales. |
| Archivo | Elegir un proyecto editable, un DXF o un ADS. Mantener el acceso al visor y a las opciones de Archivo. |
| Buscar un molde | Mostrar hasta tres coincidencias al escribir. Enter abre la búsqueda completa en Biblioteca. |
| Proyectos recientes | Mostrar solo los accesos de la pestaña, con la opción de limpiar la lista. Mantener el molde principal si se eligió uno. |
| Prácticas y ejemplos | Agrupar las prácticas guiadas, la remera ajustable, los ejemplos de foto y las bases sugeridas. El calco y la campera raglán mantienen sus atajos al pie. Ayuda y la búsqueda de herramientas siguen en la cabecera. |

## Biblioteca

| Origen o filtro | Acciones que se conservan |
| --- | --- |
| Incluidos | Buscar por prenda o pieza, elegir categoría, filtrar por unión, marcar favoritos, ver procedencia y licencia. En Deportiva se mantienen tipo y extras compatibles. |
| Guardados | Buscar originales del navegador, abrir una copia, ampliar, comparar, guardar un original sin foto ni retoques, elegir principal y limpiar repetidos. Conservar la protección del principal. |
| Carpeta ADS | Vincular, reemplazar o desvincular la carpeta local. Mantener navegación por páginas, subcarpetas, archivos por revisar, visor y edición experimental. |
| Bases de remera | Cargar un lote, volver a los ejemplos, fijar una base y guardar la remera actual con nombre y talle cuando corresponda. |
| Favoritos | Reutilizar las estrellas del catálogo. Mantener la búsqueda y distinguir una lista vacía de un filtro sin coincidencias. |

La búsqueda conjunta de originales y carpeta sigue disponible. El detalle y la comparación vuelven a la misma búsqueda, con su página y el foco en el molde de origen. Las copias y los originales conservan sus permisos y su escala.

## Estados dentro del mismo espacio

| Situación | Texto y salida |
| --- | --- |
| Sin recientes | «Acá vas a ver los proyectos que abras o guardes en esta pestaña.» |
| Sin guardados | «Todavía no guardaste originales en este navegador.» Abrir archivo o ir a la carpeta. |
| Sin carpeta | «Vinculá una carpeta para ver tus moldes ADS.» Mantener las opciones de Windows y el acceso manual. |
| Sin favoritos | «Marcá la estrella de un molde para encontrarlo acá.» Volver a Incluidos. |
| Sin resultados | «No encontramos moldes con esos filtros.» Limpiar filtros sin cambiar de origen. |
| Cargando | «Leyendo archivos…» Conservar la lista anterior hasta verificar el lote. |
| Falló la carga | Mostrar el problema junto a la acción que permite reintentar. Conservar el lote previo y la edición abierta. |
| Edición con cambios | Mantener la confirmación antes de reemplazar. Cancelar conserva la edición, la foto y los ajustes. |
| Archivo incompatible | Explicar qué se puede leer y ofrecer el visor cuando corresponda. Evitar deducir medidas o escalas. |

## Verificación reproducible

Comprobar 1440 y 1280 px, texto ampliado, foco, navegación por teclado y anchos móviles. Probar con un proyecto anterior y otro con ficha, con y sin carpeta, y con datos de prueba. Verificar el HTML autónomo y una copia limpia de los archivos de Git antes de publicar.
