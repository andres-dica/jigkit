// Electrical Units. Bare "C" and "F" are both temperature scales and
// electrical Units (coulomb, farad); the target decides, since a coulomb
// never converts to a Celsius degree (ADR 0002).

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";

const cases = [
  ["1 kV to V", 1000],
  ["500 mA to A", 0.5],
  ["2 amps to mA", 2000],
  ["4.7 kΩ to Ω", 4700],
  ["1 kohm to ohms", 1000],
  ["2.2 MΩ to kΩ", 2200],
  ["4700 pF to nF", 4.7],
  ["1 uF to nF", 1000],
  ["1 F to µF", 1e6],
  ["2000 mAh to C", 7200],
  ["1 Ah to mAh", 1000],
  ["1 C to mC", 1000],
  ["1 mS to µS", 1000],
  ["1 S to mho", 1],
  ["10 mH to µH", 10000],
];

for (const [query, expected] of cases) {
  test(`${query} = ${expected}`, () => {
    const [top] = answer(query);
    assert.ok(top, `no Result for "${query}"`);
    assert.equal(top.value, expected);
  });
}

test("212 F to C is a temperature: level, then difference", () => {
  assert.deepEqual(answer("212 F to C").map((r) => [r.from, r.to, r.value]), [
    ["fahrenheit", "celsius", 100],
    ["fahrenheit", "celsius", 117.777777777778],
  ]);
});

test("a farad isn't a coulomb: 1 F to mAh is charge only if F were charge", () => {
  assert.deepEqual(answer("1 F to mAh"), []);
});

test("PS stays the metric horsepower, not a petasiemens", () => {
  assert.deepEqual(answer("1 PS to W").map((r) => r.from), ["metric-horsepower"]);
});
