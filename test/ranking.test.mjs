// Ranking the readings of an ambiguous Query (ADR 0002 shows them all;
// this decides the order). Three keys, in order:
//   1. matching pairs before mixed ones: a pair is mixed when its target is
//      from another system than its source AND that source has a target
//      from its own system (US gal → imperial qt, GB → MiB).
//   2. the Region's systems first: us, uk (imperial, then metric), metric.
//      The overlay lets the user switch Region; the locale sets the start.
//   3. otherwise, the order of units.mjs (decimal before binary, level
//      before difference, as decided earlier).

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";
import { regionFromLocale } from "../src/engine/region.mjs";

const pairs = (query, options) => answer(query, options).map((r) => `${r.from} → ${r.to}`);
const firstFrom = (query, options) => answer(query, options)[0].from;

test("1 gal to qt: matching pairs first, mixed ones last", () => {
  assert.deepEqual(pairs("1 gal to qt"), [
    "us-gallon → us-quart",
    "imperial-gallon → imperial-quart",
    "us-gallon → imperial-quart",
    "imperial-gallon → us-quart",
  ]);
});

test("1 gal to qt in the UK: imperial first", () => {
  assert.deepEqual(pairs("1 gal to qt", { region: "uk" }), [
    "imperial-gallon → imperial-quart",
    "us-gallon → us-quart",
    "imperial-gallon → us-quart",
    "us-gallon → imperial-quart",
  ]);
});

test("16 GB to MB: 16000 and 16384 before the decimal-binary mixes", () => {
  assert.deepEqual(answer("16 GB to MB").map((r) => r.value), [16000, 16384, 15258.7890625, 17179.869184]);
});

test("500 GB to GiB isn't mixed: decimal GB has no decimal target, so 465.66 stays first", () => {
  assert.deepEqual(pairs("500 GB to GiB"), ["gigabyte → gibibyte", "gibibyte → gibibyte"]);
});

test("ton follows the Region", () => {
  assert.equal(firstFrom("1 ton to kg", { region: "us" }), "short-ton");
  assert.equal(firstFrom("1 ton to kg", { region: "uk" }), "long-ton");
  assert.equal(firstFrom("1 ton to kg", { region: "metric" }), "tonne");
});

test("mpg follows the Region", () => {
  assert.equal(firstFrom("30 mpg to L/100km", { region: "us" }), "us-mile-per-gallon");
  assert.equal(firstFrom("30 mpg to L/100km", { region: "uk" }), "imperial-mile-per-gallon");
});

test("tablespoons: metric for metric, and for the UK, which has no imperial one", () => {
  assert.equal(firstFrom("1 tbsp to mL", { region: "us" }), "us-tablespoon");
  assert.equal(firstFrom("1 tbsp to mL", { region: "uk" }), "metric-tablespoon");
  assert.equal(firstFrom("1 tbsp to mL", { region: "metric" }), "metric-tablespoon");
});

test("Region never touches decimal vs binary", () => {
  for (const region of ["us", "uk", "metric"]) {
    assert.equal(firstFrom("1 GB to B", { region }), "gigabyte");
  }
});

test("an unknown Region is a mistake, not a silent default", () => {
  assert.throws(() => answer("1 gal to L", { region: "mars" }), /unknown Region "mars"/);
});

test("the locale sets the starting Region", () => {
  assert.equal(regionFromLocale("en_US.UTF-8"), "us");
  assert.equal(regionFromLocale("es-US"), "us");
  assert.equal(regionFromLocale("en_GB.UTF-8"), "uk");
  assert.equal(regionFromLocale("de_DE.UTF-8"), "metric");
  assert.equal(regionFromLocale("en_AU"), "metric");
  assert.equal(regionFromLocale("C"), "metric");
  assert.equal(regionFromLocale(""), "metric");
});
