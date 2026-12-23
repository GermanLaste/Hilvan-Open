# Separar la campera con SAM 2.1

La mesa sigue funcionando sin Python ni red. Esta opción sirve para obtener una propuesta del **borde exterior visible**. En una campera puesta, marcá torso y mangas como prenda, y manos, cara y pantalón como fondo. Revisá cuellos, axilas y puños. La silueta puede incluir partes de la persona u omitir tela. No indica costuras, holgura, centímetros ni piezas ocultas.

## Pegar y analizar en Windows

1. Con el complemento instalado, abrí **Abrir Hilvan con SAM 2.cmd** en la carpeta del proyecto. Pegá la foto con **Ctrl+V** y desplegá **Otras herramientas**. El modelo se carga recién al tocar **Analizar campera con SAM 2**. El primer análisis puede tardar unos segundos más.
2. Si ya estás calcando, en **Más opciones** el mismo botón permite analizar la foto con el dibujo abierto. Para volver a los puntos, cerrá el análisis y elegí **Dibujar una pieza sobre la foto**. Las marcas son temporales y se pierden al cambiar la foto o cerrar la ventana.
3. En una campera puesta, revisá el cuello, las manos y el borde de la cintura. Si hace falta, usá **Corregir con SAM 2**, marcá prenda y fondo y revisá el nuevo borde antes de aceptarlo. Elegí **Confirmar contorno**, indicá la manga y los detalles visibles y tocá **Comparar bases**. Elegí una base para abrir la copia editable. En una toma plana con zonas reconocibles podés revisar directamente los detalles.

La ventana usa WebView2 con un perfil propio. Las preferencias y la biblioteca del navegador pueden diferir. La foto pasa al proceso de Python en memoria, sin archivos intermedios ni servidor. El modelo se reutiliza hasta cerrar la ventana. Si falla la separación podés delimitar la prenda a mano. El HTML común conserva el calco y la delimitación manual. Solo la ventana con el complemento muestra el botón de análisis.

## Intercambio manual en el HTML común

1. En **Delimitar campera a mano**, abrí **Separar con SAM 2**. Marcá dos esquinas opuestas o aprovechá el recuadro de **Marcar → Elegir prenda**. Sin recuadro se usa la foto completa. Elegí **Prenda** y **Fondo** para agregar marcas lejos del borde. Descargá primero el PNG y después el pedido JSON. Guardalos en una carpeta privada fuera del repositorio. El PNG contiene la foto. El JSON contiene coordenadas y la huella del PNG.
2. Usá el [adaptador](../herramientas/sam2/segmentar.py) en el entorno opcional indicado abajo. Desde la raíz de Hilván, reemplazá `ID` por los mismos 32 caracteres de ambas descargas y ajustá las rutas. El último archivo debe ser nuevo.

   ```sh
   python herramientas/sam2/segmentar.py ../privado/sam2-ID.json ../privado/sam2-ID.png ../modelos/sam2.1_hiera_tiny.pt ../privado/mascara-ID.json
   ```

3. Importá `mascara-ID.json` en la misma sesión. Compará con el borde que marcaste de forma independiente. Si la máscara incluye otra prenda, corta una manga o sigue una franja, descartala, corregí las marcas y exportá un pedido nuevo. Nunca cambies el identificador para reutilizar una respuesta.

El comando usa CPU por defecto. Para probar una instalación compatible con CUDA, agregá `--device cuda`. El script no descarga pesos, no abre un servicio ni envía datos. Los archivos quedan en tu equipo. Conservá los que necesites en un lugar privado y eliminá el resto, incluidas las copias en Descargas.

## Entorno opcional y procedencia

