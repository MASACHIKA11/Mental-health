"""Contract checks for the temporary, four-file change-detection endpoint."""

from pathlib import Path
import unittest

from fastapi.testclient import TestClient

from main import app


ROOT = Path(__file__).parent
S1 = ROOT / "data/extracted/s1/BigEarthNet-S1-10%/S1B_IW_GRDH_1SDV_20170612T165809/S1B_IW_GRDH_1SDV_20170612T165809_33UUP_26_57/S1B_IW_GRDH_1SDV_20170612T165809_33UUP_26_57_allbands.tif"
S2 = ROOT / "data/extracted/s2/BigEarthNet-S2-10%/S2A_MSIL2A_20170613T101031_N9999_R022_T33UUP/S2A_MSIL2A_20170613T101031_N9999_R022_T33UUP_26_57/S2A_MSIL2A_20170613T101031_N9999_R022_T33UUP_26_57_allbands.tif"


class ChangeEndpointTests(unittest.TestCase):
    def test_missing_temporal_upload_is_rejected(self):
        # FastAPI validates required multipart fields before model work starts.
        with TestClient(app) as client:
            response = client.post("/change-detection", files={
                "before_s1": ("before_s1.tif", b"not a complete request", "image/tiff"),
            })
        self.assertEqual(response.status_code, 422)

    @unittest.skipUnless(S1.is_file() and S2.is_file(), "Real BigEarthNet fixture pair is unavailable")
    def test_same_observation_produces_structured_real_comparison(self):
        with TestClient(app) as client, S1.open("rb") as before_s1, S2.open("rb") as before_s2, S1.open("rb") as after_s1, S2.open("rb") as after_s2:
            response = client.post("/change-detection", files={
                "before_s1": (S1.name, before_s1, "image/tiff"),
                "before_s2": (S2.name, before_s2, "image/tiff"),
                "after_s1": (S1.name, after_s1, "image/tiff"),
                "after_s2": (S2.name, after_s2, "image/tiff"),
            })
        self.assertEqual(response.status_code, 200, response.text)
        payload = response.json()
        self.assertEqual(len(payload["before_probabilities"]), 19)
        self.assertEqual(len(payload["after_probabilities"]), 19)
        self.assertEqual(len(payload["probability_changes"]), 19)
        self.assertTrue(payload["before_s2_preview"].startswith("data:image/png;base64,"))


if __name__ == "__main__":
    unittest.main()
