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

El [comando local](fuente/test-rapido.cjs) revisa la sintaxis de JavaScript, prueba la división de un contorno y simula la comunicación de la extensión. El [flujo de GitHub Actions](.github/workflows/pruebas.yml) llama al mismo comando. Si el servicio no puede iniciar el trabajo, incluí la salida local en tu propuesta. No necesitás claves.

**Interfaz.** Con Microsoft Edge instalado, instalá la dependencia de pruebas localmente en el clon de ensayo. Si ya tenés `playwright-core` disponible, omití la instalación.

```sh
npm install --no-save --no-package-lock playwright-core
node fuente/test-interfaz-edge.cjs fuente/plantilla.html
```

Cuando hayas compilado, usá `node fuente/test-interfaz-edge.cjs Hilvan.html` para comprobar también el autónomo. Para cambios de costuras, sumá `node fuente/test-costuras-edge.cjs Hilvan.html`. El [selector nativo de Windows](docs/guia.md#comprobar-el-guardado-en-windows) se verifica por separado.

**Compilación completa.** En Windows de 64 bits, con PowerShell 7, Node.js y el compilador C# de .NET Framework 4, ejecutá

```powershell
./fuente/compilar.ps1
```

Usá un clon cuya carpeta superior no contenga `01_INVESTIGACION/INFORME.html`. Si ese archivo existe, el compilador puede incorporar fotos al HTML. En un clon aislado usa ilustraciones ficticias. Comprueba la mesa autónoma, la entrega, las bases propias y DXF con foto. También prueba el conector con respuestas simuladas. Los compilados quedan locales.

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
