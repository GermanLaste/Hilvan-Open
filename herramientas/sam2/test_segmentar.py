"""Pruebas locales de intercambio y geometría. No ejecutan SAM 2."""
import hashlib
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import Mock

import numpy as np
from PIL import Image

import segmentar as sam


class Intercambio(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.png = Path(tmp.name) / "foto.png"
        self.request = Path(tmp.name) / "pedido.json"
        Image.new("RGBA", (80, 40), "white").save(self.png)
        self.data = {
            "version": "HilvanSAM2Entrada1", "id": "ba" * 16,
            "width": 80, "height": 40, "box": [0, 0.25, 1, 0.75],
            "points": [[0.5, 0.5, 1], [0.125, 0.5, 0]],
            "sha256": hashlib.sha256(self.png.read_bytes()).hexdigest(),
        }
        self.request.write_text(json.dumps(self.data), encoding="utf-8")

    def test_lectura(self):
        for change in ({"id": "a"}, {"width": True}, {"height": -1}, {"box": []},
                       {"points": [[0, 0, True]]}, {"points": [[1.1, 0, 0]]},
                       {"box": [0, 1, 1, 0]}, {"points": [[0, float("nan"), 0]]},
                       {"points": [[0, 0, 1]] * 129}, {"ruta": "x"}):
            with self.subTest(change=change), self.assertRaises(ValueError):
                sam.validate(self.data | change)
        with self.assertRaisesRegex(ValueError, "pesos oficiales"):
            sam.load_predictor(self.png, "cpu")
        self.request.write_text(json.dumps(self.data | {"width": 81}), encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "tamaño"):
            sam.read_input(self.request, self.png)
        Image.new("RGB", (80, 40), "black").save(self.png)
        with self.assertRaisesRegex(ValueError, "no corresponde"):
            sam.read_input(self.request, self.png)

    def test_predictor_simulado(self):
        data, image = sam.read_input(self.request, self.png)
        self.assertEqual(image.shape, (40, 80, 3))
        self.assertTrue(image.flags.writeable)
        self.assertEqual(image.dtype, np.uint8)
        self.assertTrue(np.all(image == 255))
        predictor = Mock()
        mask = np.zeros((1, 40, 80), dtype=np.float32)
        mask[0, 10:30, 20:60] = 1
        predictor.predict.return_value = mask, None, None
        result = sam.segment(predictor, data, image)
        self.assertEqual(result, {
            "version": "HilvanSAM2Mascara1", "id": data["id"], "width": 80, "height": 40,
            "outline": [[.25, .25], [.75, .25], [.75, .75], [.25, .75]],
        })
        predictor.set_image.assert_called_once_with(image)
        args = predictor.predict.call_args.kwargs
        np.testing.assert_array_equal(args["box"], [0, 10, 80, 30])
        np.testing.assert_array_equal(args["point_coords"], [[40, 20], [10, 20]])
        np.testing.assert_array_equal(args["point_labels"], [1, 0])
        self.assertFalse(args["multimask_output"])
        sam.segment(predictor, data | {"points": []}, image)
        self.assertIsNone(predictor.predict.call_args.kwargs["point_coords"])
        with self.assertRaisesRegex(ValueError, "contradice"):
            sam.segment(predictor, data | {"points": [[0.5, 0.5, 0]]}, image)
        mask[0, 0, 0] = np.nan
        with self.assertRaisesRegex(ValueError, "binaria"):
            sam.segment(predictor, data, image)

    def test_contorno(self):
        mask = np.zeros((100, 200), dtype=bool)
        for invalid in (mask, ~mask):
            with self.assertRaises(ValueError):
                sam.outline(invalid)
        mask[10:85, 50:150] = True
        mask[10:45, 10:190] = True
        path = sam.outline(mask)
        self.assertEqual(len(path), 8)
        self.assertAlmostEqual(sam.area(path), mask.mean(), delta=.01)
        self.assertFalse(sam.inside(path, .1, .6))
        self.assertTrue(sam.inside(path, .1, .3))
        self.assertFalse(sam.simple([(1, 1), (0, 0), (1, 0), (0, 1)]))
        mask[50:80, 60:140] = False
        with self.assertRaises(ValueError):
            sam.outline(mask)
        mask[:, 99:101] = False
        with self.assertRaises(ValueError):
            sam.outline(mask)


if __name__ == "__main__":
    unittest.main()
