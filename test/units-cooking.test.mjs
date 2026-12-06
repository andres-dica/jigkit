// Cooking measures. Many share names across countries (cup, tablespoon),
// so plain names show every reading (ADR 0002); specific names narrow it.

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";

const cases = [
  ["1 legal cup to mL", 240],
  ["1 imperial cup to imperial fluid ounces", 10],
  ["1 japanese cup to mL", 200],
  ["1 australian tablespoon to metric teaspoons", 4],
  ["1 dessert spoon to mL", 10],
  ["1 us gill to us cups", 0.5],
  ["1 imperial gill to imperial fluid ounces", 5],
  ["8 pinches to us teaspoons", 0.5],
  ["1 dash to pinches", 2],
  ["2 smidgens to pinch", 1],
  ["20 drops to mL", 1],
  ["1 stick of butter to us tablespoons", 8],
  ["1 stick of butter to oz", 4],
  ["1 stick to g", 113.3980925],
  ["1 micron to µm", 1],
];

for (const [query, expected] of cases) {
  test(`${query} = ${expected}`, () => {
    const [top] = answer(query);
    assert.ok(top, `no Result for "${query}"`);
    assert.equal(top.value, expected);
  });
}

test("1 rice cup (gō) is 2401/13310 L, about 180.39 mL", () => {
  const [top] = answer("1 rice cup to mL");
  assert.ok(Math.abs(top.value - 180.390684) < 1e-6, String(top?.value));
});

test("1 tbsp to mL shows the US, metric and Australian tablespoons", () => {
  const byReading = Object.fromEntries(answer("1 tbsp to mL").map((r) => [r.from, r.value]));
  assert.deepEqual(Object.keys(byReading).sort(), ["australian-tablespoon", "metric-tablespoon", "us-tablespoon"]);
  assert.equal(byReading["metric-tablespoon"], 15);
  assert.equal(byReading["australian-tablespoon"], 20);
});

test("1 cup to mL shows every cup", () => {
  const readings = answer("1 cup to mL").map((r) => r.from).sort();
  assert.deepEqual(readings, ["imperial-cup", "japanese-cup", "metric-cup", "us-cup", "us-legal-cup"]);
});
