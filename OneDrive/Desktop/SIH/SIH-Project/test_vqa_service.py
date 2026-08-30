from io import BytesIO
import unittest

from PIL import Image

from vqa_service import SmolVLMService, VLMUnavailable, validate_question


class VQAServiceTests(unittest.TestCase):
    def test_question_validation(self):
        self.assertEqual(validate_question("  Describe this scene.  "), "Describe this scene.")
        with self.assertRaises(ValueError):
            validate_question(" ")

    def test_unavailable_provider_is_isolated(self):
        def unavailable_loader():
            raise VLMUnavailable("VLM is not installed")

        service = SmolVLMService(loader=unavailable_loader)
        image = Image.new("RGB", (10, 10), "green")
        payload = BytesIO()
        image.save(payload, format="PNG")
        with self.assertRaisesRegex(VLMUnavailable, "not installed"):
            service.answer(payload.getvalue(), "Describe this scene")
        self.assertFalse(service.available)
        self.assertEqual(service.unavailable_reason, "VLM is not installed")

    def test_provider_abstraction_with_stub(self):
        class StubProcessor:
            def apply_chat_template(self, *_args, **_kwargs): return "prompt"
            def __call__(self, **_kwargs): return StubInputs()
            def decode(self, *_args, **_kwargs): return "A broad green patch is visible."
        class StubInputs(dict):
            def __init__(self): super().__init__(input_ids=__import__("torch").tensor([[1, 2]]))
            def to(self, _device): return self
        class StubModel:
            def generate(self, **_kwargs): return __import__("torch").tensor([[1, 2, 3]])
        service = SmolVLMService(loader=lambda: (StubModel(), StubProcessor(), __import__("torch").device("cpu")))
        payload = BytesIO(); Image.new("RGB", (10, 10), "green").save(payload, format="PNG")
        self.assertEqual(service.answer(payload.getvalue(), "What is visible?").answer, "A broad green patch is visible.")


if __name__ == "__main__":
    unittest.main()
