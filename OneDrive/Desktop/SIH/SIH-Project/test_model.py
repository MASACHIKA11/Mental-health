from pathlib import Path

import torch

from inference import BigEarthNetInferenceService

S1_FILE = Path(
    r"data\extracted\s1\BigEarthNet-S1-10%\S1B_IW_GRDH_1SDV_20170612T165809"
    r"\S1B_IW_GRDH_1SDV_20170612T165809_33UUP_26_57"
    r"\S1B_IW_GRDH_1SDV_20170612T165809_33UUP_26_57_allbands.tif"
)

S2_FILE = Path(
    r"data\extracted\s2\BigEarthNet-S2-10%\S2A_MSIL2A_20170613T101031_N9999_R022_T33UUP"
    r"\S2A_MSIL2A_20170613T101031_N9999_R022_T33UUP_26_57"
    r"\S2A_MSIL2A_20170613T101031_N9999_R022_T33UUP_26_57_allbands.tif"
)

print("Loading model...")

inference_service = BigEarthNetInferenceService()
model = inference_service.model
device = inference_service.device

print("MODEL LOADED!")
print("Device:", device)

if torch.cuda.is_available():
    print("GPU:", torch.cuda.get_device_name(0))


# ---------------------------------------------------------
# LOAD THE 12 OFFICIAL BANDS
# ---------------------------------------------------------

bands = inference_service.bands

print("\nBands:")
print(bands)

print("\nGetting official normalization...")
print("Mean:", inference_service.normalization.mean)
print("Std :", inference_service.normalization.std)

img = inference_service.prepare_image(S1_FILE, S2_FILE)

print("\nFinal model input:")
print("Shape:", img.shape)
print("Device:", img.device)


# ---------------------------------------------------------
# INFERENCE
# ---------------------------------------------------------

print("\nRunning model...")

probabilities_by_label = inference_service.predict(S1_FILE, S2_FILE)

print("\n==============================")
print("BIGEARTHNET PREDICTIONS")
print("==============================")

results = []

for label, probability in probabilities_by_label.items():
    results.append((label, probability))

results.sort(key=lambda x: x[1], reverse=True)

for label, probability in results:
    print(f"{label:35s} {probability:.4f}")

print("==============================")
print("TOP PREDICTIONS")
print("==============================")

for label, probability in results[:5]:
    print(f"{label:35s} {probability:.4f}")
