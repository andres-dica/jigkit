// Mechanics: derived Units built from length, mass and time. Expected
// values come straight from each Unit's definition (e.g. 1 lbf =
// 0.45359237 kg × 9.80665 m/s²), worked out independently of units.mjs.

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";

const groups = {
  speed: [
    ["100 km/h to m/s", 27.7777777777778],
    ["60 mph to km/h", 96.56064],
    ["1 kn to km/h", 1.852],
    ["1 m/s to ft/s", 3.28083989501312],
    ["1 km/s to m/s", 1000],
    ["1 m/s to mm/s", 1000],
    ["1000 mm/min to in/min", 39.3700787401575],
    ["100 ft/min to m/s", 0.508],
    ["1 speed of light to km/s", 299_792.458],
  ],
  acceleration: [
    ["1 g to m/s2", 9.80665],
    ["1 g to ft/s2", 32.1740485564304],
    ["1 Gal to m/s²", 0.01],
    ["1 m/s^2 to Gal", 100],
  ],
  force: [
    ["1 kgf to N", 9.80665],
    ["1 lbf to N", 4.4482216152605],
    ["1 kN to lbf", 224.80894309971],
    ["1 kip to lbf", 1000],
    ["1 dyn to N", 1e-5],
    ["1 daN to N", 10],
    ["16 ozf to lbf", 1],
  ],
  pressure: [
    ["1 atm to Pa", 101_325],
    ["1 bar to kPa", 100],
    ["1 bar to psi", 14.5037737730209],
    ["1 MPa to psi", 145.037737730209],
    ["1 ksi to MPa", 6.89475729316836],
    ["1 atm to torr", 760],
    ["1 mmHg to Pa", 133.322387415],
    ["1 inHg to hPa", 33.86388640341],
    ["1 inH2O to Pa", 249.08891],
    ["1 mbar to hPa", 1],
    ["1 kgf/cm2 to bar", 0.980665],
  ],
};

for (const [group, cases] of Object.entries(groups)) {
  for (const [query, expected] of cases) {
    test(`${group}: ${query} = ${expected}`, () => {
      const [top] = answer(query);
      assert.ok(top, `no Result for "${query}"`);
      assert.equal(top.value, expected);
    });
  }
}

test("g is the gram for masses and standard gravity for accelerations", () => {
  assert.deepEqual(answer("1 g to kg").map((r) => r.from), ["gram"]);
  assert.deepEqual(answer("1 g to m/s2").map((r) => r.from), ["standard-gravity"]);
});

test("force, mass and pressure don't mix: 1 kgf to kg gives nothing", () => {
  assert.deepEqual(answer("1 kgf to kg"), []);
  assert.deepEqual(answer("1 N to Pa"), []);
});
