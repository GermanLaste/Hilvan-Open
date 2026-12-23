# SewFormer · Vista local de una predicción

Después de pegar la foto, abrí **Otras herramientas → Ver piezas de un archivo externo (JSON)** y elegí **Abrir predicción**. Seleccioná el archivo `_predicted_single_specification.json` de la salida externa. Comprobá que corresponda a la foto actual. El archivo carece de una vinculación verificable con la foto.

- Elegí un panel para ver su forma. Las vistas individuales se ajustan al espacio disponible.
- Elegí una unión para ver ambos contornos con el mismo aumento y los dos bordes resaltados. El porcentaje indica la diferencia de recorrido respecto del mayor. Un cero no comprueba que los bordes deban coserse. Si el archivo trae la lista de uniones vacía, sólo se muestran los paneles.
- **Quitar vista** descarta el resultado. También se descarta al cambiar de foto. La vista es temporal y queda fuera del proyecto, del historial, del catálogo y del DXF.

Hilván lee el JSON sin conexión y sin instalar Python. La vista no ejecuta el modelo ni transforma sus coordenadas en medidas del taller. Para evaluar calce hacen falta medidas reales y una muestra. No usar la predicción para corte.

## Intercambio

El [lector propio](../fuente/sewformer.js) sigue [las salidas de inferencia](https://github.com/sail-sg/sewformer/blob/281202a70d36eab81c9c4aca173b7e9461a22372/Sewformer/data/dataset.py), el [conversor de paneles](https://github.com/sail-sg/sewformer/blob/281202a70d36eab81c9c4aca173b7e9461a22372/Sewformer/data/pattern_converter.py) y el [serializador](https://github.com/sail-sg/sewformer/blob/281202a70d36eab81c9c4aca173b7e9461a22372/SewFactory/packages/pattern/core.py). Acepta hasta 256 KiB y el perfil de la [configuración de prueba](https://github.com/sail-sg/sewformer/blob/281202a70d36eab81c9c4aca173b7e9461a22372/Sewformer/configs/test.yaml).

| Campo | Comprobación |
|---|---|
| `properties` | `curvature_coords` igual a `relative` y `units_in_meter` igual a 100 como marca de formato. Se omiten escala física y transformaciones 3D. |
| `pattern.panel_order` y `pattern.panels` | De 1 a 23 identificadores distintos, con un panel por cada uno. |
| `vertices` y `edges` | Entre 3 y 14 vértices por panel. Los índices de `endpoints` avanzan desde cero y vuelven al primero. Un panel abierto invalida el archivo entero. |
| `curvature` opcional | Control cuadrático en coordenadas locales del borde. Se invierte Y y se convierte a Bézier cúbica para usar el cálculo de la mesa. Se comprueban superficie y cruces por muestreo, con las limitaciones de esa aproximación. |
| `pattern.stitches` | Hasta 28 pares de referencias `panel` y `edge` existentes, sin reutilizar un borde. Para leer la vista, contá paneles y bordes desde 1. |

## Entorno externo y licencias

Se consultó [SewFormer de Liu y colaboradores, SIGGRAPH Asia 2023, revisión 281202a](https://github.com/sail-sg/sewformer/tree/281202a70d36eab81c9c4aca173b7e9461a22372). La revisión no incluye una licencia general identificable. Tampoco se verificó una licencia para los [pesos del checkpoint 37, 551 MB, revisión 2f8d56f](https://huggingface.co/liulj/sewformer/tree/2f8d56f8f9978b5040a46df471c5e0691555f77c) ni para [SewFactory, 290 GB](https://huggingface.co/datasets/liulj/sewfactory). Hay una [consulta sobre la licencia de los datos](https://github.com/sail-sg/sewformer/issues/26). Hilván no distribuye ni descarga estos recursos. Antes de usarlos o redistribuirlos, confirmar los permisos correspondientes con sus titulares.

El [entorno publicado](https://github.com/sail-sg/sewformer/blob/281202a70d36eab81c9c4aca173b7e9461a22372/Sewformer/environment.yaml) indica Python 3.10 y pytorch-cuda 12.1. Incluye [PyTorch](https://github.com/pytorch/pytorch/blob/main/LICENSE) y [torchvision](https://github.com/pytorch/vision/blob/main/LICENSE) con términos tipo BSD, torchaudio, [OpenCV](https://github.com/opencv/opencv/blob/4.x/LICENSE) y [paquetes adicionales](https://github.com/sail-sg/sewformer/blob/281202a70d36eab81c9c4aca173b7e9461a22372/Sewformer/requirements.txt), entre ellos W&B y [CairoSVG](https://github.com/Kozea/CairoSVG/blob/main/LICENSE). [CUDA 12.1 tiene condiciones propias](https://docs.nvidia.com/cuda/archive/12.1.0/eula/index.html). Faltan fijar las versiones de los paquetes, revisar las licencias de los binarios y dependencias transitivas y medir RAM, VRAM y tiempos. El tamaño del checkpoint no determina la memoria necesaria.

En una instalación autorizada y aislada, la ruta de [inferencia para fotos](https://github.com/sail-sg/sewformer/blob/281202a70d36eab81c9c4aca173b7e9461a22372/Sewformer/inference.py) desde `Sewformer/` es `python inference.py -c configs/test.yaml -d entrada -t real -o salida`. Procesa cada imagen a 384 × 384 con relleno y copia el original a la subcarpeta de resultados. Mantené ambas carpetas fuera del repositorio. Antes de probar con datos propios, verificá el funcionamiento aislado de la red con imágenes ficticias. No hace falta generar el dataset ni simular en Maya para leer el JSON.

## Pruebas y próximo ensayo

- `node fuente/test-rapido.cjs --caso sewformer` comprueba la orientación de curvas, paneles, pares y rechazo de entradas inválidas.
- `node fuente/test-sewformer-edge.cjs fuente/plantilla.html` comprueba con dos paneles ficticios el dibujo, una diferencia conocida del 10 %, el descarte, la edición intacta y el cambio de foto en dos anchos de pantalla sin red.

Estos ensayos cubren el adaptador. Queda ejecutar el modelo externo con permisos verificados, cotejar su JSON con la representación original y comparar las piezas y uniones con referencias independientes.
