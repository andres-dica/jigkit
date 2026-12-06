// Time. Fixed Units are exact; "year" has two meanings (ADR 0002).
// Calendar arithmetic (Jan 31 + 1 month) is the Dates Converter's job.

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";

const cases = [
  ["1 min to s", 60],
  ["1 h to min", 60],
  ["3 hours to min", 180],
  ["90 min to hr", 1.5],
  ["1 day to s", 86_400],
  ["1 week to h", 168],
  ["1 fortnight to days", 14],
  ["1 ms to µs", 1000],
  ["1 ns to ps", 1000],
  ["2.5 ks to min", 41.666666666666700],
  ["1 a to days", 365.25],
  ["1 month to days", 30.436875],
  ["1 century to days", 36_524.25],
  ["1 millennium to decades", 100],
];

for (const [query, expected] of cases) {
  test(`${query} = ${expected}`, () => {
    const [top] = answer(query);
    assert.ok(top, `no Result for "${query}"`);
    assert.equal(top.value, expected);
  });
}

test("1 year to days shows the Gregorian and the Julian year", () => {
  const byReading = Object.fromEntries(answer("1 year to days").map((r) => [r.from, r.value]));
  assert.deepEqual(byReading, { "gregorian-year": 365.2425, "julian-year": 365.25 });
});

test("m is the metre, never the minute", () => {
  assert.deepEqual(answer("1 m to s"), []);
});

// Cross-check two parts of the data against each other: a light-year is
// the distance light travels in one Julian year at exactly 299,792,458 m/s.
test("1 ly in m equals the speed of light × 1 a in s", () => {
  const [ly] = answer("1 ly to m");
  const [year] = answer("1 a to s");
  assert.equal(ly.value, 299_792_458 * year.value);
});
