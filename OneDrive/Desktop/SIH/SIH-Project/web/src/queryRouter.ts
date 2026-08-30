export type QueryRoute =
  | { type: "unavailable"; reason: string }
  | { type: "temporal" }
  | { type: "classification" }
  | { type: "visual" };

/** Route a complete question to the evidence provider that can answer it. */
export function routeQuery(question: string): QueryRoute {
  const text = String(question ?? "").trim().toLowerCase();
  if (!text) return { type: "unavailable", reason: "Ask a question about the analysis." };
  if (/near|nearby|distance|where is|location|school near/.test(text))
    return { type: "unavailable", reason: "Spatial proximity and POI data are not available in this MVP." };
  if (/change|changed|before|after|over time|increase|decrease|compare|vegetation/.test(text)) return { type: "temporal" };
  if (/why\s+(?:was|did|is)|dominant|top predicted|probabilit|model|classified|classification|land.?cover|strongest|least likely/.test(text))
    return { type: "classification" };
  return { type: "visual" };
}
