# Licencias y procedencia

El [inventario de licencias](docs/inventario-licencias.md) y el [análisis local](fuente/vision-local.js) incluyen una selección traducida y adaptada del [vocabulario de Fashionpedia Consortium © 2020](https://github.com/KMnP/fashionpedia-api/blob/1ef732050e15d446c38d58ef945ccadc28c59328/data/demo/category_attributes_descriptions.json), bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). El informe conserva ese crédito. Se excluyen fotos, código y pesos del consorcio.

## D3 Polygon

Se adaptaron el nombre, el formato y el ámbito de [contains.js de d3-polygon 3.0.1](https://github.com/d3/d3-polygon/blob/be52ab24e723b5b0078e13f51003981839ad8134/src/contains.js) para las zonas de la campera. El archivo fuente y la mesa autónoma conservan el aviso ISC.

Copyright 2010-2021 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.

## Trabajo original de Hilván

SPDX-License-Identifier: MPL-2.0

El código original de Hilván, sus pruebas, documentación, prompts propios y recursos originales se ofrecen bajo la [Mozilla Public License 2.0](LICENSE). Este aviso se aplica a esos archivos, incluidos los que se ensamblan para generar el HTML autónomo. Se mantiene aquí el aviso del Anexo A para conservar los formatos y la carga de fuentes.

> This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of the MPL was not distributed with this file, You can obtain one at https://mozilla.org/MPL/2.0/.

Si distribuís una versión ejecutable, indicá dónde conseguir el código fuente correspondiente bajo MPL 2.0, incluidos los archivos cubiertos que modificaste. Conservá los avisos. Las [fuentes de Hilván](https://github.com/GermanLaste/Hilvan-Open) están disponibles en GitHub. Si publicás tu propia versión, enlazá su revisión exacta. Consultá las [preguntas frecuentes de Mozilla](https://www.mozilla.org/en-US/MPL/2.0/FAQ/).

## Materiales con licencia propia

| Archivo o contenido | Condiciones |
|---|---|
| Tipografías del sitio web | [DM Sans](web/recursos/dm-sans-LICENSE.txt) y [Newsreader](web/recursos/newsreader-LICENSE.txt) conservan sus avisos y la licencia SIL Open Font License 1.1. |
| [Contornos FreeSewing](fuente/freesewing.js) | Se conserva MIT, incluido el aviso completo al final de esta página. |
| [Contornos Atacac Sharewear](fuente/sharewear.js) | CC BY-SA 4.0 para los contornos adaptados. La atribución y el enlace acompañan a los datos. |
| [Catálogo](fuente/catalogo.js) | La lógica propia usa MPL 2.0. Los créditos, los avisos y los datos importados conservan las condiciones del origen. |

La MPL de Hilván no cambia las licencias de los materiales de terceros. Al exportar o compartir un molde derivado, revisá su procedencia y acompañá los avisos aunque el formato no los conserve. Los archivos privados que abrís en la mesa no se incorporan al proyecto por usarlos. No aportes material de terceros sin permiso de redistribución.

## FreeSewing

Se generaron [19 contornos](fuente/freesewing.js) con los diseños de Joost De Cock de FreeSewing 4.10.2 y las medidas ficticias `cisMaleAdult38`. El número identifica el modelo de referencia y no equivale a un talle comercial. La adaptación convierte curvas a segmentos en mm, traduce rótulos y distribuye las piezas. No incluye márgenes, instrucciones, piquetes ni marcas interiores. Revisá cantidades, dobleces y orientación en las guías del autor.

- [Hugo](https://freesewing.eu/docs/designs/hugo/) · Buzo con capucha y manga raglán, 10 contornos.
- [Paco](https://freesewing.eu/docs/designs/paco/) · Pantalón liviano con bolsillos y puños, 5 contornos.
- [Aaron](https://freesewing.eu/docs/designs/aaron/) · Musculosa con vivos de sisa y escote, 4 contornos.

Copyright (c) 2022 Joost De Cock. Se conserva la [licencia MIT](https://github.com/freesewing/freesewing/blob/develop/LICENSE) en los datos y las salidas de estas adaptaciones. Los paquetes de diseño no se necesitan para abrir ni compilar Hilván.

## Atacac Sharewear

Los dos [juegos de contornos](fuente/sharewear.js) son adaptaciones de Hilván de los PDF publicados por Atacac y Rickard Lindqvist. Se trasladaron los polígonos exteriores a mm y se tradujeron los nombres. Consultá el PDF para ver los trazos internos, piquetes, hilo y textos. Los contornos adaptados se distribuyen bajo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Al compartir adaptaciones, acreditá a Atacac, enlazá la fuente y la licencia, indicá los cambios y compartí bajo la misma licencia.

- AS 1, *Tailored jacket*. El autor documenta su uso en la colección de 2007 y márgenes industriales. [Libro](https://atacac.com/book/chapter1.php) · [PDF](https://atacac.com/book/download/AS-1-Tailored-jacket.pdf) · [Ficha y licencia](https://shop.atacac.com/products/tailored-jacket-pattern).
- AS 2, *Long sleeve T-shirt*. Ejemplo de moldería con producción en serie sin confirmar. [Libro](https://atacac.com/book/chapter2-3.php) · [PDF](https://atacac.com/book/download/AS-2-T-shirt.pdf) · [Ficha y licencia](https://shop.atacac.com/products/atacac-sharewear-no-2).

## Aviso MIT de FreeSewing

MIT License

Copyright (c) 2022 Joost De Cock

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
