// Known values for mass, each from its definition.

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";

const cases = [
  ["1 kg to g", 1000],
  ["1 g to mg", 1000],
  ["1 mg to µg", 1000],
  ["1 lb to g", 453.59237],
  ["1 lb to oz", 16],
  ["2.2 lbs to kg", 0.997903214],
  ["1 st to lb", 14],
  ["7000 gr to lb", 1],
  ["1 ozt to g", 31.1034768],
  ["1 ct to mg", 200],
  ["1 t to kg", 1000],
  ["1 tn to lb", 2000],
  ["1 LT to lb", 2240],
  ["1 kDa to Da", 1000],
  ["1 Da to g", 1.66053906892e-24],
];

for (const [query, expected] of cases) {
  test(`${query} = ${expected}`, () => {
    const [top] = answer(query);
    assert.ok(top, `no Result for "${query}"`);
    assert.equal(top.value, expected);
  });
}

// ADR 0002: `ton` means three things, so it gets three labelled Results.
test("1 ton to kg shows every reading, each saying which ton it is", () => {
  const results = answer("1 ton to kg");
  const byReading = Object.fromEntries(results.map((r) => [r.from, r.value]));
  assert.deepEqual(byReading, {
    tonne: 1000,
    "short-ton": 907.18474,
    "long-ton": 1016.0469088,
  });
});

test("a specific symbol narrows it to one reading", () => {
  assert.equal(answer("1 tn to kg").length, 1);
  assert.equal(answer("1 t to kg").length, 1);
});

test("length and mass don't mix: 1 kg to m gives nothing", () => {
  assert.deepEqual(answer("1 kg to m"), []);
});
