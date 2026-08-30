import test from "node:test";
import assert from "node:assert/strict";
import { createProbabilityInterpreter } from "./interpretation.js";

const interpreter = createProbabilityInterpreter({ probabilities: { "Arable land": 0.988, "Mixed forest": 0.42, "Broad-leaved forest": 0.22, "Inland waters": 0.03, "Urban fabric": 0.01, "Marine waters": 0.001 } });
test("dominant class", () => { const result = interpreter.answer("What is the dominant land cover?"); assert.equal(result.type, "dominant"); assert.match(result.text, /Arable land.*98.8%/); });
test("accepts the ranked probabilities used by the live query panel", () => {
	const ranked = [{ label: "Arable land", probability: 0.988 }, { label: "Mixed forest", probability: 0.42 }];
	const result = createProbabilityInterpreter(ranked).answer("What is the dominant land cover?");
	assert.match(result.text, /Arable land.*98.8%/);
	assert.doesNotMatch(result.text, /Run an analysis first/);
});
test("classification questions use existing prediction data", () => {
	const forest = interpreter.answer("What is the probability of forest?");
	const top = interpreter.answer("What are the top predicted classes?");
	const why = interpreter.answer("Why did the model classify this as agriculture?");
	assert.match(forest.text, /Mixed forest.*42.0%/);
	assert.match(top.text, /Arable land.*98.8%/);
	assert.equal(why.type, "agriculture");
	assert.doesNotMatch(why.text, /Run an analysis first/);
});
test("agricultural question", () => { const result = interpreter.answer("Is this area mainly agricultural?"); assert.equal(result.type, "agriculture"); assert.match(result.text, /^Yes\./); });
test("forest question", () => { const result = interpreter.answer("Is forest present?"); assert.equal(result.type, "forest"); assert.match(result.text, /Mixed forest/); });
test("water question", () => { const result = interpreter.answer("Is water present?"); assert.equal(result.type, "water"); assert.match(result.text, /not strongly indicated/); });
test("summary", () => { const result = interpreter.answer("Summarize this scene."); assert.equal(result.type, "summary"); assert.match(result.text, /arable land.*mixed forest/i); });
test("unsupported question", () => { const result = interpreter.answer("Are there roads?"); assert.equal(result.type, "unsupported"); assert.match(result.text, /grounded only/); });
