# Trabajá con IA en Hilván

Elegí una tarea, copiá el bloque del archivo correspondiente en tu asistente de programación y completá los campos entre corchetes. Trabajá en un clon del repositorio público, con datos inventados. El asistente sólo necesita acceso a las fuentes relacionadas con la tarea.

| Quiero… | Prompt | Resultado esperado |
|---|---|---|
| Entender una función | [01 · Recorrer el código](01-mapa.md) | Recorrido desde la pantalla hasta la geometría, sin editar |
| Solucionar un error | [02 · Reproducir y corregir](02-error.md) | Caso mínimo, corrección y prueba de regresión |
| Cambiar un molde | [03 · Geometría y costuras](03-geometria.md) | Medidas comparadas en mm y comprobación de escala |
| Mejorar la mesa | [04 · Interfaz accesible](04-interfaz.md) | Comprobaciones de teclado, contraste y persistencia |
| Revisar un cambio | [05 · Revisar un aporte](05-revision.md) | Hallazgos y borrador del pull request |
| Agregar una base | [06 · Procedencia y catálogo](06-catalogo.md) | Ficha de licencia y plan de incorporación |

**Ejemplo para empezar.** Usá el primer prompt con «¿Cómo llega el botón +5 % a cambiar los dos recorridos de Boca de manga y puño?». Contrastá el resultado con el [inventario de costuras](../docs/costuras.md).

## De una idea a una mejora comprobable

Si querés que el asistente implemente un cambio, podés empezar con este pedido. Reemplazá lo que está entre corchetes.

```text
Al usar [pantalla] para [tarea], me pasa [dificultad]. Quiero [resultado observable].
Probalo con [prenda ficticia y valores]. Debe conservar [datos y comportamiento].
Leé AGENTS.md y revisá mis cambios locales. Encontrá la prueba más cercana y
mostrá el caso que falla antes de editar la función. Implementá un cambio acotado.
Ejecutá node fuente/test-rapido.cjs --auto con los archivos que editaste.
Repetí el caso y hacé las pruebas de integración que correspondan.
Mostrame cómo probarlo, qué archivos cambiaste, qué pasó y qué falta validar.
No publiques ni uses datos del taller.
```

Por ejemplo, pedí que al completar los márgenes de un buzo se conserve un borde de 0 mm, se copien 7,5 mm únicamente a los vacíos y se pueda deshacer sin tocar el molde. Ese caso se puede repetir en Edge con `node fuente/test-rapido.cjs --edge ficha-tecnica`.

| Momento | Desde la raíz del proyecto |
|---|---|
| Después de editar | `node fuente/test-rapido.cjs --auto` selecciona y corre las pruebas según los cambios locales. Agregá `--plan` para consultar la selección sin ejecutarla. |
| Mientras iterás sobre una función | `node fuente/test-rapido.cjs --caso referencia` ejecuta sólo la comprobación de camisa y buzo. |
| Antes y después de editar | `node fuente/test-rapido.cjs` comprueba las fuentes y el caso de camisa y buzo con cuello +7 % y puño +5 %. |
| Al tocar una pantalla | Buscá el nombre con `node fuente/test-rapido.cjs --ayuda`. Podés combinar pruebas, por ejemplo `node fuente/test-rapido.cjs --edge foto-molde medidas-pieza`. |
| Al revisar cambios de geometría o archivos | `node fuente/test.js --fuentes` recorre la mesa simulada completa sin generar el HTML. |
| Antes de darlo por terminado | Revisá `git diff --check`, `git status --short` y el contenido del cambio. Hacé la [compilación y la comprobación en navegador](../CONTRIBUTING.md#entorno-y-pruebas). |

Si algo falla, copiá el comando que figura junto a ▶ para repetir esa prueba por separado. Compartí el error y un ejemplo inventado. Separá lo observado en el navegador de lo que todavía tiene que evaluar el modelista.

## Elegir una prueba por tarea

El asistente puede pasar los archivos que acaba de modificar. Por ejemplo, `node fuente/test-rapido.cjs --auto fuente/ficha-ia.js fuente/ficha-tecnica.js` comprueba la privacidad, la escala y la ficha imprimible en Edge. Calcula la selección a partir de esas dos rutas aunque haya otros cambios en el proyecto. Consultá [cómo decide qué probar](../CONTRIBUTING.md#selección-automática).

Agregá uno o varios nombres después de `node fuente/test-rapido.cjs --caso`. Cada caso abre una mesa simulada nueva y muestra cuánto tardó. Si falla, la salida indica un comando para reproducirlo desde las fuentes. La lista completa se consulta con `--ayuda`.

| Si estás cambiando… | Casos para probar mientras editás |
|---|---|
| Ficha de una pieza y propuestas de IA | `ficha-ia` comprueba privacidad, rechazo al cambiar de pieza, vista previa y deshacer. |
| Importación y exportación DXF | `escala` comprueba una copia con foto sin escala, guías en mm y cm y rechazo de copias inválidas. |
| Interpretación de foto y elección de base | `foto`, `detalles`, `seleccion`, `silueta` |
| Práctica guiada y controles de la mesa | `mesa` |
| Ajustes y uniones | `referencia`, `cuello`, `ajustes`, `costuras`, `punos` |
| Recortes y recorridos | `campera`, `paneles`, `manga`, `tramos` |

Por ejemplo, al cambiar la ficha de IA, empezá con `node fuente/test-rapido.cjs --caso ficha-ia escala`. Para la ficha técnica que se imprime, usá `node fuente/test-rapido.cjs --edge ficha-tecnica`. Esta última abre Edge y comprueba los controles y el PDF.

Antes de aceptar una propuesta, leé el cambio y repetí las pruebas. No adjuntes archivos reales del taller ni credenciales. Las [consignas que usa la aplicación](../PROMPTS.md) se mantienen por separado.

[Volver al proyecto](../README.md) · [Guía para contribuir](../CONTRIBUTING.md)
