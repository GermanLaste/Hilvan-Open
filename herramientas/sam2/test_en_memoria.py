"""Prueba sin pesos de la tubería local, con PNG en memoria y predictor simulado."""
import base64
import hashlib
import io
import json
import sys
import unittest
from contextlib import ExitStack, nullcontext, redirect_stderr
from pathlib import Path
from unittest.mock import Mock, patch

import numpy as np
from PIL import Image

import en_memoria as api


class TestWorker(unittest.TestCase):
    def setUp(self):
        png = io.BytesIO()
        Image.new("RGB", (64, 48), "white").save(png, format="PNG")
        raw = png.getvalue()
        self.data = {
            "version": "HilvanSAM2Entrada1", "id": "a" * 32,
            "width": 64, "height": 48, "box": [0, 0, 1, 1], "points": [],
            "sha256": hashlib.sha256(raw).hexdigest(),
        }
        self.png = base64.b64encode(raw).decode("ascii")
        self.worker = api.Worker(Path("pesos.pt"), "auto")
        self.predictor = Mock()
        mask = np.zeros((1, 48, 64), dtype=bool)
        mask[0, 12:36, 16:48] = True
        self.predictor.predict.return_value = mask, None, None
        self.torch = Mock()
        self.torch.inference_mode = nullcontext
        self.torch.cuda.is_available.return_value = True
        stack = ExitStack()
        self.addCleanup(stack.close)
        stack.enter_context(patch.dict(sys.modules, torch=self.torch))
        self.load = stack.enter_context(patch.object(api.sam, "load_predictor", return_value=self.predictor))

    def line(self, **changes):
        packet = {"request": self.data | changes, "png": self.png}
        return json.dumps(packet).encode("utf-8") + b"\r\n"

    def send(self, lines):
        output, errors = io.BytesIO(), io.StringIO()
        with redirect_stderr(errors):
            api.serve(self.worker, io.BytesIO(lines), output)
        self.assertNotIn(self.png, errors.getvalue())
        self.assertNotIn(self.png.encode(), output.getvalue())
        return [json.loads(line) for line in output.getvalue().splitlines()]

    def test_cache_y_descarte_incluso_al_fallar(self):
        self.predictor.set_image.side_effect = lambda image: print("Aviso del modelo")
        first, bad, last = self.send(self.line() + self.line(points=[[0, 0, 1]]) + self.line(id="b"*32))
        self.load.assert_called_once_with(self.worker.checkpoint, "cuda")
        self.assertEqual(self.predictor.reset_predictor.call_count, 3)
        self.assertEqual(first, {
            "version": "HilvanSAM2Mascara1", "id": self.data["id"], "width": 64, "height": 48,
            "outline": [[.25, .25], [.75, .25], [.75, .75], [.25, .75]],
        })
        self.assertEqual(bad, {"id": self.data["id"], "error": api.BAD_MASK})
        self.assertEqual(last, first | {"id": "b"*32})

    def test_validacion_previa(self):
        invalid = [
            b"\xff\n", b"null\n", b"{\n",
            self.line().replace(b'{"request"', b'{"png":"oculto","request"'),
            self.line().replace(b'{"request"', b'{"extra":1,"request"'),
            self.line().replace(self.png.encode(), b"***"),
            b" " * 65536 + self.line(), self.line(id="dato privado"), self.line(sha256="f"*64),
            self.line(width=65), self.line(width=16385), self.line(width=8192, height=4096),
            self.line(points=[[.5, .5, 2]]),
        ]
        responses = self.send(b"".join(invalid))
        self.assertEqual(len(responses), len(invalid))
        for result in responses:
            self.assertIn(result["id"], ("", self.data["id"]))
            self.assertEqual(result["error"], api.BAD_INPUT)
        self.load.assert_not_called()

    def test_linea_excesiva_no_desincroniza(self):
        self.torch.cuda.is_available.return_value = False
        with patch.object(api, "MAX_LINE", len(self.line())):
            bad, good = self.send(b" " * 150000 + self.line() + self.line())
        self.assertEqual(bad, {"id": "", "error": api.BAD_INPUT})
        self.assertEqual(good["version"], "HilvanSAM2Mascara1")
        self.load.assert_called_once_with(self.worker.checkpoint, "cpu")

    def test_errores_del_modelo_no_filtran_datos(self):
        self.worker.device = "cpu"
        self.load.side_effect = RuntimeError(self.png)
        self.assertEqual(self.send(self.line()), [{"id": self.data["id"], "error": api.BAD_MODEL}])
        self.load.assert_called_once_with(self.worker.checkpoint, "cpu")
        self.load.side_effect = None
        self.predictor.reset_predictor.side_effect = RuntimeError(self.png)
        self.assertEqual(self.send(self.line()), [{"id": self.data["id"], "error": api.BAD_MASK}])
        self.assertIsNone(self.worker.predictor)


if __name__ == "__main__":
    unittest.main()
