# Hilván

**Moldería digital en el navegador.** Editá una copia de un molde, compará los recorridos de dos costuras y revisá el resultado antes de exportarlo. La mesa funciona sin conexión y sin cuenta. La IA es opcional.

[**Descargar Hilván**](https://github.com/GermanLaste/Hilvan-Open/archive/refs/heads/main.zip) · [Guía de uso](docs/guia.md) · [Cómo contribuir](CONTRIBUTING.md) · [Trabajá con IA](trabaja-con-ia/README.md)

![Remera boxy de Hilván. Delantero, espalda, cuello y manga. El borde verde indica una extensión de 10 mm sin mover la copa.](docs/boxy.svg)

*La manga gana 10 mm de largo y conserva la curva que se une a la sisa. [Ver el ejemplo completo](docs/tutoriales.md#probar-un-retoque-sin-cuenta-ni-api).*

## De una base a una copia editable

- **Elegí una base.** Explorá 113 moldes de catálogo o cargá un DXF de texto, un ADS compatible o una edición de Hilván.
- **Probá cambios.** Ajustá puntos y curvas, medí en mm o cm y compará las piezas con el original. Una foto sirve de referencia visual.
- **Revisá y compartí.** Comprobá las uniones, guardá la edición en JSON o exportá contornos en SVG y DXF.

**Para abrirlo**, extraé el ZIP completo y abrí `Abrir Hilván.html`. No hace falta compilar. Tenés [tutoriales](docs/tutoriales.md) y una [guía de formatos y guardado](docs/guia.md#guardar-y-reabrir-en-la-mesa-b).

> Hilván 0.24 es un prototipo. Una foto sin escala conocida no determina medidas reales. El modelista debe verificar escala, costuras, muestra y calce antes de cortar.

## Cómo está hecho

| Área | Tecnologías y recursos | Por dónde entrar |
|---|---|---|
| Mesa y dibujo | HTML, CSS, JavaScript y SVG. Sin framework ni servidor para la edición local. | [Plantilla](fuente/plantilla.html) · [Interfaz](fuente/interfaz.js) · [Mesa](fuente/mesa.js) |
| Moldería | Geometría en JavaScript, curvas Bézier, recorridos y ajuste de uniones | [Motor](fuente/motor.js) · [Costuras](fuente/ajuste-costuras.js) · [Catálogo](fuente/catalogo.js) |
| Archivos | Lectura de DXF y ADS, proyectos JSON y exportaciones | [DXF](fuente/cad.js) · [ADS](fuente/ads.js) · [Proyectos](fuente/moldes.js) |
| IA opcional | Fichas JSON para revisión manual, extensión del navegador y conector de Windows en C# para la API de OpenAI | [Contratos](PROMPTS.md) · [Extensión](borrador/) · [Conector](fuente/Conector.cs) |
| Desarrollo y pruebas | Node.js, Playwright con Edge, PowerShell 7 y .NET Framework 4 en Windows | [Preparar el entorno](CONTRIBUTING.md#entorno-y-pruebas) · [Mapa del código](AGENTS.md) |

La edición local no necesita claves. Los servicios externos reciben lo que decidas enviar y pueden tener costo. Los proyectos JSON pueden incluir fotos y moldes completos. Mantenelos en privado.

## Sumate

Podés [informar un error](https://github.com/GermanLaste/Hilvan-Open/issues/new/choose), mejorar una guía, probar una unión o aportar código. Consultá las [tareas abiertas](docs/pendientes.md), el [proceso de contribución](CONTRIBUTING.md) y los [prompts para programar con IA](trabaja-con-ia/README.md).

## Licencias

El trabajo original de Hilván se distribuye bajo [MPL 2.0](LICENSE). Los contornos de FreeSewing conservan MIT y los de Atacac Sharewear, CC BY-SA 4.0. Consultá los [créditos, adaptaciones y condiciones](NOTICE.md).
