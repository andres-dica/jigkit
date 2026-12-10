// Angle. Exact apart from π itself, which a double holds to ~16 digits.

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";

const clean = (x) => Number(x.toPrecision(15));

const cases = [
  ["180 deg to rad", clean(Math.PI)],
  ["180° to rad", clean(Math.PI)],
  ["1 rad to deg", clean(180 / Math.PI)],
  ["1 turn to deg", 360],
  ["1 rev to rad", clean(2 * Math.PI)],
  ["1 deg to arcmin", 60],
  ["1 arcmin to arcsec", 60],
  ["1 arcmin to arcsec", 60],
  ["1 MOA to arcsec", 60],
  ["100 grad to deg", 90],
  ["400 gon to turn", 1],
  ["1 mrad to deg", clean(0.18 / Math.PI)],
  ["6400 nato mils to turns", 1],
  ["1 µrad to mrad", 0.001],
];

for (const [query, expected] of cases) {
  test(`${query} = ${expected}`, () => {
    const [top] = answer(query);
    assert.ok(top, `no Result for "${query}"`);
    assert.equal(top.value, expected);
  });
}

// ADR 0002: "mil" is a thou of an inch, a milliradian, or a NATO mil.
test("1 mil to deg shows the milliradian and the NATO mil", () => {
  const readings = answer("1 mil to deg").map((r) => r.from).sort();
  assert.deepEqual(readings, ["milliradian", "nato-mil"]);
});

test("1 mil to mm still means the thou", () => {
  assert.deepEqual(answer("1 mil to mm").map((r) => r.from), ["thou"]);
});

test("° alone is an angle, °C is a temperature: they never mix", () => {
  assert.deepEqual(answer("10 ° to °C"), []);
});

test("1 ′ to ″ reads as feet to inches and as arcminutes to arcseconds", () => {
  // Primes are both feet-inches and minutes-seconds marks (ADR 0002).
  assert.deepEqual(answer("1 ′ to ″").map((r) => [r.from, r.value]), [["foot", 12], ["arcminute", 60]]);
});
