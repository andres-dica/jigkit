// Fractions in the amount: 3/8, 1 3/8, 1-3/8 (lumber and hardware), and
// the single-character ones pasted from recipes and spec sheets (⅜, 1⅜).
// Any Unit takes them; the Working shows the fraction as typed.

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";
import { parseAmount } from "../src/engine/amount.mjs";

const clean = (x) => Number(x.toPrecision(15));
const top = (query, options) => answer(query, options)[0];

const cases = [
  ["3/8 in to mm", 9.525],
  ["1 3/8 in to mm", 34.925],
  ["1-3/8 in to mm", 34.925],
  ["⅜ in to mm", 9.525],
  ["1⅜ in to mm", 34.925],
  ["1 ⅜ in to mm", 34.925],
  ["½ us cup to mL", 118.29411825],
  ["1/3 us cup to us tablespoons", clean(16 / 3)],
  ["-1 1/2 °C to °F", 29.3],
  ["3/4\" to mm", undefined], // '"' isn't an inch symbol yet (feet-inches come later)
];

for (const [query, expected] of cases) {
  test(`${query} = ${expected}`, () => {
    const result = top(query);
    if (expected === undefined) return assert.equal(result, undefined);
    assert.ok(result, `no Result for "${query}"`);
    assert.equal(result.value, expected);
  });
}

test("parseAmount reads every form, and rejects a zero denominator", () => {
  assert.equal(parseAmount("3/8"), 0.375);
  assert.equal(parseAmount("1 3/8"), 1.375);
  assert.equal(parseAmount("1-3/8"), 1.375);
  assert.equal(parseAmount("-1 1/2"), -1.5);
  assert.equal(parseAmount("⅞"), 0.875);
  assert.equal(parseAmount("2½"), 2.5);
  assert.equal(parseAmount("2.5e3"), 2500);
  assert.ok(Number.isNaN(parseAmount("1/0")));
});

test("1/0 gives no Result", () => {
  assert.deepEqual(answer("1/0 in to mm"), []);
});

test("Queries without a target take fractions too", () => {
  assert.ok(answer("3/4 us teaspoon").length > 0);
});

test("the Working shows the fraction as typed", () => {
  assert.equal(top("1 3/8 in to mm").working, "1 3/8 in × 25.4 mm/in = 34.925 mm");
  assert.equal(top("⅜ in to mm").working, "⅜ in × 25.4 mm/in = 9.525 mm");
});

test("1/s is still the hertz symbol, not a fraction", () => {
  assert.equal(top("10 1/s to Hz").value, 10);
});

test("a fraction in inches comes back as a fraction bracket", () => {
  assert.deepEqual(top("9.525 mm to in").fraction, { exact: "3/8" });
  assert.deepEqual(top("3/8 in to in")?.fraction, { exact: "3/8" });
});
