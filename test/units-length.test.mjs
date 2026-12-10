// Known values for length, each from its definition, so a typo in
// units.mjs shows up as a wrong number here.

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";

const cases = [
  ["1 ft to in", 12],
  ["3 feet to in", 36],
  ["1 yd to ft", 3],
  ["1 mi to yd", 1760],
  ["1 mi to km", 1.609344],
  ["1 nmi to m", 1852],
  ["1 thou to mm", 0.0254],
  ["1 mil to in", 0.001],
  ["1 Å to nm", 0.1],
  ["1 au to km", 149_597_870.7],
  ["1 ly to km", 9_460_730_472_580.8],
  ["1 Mpc to pc", 1_000_000],
  ["5280 ft to mi", 1],
];

for (const [query, expected] of cases) {
  test(`${query} = ${expected}`, () => {
    const [top] = answer(query);
    assert.ok(top, `no Result for "${query}"`);
    assert.equal(top.value, expected);
  });
}

test("nm is the nanometre, never the nautical mile", () => {
  const results = answer("1 nm to m");
  assert.equal(results.length, 1);
  assert.equal(results[0].value, 1e-9);
});

test("different Dimensions don't mix: 1 mi to kg gives nothing", () => {
  assert.deepEqual(answer("1 mi to kg"), []);
});

test("multi-word unit names work: `2 nautical miles to km`, `1 light year in au`", () => {
  assert.equal(answer("2 nautical miles to km")[0]?.value, 3.704);
  assert.equal(answer("1 short ton to lb")[0]?.value, 2000);
  assert.ok(answer("1 light year in au")[0]?.value > 63_000);
});
