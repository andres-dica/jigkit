// Area and volume. The first Units with a power: a prefix on m² or m³ is
// squared or cubed too, so 1 km² is (1000 m)² = 1,000,000 m², not 1000 m².

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";

const cases = [
  // area
  ["1 km2 to m2", 1_000_000],
  ["1 km² to m²", 1_000_000],
  ["1 m^2 to cm2", 10_000],
  ["1 cm2 to mm2", 100],
  ["1 ha to m2", 10_000],
  ["1 km2 to ha", 100],
  ["1 acre to ft2", 43_560],
  ["1 ac to m2", 4046.8564224],
  ["1 sq ft to sq in", 144],
  ["1 yd2 to ft2", 9],
  ["1 mi2 to acre", 640],
  ["2 square feet to square inches", 288],
  // volume
  ["1 m3 to L", 1000],
  ["1 m³ to cm³", 1_000_000],
  ["1 L to mL", 1000],
  ["1 l to ml", 1000],
  ["1 mL to cm3", 1],
  ["1 cc to mL", 1],
  ["250 µL to mL", 0.25],
  ["1 in3 to mL", 16.387064],
  ["1 ft3 to L", 28.316846592],
  ["1 usgal to in3", 231],
  ["1 usgal to L", 3.785411784],
  ["1 impgal to L", 4.54609],
  ["1 usgal to us fl oz", 128],
  ["1 impgal to imp fl oz", 160],
  ["1 bbl to usgal", 42],
  ["1 us cup to us fl oz", 8],
  ["1 us tbsp to us tsp", 3],
];

for (const [query, expected] of cases) {
  test(`${query} = ${expected}`, () => {
    const [top] = answer(query);
    assert.ok(top, `no Result for "${query}"`);
    assert.equal(top.value, expected);
  });
}

// ADR 0002: US and imperial share names, so plain names show both.
test("1 gal to L shows the US and the imperial gallon, each labelled", () => {
  const byReading = Object.fromEntries(answer("1 gal to L").map((r) => [r.from, r.value]));
  assert.deepEqual(byReading, { "us-gallon": 3.785411784, "imperial-gallon": 4.54609 });
});

test("1 pint to mL shows both pints", () => {
  const readings = answer("1 pint to mL").map((r) => r.from).sort();
  assert.deepEqual(readings, ["imperial-pint", "us-pint"]);
});

test("oz to mL means the fluid ounces; oz to g means the mass ounce", () => {
  assert.deepEqual(answer("1 oz to mL").map((r) => r.from).sort(), ["imperial-fluid-ounce", "us-fluid-ounce"]);
  assert.deepEqual(answer("1 oz to g").map((r) => r.from), ["ounce"]);
});

test("area, volume and length don't mix", () => {
  assert.deepEqual(answer("1 m2 to m"), []);
  assert.deepEqual(answer("1 L to m2"), []);
});
