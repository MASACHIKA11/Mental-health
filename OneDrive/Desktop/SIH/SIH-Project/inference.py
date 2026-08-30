"""Shared BigEarthNet v2 inference pipeline for SATQuery-AI.

The processing here is extracted unchanged from ``test_model.py`` so both the
command-line check and API use the same model, band order, interpolation, and
normalization.
"""

import sys
from pathlib import Path

import rasterio
import torch
from torchvision import transforms


PROJECT_ROOT = Path(__file__).resolve().parent
TRAINING_SCRIPTS = PROJECT_ROOT / "reben-training-scripts"
if str(TRAINING_SCRIPTS) not in sys.path:
    sys.path.insert(0, str(TRAINING_SCRIPTS))

from configilm.extra.BENv2_utils import NEW_LABELS, STANDARD_BANDS, stack_and_interpolate
from configilm.extra.DataModules.BENv2_DataModule import BENv2DataModule
from reben_publication.BigEarthNetv2_0_ImageClassifier import BigEarthNetv2_0_ImageClassifier


MODEL_PATH = PROJECT_ROOT / "models" / "resnet50-all-v0.2.0"
S2_BANDS = [
    "B01", "B02", "B03", "B04", "B05", "B06", "B07", "B08", "B8A", "B09", "B11", "B12",
]


class BigEarthNetInferenceService:
    """Loads the pretrained model once and performs inference for TIFF pairs."""

    def __init__(self, model_path: Path = MODEL_PATH) -> None:
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.model = BigEarthNetv2_0_ImageClassifier.from_pretrained(str(model_path))
        self.model = self.model.to(self.device)
        self.model.eval()
        self.bands = STANDARD_BANDS[12]
        self.normalization = self._official_normalization()

    @staticmethod
    def _official_normalization() -> transforms.Normalize:
        """Retrieve the official BigEarthNet v2 normalization unchanged."""
        dm = BENv2DataModule(
            data_dirs={},
            batch_size=1,
            num_workers_dataloader=0,
            img_size=(12, 120, 120),
        )
        norm_transforms = [
            transform
            for transform in dm.train_transform.transforms
            if isinstance(transform, transforms.Normalize)
        ]
        if len(norm_transforms) != 1:
            raise RuntimeError(
                f"Expected exactly one Normalize transform, found {len(norm_transforms)}"
            )
        return norm_transforms[0]

    def prepare_image(self, s1_file: Path, s2_file: Path) -> torch.Tensor:
        """Apply the exact TIFF loading and preprocessing from test_model.py."""
        data = {}

        with rasterio.open(s1_file) as src:
            s1 = src.read()
        with rasterio.open(s2_file) as src:
            s2 = src.read()

        # S1 = VV, VH
        data["VV"] = s1[0]
        data["VH"] = s1[1]

        # S2 band order in the BigEarthNet TIFF
        for i, band in enumerate(S2_BANDS):
            data[band] = s2[i]

        img = stack_and_interpolate(
            data,
            order=self.bands,
            img_size=120,
            upsample_mode="nearest",
        )
        img = img.float()
        img = self.normalization(img)
        return img.unsqueeze(0).to(self.device)

    def predict(self, s1_file: Path, s2_file: Path) -> dict[str, float]:
        """Return the 19 BigEarthNet label probabilities for a TIFF pair."""
        img = self.prepare_image(s1_file, s2_file)
        with torch.no_grad():
            logits = self.model(img)
            probabilities = torch.sigmoid(logits)

        values = probabilities.squeeze(0).cpu().tolist()
        return {label: float(probability) for label, probability in zip(NEW_LABELS, values)}
