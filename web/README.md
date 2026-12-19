# Sitio de Hilván

[Portada](https://hilvan-open.vercel.app/) · [Mesa](https://hilvan-open.vercel.app/app/) · [Beta para uso local](https://github.com/GermanLaste/Hilvan-Open/releases/tag/v0.24.0-beta.1)

Desde la raíz del proyecto ejecutá `node web/preparar.cjs` con Node 20. La salida estática queda en `dist`. Usá una carpeta de salida limpia para no incorporar archivos de otras pruebas. La publicación inicial fue manual en Vercel, proyecto `hilvan`. El despliegue contiene únicamente la salida estática.

La preparación lee la lista de módulos de `fuente/plantilla.html` y conserva el orden de carga. En la copia web ajusta las rutas y la ayuda para la extensión local. `practica.js` permite iniciar los tutoriales desde la portada. La campera de presentación es una imagen generada con IA con un dibujo vectorial ilustrativo. No es un molde para corte. Las fuentes DM Sans y Newsreader se sirven localmente y sus licencias están en `recursos`.

## Comprobación

Con Edge y playwright-core disponibles, ejecutá `node web/test-web.cjs dist` o `node web/test-web.cjs https://hilvan-open.vercel.app`. La prueba abre la portada a cinco anchos, usa el menú y la comparación, abre la mesa y comprueba el guardado por descarga y la reapertura del JSON en las tres prácticas. El selector nativo queda fuera de este ensayo.

Al cambiar de versión, actualizá las referencias a la etiqueta en la portada y en el preparador. Verificá el ZIP descargado abriendo `Abrir Hilván.html` sin red. La integración con Brave requiere la entrada local.
