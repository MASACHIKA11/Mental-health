import { RankedClass } from "./scene";

const GROUPS: { [key: string]: string[] } = {
  agriculture: [
    "Arable land",
    "Pastures",
    "Permanent crops",
    "Complex cultivation patterns",
    "Agro-forestry areas",
    "Land principally occupied by agriculture, with significant areas of natural vegetation",
  ],
  forest: ["Mixed forest", "Broad-leaved forest", "Coniferous forest"],
  water: ["Inland waters", "Marine waters", "Inland wetlands", "Coastal wetlands"],
};

export const suggestedQueries: [string, string][] = [
  ["Mainly agricultural?", "Is this area mainly agricultural?"],
  ["Forest detected?", "Is forest present?"],
  ["Water detected?", "Is water present?"],
  ["Summarize scene", "Summarize this scene."],
];

export const formatProbability = (value: number) => `${(value * 100).toFixed(1)}%`;

export function normalizePredictions(response: any): RankedClass[] {
  if (Array.isArray(response))
    return response
      .filter((item) => item?.label && Number.isFinite(Number(item.probability)))
      .map((item) => ({ label: item.label, probability: Number(item.probability) }))
      .sort((a, b) => b.probability - a.probability);
  const values = response?.probabilities ?? response ?? {};
  return Object.entries(values)
    .map(([label, probability]) => ({ label, probability: Number(probability) }))
    .filter((item) => item.label && Number.isFinite(item.probability))
    .sort((a, b) => b.probability - a.probability);
}

function grouped(ranked: RankedClass[], group: string): RankedClass[] {
  return ranked.filter((item) => GROUPS[group].includes(item.label));
}

function response(type: string, text: string, citations: RankedClass[] = []) {
  return { provider: "probability-interpreter", type, text, citations };
}

export function createProbabilityInterpreter(predictionResponse: any) {
  const ranked = normalizePredictions(predictionResponse);
  const dominant = ranked[0];
  const groups = Object.fromEntries(Object.keys(GROUPS).map((key) => [key, grouped(ranked, key)]));

  const summary = () => {
    if (!dominant) return response("empty", "No model probabilities are available for this analysis.");
    const second = ranked[1];
    return response(
      "summary",
      `The model most strongly classifies this scene as ${dominant.label.toLowerCase()} (${formatProbability(
        dominant.probability
      )}).${second ? ` The next strongest class is ${second.label.toLowerCase()} (${formatProbability(second.probability)}).` : ""}`,
      ranked.slice(0, 2)
    );
  };

  const answer = (question: string) => {
    const query = question.trim().toLowerCase();
    if (!dominant) return response("empty", "Run an analysis first so I can answer from its model probabilities.");
    if (/least|lowest/.test(query)) {
      const item = ranked[ranked.length - 1];
      return response("least", `${item.label} is the least likely class at ${formatProbability(item.probability)}.`, [item]);
    }
    if (/compare|categories/.test(query)) {
      const top = ranked.slice(0, 3);
      return response(
        "comparison",
        `The strongest categories are ${top.map((item) => `${item.label} (${formatProbability(item.probability)})`).join(", ")}. ${
          top[0].label
        } leads ${top[1].label} by ${(100 * (top[0].probability - top[1].probability)).toFixed(1)} percentage points.`,
        top
      );
    }
    if (/dominant|strongest prediction|strongest land|main land/.test(query))
      return response("dominant", `${dominant.label}, with a model probability of ${formatProbability(dominant.probability)}.`, [
        dominant,
      ]);
    if (/agricultur|farm|crop/.test(query)) {
      const items = groups.agriculture;
      const supporting = items.filter((item) => item.probability >= 0.1);
      if (GROUPS.agriculture.includes(dominant.label) && dominant.probability >= 0.25)
        return response(
          "agriculture",
          `Yes. ${dominant.label} is the strongest prediction at ${formatProbability(dominant.probability)}${
            supporting.length > 1
              ? `, and ${supporting
                  .slice(1, 3)
                  .map((item) => item.label.toLowerCase())
                  .join(" and ")} also have agriculture-related model scores.`
              : "."
          }`,
          items.slice(0, 3)
        );
      return response(
        "agriculture",
        `${items[0]?.label ?? "No agriculture-related class"} is the strongest agriculture-related class at ${formatProbability(
          items[0]?.probability ?? 0
        )}. The dominant model class is ${dominant.label} (${formatProbability(
          dominant.probability
        )}), so the scene is not mainly classified as agricultural.`,
        items.slice(0, 3)
      );
    }
    if (/types? of forest|forest types|which forest/.test(query)) {
      const items = groups.forest.filter((item) => item.probability >= 0.1);
      return response(
        "forest-types",
        items.length
          ? `Forest-related classes with notable model scores are ${items
              .map((item) => `${item.label} (${formatProbability(item.probability)})`)
              .join(", ")}.`
          : `No forest class has a model probability of 10% or higher.`,
        groups.forest.slice(0, 3)
      );
    }
    if (/forest|wood/.test(query)) {
      const item = groups.forest[0];
      return response(
        "forest",
        item?.probability >= 0.1
          ? `Yes. ${item.label} has a model probability of ${formatProbability(item.probability)}.`
          : `Forest is not strongly indicated by the model. The highest forest-related class is ${item?.label} at ${formatProbability(
              item?.probability ?? 0
            )}.`,
        groups.forest.slice(0, 3)
      );
    }
    if (/water|wetland|marine/.test(query)) {
      const item = groups.water[0];
      return response(
        "water",
        item?.probability >= 0.1
          ? `Yes. ${item.label} has a model probability of ${formatProbability(item.probability)}.`
          : `Water is not strongly indicated by the model. The highest water-related class is ${item?.label} at ${formatProbability(
              item?.probability ?? 0
            )}.`,
        groups.water.slice(0, 3)
      );
    }
    if (/top|land-cover types|land cover types|classes/.test(query)) {
      const top = ranked.slice(0, 5);
      return response(
        "top-classes",
        `The top land-cover classes are ${top.map((item) => `${item.label} (${formatProbability(item.probability)})`).join(", ")}.`,
        top
      );
    }
    if (/summar|describe|scene/.test(query)) return summary();
    return response(
      "unsupported",
      "I am grounded only in this analysis's model probabilities. Ask about dominant land cover, agriculture, forest, water, top or least likely classes, comparisons, or a scene summary."
    );
  };

  return { provider: "probability-interpreter", ranked, groups, answer, summary };
}
