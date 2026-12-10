// The overlay's logic, kept out of QML so it can be tested here: what each
// row says, what each copy key copies, and how Notation and Region cycle.

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";
import { rows, copyFor, nextNotation, nextRegion, startingRegion } from "../src/overlay/view.mjs";

test("Results name their Units, for labels", () => {
  const [top] = answer("1 gal to L", { region: "us" });
  assert.equal(top.fromName, "us gallon");
  assert.equal(top.toName, "litre");
});

test("an unambiguous Query needs no reading labels", () => {
  assert.deepEqual(rows(answer("1 in to mm")).map((r) => r.reading), [""]);
});

test("ambiguous sources are labelled by source", () => {
  assert.deepEqual(rows(answer("1 gal to L", { region: "us" })).map((r) => r.reading), ["us gallon", "imperial gallon"]);
});

test("ambiguous targets add the target, since the unit column can't tell them apart", () => {
  const labels = rows(answer("1 gal to qt", { region: "us" })).map((r) => r.reading);
  assert.deepEqual(labels.slice(0, 2), ["us gallon → us quart", "imperial gallon → imperial quart"]);
});

test("without a target the unit column already differs, so only sources are labelled", () => {
  assert.deepEqual(new Set(rows(answer("5 ft")).map((r) => r.reading)), new Set([""]));
  assert.ok(rows(answer("1 gal", { region: "us" })).some((r) => r.reading === "imperial gallon"));
});

test("hardness Results are labelled with the table that answered, when there are several", () => {
  assert.deepEqual(rows(answer("45 HRC to HB")).map((r) => r.reading), ["steel · ASTM E140", "steel · ISO 18265"]);
  // Only ISO 18265 reads 100 HRB in HB: one table, so no label.
  assert.deepEqual(rows(answer("100 HRB to HB")).map((r) => r.reading), [""]);
});

test("temperatures say level or difference only when both are shown", () => {
  assert.deepEqual(rows(answer("212 °F to °C")).map((r) => r.temperature), ["level", "difference"]);
  assert.deepEqual(rows(answer("Δ10 °C to °F")).map((r) => r.temperature), [""]);
  assert.deepEqual(rows(answer("300 K to °R")).map((r) => r.temperature), [""]);
});

test("Enter, Shift+Enter and Ctrl+Shift+Enter copy the agreed texts", () => {
  const [top] = answer("1 m to in");
  assert.equal(copyFor(top, {}), "39.3701");
  assert.equal(copyFor(top, { shift: true }), "39.3701 in");
  assert.equal(copyFor(top, { shift: true, ctrl: true }), "39.3700787401575");
});

test("Tab cycles Notation; Ctrl+R cycles Region", () => {
  assert.equal(nextNotation("auto"), "decimal");
  assert.equal(nextNotation("decimal"), "scientific");
  assert.equal(nextNotation("scientific"), "engineering");
  assert.equal(nextNotation("engineering"), "auto");
  assert.equal(nextRegion("us"), "uk");
  assert.equal(nextRegion("uk"), "metric");
  assert.equal(nextRegion("metric"), "us");
});

test("the starting Region comes from the measurement locale", () => {
  assert.equal(startingRegion({ LANG: "en_US.UTF-8" }), "us");
  assert.equal(startingRegion({ LANG: "en_US.UTF-8", LC_MEASUREMENT: "en_GB.UTF-8" }), "uk");
  assert.equal(startingRegion({ LC_ALL: "de_DE.UTF-8", LC_MEASUREMENT: "en_US.UTF-8" }), "metric");
  assert.equal(startingRegion({}), "metric");
});
