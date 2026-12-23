# Separar la campera con SAM 2.1

La mesa sigue funcionando sin Python ni red. Esta opción sirve para obtener una propuesta del **borde exterior visible**. En una campera puesta, marcá torso y mangas como prenda, y manos, cara y pantalón como fondo. Revisá cuellos, axilas y puños. La silueta puede incluir partes de la persona u omitir tela. No indica costuras, holgura, centímetros ni piezas ocultas.

## Ensayo local

1. En **Delimitar campera a mano o con SAM 2**, abrí **Separar con SAM 2**. Marcá dos esquinas opuestas o aprovechá el recuadro de **Marcar → Elegir prenda**. Sin recuadro se usa la foto completa. Elegí **Prenda** y **Fondo** para agregar marcas lejos del borde. Descargá primero el PNG y después el pedido JSON. Guardalos en una carpeta privada fuera del repositorio. El PNG contiene la foto. El JSON contiene coordenadas y la huella del PNG.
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

## Intercambio y límites

`HilvanSAM2Entrada1` lleva `id` hexadecimal, ancho y alto en píxeles (`width`, `height`), `sha256` del PNG, `box` con las dos esquinas opuestas ordenadas de izquierda a derecha y de arriba abajo, y `points` como ternas de x, y, etiqueta (1 prenda, 0 fondo). Las coordenadas son fracciones de la imagen completa con origen arriba a la izquierda. Se aceptan hasta 128 marcas, JSON de 64 KiB, PNG fijo de 80 MB, 16 millones de píxeles y 16.384 px por lado.

El [predictor de imagen](https://github.com/facebookresearch/sam2/blob/main/notebooks/image_predictor_example.ipynb) recibe la caja y las marcas en píxeles. `HilvanSAM2Mascara1` conserva identificador y dimensiones y agrega `outline`, el polígono exterior simplificado de 3 a 512 pares normalizados, sin repetir el primero. No guarda la foto ni la máscara binaria. Se descartan huecos e islas pequeños. Si en conjunto superan el 2 % del área exterior, si la simplificación cambia el área más del 5 %, si aparecen cruces o si se contradice una marca, el adaptador rechaza el resultado. Son límites de representación, sin valor de precisión textil.

## Qué se probó

Desde la raíz, con Python, NumPy y Pillow, ejecutá `python -B herramientas/sam2/test_segmentar.py -v`. Se probaron la lectura de un PNG ficticio, el cálculo de coordenadas, los rechazos y el contorno de una máscara sintética con predictor simulado. La ejecución con pesos reales queda pendiente. Para medirla, registrá dispositivo, versiones, tiempo, pico de RAM y memoria de GPU, zonas omitidas y solapamiento con una anotación independiente. El tamaño de los pesos por sí solo no indica cuánta memoria de GPU se necesita.
