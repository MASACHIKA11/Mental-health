export interface RankedClass {
  label: string;
  probability: number;
}

export function rankProbabilities(probabilities: { [label: string]: number }): RankedClass[] {
  return Object.entries(probabilities)
    .map(([label, probability]) => ({ label, probability: Number(probability) }))
    .sort((left, right) => right.probability - left.probability);
}

const agriculturalTerms = [
  "Arable land",
  "Pastures",
  "Permanent crops",
  "Complex cultivation patterns",
  "Agro-forestry areas",
  "Land principally occupied by agriculture, with significant areas of natural vegetation",
];
const forestTerms = ["Mixed forest", "Broad-leaved forest", "Coniferous forest"];
const waterTerms = ["Inland waters", "Marine waters", "Inland wetlands", "Coastal wetlands"];

function strongestIn(ranked: RankedClass[], labels: string[]): RankedClass | undefined {
  return ranked.find((item) => labels.includes(item.label));
}

export function sceneSummary(ranked: RankedClass[]): string {
  if (!ranked || ranked.length === 0) return "No prediction available.";
  const [dominant, second] = ranked;
  const forest = strongestIn(ranked, forestTerms);
  const agriculture = strongestIn(ranked, agriculturalTerms);
  const supporting = second
    ? ` Secondary evidence includes ${second.label.toLowerCase()} (${formatPercent(second.probability)}).`
    : "";
  const context =
    forest && agriculture && forest.probability > 0.15 && agriculture.probability > 0.15
      ? " The prediction profile suggests a mixed agricultural and wooded landscape."
      : "";
  return `This scene is most strongly classified as ${dominant.label.toLowerCase()} (${formatPercent(dominant.probability)}).${supporting}${context}`;
}

export function answerQuestion(question: string, ranked: RankedClass[]): string {
  const text = question.toLowerCase();
  const [dominant] = ranked;
  const agriculture = strongestIn(ranked, agriculturalTerms);
  const forest = strongestIn(ranked, forestTerms);
  const water = strongestIn(ranked, waterTerms);

  if (text.includes("dominant") || text.includes("main land") || text.includes("what is this")) {
    return `The dominant predicted land cover is ${dominant?.label} at ${formatPercent(dominant?.probability || 0)}.`;
  }
  if (text.includes("agricultur") || text.includes("farm") || text.includes("crop")) {
    return agriculture
      ? `Yes—${agriculture.label} is the strongest agriculture-related class at ${formatPercent(agriculture.probability)}.`
      : "No agriculture-related class was returned by this analysis.";
  }
  if (text.includes("forest") || text.includes("wood")) {
    return forest
      ? `Yes—${forest.label} is detected at ${formatPercent(forest.probability)}.`
      : "No forest class was returned by this analysis.";
  }
  if (text.includes("water") || text.includes("wetland") || text.includes("marine")) {
    return water
      ? `${water.label} is detected at ${formatPercent(water.probability)}.`
      : "No water or wetland class was returned by this analysis.";
  }
  if (text.includes("strong") || text.includes("top") || text.includes("class")) {
    return `The strongest detected classes are ${ranked.slice(0, 3).map((item) => `${item.label} (${formatPercent(item.probability)})`).join(", ")}.`;
  }
  if (text.includes("describe") || text.includes("scene")) return sceneSummary(ranked);
  return "I can answer questions grounded in these prediction results: dominant land cover, agriculture, forest, water, strongest classes, or a scene description.";
}

export function formatPercent(probability: number): string {
  return `${(probability * 100).toFixed(1)}%`;
}
