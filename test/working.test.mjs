// Working: the calculation behind a Result, on one line, in the user's own
// Units. The factor is written exactly where it can be: × or ÷, whichever
// is short and exact, a fraction like 5/9 where no decimal is, and "…" when
// it had to be cut. Temperatures take the textbook form; inverse Units
// (mpg) show the division. "≈" replaces "=" when the answer is rounded.

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";

const working = (query, options) => answer(query, options).map((r) => r.working);

test("a plain factor", () => {
  assert.deepEqual(working("1 in to mm"), ["1 in × 25.4 mm/in = 25.4 mm"]);
  assert.deepEqual(working("1 GiB to MiB"), ["1 GiB × 1024 MiB/GiB = 1024 MiB"]);
});

test("÷ when that's the exact way to say it", () => {
  assert.deepEqual(working("5 ft to yd"), ["5 ft ÷ 3 ft/yd ≈ 1.66667 yd"]);
  assert.deepEqual(working("1 m to in"), ["1 m ÷ 0.0254 m/in ≈ 39.3701 in"]);
});

test("a factor that can't be exact is cut with …", () => {
  assert.deepEqual(working("1 imperial mpg to us mpg"), ["1 imperial mpg × 0.832674… us mpg/imperial mpg ≈ 0.832674 us mpg"]);
});

test("temperature levels in the textbook form", () => {
  assert.deepEqual(working("212 °F to °C")[0], "(212 °F − 32) × 5/9 = 100 °C");
  assert.deepEqual(working("100 °C to °F")[0], "100 °C × 1.8 + 32 = 212 °F");
  assert.deepEqual(working("300 K to °C")[0], "300 K − 273.15 = 26.85 °C");
  assert.deepEqual(working("0 °C to K")[0], "0 °C + 273.15 = 273.15 K");
  assert.deepEqual(working("0 K to °F")[0], "0 K × 1.8 − 459.67 = -459.67 °F");
});

test("temperature differences are just the factor", () => {
  assert.deepEqual(working("Δ18 °F to °C"), ["18 °F × 5/9 = 10 °C"]);
  assert.deepEqual(working("212 °F to °C")[1], "212 °F × 5/9 ≈ 117.778 °C");
});

test("inverse Units divide", () => {
  assert.deepEqual(working("30 us mpg to L/100km"), ["235.215… ÷ 30 us mpg ≈ 7.84049 L/100km"]);
  assert.deepEqual(working("10 L/100km to km/L"), ["100 ÷ 10 L/100km = 10 km/L"]);
});

test("compound Units are bracketed in the ratio", () => {
  assert.deepEqual(working("100 Mbps to MB/s")[0], "100 Mbps × 0.125 (MB/s)/Mbps = 12.5 MB/s");
});

test("numbers follow the Notation", () => {
  assert.deepEqual(working("1 nm to in", { notation: "engineering" }), ["1 nm ÷ 25.4 × 10⁶ nm/in ≈ 39.3701 × 10⁻⁹ in"]);
});

test("Queries without a target have Working too", () => {
  assert.equal(answer("5 ft", { region: "us" })[0].working, "5 ft ÷ 3 ft/yd ≈ 1.66667 yd");
});
