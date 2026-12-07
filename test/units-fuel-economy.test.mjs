// Fuel economy: L/100 km measures fuel per distance, mpg and km/L measure
// distance per fuel. They're inverses (double the mpg, halve the L/100 km),
// so these Units are marked `inverse` and the engine divides instead of
// multiplying. Plain "mpg" shows the US and imperial readings (ADR 0002).

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";

const clean = (x) => Number(x.toPrecision(15));
const MILE_KM = 1.609344;
const US_GALLON_L = 3.785411784;
const IMPERIAL_GALLON_L = 4.54609;

const cases = [
  ["10 L/100km to km/L", 10],
  ["10 km/L to L/100 km", 10],
  ["5 km/l to L/100km", 20],
  ["30 us mpg to L/100km", clean((100 * US_GALLON_L) / MILE_KM / 30)],
  ["8 litres per 100 km to imperial mpg", clean((100 * IMPERIAL_GALLON_L) / MILE_KM / 8)],
  ["1 imperial mpg to us mpg", clean(US_GALLON_L / IMPERIAL_GALLON_L)],
  ["40 us mpg to km/L", clean((40 * MILE_KM) / US_GALLON_L)],
];

for (const [query, expected] of cases) {
  test(`${query} = ${expected}`, () => {
    const [top] = answer(query);
    assert.ok(top, `no Result for "${query}"`);
    assert.equal(top.value, expected);
  });
}

test("plain mpg shows the US reading, then the imperial one", () => {
  assert.deepEqual(answer("30 mpg to L/100km").map((r) => r.from), ["us-mile-per-gallon", "imperial-mile-per-gallon"]);
});

test("fuel economy doesn't convert to volume or length", () => {
  assert.deepEqual(answer("30 mpg to L"), []);
});
