// Frequency, including rotation speeds (rpm, rad/s), where one cycle is
// one full turn of 2π radians.

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";

const clean = (x) => Number(x.toPrecision(15));

const cases = [
  ["1 kHz to Hz", 1000],
  ["1 GHz to MHz", 1000],
  ["60 rpm to Hz", 1],
  ["1 Hz to rpm", 60],
  ["3000 RPM to rps", 50],
  ["1 rpm to rad/s", clean((2 * Math.PI) / 60)],
  ["1 rad/s to rpm", clean(60 / (2 * Math.PI))],
  ["360 deg/s to rpm", 60],
  ["120 bpm to Hz", 2],
  ["60 frames per second to Hz", 60],
  ["1 Hz to 1/s", 1],
];

for (const [query, expected] of cases) {
  test(`${query} = ${expected}`, () => {
    const [top] = answer(query);
    assert.ok(top, `no Result for "${query}"`);
    assert.equal(top.value, expected);
  });
}

test("fps is frames per second for frequencies, feet per second for speeds", () => {
  assert.deepEqual(answer("1 fps to Hz").map((r) => r.from), ["frame-per-second"]);
  assert.deepEqual(answer("1 fps to m/s").map((r) => r.from), ["foot-per-second"]);
});

test("a rotation speed isn't an angle: 1 rpm to deg gives nothing", () => {
  assert.deepEqual(answer("1 rpm to deg"), []);
});
