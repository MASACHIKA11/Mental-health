import test from "node:test";
import assert from "node:assert/strict";
import { attachProbabilities, completeObservations, locationsMatch, parseAcquisition, resolveLocation, selectEarliestLatest, upsertObservation } from "./observations.js";

const file = (name, lastModified = 1) => new File(["tiff"], name, { type: "image/tiff", lastModified });

test("pairs an S1/S2 upload into one observation", () => {
  const s1 = file("S1A_IW_GRDH_1SDV_20170613T165043.tif");
  const s2 = file("S2A_MSIL2A_20170613T165051.tif");
  const observations = upsertObservation(upsertObservation([], "s1", s1), "s2", s2, "s2-preview");
  assert.equal(observations.length, 1);
  assert.equal(completeObservations(observations)[0].s1, s1);
  assert.equal(observations[0].s2Preview, "s2-preview");
});

test("creates and sorts dated observations, selecting earliest and latest", () => {
  let observations = [];
  for (const date of ["20170720", "20170613", "20170802"]) {
    observations = upsertObservation(observations, "s1", file(`S1_${date}T120000.tif`));
    observations = upsertObservation(observations, "s2", file(`S2_${date}T120100.tif`));
  }
  assert.deepEqual(observations.map((item) => item.date), ["20170613", "20170720", "20170802"]);
  const selected = selectEarliestLatest(observations);
  assert.equal(selected.before.date, "20170613");
  assert.equal(selected.after.date, "20170802");
});

test("retains three uploaded pairs and preserves mismatched or undated files", () => {
  let observations = [];
  for (const date of ["20170613", "20170720", "20170805"]) {
    observations = upsertObservation(observations, "s1", file(`S1A_IW_GRDH_1SDV_${date}T165043.tif`));
    observations = upsertObservation(observations, "s2", file(`S2A_MSIL2A_${date}T101031.tif`));
  }
  assert.equal(observations.length, 3);
  assert.equal(selectEarliestLatest(observations).after.date, "20170805");
  const mismatched = upsertObservation([], "s1", file("S1_20170613T165043.tif"));
  const retained = upsertObservation(mismatched, "s2", file("S2_20170614T101031.tif"));
  assert.equal(retained.length, 2);
  const undated = upsertObservation([], "s1", file("sentinel-one.tif"));
  assert.equal(undated.length, 1);
  assert.equal(undated[0].s1.name, "sentinel-one.tif");
});

test("deduplicates repeated Analyze of the same pair but keeps distinct same-date pairs", () => {
  const s1 = file("S1_20170613T165043.tif", 10);
  const s2 = file("S2_20170613T101031.tif", 20);
  let observations = upsertObservation(upsertObservation([], "s1", s1), "s2", s2);
  observations = upsertObservation(upsertObservation(observations, "s1", s1), "s2", s2);
  assert.equal(observations.length, 1);
  const otherS1 = file("S1_20170613T170000.tif", 30);
  const otherS2 = file("S2_20170613T110000.tif", 40);
  observations = upsertObservation(upsertObservation(observations, "s1", otherS1), "s2", otherS2);
  assert.equal(observations.length, 2);
});

test("keeps probabilities on the matching observation", () => {
  const s1 = file("S1_20170613T120000.tif");
  const s2 = file("S2_20170613T120100.tif");
  const observations = upsertObservation(upsertObservation([], "s1", s1), "s2", s2);
  const updated = attachProbabilities(observations, s1, s2, { "Arable land": 0.9 });
  assert.deepEqual(updated[0].probabilities, { "Arable land": 0.9 });
});

test("one complete observation can be selected for self-comparison", () => {
  const onlyS1 = upsertObservation([], "s1", file("S1_20170613T120000.tif"));
  const onePair = upsertObservation(onlyS1, "s2", file("S2_20170613T120100.tif"));
  const selected = selectEarliestLatest(onePair);
  assert.equal(selected.before, selected.after);
  assert.equal(parseAcquisition(file("unknown.tif")).date, null);
});

test("same-date observations remain distinct and selectable", () => {
  let observations = [];
  observations = upsertObservation(upsertObservation(observations, "s1", file("S1_20170613T120000_A.tif", 11)), "s2", file("S2_20170613T130000_A.tif", 12));
  observations = upsertObservation(upsertObservation(observations, "s1", file("S1_20170613T140000_B.tif", 21)), "s2", file("S2_20170613T150000_B.tif", 22));
  assert.equal(observations.length, 2);
  assert.notEqual(observations[0].key, observations[1].key);
  const selected = selectEarliestLatest(observations);
  assert.notEqual(selected.before.key, selected.after.key);
});

test("resolves compatible Sentinel tile locations independently of date", () => {
  const before = { s1: file("S1A_20170617T064659_29UPU_10_10.tif"), s2: file("S2A_MSIL2A_20170617T113321_N9999_R080_T29UPU.tif") };
  const after = { s1: file("S1A_20170802T163325_29UPU_10_10.tif"), s2: file("S2A_MSIL2A_20170802T163325_N9999_R080_T29UPU.tif") };
  const different = { s2: file("S2A_MSIL2A_20170802T163325_N9999_R080_T34TFN.tif") };
  assert.equal(resolveLocation(before), "29UPU");
  assert.equal(locationsMatch(before, after), true);
  assert.equal(locationsMatch(before, different), false);
});
