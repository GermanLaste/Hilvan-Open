<p align="center"><strong>Español</strong> · <a href="README.en.md" lang="en">English</a></p>

<h1 align="center">
  <img src="docs/hilvan.svg" width="100%" alt="Hilván · Moldería digital de código abierto">
</h1>

<p align="center">
  <strong>De una foto de referencia a un molde editable en el navegador.</strong><br>
  Elegí entre 124 bases o abrí tu DXF. Ajustá las piezas y compará costuras sin crear una cuenta.
</p>

<p align="center">
  <a href="https://hilvan-open.vercel.app/app/"><img src="docs/probar.svg" alt="Probar Hilván online" width="238"></a>
  <a href="https://github.com/GermanLaste/Hilvan-Open/archive/refs/tags/v0.24.0-beta.1.zip"><img src="docs/descargar.svg" alt="Descargar Hilván v0.24.0-beta.1 en ZIP" width="238"></a>
</p>

<p align="center">
  <a href="https://hilvan-open.vercel.app/">Sitio web</a> ·
  <a href="https://github.com/GermanLaste/Hilvan-Open/releases/tag/v0.24.0-beta.1">v0.24.0-beta.1</a> ·
  <a href="docs/recorrido.html">Guía visual en 22 pasos</a> ·
  <a href="docs/guia.md">Guía de uso</a> ·
  <a href="docs/tutoriales.md">Tutoriales</a>
</p>

