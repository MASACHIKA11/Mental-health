"""Optional SmolVLM2 visual-question-answering service for SATQuery-AI."""

from __future__ import annotations

from dataclasses import dataclass
from io import BytesIO
from threading import Lock
from typing import Any, Callable

import torch
from PIL import Image


MODEL_ID = "HuggingFaceTB/SmolVLM2-2.2B-Instruct"
MAX_IMAGE_EDGE = 512
MAX_NEW_TOKENS = 96
SYSTEM_PROMPT = """You analyze one top-down Sentinel-2 RGB satellite rendering.
Describe only broad, visible, high-confidence patterns in this RGB image. Do not invent roads,
buildings, crop species, exact locations, or other details that are not clearly visible. Acknowledge
uncertainty when appropriate. Do not claim to interpret unavailable spectral bands or Sentinel-1 SAR.
Answer concisely and do not present yourself as a remote-sensing specialist."""


class VLMUnavailable(RuntimeError):
    """Raised when the optional VLM dependencies or checkpoint are unavailable."""


@dataclass(frozen=True)
class VQAResult:
    answer: str
    provider: str = "smolvlm2"
    model: str = MODEL_ID
    image_source: str = "Sentinel-2 B04/B03/B02 RGB rendering"


def validate_question(question: str) -> str:
    cleaned = question.strip()
    if not cleaned:
        raise ValueError("Question must not be empty")
    if len(cleaned) > 800:
        raise ValueError("Question must be 800 characters or fewer")
    return cleaned


class SmolVLMService:
    """Lazily loads one optional VLM instance; independent of BigEarthNet inference."""

    def __init__(self, loader: Callable[[], tuple[Any, Any, torch.device]] | None = None) -> None:
        self._loader = loader or self._default_loader
        self._components: tuple[Any, Any, torch.device] | None = None
        self._load_error: str | None = None
        self._lock = Lock()

    @property
    def available(self) -> bool:
        return self._components is not None

    @property
    def unavailable_reason(self) -> str | None:
        return self._load_error

    @staticmethod
    def _default_loader() -> tuple[Any, Any, torch.device]:
        try:
            from transformers import AutoModelForImageTextToText, AutoProcessor
        except ImportError as error:
            raise VLMUnavailable("Optional VLM dependency is unavailable. Install transformers and accelerate.") from error

        if not torch.cuda.is_available():
            raise VLMUnavailable("SmolVLM2 visual analysis requires a CUDA GPU for this MVP.")
        device = torch.device("cuda")
        try:
            processor = AutoProcessor.from_pretrained(MODEL_ID)
            model = AutoModelForImageTextToText.from_pretrained(
                MODEL_ID,
                torch_dtype=torch.float16,
                low_cpu_mem_usage=True,
            ).to(device)
            model.eval()
        except Exception as error:  # Network/cache/model compatibility errors are optional-service failures.
            raise VLMUnavailable(f"SmolVLM2 could not be loaded: {error}") from error
        return model, processor, device

    def _get_components(self) -> tuple[Any, Any, torch.device]:
        if self._components is not None:
            return self._components
        with self._lock:
            if self._components is not None:
                return self._components
            try:
                self._components = self._loader()
                self._load_error = None
            except VLMUnavailable as error:
                self._load_error = str(error)
                raise
            except Exception as error:
                self._load_error = str(error)
                raise VLMUnavailable(str(error)) from error
        return self._components

    @staticmethod
    def _prepare_image(png_bytes: bytes) -> Image.Image:
        image = Image.open(BytesIO(png_bytes)).convert("RGB")
        image.thumbnail((MAX_IMAGE_EDGE, MAX_IMAGE_EDGE))
        return image

    def answer(self, s2_rgb_png: bytes, question: str) -> VQAResult:
        question = validate_question(question)
        model, processor, device = self._get_components()
        image = self._prepare_image(s2_rgb_png)
        prompt = f"{SYSTEM_PROMPT}\n\nUser question: {question}"
        messages = [{"role": "user", "content": [{"type": "image"}, {"type": "text", "text": prompt}]}]
        text = processor.apply_chat_template(messages, add_generation_prompt=True)
        inputs = processor(text=text, images=[image], return_tensors="pt").to(device)
        with torch.inference_mode():
            generated = model.generate(**inputs, max_new_tokens=MAX_NEW_TOKENS, do_sample=False)
        input_length = inputs["input_ids"].shape[-1]
        answer = processor.decode(generated[0][input_length:], skip_special_tokens=True).strip()
        if not answer:
            raise VLMUnavailable("SmolVLM2 produced an empty response")
        return VQAResult(answer=answer)
