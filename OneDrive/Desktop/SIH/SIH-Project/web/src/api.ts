export interface Probabilities {
  [label: string]: number;
}

export interface PredictionResponse {
  probabilities: Probabilities;
}

export interface VQAResponse {
  available: boolean;
  answer?: string;
  provider?: string;
  model?: string;
  image_source?: string;
  detail?: string;
}

export interface QueryResult {
  provider: string;
  type: "visual" | "temporal" | "unavailable" | "error" | "classifier";
  text: string;
  citations: Array<{ label: string; probability: number }>;
}

export interface ChangeDetectionResponse {
  before_probabilities: Probabilities;
  after_probabilities: Probabilities;
  before_s2_preview: string;
  after_s2_preview: string;
  s1_sar_change_score: number;
  s2_visual_change_score: number;
  summary: string;
  limitations: string;
  [key: string]: any;
}

let selectedS2File: File | null = null;

export function getSelectedS2File(): File | null {
  return selectedS2File;
}

export async function predictScene(s1File: File, s2File: File): Promise<Probabilities> {
  const formData = new FormData();
  formData.append("s1_file", s1File);
  formData.append("s2_file", s2File);

  const response = await fetch("/predict", { method: "POST", body: formData });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.detail || "Analysis could not be completed.");
  }
  if (!payload.probabilities || typeof payload.probabilities !== "object") {
    throw new Error("The prediction response did not contain class probabilities.");
  }
  return payload.probabilities as Probabilities;
}

export async function createPreview(file: File, sensor: "s1" | "s2"): Promise<string> {
  if (sensor === "s2") selectedS2File = file;
  const formData = new FormData();
  formData.append("sensor", sensor);
  formData.append("tiff_file", file);

  const response = await fetch("/preview", { method: "POST", body: formData });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.detail || "A preview could not be generated for this TIFF.");
  }
  return URL.createObjectURL(await response.blob());
}

export async function askVisualQuestion(s2File: File | null, question: string): Promise<QueryResult> {
  if (!s2File) {
    return {
      provider: "visual-unavailable",
      type: "unavailable",
      text: "Select a Sentinel-2 TIFF before requesting visual analysis.",
      citations: [],
    };
  }
  const formData = new FormData();
  formData.append("s2_file", s2File);
  formData.append("question", question);

  const response = await fetch("/vqa", { method: "POST", body: formData });
  const payload: VQAResponse = await response.json().catch(() => ({ available: false }));

  if (response.status === 503) {
    return {
      provider: "visual-unavailable",
      type: "unavailable",
      text: "Visual analysis is currently unavailable because the VLM model is not loaded.",
      citations: [],
    };
  }
  if (!response.ok) {
    return {
      provider: "visual-error",
      type: "error",
      text: payload.detail || "Visual analysis could not be completed.",
      citations: [],
    };
  }
  if (!payload.available) {
    return {
      provider: "visual-unavailable",
      type: "unavailable",
      text: "Visual analysis is currently unavailable because the VLM model is not loaded.",
      citations: [],
    };
  }
  return {
    provider: "visual-analysis",
    type: "visual",
    text: `Visual analysis (Sentinel-2 RGB): ${payload.answer}`,
    citations: [],
  };
}

export async function compareScenes(
  files: { [name: string]: File },
  question: string = ""
): Promise<ChangeDetectionResponse> {
  const formData = new FormData();
  for (const [name, file] of Object.entries(files)) {
    formData.append(name, file);
  }
  if (question) formData.append("question", question);

  const response = await fetch("/change-detection", { method: "POST", body: formData });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.detail || "Change comparison could not be completed.");
  }
  return payload as ChangeDetectionResponse;
}