Preparalo fuera de Hilván. Meta recomienda Ubuntu en WSL para Windows. Seguí la [instalación de Meta](https://github.com/facebookresearch/sam2#installation) y elegí una pareja compatible y actualizada de [PyTorch y TorchVision](https://pytorch.org/get-started/locally/). La instalación inicial puede requerir varios GB. Separá el entorno para que no cambie las dependencias de la mesa.

- El [código de Meta](https://github.com/facebookresearch/sam2/tree/2b90b9f) y los [pesos](https://github.com/facebookresearch/sam2#license) tienen licencia Apache 2.0. El paquete declara versión 1.0. El modelo elegido es **SAM 2.1 Hiera Tiny**, de 38,9 millones de parámetros, del 29 de septiembre de 2024. Usá el [archivo oficial de 156 MB](https://huggingface.co/facebook/sam2.1-hiera-tiny/blob/main/sam2.1_hiera_tiny.pt). El adaptador verifica su SHA-256 `7402e0d864fa82708a20fbd15bc84245c2f26dff0eb43a4b5b93452deb34be69` antes de cargarlo. Otros pesos y formatos quedan fuera de este ensayo.
- Los [mínimos declarados](https://github.com/facebookresearch/sam2/blob/main/setup.py) son Python 3.10, [torch](https://github.com/pytorch/pytorch/blob/main/LICENSE) 2.5.1 y [torchvision](https://github.com/pytorch/vision/blob/main/LICENSE) 0.20.1 (familia BSD), [NumPy](https://github.com/numpy/numpy/blob/main/LICENSE.txt) 1.24.4 (BSD), [tqdm](https://github.com/tqdm/tqdm/blob/master/LICENCE) 4.66.1 (MIT y excepciones MPL 2.0), [hydra-core](https://github.com/facebookresearch/hydra/blob/main/LICENSE) 1.3.2 e [iopath](https://github.com/facebookresearch/iopath/blob/main/LICENSE) 0.1.10 (MIT), y [Pillow](https://github.com/python-pillow/Pillow/blob/main/LICENSE) 9.4.0 (MIT-CMU). La extensión opcional de CUDA usa [cc_torch](https://github.com/facebookresearch/sam2/blob/main/LICENSE_cctorch) con BSD de tres cláusulas. Podés omitir su compilación con `SAM2_BUILD_CUDA=0`. Revisá por separado las bibliotecas incluidas en los binarios concretos y las condiciones de CUDA antes de redistribuir un entorno.
- Los conjuntos de entrenamiento tienen condiciones propias. Meta identifica [SA-V](https://github.com/facebookresearch/sam2/blob/main/sav_dataset/README.md) con CC BY 4.0 y [SA-1B](https://github.com/facebookresearch/segment-anything#dataset) con licencia de investigación. Este flujo de inferencia prescinde de los conjuntos de entrenamiento, del servidor de demostración y de sus recursos. Hilván distribuye únicamente su adaptador y sus pruebas.

### Instalar la ventana opcional

En Windows x64 con WebView2 Runtime y el compilador de .NET Framework, prepará el entorno de Python que se detalla más abajo. Colocá los pesos oficiales en `%LOCALAPPDATA%\Hilvan\SAM2\sam2.1_hiera_tiny.pt`. Desde PowerShell, en la raíz de Hilván, ejecutá `.\herramientas\sam2\instalar-mesa.ps1`. El instalador descarga el [SDK de WebView2](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.4402.50), comprueba su huella, compila la ventana y copia el adaptador en la carpeta local del usuario. Repetilo con la ventana cerrada cuando cambien la ventana o los scripts de Python. El iniciador abre la mesa común si falta el complemento.

## Intercambio y límites

`HilvanSAM2Entrada1` lleva `id` hexadecimal, ancho y alto en píxeles (`width`, `height`), `sha256` del PNG, `box` con las dos esquinas opuestas ordenadas de izquierda a derecha y de arriba abajo, y `points` como ternas de x, y, etiqueta (1 prenda, 0 fondo). Las coordenadas son fracciones de la imagen completa con origen arriba a la izquierda. Se aceptan hasta 128 marcas, JSON de 64 KiB, PNG fijo de 80 MB, 16 millones de píxeles y 16.384 px por lado.

El [predictor de imagen](https://github.com/facebookresearch/sam2/blob/main/notebooks/image_predictor_example.ipynb) recibe la caja y las marcas en píxeles. `HilvanSAM2Mascara1` conserva identificador y dimensiones y agrega `outline`, el polígono exterior simplificado de 3 a 512 pares normalizados, sin repetir el primero. No guarda la foto ni la máscara binaria. Se descartan huecos e islas pequeños. Si en conjunto superan el 2 % del área exterior, si la simplificación cambia el área más del 5 %, si aparecen cruces o si se contradice una marca, el adaptador rechaza el resultado. Son límites de representación, sin valor de precisión textil.

## Qué se probó

En la ventana de Windows se simuló el evento de pegado de las dos fotos de control y se ejecutó SAM 2.1 real. Se obtuvieron 179 vértices en la toma puesta y 166 en la extendida. El primer análisis con carga tardó unos 10,5 s y el segundo 0,7 s en el equipo del ensayo. Queda comprobar el atajo físico con distintas aplicaciones de origen. Para probar el canal con datos ficticios, ejecutá `node fuente/test-sam2-edge.cjs Hilvan.html` y `python -B -m unittest discover -s herramientas/sam2 -p "test_*.py"`.

Desde la raíz, con Python, NumPy y Pillow, ejecutá `python -B herramientas/sam2/test_segmentar.py -v`. La prueba usa un PNG ficticio y un predictor simulado para comprobar la lectura, el búfer RGB escribible, el cálculo de coordenadas, los rechazos y el contorno de una máscara sintética.

También se ejecutó el predictor real de Meta (revisión `2b90b9f`) en Windows con Python 3.12.13, PyTorch 2.10.0 y TorchVision 0.25.0 para CUDA 12.8, NumPy 2.3.5 y Pillow 13.0.0. Se usó una RTX 3060 Ti de 8 GB con la extensión de posprocesamiento opcional desactivada.

Para repetir la instalación en un equipo compatible, usá PowerShell en la raíz de una copia del código de Meta, fuera de Hilván. Estos comandos requieren [uv](https://docs.astral.sh/uv/), crean un entorno nuevo e instalan la pareja de [paquetes oficiales de PyTorch](https://pytorch.org/get-started/previous-versions/) del ensayo. Elegí una ruta libre para el entorno.

```powershell
$entorno = Join-Path $env:LOCALAPPDATA 'Hilvan\SAM2\venv'
uv venv --python 3.12 --managed-python $entorno
$python = Join-Path $entorno 'Scripts\python.exe'
uv pip install --python $python --torch-backend cu128 torch==2.10.0 torchvision==0.25.0 numpy==2.3.5 pillow==13.0.0 hydra-core iopath tqdm setuptools wheel
$env:SAM2_BUILD_CUDA = '0'
uv pip install --python $python --no-build-isolation --no-deps .
uv pip check --python $python
```

El ajuste desactiva la compilación de la extensión. Al volver a la raíz de Hilván en la misma ventana, reemplazá `python` por `& $python` en el comando del adaptador y agregá `--device cuda` para procesar en la GPU. Hilván no instala ni descarga estas dependencias al abrir la mesa.

En las [dos fotos de control](validacion.md#campera-puesta-y-control-extendido), Edge sin conexión exportó cada pedido y su PNG, se ejecutó el adaptador y se importó y confirmó cada contorno. El acuerdo de área (intersección dividida por unión) compara el polígono final con la referencia manual previa. Las marcas de guía se eligieron visualmente sin extraer puntos de esa referencia.

| Toma | Marcas además del recuadro | Vértices | Acuerdo de área | Proceso con carga |
| --- | ---: | ---: | ---: | ---: |
| Puesta | 10 | 254 | 96,3 % | 7,79 s |
| Extendida | 5 | 176 | 98,4 % | 7,84 s |

En otra ejecución instrumentada, la segmentación con el predictor cargado tardó 0,58 y 0,48 s, respectivamente. PyTorch registró un máximo de 598 MiB asignados y 838 MiB reservados en la GPU. Son mediciones puntuales del proceso. No indican la memoria total del sistema ni el rendimiento en otros equipos.

La entrada por máscara conserva la toma puesta o clasifica la vista como parcial por precaución. Los detalles se confirmaron manualmente y se mantuvo la forma de las bases. Ambas copias reabrieron con ocho piezas cerradas, igual escala, JSON, SVG y DXF. Quedan por evaluar más prendas, referencias de otros anotadores y el calce con medidas reales.
