# Hilván v0.24.0-beta.1 · Versión preliminar

**Para probar ajustes de moldería en el navegador.** Esta versión permite modificar varias piezas relacionadas, comparar los recorridos antes de aceptar el cambio y retomar la edición desde un archivo JSON.

[Descargar la beta en ZIP](https://github.com/GermanLaste/Hilvan-Open/archive/refs/tags/v0.24.0-beta.1.zip) · [Publicación en GitHub](https://github.com/GermanLaste/Hilvan-Open/releases/tag/v0.24.0-beta.1) · [Guía de uso](guia.md) · [Volver a Hilván](../README.md)

El ZIP incluye la aplicación de la [revisión probada `2986cbc`](https://github.com/GermanLaste/Hilvan-Open/commit/2986cbcdeb56eba9c71004ad56d6310c3a04ca79) con la portada y las notas de esta beta. La [rama principal](https://github.com/GermanLaste/Hilvan-Open/tree/main) puede incorporar cambios posteriores.

## Novedades de la 0.24

- **Ajustes de costura en conjunto.** Elegí la unión y compará los largos actuales con los propuestos. Podés aplicar todos los cambios en un paso y deshacerlos juntos. El [inventario de las 113 bases](costuras.md) distingue recorridos y proporciones de diseño.
- **Delantero y manga en la misma campera.** En la campera raglán con paneles podés [combinar los dos recortes](guia.md#delantero-y-manga-en-la-misma-copia) en cualquier orden. La revisión muestra los tramos de cada borde y el total por lado.
- **Tres prácticas guiadas.** Probá manga y puño en la campera, escote y cuello en la camisa o cintura y pretina en el pantalón. Al salir de la práctica conservás los cambios.
- **Mesa de escritorio.** La lista de piezas, el dibujo y las propiedades quedan a la vista. Podés alternar el [tema claro y nocturno](guia.md#tema-claro-y-nocturno), agrandar el texto y elegir mm o cm.

## Cómo probarla

Extraé el ZIP completo y abrí `Abrir Hilván.html` en Edge o Chrome. Conservá la carpeta `fuente` junto al archivo. Para esta práctica alcanza con el catálogo incluido.

1. En **Práctica guiada**, elegí **Campera · Manga y puño** e iniciá el tutorial.
2. Tocá **Ajustar manga y puño** y elegí **+5 %**. Comprobá los dos cambios antes de aplicarlos.

   | Recorrido | Base | Propuesta |
   | --- | ---: | ---: |
   | Boca de manga | 220 mm | 231 mm |
   | Puño | 196 mm | 205,8 mm |

3. Elegí **Aplicar a la copia** y **Guardar proyecto**. Comprobá que el JSON se haya guardado. Volvé a abrirlo con **Archivo → Abrir molde o edición**.

Si retomás un proyecto anterior, conservá el original y guardá la nueva edición con otro nombre. [Cómo comprobar el guardado](guia.md#guardar-y-reabrir-en-la-mesa-b).

## Qué se comprobó

En Windows, la revisión `2986cbc` pasó las [pruebas rápidas y la compilación completa](../CONTRIBUTING.md#entorno-y-pruebas) de las cuatro variantes de la mesa. También pasaron los 18 scripts de prueba en Edge 159 con datos ficticios.

| Prueba | Resultado local |
| --- | --- |
| [Costuras del catálogo](../fuente/test-costuras-edge.cjs) | 778 relaciones con −10 %, +5 % y +10 %. Las 113 copias descargadas recuperaron el mismo JSON y dibujo vectorial. |
| [Interfaz y teclado](../fuente/test-interfaz-edge.cjs) | Cinco anchos de ventana entre 320 y 1440 px, tres prácticas, deshacer y reapertura. |
| [Camisa de vestir y buzo con capucha](../AGENTS.md#comprobación-de-referencia-en-un-clon-aislado) | Tras ajustar el escote un 7 %, el cambio de manga y puño del 5 % conservó los recorridos del cuello. Se verificaron deshacer, rehacer y reapertura. |
| [Recorte doble](../fuente/test-doble-edge.cjs) | Ocho combinaciones de orden, lateral y panel. Se recuperaron los pares, las curvas y el historial del recorte. |
| [Guardado y DXF](../fuente/test-archivos-edge.cjs) | Escritura y reapertura en Edge con selector simulado. Se conservaron los perímetros de prueba en mm y cm. |

## Límites de esta versión

- **Confección.** La comprobación digital mide contornos. Un modelista debe validar la escala, las líneas de costura, los márgenes, la muestra y el calce antes de cortar.
- **Intercambio de archivos.** La edición de ADS es experimental. Si faltan piezas, detené la prueba. El DXF exportado es una guía aproximada y queda pendiente validarlo en Audaces.
- **IA opcional.** Las pruebas del conector utilizaron respuestas simuladas. Queda pendiente la prueba con la API real. Una foto sin referencia de escala no determina medidas físicas.

[Ver las verificaciones pendientes](pendientes.md) · [Informar un problema con datos ficticios](https://github.com/GermanLaste/Hilvan-Open/issues/new/choose) · [Créditos y licencias](../NOTICE.md)
