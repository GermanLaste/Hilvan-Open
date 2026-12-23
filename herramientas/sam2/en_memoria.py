"""Trabajador de SAM 2.1 para el iniciador local de Hilván, un JSON por línea."""
import argparse
import base64
import json
import re
import sys
from contextlib import redirect_stdout
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path

# Con -I, cargar exclusivamente el adaptador vecino, sin habilitar el directorio actual.
spec = spec_from_file_location("segmentar", Path(__file__).with_name("segmentar.py"))
sam = module_from_spec(spec)
with redirect_stdout(sys.stderr):
    spec.loader.exec_module(sam)

MAX_PNG = 80_000_000
MAX_BASE64 = 4 * ((MAX_PNG + 2) // 3)
MAX_HEADER = 65536 + 64  # Pedido y envoltorio de la línea.
MAX_LINE = MAX_BASE64 + MAX_HEADER
BAD_INPUT = "Revisá el pedido y el PNG de SAM 2."
BAD_MODEL = "No pude iniciar SAM 2. Revisá la instalación y los pesos locales."
BAD_MASK = "No pude separar la prenda. Revisá el recuadro y las marcas."


def unique_keys(pairs):
    obj = dict(pairs)
    if len(obj) != len(pairs):
        raise ValueError("Clave repetida.")
    return obj


class Worker:
    def __init__(self, checkpoint, device):
        self.checkpoint = checkpoint
        self.device = device
        self.predictor = None

    def process(self, line):
        request_id = ""
        failure = BAD_INPUT
        try:
            packet = json.loads(line.decode("utf-8"), object_pairs_hook=unique_keys)
            if not isinstance(packet, dict) or not isinstance(packet.get("request"), dict):
                raise ValueError
            data = packet["request"]
            if isinstance(data.get("id"), str) and re.fullmatch("[0-9a-f]{32}", data["id"]):
                request_id = data["id"]
            if set(packet) != {"request", "png"}:
                raise ValueError
            sam.validate(data)
            png = packet["png"]
            if (not isinstance(png, str) or len(png) > MAX_BASE64
                    or len(line) - len(png) > MAX_HEADER):
                raise ValueError
            raw = base64.b64decode(png, validate=True)
            if not raw or len(raw) > MAX_PNG:
                raise ValueError
            del packet, png
            image = sam.decode_image(data, raw)
            del raw

            failure = BAD_MODEL
            import torch
            if self.predictor is None:
                device = self.device
                if device == "auto":
                    device = "cuda" if torch.cuda.is_available() else "cpu"
                self.predictor = sam.load_predictor(self.checkpoint, device)
            failure = BAD_MASK
            with torch.inference_mode():
                try:
                    return sam.segment(self.predictor, data, image)
                finally:
                    # El modelo se reutiliza. Los datos de esta imagen se descartan
                    # incluso si se rechazó la máscara o falló la inferencia.
                    predictor, self.predictor = self.predictor, None
                    predictor.reset_predictor()
                    self.predictor = predictor
        except Exception:
            # Ni la ruta de los pesos ni detalles de la imagen salen por la tubería.
            return {"id": request_id, "error": failure}


def serve(worker, source, target):
    with redirect_stdout(sys.stderr):
        while line := source.readline(MAX_LINE + 1):
            if len(line) > MAX_LINE:
                # Descartar todo el pedido, sin tratar su cola como otro mensaje.
                while line and not line.endswith(b"\n"):
                    line = source.readline(65536)
                result = {"id": "", "error": BAD_INPUT}
            else:
                result = worker.process(line)
            del line
            target.write(json.dumps(result, allow_nan=False).encode("utf-8") + b"\n")
            target.flush()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pesos", type=Path)
    parser.add_argument("--device", choices=("auto", "cpu", "cuda"), default="auto")
    args = parser.parse_args()
    serve(Worker(args.pesos, args.device), sys.stdin.buffer, sys.stdout.buffer)
