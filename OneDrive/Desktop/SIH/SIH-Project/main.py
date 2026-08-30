"""FastAPI entry point for SATQuery-AI inference."""

from contextlib import asynccontextmanager
import base64
from io import BytesIO
from pathlib import Path
import tempfile

import numpy as np
import rasterio
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse, JSONResponse, Response
from PIL import Image
from fastapi.staticfiles import StaticFiles
from rasterio.errors import RasterioError

from inference import BigEarthNetInferenceService
from vqa_service import SmolVLMService, VLMUnavailable
from change_service import change_summary, compare_probabilities, raster_change_score


LEGACY_FRONTEND_DIR = Path(__file__).resolve().parent / "frontend"
WEB_DIST_DIR = Path(__file__).resolve().parent / "web" / "dist"


@asynccontextmanager
async def lifespan(app: FastAPI):
    # The service owns the model and creates it once per application process.
    app.state.inference_service = BigEarthNetInferenceService()
    # Optional and lazy: no VLM weights are downloaded or loaded during startup.
    app.state.vqa_service = SmolVLMService()
    yield


app = FastAPI(title="SATQuery-AI API", lifespan=lifespan)

if (WEB_DIST_DIR / "assets").is_dir():
    app.mount("/assets", StaticFiles(directory=WEB_DIST_DIR / "assets"), name="web-assets")


@app.get("/", include_in_schema=False)
def frontend() -> FileResponse:
    """Serve the production React frontend, falling back to the legacy UI."""
    index_file = WEB_DIST_DIR / "index.html"
    return FileResponse(index_file if index_file.is_file() else LEGACY_FRONTEND_DIR / "index.html")


@app.get("/legacy", include_in_schema=False)
def legacy_frontend() -> FileResponse:
    """Keep the original dependency-free interface available as a fallback."""
    return FileResponse(LEGACY_FRONTEND_DIR / "index.html")


@app.get("/app.js", include_in_schema=False)
def frontend_javascript() -> FileResponse:
    return FileResponse(LEGACY_FRONTEND_DIR / "app.js", media_type="application/javascript")


@app.get("/styles.css", include_in_schema=False)
def frontend_stylesheet() -> FileResponse:
    return FileResponse(LEGACY_FRONTEND_DIR / "styles.css", media_type="text/css")


async def _save_upload(upload: UploadFile) -> Path:
    suffix = Path(upload.filename or "upload.tif").suffix or ".tif"
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temporary_file:
        temporary_file.write(await upload.read())
        return Path(temporary_file.name)


def _to_uint8(image: np.ndarray) -> np.ndarray:
    """Percentile-scale a valid raster channel for a browser preview."""
    image = image.astype(np.float32)
    finite = image[np.isfinite(image)]
    if finite.size == 0:
        raise ValueError("TIFF does not contain valid pixel values")
    low, high = np.percentile(finite, (2, 98))
    if high <= low:
        high = low + 1
    return np.clip((image - low) * (255 / (high - low)), 0, 255).astype(np.uint8)


def _preview_png(tiff_file: Path, sensor: str) -> bytes:
    """Create a PNG preview from the real uploaded pixels; never used for inference."""
    with rasterio.open(tiff_file) as source:
        if sensor == "s2":
            if source.count < 4:
                raise ValueError("Sentinel-2 preview requires B02, B03, and B04 bands")
            # BigEarthNet all-bands TIFF order: B02=2, B03=3, B04=4 (one-indexed).
            rgb = np.dstack([_to_uint8(source.read(index)) for index in (4, 3, 2)])
        elif sensor == "s1":
            if source.count < 2:
                raise ValueError("Sentinel-1 preview requires VV and VH bands")
            vv = source.read(1)
            vh = source.read(2)
            # Contrast-stretched mean VV/VH backscatter for a readable SAR intensity view.
            intensity = _to_uint8((vv + vh) / 2)
            rgb = np.dstack([intensity, intensity, intensity])
        else:
            raise ValueError("Preview sensor must be 's1' or 's2'")

    image = Image.fromarray(rgb, mode="RGB")
    image.thumbnail((1024, 1024))
    output = BytesIO()
    image.save(output, format="PNG", optimize=True)
    return output.getvalue()