[De una foto a los paños](#de-una-foto-a-los-paños) · [Primer ajuste guiado](#probá-tu-primer-ajuste) · [Formatos](#qué-archivo-usar) · [Privacidad](#privacidad-e-ia-opcional)

## De una foto a los paños

En la rama de desarrollo, elegí **Probar el calco** en la pantalla inicial. Compará la silueta de la remera con el dibujo de práctica, elegí **Usar como calco** y después **Abrir calco editable**. Si ocultás las herramientas, volvé a **Marcar** para retomar la propuesta. Si la descartaste, elegí **Detectar contorno**. La regla de 480 mm corresponde únicamente al ejemplo.

Para probar con una foto propia, pegala con **Ctrl + V** desde el inicio y elegí **Identificar con IA**. Seguí los pasos de ChatGPT y elegí una tarjeta para abrir el molde editable.

Para copiar un borde a mano, elegí **Otras herramientas → Dibujar una pieza sobre la foto**. Tocá el borde en orden y volvé al primer punto para cerrar. En **Marcar** podés corregir puntos, recortar la referencia y revisar contrastes. Podés [abrir el calco como pieza editable](docs/guia.md#calcar-prenda) sin escala. Para exportarlo necesitás una distancia real conocida en el mismo plano.

Con una [campera puesta](docs/guia.md#comparar-bases-de-campera), delimitá el contorno visible y confirmá los detalles para comparar bases sin cambiar sus proporciones. En Windows, el [complemento opcional de SAM 2.1](docs/sam2.md) permite pegar con **Ctrl+V** y analizar la foto sin guardar archivos intermedios. También podés [revisar paneles de SewFormer](docs/sewformer.md). Los modelos y sus pesos se obtienen por separado y son opcionales.

¿La franja del buzo es una estampa o está hecha con otra tela? Hilván busca cambios de color y textura y líneas continuas en la tela. Si hay una costura, podés dividir el delantero en tres piezas editables y comprobar cuánto mide cada unión.

1. **Abrí la versión del repositorio.** En GitHub elegí **Code → Download ZIP**, extraé la carpeta completa y abrí `Abrir Hilván.html`. La beta publicada puede tener menos herramientas.
2. **Cargá la referencia.** En **Inicio → Empezar con una foto**, elegí una vista frontal. Tocá **Elegir un molde** y abrí una base parecida, por ejemplo **Buzo de entrenamiento**.
3. **Probá la división.** En **Revisar molde → Paneles de la foto**, tocá **Probar recorte** junto a una propuesta. Elegí la pieza y ajustá la posición, la inclinación o la curva.
4. **Compará los paños.** Activá **Ver paños separados** y revisá las uniones sin márgenes. Al confirmar **Aplicar recorte**, la copia incorpora los nuevos contornos. Guardá el proyecto en JSON para seguir editándolo.

![Ejemplo de Hilván con un buzo ilustrado y el delantero separado en parte superior, franja amarilla y parte inferior. Se muestran las dos longitudes de unión.](docs/recorte-color.png)

Las señales de la foto se analizan en tu equipo. Si usás **Identificar con IA**, la [lectura de ChatGPT](PROMPTS.md#paneles-para-revisar) también puede proponer uniones curvas o diagonales. La foto orienta la posición. Los largos salen del molde calibrado. Si la franja está estampada, cancelá la propuesta y conservá el color en **Ver prenda**. [Qué zonas se detectan y cuándo se puede dividir una pieza](docs/guia.md#aplicar-paneles-de-color-al-molde).

## Probá tu primer ajuste

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/mesa-nocturna.png">
  <img src="docs/mesa-clara.png" width="100%" alt="Vista previa de la campera raglán en Hilván. A la izquierda se comparan los largos, en el centro se destacan la manga y el puño, y a la derecha se elige el ajuste.">
</picture>

*Al agrandar la boca de la manga un 5 %, Hilván calcula cuánto debe crecer el puño para conservar la proporción original.*

1. **[Probá Hilván online](https://hilvan-open.vercel.app/app/)** o descargá el [ZIP de la beta](https://github.com/GermanLaste/Hilvan-Open/archive/refs/tags/v0.24.0-beta.1.zip) para trabajar sin conexión. Si elegís la descarga, extraé todo el ZIP y abrí `Abrir Hilván.html` con Edge o Chrome. Dejá la carpeta `fuente` junto al archivo.
2. **Elegí la campera.** En **Prácticas, ejemplos y visor → Práctica guiada**, seleccioná **Campera · Manga y puño** y tocá **Iniciar tutorial**. El molde de ocho piezas ya está incluido.
3. **Compará los recorridos.** Tocá **Ajustar manga y puño** y después **+5 %**. La boca de la manga pasa de **220 a 231 mm** y el puño de **196 a 205,8 mm**.
4. **Guardá la copia.** Elegí **Aplicar a la copia** y después **Guardar proyecto**. Para seguir otro día, abrí el JSON desde **Archivo → Abrir molde o edición**.

Podés deshacer el ajuste con <kbd>Ctrl</kbd> + <kbd>Z</kbd>. Para encontrar otra herramienta, usá <kbd>Ctrl</kbd> + <kbd>K</kbd> y escribí «costura», «escala» o «ruedo».

> [!IMPORTANT]
> Hilván 0.24 es una [versión preliminar](docs/version-0.24.md) para ensayar cambios. Una foto sin escala conocida no da medidas reales. Antes de cortar, un modelista debe verificar escala, márgenes, costuras, muestra y calce.

## Qué podés hacer en la mesa

| Probá con un ejemplo | Herramientas de la mesa |
| --- | --- |
| [Convertir un panel en paños](docs/guia.md#aplicar-paneles-de-color-al-molde) | Revisá hombros, mangas, laterales, franjas y terminaciones. Probá líneas rectas, inclinadas o curvas. |
| [Ver la prenda](docs/guia.md#ver-prenda) | Alterná entre el dibujo técnico y la vista en tela para comprobar la forma y los detalles. |
| [Agregar, duplicar o quitar piezas](docs/guia.md#organizar-piezas) | Elegí entre 32 detalles y marcá la ubicación de un bolsillo sobre el delantero. |
| [Buscar por puño o pie de cuello](docs/guia.md#uniones-y-accesorios) | Explorá **124 moldes** por prenda, detalle o unión. Guardá tus favoritos. |
| [Alargar una manga 10 mm](docs/tutoriales.md#probar-un-retoque-sin-cuenta-ni-api) | Mové puntos y curvas, medí en mm o cm y [superponé el original](docs/boxy.svg). |
| [Ajustar el cuello de una camisa](docs/guia.md#ejemplo-de-camisa) | Compará dos bordes a mano o usá las [**877 relaciones** del catálogo](docs/costuras.md), que incluyen lados y proporciones de diseño. |
| [Dividir la campera en 10 u 11 piezas](docs/guia.md#delantero-y-manga-en-la-misma-copia) | Combiná el recorte del delantero y el de la manga. Revisá los recorridos por tramo. |
| [Elegir una base por foto](docs/guia.md#de-una-foto-a-una-copia-editable) | Agregá una referencia junto al dibujo o comparala con tus propias bases. |

## Qué archivo usar

| Formato | Uso y límites |
| --- | --- |
| **[JSON](docs/guia.md#guardar-y-reabrir-en-la-mesa-b)** | Guarda el proyecto para seguir editando. Puede incluir el molde completo y la foto. Mantenelo en privado. |
| **[DXF](docs/guia.md#editar-un-dxf)** | Editá contornos cerrados de un DXF 2D de texto y exportá una guía aproximada en mm o cm. Verificá la escala al importar. Falta validar la importación en Audaces. |
| **[ADS](docs/guia.md#editar-un-ads-sin-abrir-audaces)** | Previsualizá archivos compatibles y editá una copia experimental. Compará las piezas con la miniatura. Si falta un trazo, detené la edición. |
| **[SVG](docs/guia.md#accesos-desde-la-mesa)** | Exportá los contornos como dibujo vectorial. Para retomar el trabajo en Hilván, guardá también el JSON. |

## Privacidad e IA opcional

La mesa funciona en tu equipo. Podés usar el catálogo, medir, retocar y guardar sin claves ni servicios externos. **Mis moldes** guarda la base en el navegador cuando lo elegís. **Guardar proyecto** crea el archivo con tu edición.

Si decidís usar IA, revisá la foto o la ficha que vas a compartir y comprobá la propuesta antes de aplicarla. Podés [copiar la consulta a mano](PROMPTS.md), usar el [asistente para Brave](docs/guia.md#asistente-de-moldería-en-brave) o compilar el [conector de Windows](fuente/Conector.cs). La API externa puede tener costo.

## Cómo está hecho

El [plan de evolución](docs/plan-evolucion-hilvan.md) registra qué se puede probar en la rama de desarrollo, cómo repetir los ensayos y qué falta validar en el taller.

Con una foto cargada, buscá [Calcar prenda](docs/guia.md#calcar-prenda) con **Ctrl + K**. Podés probar la detección de contorno sobre fondo uniforme o trazar curvas a mano, separar paños y comprobar una distancia conocida antes de abrir una copia editable. Con una pieza abierta, **Superponer pieza** compara las siluetas sin asignar escala a la foto.

En [Mis moldes](docs/guia.md#buscar-en-mis-moldes), ampliá una miniatura para comparar dos bases o buscar variantes con contornos compartidos. Las comparaciones físicas requieren una unidad declarada en ambos DXF.

La mesa usa HTML, CSS, JavaScript y SVG. La [plantilla](fuente/plantilla.html) carga el [motor de geometría](fuente/motor.js), el [catálogo](fuente/catalogo.js) y el [cálculo de costuras](fuente/ajuste-costuras.js). La edición local funciona sin servidor.

Para ejecutar las pruebas rápidas desde la raíz necesitás Node.js 20 o compatible. No hace falta instalar paquetes.

```sh
node fuente/test-rapido.cjs
```

[Mapa del código](AGENTS.md#mapa-mínimo) · [Preparar el sitio web](web/README.md) · [Pruebas en Edge y compilación](CONTRIBUTING.md#entorno-y-pruebas) · [Desarrollo con IA](trabaja-con-ia/README.md)

## Sumate

Podés [informar un error o proponer una mejora](https://github.com/GermanLaste/Hilvan-Open/issues/new/choose), probar una unión o corregir un tutorial. Para reproducir un problema, incluí la base, los pasos y los valores esperados con datos ficticios. Si hay información sensible, seguí el [canal de seguridad](SECURITY.md).

[Cómo contribuir](CONTRIBUTING.md) · [Código de conducta](CODE_OF_CONDUCT.md) · [Próximas mejoras](docs/pendientes.md#próximas-mejoras)

## Licencias

El trabajo original de Hilván se distribuye bajo [MPL 2.0](LICENSE). Los contornos de FreeSewing conservan la licencia MIT y los de Atacac Sharewear, CC BY-SA 4.0. Consultá los [créditos y condiciones de redistribución](NOTICE.md).
