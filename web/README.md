# Sitio de Hilván

[Portada](https://hilvan-open.vercel.app/) · [Mesa](https://hilvan-open.vercel.app/app/) · [Beta para uso local](https://github.com/GermanLaste/Hilvan-Open/releases/tag/v0.24.0-beta.1)

El proyecto `hilvan` de Vercel está conectado a `GermanLaste/Hilvan-Open`. Al subir cambios a `main`, Vercel ejecuta las pruebas rápidas y prepara la portada y la mesa según [vercel.json](../vercel.json). Solo publica `dist`. GitHub Actions funciona por separado. La portada conserva el enlace a la beta y, si hay un SHA de despliegue, ofrece también las fuentes de esa revisión de desarrollo.

Para reproducirlo desde la raíz con Node 20 o compatible, ejecutá `node fuente/test-rapido.cjs` y después `node web/preparar.cjs`. Usá una carpeta de salida limpia. El pie enlaza al código y los avisos de la revisión indicada por `VERCEL_GIT_COMMIT_SHA` o a `main` en una preparación local sin esa variable.

La preparación lee la lista de módulos de `fuente/plantilla.html` y conserva el orden de carga. En la copia web ajusta las rutas y la ayuda para la extensión local. `practica.js` permite iniciar los tutoriales desde la portada. La campera de presentación es una imagen generada con IA con un dibujo vectorial ilustrativo. No es un molde para corte. Las fuentes DM Sans y Newsreader se sirven localmente y sus licencias están en `recursos`.

## Comprobación

Si preparaste el sitio localmente sin identificador de despliegue, abrí **dist/demo-buzo.html** con Edge. Conservá la carpeta **dist/app** junto a esa entrada. La demo también funciona sin conexión.

Con Edge y playwright-core disponibles, ejecutá `node web/test-web.cjs dist` o, después de publicar esa revisión, `node web/test-web.cjs https://hilvan-open.vercel.app`. La prueba abre la portada a cinco anchos, usa el menú y la comparación, abre la mesa y comprueba el guardado por descarga y la reapertura del JSON en las tres prácticas. El selector nativo queda fuera de este ensayo.

**Demo del buzo**. Desde Tutoriales, elegí **Probar demo** o entrá en `/app/?practica=buzo`. Se genera un boceto ficticio local y se carga una interpretación simulada. Revisá los rasgos y elegí **Buzo canguro de entrenamiento**. En **Piezas**, seleccioná **Bolsillo canguro** y cambiá su ancho a 38 cm. Tocá **Todas** y arrastrá la marca punteada sobre el delantero. La prueba de la web comprueba este recorrido y el cambio del boceto en vivo. El [ensayo con 100 referencias](../docs/validacion.md) queda separado.

**ZIP de fuentes**. La descarga pública `v0.24.0-beta.1` revisada el 20/12/2026 carece de los módulos de medidas de pieza, bocetos en vivo, avisos de trazado, lectura corregible y ficha técnica. Esa descarga no reproduce la demo. Para comprobar la versión que se anuncie, desde la raíz de la misma revisión ejecutá `./web/verificar-zip.ps1 "ruta al ZIP"` con PowerShell 7. Compara la entrada, la plantilla, los estilos y todos los módulos de la mesa, sin ejecutar código del archivo. Si difieren, informa los archivos y falla. En la preparación local sin un SHA de despliegue no se anuncia una descarga de desarrollo.

Al cambiar de versión, actualizá las referencias a la etiqueta en la portada y en el preparador. Verificá el ZIP descargado abriendo `Abrir Hilván.html` sin red. La integración con Brave requiere la entrada local.