@app.post("/preview", include_in_schema=False)
async def preview(
    sensor: str = Form(...),
    tiff_file: UploadFile = File(..., description="Sentinel TIFF to render as PNG"),
) -> Response:
    """Render a browser-safe preview without affecting the inference request contract."""
    preview_path = await _save_upload(tiff_file)
    try:
        return Response(content=_preview_png(preview_path, sensor), media_type="image/png")
    except (RasterioError, ValueError) as error:
        raise HTTPException(status_code=422, detail=f"Unable to render TIFF preview: {error}") from error
    finally:
        preview_path.unlink(missing_ok=True)
        await tiff_file.close()


@app.post("/vqa")
async def vqa(
    s2_file: UploadFile = File(..., description="Sentinel-2 BigEarthNet TIFF"),
    question: str = Form(...),
) -> Response:
    """Run optional visual VQA on the real Sentinel-2 B04/B03/B02 RGB rendering."""
    s2_path = await _save_upload(s2_file)
    try:
        result = app.state.vqa_service.answer(_preview_png(s2_path, "s2"), question)
        return JSONResponse({
            "available": True,
            "answer": result.answer,
            "provider": result.provider,
            "model": result.model,
            "image_source": result.image_source,
        })
    except VLMUnavailable as error:
        return JSONResponse(status_code=503, content={
            "available": False,
            "provider": "smolvlm2",
            "detail": str(error),
        })
    except (RasterioError, ValueError) as error:
        raise HTTPException(status_code=422, detail=f"Unable to prepare Sentinel-2 visual input: {error}") from error
    finally:
        s2_path.unlink(missing_ok=True)
        await s2_file.close()


@app.post("/predict")
async def predict(
    s1_file: UploadFile = File(..., description="Sentinel-1 BigEarthNet TIFF"),
    s2_file: UploadFile = File(..., description="Sentinel-2 BigEarthNet TIFF"),
) -> dict[str, dict[str, float]]:
    """Run BigEarthNet inference on one Sentinel-1/Sentinel-2 TIFF pair."""
    s1_path = await _save_upload(s1_file)
    s2_path = await _save_upload(s2_file)

    try:
        probabilities = app.state.inference_service.predict(s1_path, s2_path)
    except (IndexError, RasterioError, ValueError) as error:
        raise HTTPException(status_code=422, detail=f"Invalid TIFF input: {error}") from error
    finally:
        s1_path.unlink(missing_ok=True)
        s2_path.unlink(missing_ok=True)
        await s1_file.close()
        await s2_file.close()

    return {"probabilities": probabilities}


@app.post("/change-detection")
async def change_detection(
    before_s1: UploadFile = File(...),
    before_s2: UploadFile = File(...),
    after_s1: UploadFile = File(...),
    after_s2: UploadFile = File(...),
    question: str | None = Form(None),
) -> dict:
    """Compare two real S1/S2 observations without asserting pixel-level semantics."""
    uploads = (before_s1, before_s2, after_s1, after_s2)
    paths = [await _save_upload(upload) for upload in uploads]
    before_s1_path, before_s2_path, after_s1_path, after_s2_path = paths
    try:
        service = app.state.inference_service
        before = service.predict(before_s1_path, before_s2_path)
        after = service.predict(after_s1_path, after_s2_path)
        # Reuse the same real RGB products used by /preview. Data URLs keep
        # this temporary, database-free comparison response self-contained.
        before_preview = _preview_png(before_s2_path, "s2")
        after_preview = _preview_png(after_s2_path, "s2")
        s2_score = raster_change_score(before_s2_path, after_s2_path, (2, 3, 4))
        s1_score = raster_change_score(before_s1_path, after_s1_path, (1, 2))
        changes = compare_probabilities(before, after)
        return {
            "before_probabilities": before,
            "after_probabilities": after,
            "s2_visual_change_score": s2_score,
            "s1_sar_change_score": s1_score,
            "before_s2_preview": "data:image/png;base64,"
            + base64.b64encode(before_preview).decode("ascii"),
            "after_s2_preview": "data:image/png;base64,"
            + base64.b64encode(after_preview).decode("ascii"),
            "probability_changes": changes,
            "summary": change_summary(s2_score, s1_score, changes),
            "question": question,
            "limitations": "Visual and SAR scores measure pixel differences. Probability shifts are model evidence; neither establishes the exact physical cause of change.",
        }
    except (RasterioError, ValueError, IndexError) as error:
        raise HTTPException(status_code=422, detail=f"Unable to compare uploaded observations: {error}") from error
    finally:
        for path in paths:
            path.unlink(missing_ok=True)
        for upload in uploads:
            await upload.close()
