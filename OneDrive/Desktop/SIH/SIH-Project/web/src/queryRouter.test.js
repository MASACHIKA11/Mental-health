import test from "node:test";
import assert from "node:assert/strict";
import { routeQuery } from "./queryRouter.js";
test("routes visual intent independently of subject words", () => {
	for (const question of ["Is it a dog?", "Is this a school?", "What can you see?", "Summarize this scene.", "Is there forest?", "Is there a forest?", "Can you see trees?", "Is there water?", "Is there a road?", "Is there a building?", "Does this image contain agriculture?", "forest"]) {
		assert.equal(routeQuery(question).type, "visual", question);
	}
});
test("routes classifier evidence", () => {
	for (const question of ["What is the dominant land cover?", "What is the probability of forest?", "What are the top predicted classes?", "Why did the model classify this as agriculture?"]) {
		assert.equal(routeQuery(question).type, "classification", question);
	}
});
test("routes temporal intent before checking availability", () => {
	for (const question of ["What changed?", "What changed over time?", "Did forest decrease?", "Did agriculture increase?", "Has vegetation increased?"]) {
		assert.equal(routeQuery(question).type, "temporal", question);
	}
});
test("honestly declines unavailable spatial data", () => { assert.equal(routeQuery("Is it near a school?").type, "unavailable"); });
