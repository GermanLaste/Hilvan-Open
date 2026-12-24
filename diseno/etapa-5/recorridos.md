# Etapa 5 · De la foto a la copia

La foto y la revisión tienen una vista principal cada una. Las demás tareas usan los paneles de la mesa y los cuadros de la ficha, exportación y ayuda. Se conserva la salida con Esc o Volver según el panel. En 1280 px se reduce el espacio entre bloques y el contenido largo se desplaza dentro de la tarea.

| Tarea | Al entrar | Mientras trabaja | Si falta algo o hay un error |
| --- | --- | --- | --- |
| Foto | Desde Inicio se elige o se pega una imagen. Con la foto visible se puede buscar una base, calcar o identificar con IA. | La referencia queda a la vista. Los pasos para el chat aparecen al elegir IA. | El aviso queda junto al paso que falló. Se puede cambiar la foto o volver a elegir un camino manual. |
| Calco y referencia | Marcas, contorno y superposición se hacen sobre la imagen. | El paso actual indica qué marcar y permite corregir el trazo. | Una foto sola no fija la escala. Se conserva la validación de las medidas y de las curvas. |
| Campera y SAM 2 | Otras herramientas agrupa el trazado manual y la detección disponible. | Se muestra el estado del análisis junto a la imagen. Se revisa el borde antes de usarlo. | Sin conexión local queda el camino manual y el intercambio por archivos. Una máscara inválida no reemplaza el borde. |
| IA y boceto | La consulta es opcional. Se distingue la foto, la ficha de una pieza y la vista de prenda. | Las acciones para enviar y volver son explícitas. Se conserva la alternativa manual. | Si falta una respuesta válida, se puede corregir antes de aplicar. La vista de prenda no autoriza el corte. |
| Revisión | Informe con filtros, criterios y ficha. La revisión de una unión conserva la vista contextual. | Se actualizan los resultados al confirmar los criterios. | Se explican la falta de escala o de bordes y los valores inválidos donde se corrigen. |
| Exportación | El aviso previo ofrece revisar lo pendiente o continuar con un borrador. Luego se ven pieza de control, medidas y formatos. | La descarga comunica el resultado en el mismo cuadro. | Sin escala se explica cómo medir y se conserva la salida SVG. Las unidades de cada DXF se indican en la acción. |
| Ayuda | Buscador, temas y pasos con ilustración. Las prácticas siguen accesibles. | La búsqueda local filtra la lista sin esperar una consulta. | Si no hay coincidencias se indica cómo volver a los temas. Cerrar devuelve a la tarea. |

Los cambios de presentación no alteran las reglas de moldería, los archivos ni el modelo de detección. Las operaciones locales inmediatas no necesitan pantallas de carga.

## Qué se verificó

- En Edge, con datos ficticios, se probó el ingreso desde Foto, el teclado, la elección manual, el calco, el cambio de imagen, la corrección de contorno y el regreso a la edición. Se conservaron la consulta opcional, el intercambio por archivos y la vista de predicciones de SewFormer.
- En Revisión se probaron los filtros, el acceso a los bordes, un criterio inválido, la tolerancia cero y el cambio de unidad desde la ficha. El informe muestra la unidad de la mesa. Los criterios se convierten solo al entrar y salir del formulario. Los campos técnicos que exigen milímetros, como los de cuello y tapacierre, conservan su indicación.
- En la campera de entrenamiento se verificaron 7 contornos y el aviso de 181 bordes pendientes. El delantero mide 30,20 × 72,40 cm o 302,00 × 724,00 mm. El nombre del archivo indica la unidad de cada DXF. El control de salida prueba las tres descargas en Edge a 1440 y 1280 px sin cambiar el proyecto.
- En Ayuda se verificó la búsqueda por tema, sin coincidencias y con texto ampliado. La guía conserva 12 temas y las prácticas de campera, camisa y pantalón.

## Cómo repetir las pruebas

Desde la raíz, con Edge y las dependencias de desarrollo del proyecto disponibles, ejecutá lo siguiente.

```powershell
node fuente/test-rapido.cjs --auto fuente/plantilla.html fuente/mesa.css fuente/ayuda.js fuente/revision.js fuente/interfaz.js fuente/ficha-tecnica.js fuente/ficha-ia.js fuente/sam2.js fuente/vision-local.js fuente/moldes.js fuente/test-informe-edge.cjs fuente/test-salida-edge.cjs
node fuente/test-escritorio-edge.cjs fuente/plantilla.html
node fuente/test-foto-molde-edge.cjs fuente/plantilla.html
node fuente/test-diseno-foto-edge.cjs fuente/plantilla.html
node fuente/test-sewformer-edge.cjs fuente/plantilla.html
node fuente/test-costuras-edge.cjs fuente/plantilla.html
./fuente/compilar.ps1
```

El conector y la extensión se probaron con respuestas simuladas. Las máscaras son sintéticas. Quedan fuera de esta comprobación la inferencia real con SAM 2, una consulta externa, la importación en Audaces y la validación física del molde en el taller.
