"""Adaptador local de Hilván para una imagen y SAM 2.1 Hiera Tiny."""
import argparse
import hashlib
import io
import json
import re
from pathlib import Path

import numpy as np
from PIL import Image


CHECKPOINT_SHA256 = "7402e0d864fa82708a20fbd15bc84245c2f26dff0eb43a4b5b93452deb34be69"


def unit(value):
    return type(value) in (int, float) and 0 <= value <= 1


def validate(data):
    keys = {"version", "id", "width", "height", "sha256", "box", "points"}
    if not isinstance(data, dict) or set(data) != keys or data["version"] != "HilvanSAM2Entrada1":
        raise ValueError("Se requiere una entrada HilvanSAM2Entrada1.")
    for key, length in (("id", 32), ("sha256", 64)):
        value = data[key]
        if not isinstance(value, str) or len(value) != length or not re.fullmatch("[0-9a-f]+", value):
            raise ValueError(f"Campo {key} inválido.")
    width, height = data["width"], data["height"]
    if not all(type(n) is int and 1 <= n <= 16384 for n in (width, height)) or width * height > 16_000_000:
        raise ValueError("Tamaño fuera del límite de 16 Mpx o 16384 px por lado.")
    box = data["box"]
    if (not isinstance(box, list) or len(box) != 4 or not all(map(unit, box))
            or box[0] >= box[2] or box[1] >= box[3]):
        raise ValueError("Recuadro inválido.")
    points = data["points"]
    if not isinstance(points, list) or len(points) > 128:
        raise ValueError("Se admiten hasta 128 marcas.")
    for point in points:
        if (not isinstance(point, list) or len(point) != 3 or not all(map(unit, point[:2]))
                or type(point[2]) is not int or point[2] not in (0, 1)):
            raise ValueError("Marca inválida.")


def read_input(request, photo):
    if request.stat().st_size > 65536 or photo.stat().st_size > 80_000_000:
        raise ValueError("Entrada demasiado grande.")
    data = json.loads(request.read_text(encoding="utf-8"))
    validate(data)
    return data, decode_image(data, photo.read_bytes())


def decode_image(data, raw):
    """Verificar el PNG contra el pedido ya validado y convertirlo a RGB."""
    if hashlib.sha256(raw).hexdigest() != data["sha256"]:
        raise ValueError("El PNG no corresponde a este pedido.")
    with Image.open(io.BytesIO(raw), formats=["PNG"]) as image:
        if image.size != (data["width"], data["height"]) or image.n_frames != 1:
            raise ValueError("Se esperaba una imagen fija del tamaño indicado.")
        # TorchVision comparte el búfer con PyTorch. Pillow expone uno de solo lectura.
        return np.array(image.convert("RGB"), copy=True)


def load_predictor(checkpoint, device):
    # Verificar el archivo local antes de que PyTorch lo deserialice.
    digest = hashlib.sha256()
    with checkpoint.open("rb") as f:
        while chunk := f.read(1024 * 1024):
            digest.update(chunk)
    if digest.hexdigest() != CHECKPOINT_SHA256:
        raise ValueError("Se requieren los pesos oficiales de SAM 2.1 Hiera Tiny.")
    from sam2.build_sam import build_sam2
    from sam2.sam2_image_predictor import SAM2ImagePredictor

    model = build_sam2("configs/sam2.1/sam2.1_hiera_t.yaml", str(checkpoint), device=device)
    return SAM2ImagePredictor(model)


def rings(mask):
    """Encadenar bordes de píxel orientados con el interior a la derecha."""
    edges = {}
    for axis in (0, 1):
        steps = np.diff(mask, axis=axis, prepend=np.int8(0), append=np.int8(0))
        if np.count_nonzero(steps) > 100_000:
            raise ValueError("Máscara demasiado fragmentada.")
        rows, cols = np.nonzero(steps)
        for y, x in zip(rows.tolist(), cols.tolist()):
            a, b = (x, y), (x + 1 - axis, y + axis)
            if (steps[y, x] < 0) != bool(axis):
                a, b = b, a
            edges.setdefault(a, []).append(b)
    while edges:
        start = current = next(iter(edges))
        path = []
        while True:
            choices = edges[current]
            if len(choices) > 1 and path:
                x, y = current
                px, py = path[-1]
                following = (x - (y - py), y + x - px)
                choices.remove(following)
            else:
                following = choices.pop()
            if not choices:
                del edges[current]
            path.append(current)
            current = following
            if current == start:
                break
        yield path


