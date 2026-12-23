<p align="center"><a href="README.md" lang="es">Español</a> · <strong>English</strong></p>

<h1 align="center">Hilván · Open-source patternmaking</h1>

<p align="center">
  <strong>Turn a reference photo into an editable sewing pattern in your browser.</strong><br>
  Start with one of 123 patterns or open your own DXF. Adjust pieces and check seam lengths without an account.
</p>

<p align="center">
  <strong><a href="https://hilvan-open.vercel.app/app/">Try Hilván online</a></strong> ·
  <strong><a href="https://github.com/GermanLaste/Hilvan-Open/archive/refs/tags/v0.24.0-beta.1.zip">Download the beta (ZIP)</a></strong>
</p>

<p align="center">
  <a href="https://hilvan-open.vercel.app/en/">Website</a> ·
  <a href="https://github.com/GermanLaste/Hilvan-Open/releases/tag/v0.24.0-beta.1">v0.24.0-beta.1</a> ·
  <a href="docs/guia.md">User guide</a> ·
  <a href="docs/tutoriales.md">Tutorials</a>
</p>

[From a photo to pattern pieces](#from-a-photo-to-pattern-pieces) · [Your first adjustment](#try-your-first-adjustment) · [File formats](#which-file-format-to-use) · [Privacy](#privacy-and-optional-ai)

The editor and detailed guides are in Spanish. The steps below include the exact labels to look for.

## From a photo to pattern pieces

Is the stripe on a sweatshirt printed, or is it a separate panel of fabric? Hilván looks for changes in color and texture and traces continuous lines across the fabric. If the stripe is sewn in, you can split the front into three editable pieces and check the length of each joining seam.

1. **Get the latest source files.** On GitHub, choose **Code → Download ZIP**, extract the entire archive and open `Abrir Hilván.html`. The published beta may have fewer tools.
2. **Load a reference photo.** On the home screen, select **Inicio → Empezar con una foto** and choose a front view. Click **Elegir sin IA** to choose a pattern manually. Try **Buzo de entrenamiento** for a training sweatshirt.
3. **Preview the panel.** Open the pattern review under **Revisar molde → Paneles de la foto**. Click **Probar recorte** next to a suggestion, choose the pattern piece and adjust the position, angle or curve of the line.
4. **Compare the pieces.** Turn on **Ver paños separados** to see the pieces side by side. Check the adjoining edges without seam allowances. Click **Aplicar recorte** to add the new outlines to your working copy. Save the project as JSON to keep editing later.

![Hilván shows an illustrated sweatshirt, its front split into an upper piece, a yellow stripe and a lower piece, and the lengths of both joining seams.](docs/recorte-color.png)

Hilván analyzes the image on your device. If you choose **Interpretar foto**, [ChatGPT can also suggest curved or diagonal seams](PROMPTS.md#paneles-para-revisar). The photo helps position each line. Hilván measures seam lengths on the calibrated pattern. If the stripe is printed, cancel the split and keep the color in the garment preview under **Ver prenda**. [Learn which areas Hilván detects and when to split a piece](docs/guia.md#aplicar-paneles-de-color-al-molde).

## Try your first adjustment

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/mesa-nocturna.png">
  <img src="docs/mesa-clara.png" width="100%" alt="Raglan jacket in Hilván. The left panel compares seam lengths, the center highlights the sleeve and cuff, and the right panel shows adjustment controls.">
</picture>

*When you widen the sleeve opening by 5%, Hilván calculates how much longer the cuff needs to be to keep the original ratio.*

1. **[Try Hilván online](https://hilvan-open.vercel.app/app/)** or download the [beta ZIP](https://github.com/GermanLaste/Hilvan-Open/archive/refs/tags/v0.24.0-beta.1.zip) to work offline. Extract the entire ZIP and open `Abrir Hilván.html` in Edge or Chrome. Keep the `fuente` folder next to the HTML file.
2. **Open the jacket tutorial.** Go to **Prácticas, ejemplos y visor → Práctica guiada**, select **Campera · Manga y puño** and click **Iniciar tutorial**. The eight-piece pattern is included.
3. **Compare seam lengths.** Click **Ajustar manga y puño**, then **+5 %**. The sleeve opening increases from **220 to 231 mm** and the cuff from **196 to 205.8 mm**.
4. **Save your working copy.** Click **Aplicar a la copia**, then **Guardar proyecto**. To pick up where you left off, open the JSON file under **Archivo → Abrir molde o edición**.

Press <kbd>Ctrl</kbd> + <kbd>Z</kbd> to undo. To find a tool, press <kbd>Ctrl</kbd> + <kbd>K</kbd> and search for “costura” (seam), “escala” (scale) or “ruedo” (hem).

> [!IMPORTANT]
> Hilván 0.24 is a [preview release](docs/version-0.24.md) for testing pattern changes. A photo without a known scale cannot provide real-world measurements. Before cutting fabric, have a patternmaker verify the scale, seam allowances, seams, sample garment and fit.

## What you can do in the editor

| Try an example | Tools and techniques |
| --- | --- |
| [Split a piece into panels](docs/guia.md#aplicar-paneles-de-color-al-molde) | Review shoulders, sleeves, side panels, stripes and edge finishes. Try straight, diagonal or curved seams. |
| [Preview the garment](docs/guia.md#ver-prenda) | Switch between a technical flat and a fabric preview to check the silhouette and details. |
| [Add, duplicate or remove pieces](docs/guia.md#organizar-piezas) | Choose from 32 design details and mark a pocket placement on the front. |
| [Find a cuff or collar stand](docs/guia.md#uniones-y-accesorios) | Browse **123 patterns** by garment, detail or seam. Save your favorites. |
| [Lengthen a sleeve by 10 mm](docs/tutoriales.md#probar-un-retoque-sin-cuenta-ni-api) | Move points and curves, measure in mm or cm and [overlay the original pattern](docs/boxy.svg). |
| [Adjust a shirt collar](docs/guia.md#ejemplo-de-camisa) | Compare two edges manually or use the [**864 relationships in the catalog**](docs/costuras.md), including matching sides and design proportions. |
| [Split the jacket into 10 or 11 pieces](docs/guia.md#delantero-y-manga-en-la-misma-copia) | Add panel seams to both the front and the sleeve in one working copy. Check the lengths segment by segment. |
| [Choose a pattern from a photo](docs/guia.md#de-una-foto-a-una-copia-editable) | Place a reference photo beside the drawing or compare it with your own patterns. |

## Which file format to use

| Format | Uses and limitations |
| --- | --- |
| **[JSON](docs/guia.md#guardar-y-reabrir-en-la-mesa-b)** | Save an editable project. It can contain the full pattern and reference photo. Keep it private. |
| **[DXF](docs/guia.md#editar-un-dxf)** | Edit closed outlines in a text-based 2D DXF and export an approximate guide in mm or cm. Check the scale on import. Importing into Audaces still needs validation. |
| **[ADS](docs/guia.md#editar-un-ads-sin-abrir-audaces)** | Preview compatible files and edit an experimental copy. Compare the pieces with the thumbnail. Stop editing if any line is missing. |
| **[SVG](docs/guia.md#accesos-desde-la-mesa)** | Export the outlines as a vector drawing. Save the JSON file too if you plan to resume editing in Hilván. |

## Privacy and optional AI

The editor runs on your device. You can browse the catalog, measure, edit and save without API keys or external services. **Mis moldes** stores a base pattern in your browser when you choose to save it there. **Guardar proyecto** creates a file with your edits.

If you use AI, review the photo or pattern piece information you plan to share, then check the suggested changes before applying them. You can [copy the prompt manually](PROMPTS.md), use the [Brave assistant](docs/guia.md#asistente-de-moldería-en-brave) or build the [Windows connector](fuente/Conector.cs). The external API may incur charges.

## How it works

Hilván uses HTML, CSS, JavaScript and SVG. The [editor template](fuente/plantilla.html) loads the [geometry engine](fuente/motor.js), [pattern catalog](fuente/catalogo.js) and [seam adjustment logic](fuente/ajuste-costuras.js). The local editor runs without a server.

Run the quick tests from the repository root with Node.js 20 or a compatible version. No packages need to be installed.

```sh
node fuente/test-rapido.cjs
```

[Code map](AGENTS.md#mapa-mínimo) · [Build the website](web/README.md) · [Edge tests and builds](CONTRIBUTING.md#entorno-y-pruebas) · [Develop with AI](trabaja-con-ia/README.md)

## Contribute

You can [report a bug or suggest a feature](https://github.com/GermanLaste/Hilvan-Open/issues/new/choose), test a seam or improve a tutorial. To help others reproduce a problem, include the base pattern, the steps you followed and the expected values. Use fictional data. For sensitive information, follow the [security reporting guidelines](SECURITY.md).

[Contributing guide](CONTRIBUTING.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Planned improvements](docs/pendientes.md#próximas-mejoras)

## Licenses

Hilván’s original work is licensed under [MPL 2.0](LICENSE). FreeSewing outlines retain their MIT license, and Atacac Sharewear outlines retain their CC BY-SA 4.0 license. See the [credits and redistribution terms](NOTICE.md).
