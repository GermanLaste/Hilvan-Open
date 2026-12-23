# Cómo contribuir a Hilván

Gracias por ayudar a que la mesa sea más útil para quien trabaja con moldes. Podés empezar con un ejemplo, una prueba o una corrección de texto.

## Elegí un aporte

| Si conocés… | Una buena primera tarea |
|---|---|
| Moldería | Describí una unión con piezas, sentido, recorridos en mm y una tolerancia de ensayo. |
| Diseño o accesibilidad | Probá el [guardado](docs/guia.md#comprobar-el-guardado-en-windows) con teclado y registrá el foco y los avisos. |
| JavaScript | Reducí un error a dos piezas ficticias. Agregá una prueba que lo reproduzca. |
| Documentación | Repetí un [ejemplo](docs/tutoriales.md) desde un ZIP limpio y corregí el primer paso confuso. |

Revisá los [temas abiertos](https://github.com/GermanLaste/Hilvan-Open/issues) y las [prioridades](docs/pendientes.md). Para cambios grandes, contá primero el caso de uso y cómo medirías el resultado. Para cambios pequeños podés enviar directamente una propuesta.

## Entorno y pruebas

Trabajá en una copia aislada del repositorio. Abrí `Abrir Hilván.html` para probar las fuentes de inmediato. El [mapa de archivos](AGENTS.md#mapa-mínimo) orienta por tarea. Los [prompts de desarrollo](trabaja-con-ia/README.md) son opcionales.

**Pruebas rápidas.** Con Node.js 20 o compatible, desde la raíz del proyecto, sin instalar paquetes, ejecutá

```sh
node fuente/test-rapido.cjs
```

El [comando local](fuente/test-rapido.cjs) revisa la sintaxis de JavaScript en `fuente`, `borrador` y `web`, prueba la división de un contorno, simula la extensión y compara 100 anotaciones ficticias. También arranca la mesa en memoria desde la lista de scripts de la plantilla. En camisa y buzo aplica +7 % al cuello y +5 % al puño, comprueba que se mantengan los recorridos del cuello y compara el JSON y el SVG tras deshacer, rehacer y reabrir. El [flujo de GitHub Actions](.github/workflows/pruebas.yml) llama al mismo comando. No necesitás claves.

Para repetir **un caso aislado** usá `node fuente/test-rapido.cjs --caso ficha-ia escala` con los [nombres de tu tarea](trabaja-con-ia/README.md#elegir-una-prueba-por-tarea). Se valida la lista completa antes de empezar. Cada caso corre una vez en el orden pedido. La prueba rápida sin argumentos también incluye estos dos casos. Si modificás el selector, verificá su ayuda, el manejo de errores y los duplicados con `node fuente/test-comandos.cjs`.

Para recorrer **toda la mesa simulada** sin compilar ni depender de un HTML anterior, ejecutá `node fuente/test.js --fuentes`. Incluye los casos individuales y los recorridos que comparten una misma edición. Usalo en cualquier sistema con Node. Las comprobaciones de la extensión incrustada y las variantes de Windows quedan en la compilación completa.

**Interfaz.** Con Microsoft Edge instalado, instalá la dependencia de pruebas localmente en el clon de ensayo. Si ya tenés `playwright-core` disponible, omití la instalación.

```sh
npm install --no-save --no-package-lock playwright-core
node fuente/test-rapido.cjs --ayuda
node fuente/test-rapido.cjs --edge interfaz ficha-tecnica
```

La ayuda lista las pruebas disponibles. Con `--edge`, el comando corre primero las pruebas rápidas y después cada prueba elegida una vez sobre `fuente/plantilla.html`. Si un nombre es desconocido, se detiene antes de empezar. Para repetir sólo una usá, por ejemplo, `node fuente/test-ficha-tecnica-edge.cjs fuente/plantilla.html`.

Cuando hayas compilado, usá `node fuente/test-interfaz-edge.cjs Hilvan.html` para comprobar también el autónomo. Para cambios de costuras, sumá `node fuente/test-costuras-edge.cjs Hilvan.html`. El [selector nativo de Windows](docs/guia.md#comprobar-el-guardado-en-windows) se verifica por separado.

**Compilación completa.** En Windows de 64 bits, con PowerShell 7, Node.js y el compilador C# de .NET Framework 4, ejecutá

```powershell
./fuente/compilar.ps1
```

Con cuatro o más procesadores lógicos, las pruebas de las cuatro mesas se ejecutan en paralelo. Cada proceso lee una variante distinta. La compilación espera los cuatro resultados antes de actualizar el HTML. Si tenés poca memoria o querés aislar un error, usá `./fuente/compilar.ps1 -Serie`. Se ejecutan las mismas pruebas en el mismo orden de presentación.

Usá un clon cuya carpeta superior no contenga `01_INVESTIGACION/INFORME.html`. Si ese archivo existe, el compilador puede incorporar fotos al HTML. En un clon aislado usa ilustraciones ficticias. Comprueba la mesa autónoma, la entrega, las bases propias y DXF con foto. También prueba el conector con respuestas simuladas. Los compilados quedan locales.

### Selección automática

Desde la raíz, usá el primer comando para ver qué se probaría, el segundo para ejecutarlo o el tercero para trabajar sobre una lista concreta de archivos.

```sh
node fuente/test-rapido.cjs --auto --plan
node fuente/test-rapido.cjs --auto
node fuente/test-rapido.cjs --auto fuente/ficha-ia.js fuente/medidas-pieza.js
```

Sin rutas, el [selector](fuente/pruebas-por-cambio.cjs) consulta el estado local de Git. Incluye los cambios preparados y sin preparar, las bajas, ambos nombres de un traslado y los archivos nuevos visibles para Git. Los archivos ignorados y los cambios ya confirmados quedan fuera. Si hay cambios previos de otra tarea, pasá sólo las rutas que modificaste. Se prueban los archivos actuales del disco.

Se comprueba la sintaxis y se combinan las pruebas relacionadas sin repetir nombres. Sólo la documentación común se limita a sintaxis. `PROMPTS.md` agrega pruebas de la extensión y la mesa. Si no hay cambios, Git no responde o una ruta carece de regla, se incluyen las pruebas rápidas. Las pruebas de Edge requieren Edge y `playwright-core`. La web se prepara en una carpeta temporal. Para cambios de Windows se indican las comprobaciones pendientes.

Estas reglas ayudan a iterar. Al cerrar el cambio, mantené la compilación completa y las regresiones del área. Si agregás un módulo, registrá la regla y comprobala con `node fuente/test-comandos.cjs`.

## Prepará tu propuesta

1. Hacé un fork, clonalo y creá una rama corta para un cambio concreto. Conservá los archivos originales.
2. Si corregís un error, registrá cómo reproducirlo antes de tocar el código. Usá datos sintéticos. Agregá una prueba que falle antes y pase después.
3. Para geometría compará unidades, escala, recorridos y curvas. Para interfaz revisá teclado, tamaños de ventana, tema claro y nocturno. Para persistencia comprobá deshacer, guardar y reabrir.
4. Ejecutá las pruebas relevantes. Indicá qué probaste, en qué entorno y qué falta. Si no tenés Windows, podés aportar una reproducción y pedir verificación de la compilación en la propuesta.
5. Revisá `git status` y `git diff --check`. El repositorio admite por nombre los archivos publicables. Si agregás una fuente, incluí sólo esa ruta en `.gitignore`. Evitá agregar carpetas completas.
6. Enviá un pull request hacia `main` de **GermanLaste/Hilvan-Open**. Explicá el efecto para quien usa la mesa, los límites y cómo revertir el cambio. Una persona responsable del proyecto revisa las propuestas antes de incorporarlas.

## Qué se puede compartir

- Usá contenido propio o con autorización para redistribuirlo. Para un molde externo incluí autoría, enlace al original, licencia y versión, cambios y condiciones de distribución. Si faltan esos datos, consultá primero sin adjuntar el molde.
- Mantené fuera los archivos del taller, fotos privadas, medidas personales, claves, carpetas de navegador, compilados, ZIP y ediciones JSON reales. Para un ejemplo preferí unas coordenadas inventadas y la unidad.
- Al enviar un aporte propio aceptás distribuirlo bajo la [MPL 2.0](LICENSE). Los materiales externos conservan sus [condiciones específicas](NOTICE.md). Si usaste IA, revisá todo el cambio y explicá cómo verificaste el resultado.
- Diferenciá una comprobación matemática de una validación de confección. Una foto sin escala conocida no alcanza para deducir medidas exactas.

Leé el [código de conducta](CODE_OF_CONDUCT.md) y el [canal de seguridad](SECURITY.md) antes de enviar información sensible.
