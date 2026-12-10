// Queries without a target (`5 ft`): convert to a hand-picked list of
// everyday Units for the Dimension (COMMON_TARGETS in units.mjs), keeping
// only readable answers (0.01 to 100,000), never the Unit typed, and every
// one of them: no cap on how many.
// The Region's group (metric, or US/UK customary) comes first; within a
// group, answers nearest 1 come first. Nothing readable? All of them, nearest first.

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";

const units = (query, options) => answer(query, options).map((r) => r.unit);

test("5 ft in the US: customary first, then metric", () => {
  // 60000 thou is inside the readable range (it stops at 100,000).
  assert.deepEqual(units("5 ft", { region: "us" }), ["yd", "in", "thou", "m", "cm", "mm"]);
});

test("5 ft in metric (or with no Region): metric first", () => {
  assert.deepEqual(units("5 ft", { region: "metric" }), ["m", "cm", "mm", "yd", "in", "thou"]);
  assert.deepEqual(units("5 ft"), ["m", "cm", "mm", "yd", "in", "thou"]);
});

test("the values and copies are those of normal Results", () => {
  const [yd] = answer("5 ft", { region: "us" });
  assert.equal(yd.shown, "≈ 1.66667");
  assert.equal(yd.copyWithUnit, "1.66667 yd");
  assert.equal(yd.from, "foot");
  assert.equal(yd.to, "yard");
});

test("every readable target, never the Unit typed", () => {
  const results = answer("1 m");
  assert.deepEqual(results.map((r) => r.unit).sort(), ["", "cm", "ft", "in", "mm", "thou", "yd"].sort()); // "" is 3' 3 3/8"
  assert.ok(!results.some((r) => r.unit === "m")); // cm and mm are fine
  assert.deepEqual(units("100 kPa").filter((u) => u === "Pa"), []); // 100000 is past the range
});

test("an ambiguous unit lists every readable target for each reading", () => {
  const results = answer('3/8"', { region: "us" });
  const inch = results.filter((r) => r.from === "inch").map((r) => r.unit);
  assert.deepEqual(inch, ["in", "mm", "ft", "yd", "thou", "cm", "µm"]);
  // No angle is readable for 3/8 arcsec: all of them, nearest first.
  const arcsec = results.filter((r) => r.from === "arcsecond").map((r) => r.unit);
  assert.deepEqual(arcsec.slice(0, 3), ["arcmin", "mrad", "grad"]);
  assert.equal(arcsec.length, 6); // then °, rad, turn
});

test("1 gal: each reading converts within its own system", () => {
  const results = answer("1 gal", { region: "us" });
  assert.equal(results[0].from, "us-gallon");
  assert.equal(results[0].to, "us-quart");
  const mixed = results.filter((r) => /^(us|imperial)-/.test(r.to) && r.to.split("-")[0] !== r.from.split("-")[0]);
  assert.deepEqual(mixed, []);
  assert.ok(results.some((r) => r.from === "imperial-gallon"));
});

test("1 L in the UK offers imperial pints, not US ones", () => {
  const to = answer("1 L", { region: "uk" }).map((r) => r.to);
  assert.ok(to.includes("imperial-pint"), to.join());
  assert.ok(!to.includes("us-pint"), to.join());
});

test("temperatures convert as levels, and Δ as differences", () => {
  assert.deepEqual(answer("20 °C", { region: "us" }).map((r) => [r.unit, r.value]), [["°F", 68], ["K", 293.15]]);
  assert.deepEqual(answer("0 °C", { region: "us" }).map((r) => r.value), [32, 273.15]);
  assert.deepEqual(answer("Δ10 °C", { region: "us" }).map((r) => r.value), [18, 10]);
});

test("nothing readable: all of them anyway, nearest first", () => {
  const results = answer("1 ly");
  assert.deepEqual(results.map((r) => r.unit).slice(0, 3), ["mi", "km", "m"]);
  assert.ok(results.length > 3, String(results.length));
});

test("1 GB: GiB first, and each reading lists a Unit once", () => {
  const results = answer("1 GB");
  assert.equal(results[0].unit, "GiB");
  assert.equal(results[0].from, "gigabyte");
  for (const from of new Set(results.map((r) => r.from))) {
    const to = results.filter((r) => r.from === from).map((r) => r.to);
    assert.equal(new Set(to).size, to.length, `${from} repeats a target: ${to}`);
  }
});

test("8 L/100km offers both mpg readings and km/L", () => {
  const to = answer("8 L/100km").map((r) => r.to);
  for (const id of ["kilometre-per-litre", "us-mile-per-gallon", "imperial-mile-per-gallon"]) assert.ok(to.includes(id), to.join());
});

test("a bare number or unknown text isn't a Units Query", () => {
  assert.deepEqual(answer("5"), []);
  assert.deepEqual(answer("5 wibbles"), []);
});
