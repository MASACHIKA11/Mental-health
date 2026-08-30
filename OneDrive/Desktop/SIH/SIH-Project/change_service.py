"""Lightweight, evidence-first before/after comparison for SATQuery-AI."""

from __future__ import annotations

from pathlib import Path

import numpy as np
import rasterio


def _common(a: np.ndarray, b: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Center-crop arrays to a shared extent without resampling scientific inputs."""
    height, width = min(a.shape[-2], b.shape[-2]), min(a.shape[-1], b.shape[-1])
    return a[..., :height, :width].astype(np.float32), b[..., :height, :width].astype(np.float32)


def normalized_mean_absolute_difference(before: np.ndarray, after: np.ndarray) -> float:
    """A 0..1 relative pixel-difference score, not a semantic change label."""
    before, after = _common(before, after)
    finite = np.concatenate((before[np.isfinite(before)], after[np.isfinite(after)]))
    if not finite.size:
        raise ValueError("Images do not contain finite values")
    scale = np.percentile(np.abs(finite), 98)
    return float(np.clip(np.mean(np.abs(after - before)) / max(scale, 1e-6), 0, 1))


def raster_change_score(before_path: Path, after_path: Path, indexes: tuple[int, ...]) -> float:
    with rasterio.open(before_path) as before_source, rasterio.open(after_path) as after_source:
        if before_source.count < max(indexes) or after_source.count < max(indexes):
            raise ValueError("Uploaded TIFF does not contain required bands for comparison")
        before = before_source.read(indexes)
        after = after_source.read(indexes)
    return normalized_mean_absolute_difference(before, after)


def compare_probabilities(before: dict[str, float], after: dict[str, float]) -> list[dict[str, float | str]]:
    labels = before.keys() | after.keys()
    changes = [
        {"label": label, "before": float(before.get(label, 0)), "after": float(after.get(label, 0)), "delta": float(after.get(label, 0) - before.get(label, 0))}
        for label in labels
    ]
    return sorted(changes, key=lambda item: abs(float(item["delta"])), reverse=True)


def change_summary(s2_score: float, s1_score: float, probability_changes: list[dict[str, float | str]]) -> str:
    strongest = probability_changes[0] if probability_changes else None
    visual = "Measurable visual differences are present" if s2_score >= 0.05 else "Only limited visual difference is measured"
    sar = " and SAR backscatter also differs" if s1_score >= 0.05 else ""
    if not strongest:
        return f"{visual}{sar}."
    direction = "increased" if float(strongest["delta"]) >= 0 else "decreased"
    return f"{visual}{sar}. The largest land-cover probability shift is {strongest['label']}, which {direction} by {abs(float(strongest['delta'])) * 100:.1f} percentage points. Exact physical cause cannot be established from these inputs alone."