def simplify(path, tolerance):
    """Douglas-Peucker sobre dos arcos del perímetro cerrado, en píxeles."""
    points = np.asarray(path + path[:1], dtype=float)
    split = np.argmax(((points - points[0]) ** 2).sum(axis=1))
    stack = [(split, len(path)), (0, split)]
    result = []
    while stack:
        i, j = stack.pop()
        if j > i + 1:
            delta = points[j] - points[i]
            offsets = points[i+1:j] - points[i]
            t = np.clip((offsets @ delta) / max(1, delta @ delta), 0, 1)
            distances = ((offsets - t[:, None] * delta) ** 2).sum(axis=1)
            far = np.argmax(distances)
            if distances[far] > tolerance ** 2:
                k = i + 1 + far
                stack.extend(((k, j), (i, k)))
                continue
        result.append(path[i])
        if len(result) > 512:
            raise ValueError("Borde demasiado complejo. Revisá las marcas.")
    return result


def area(path):
    return sum(x * v - y * u for (x, y), (u, v) in zip(path, path[1:] + path[:1])) / 2


def simple(path):
    def cross(a, b, c):
        return (b[0]-a[0]) * (c[1]-a[1]) - (b[1]-a[1]) * (c[0]-a[0])

    edges = list(zip(path, path[1:] + path[:1]))
    for i, (a, b) in enumerate(edges):
        for j in range(i+2, len(edges)):
            if i == 0 and j == len(edges)-1:
                continue
            c, d = edges[j]
            if any(max(min(a[k], b[k]), min(c[k], d[k])) >
                   min(max(a[k], b[k]), max(c[k], d[k])) for k in (0, 1)):
                continue
            if (cross(a, b, c) * cross(a, b, d) <= 0 and
                    cross(c, d, a) * cross(c, d, b) <= 0):
                return False
    return True


def outline(mask):
    height, width = mask.shape
    loops = [(area(path), path) for path in rings(mask.astype(np.int8))]
    if not loops:
        raise ValueError("SAM 2 devolvió una máscara vacía.")
    size, main = max(loops, key=lambda item: item[0])
    if size < 16 or sum(abs(a) for a, _ in loops) > 1.02 * size or size >= width * height:
        raise ValueError("No hay un único exterior fiable. Revisá el recuadro y las marcas.")
    path = simplify(main, max(1, max(width, height) / 1024))
    if len(path) < 3 or abs(area(path) - size) > size * 0.05 or not simple(path):
        raise ValueError("La simplificación alteró el contorno. Revisá las marcas.")
    return [[x / width, y / height] for x, y in path]


def inside(path, x, y):
    result = False
    for (a, b), (c, d) in zip(path, path[1:] + path[:1]):
        if (b > y) != (d > y) and x < a + (c - a) * (y - b) / (d - b):
            result = not result
    return result


def segment(predictor, data, image):
    w, h = data["width"], data["height"]
    points = np.asarray(data["points"], dtype=np.float32)
    predictor.set_image(image)
    masks, _, _ = predictor.predict(
        box=np.asarray(data["box"], dtype=np.float32) * [w, h, w, h],
        point_coords=points[:, :2] * [w, h] if points.size else None,
        point_labels=points[:, 2].astype(np.int32) if points.size else None,
        multimask_output=False,
    )
    if masks.shape != (1, h, w) or not np.all((masks == 0) | (masks == 1)):
        raise ValueError("Se esperaba una máscara binaria del tamaño de la foto.")
    path = outline(masks[0])
    if any(inside(path, x, y) != label for x, y, label in data["points"]):
        raise ValueError("El contorno contradice las marcas. Separalas del borde y volvé a probar.")
    return {"version": "HilvanSAM2Mascara1", "id": data["id"], "width": w, "height": h,
            "outline": path}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("entrada", "png", "pesos", "salida"):
        parser.add_argument(name, type=Path)
    parser.add_argument("--device", choices=("cpu", "cuda"), default="cpu")
    args = parser.parse_args()
    try:
        if args.salida.exists():
            raise ValueError("La salida ya existe. Elegí otro nombre.")
        data, image = read_input(args.entrada, args.png)
        predictor = load_predictor(args.pesos, args.device)
        import torch
        with torch.inference_mode():
            result = segment(predictor, data, image)
        with args.salida.open("x", encoding="utf-8") as target:
            json.dump(result, target, allow_nan=False)
    except (OSError, ValueError, ImportError, RuntimeError, AssertionError) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
