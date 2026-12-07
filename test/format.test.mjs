// How a Result's number is written: exactness, rounding, Notation and
// fraction brackets. Decisions (2026-12-06):
//   • up to 10 significant figures is treated as exact and shown in full;
//     more is rounded to 6 and marked "≈". Integers are always exact.
//   • Notation: decimal, scientific or engineering (exponents in 3s).
//     "auto" is decimal, switching to scientific below 10⁻⁶ or from 10¹⁵.
//   • copy is what's shown, minus "≈", in e-notation for exponents.
//   • fraction brackets: the 1/64" fractions around a value in inches.

import { test } from "node:test";
import assert from "node:assert/strict";
import { formatNumber, fractionBracket } from "../src/engine/format.mjs";

const shown = (value, notation) => formatNumber(value, notation).shown;
const copied = (value, notation) => formatNumber(value, notation).copy;

test("short numbers are exact and shown in full", () => {
  assert.equal(shown(25.4), "25.4");
  assert.equal(shown(453.59237), "453.59237"); // 1 lb in g, exact since 1959
  assert.equal(shown(3.785411784), "3.785411784"); // 1 US gal in L, 10 figures
  assert.equal(formatNumber(25.4).approximate, false);
});

test("long numbers round to 6 significant figures, marked ≈", () => {
  assert.equal(shown(39.3700787401575), "≈ 39.3701");
  assert.equal(copied(39.3700787401575), "39.3701");
  assert.equal(formatNumber(39.3700787401575).approximate, true);
});

test("rounding drops trailing zeros", () => {
  assert.equal(shown(1.50000000001), "≈ 1.5");
});

test("integers are exact however many digits they have", () => {
  assert.equal(shown(1073741824), "1073741824"); // 1 GiB in bytes
  assert.equal(shown(1099511627776), "1099511627776"); // 1 TiB, 13 figures
});

test("zero and negatives", () => {
  assert.equal(shown(0), "0");
  assert.equal(shown(-40), "-40");
  assert.equal(shown(-17.7777777777778), "≈ -17.7778");
});

test("auto Notation switches to scientific below 10⁻⁶ and from 10¹⁵", () => {
  assert.equal(shown(0.000001), "0.000001");
  assert.equal(shown(3.93700787401575e-8), "≈ 3.93701 × 10⁻⁸");
  assert.equal(copied(3.93700787401575e-8), "3.93701e-8");
  assert.equal(shown(1e15), "1 × 10¹⁵");
  assert.equal(copied(1e15), "1e15");
  assert.equal(shown(999999999999999), "999999999999999");
});

test("decimal Notation never uses exponents", () => {
  assert.equal(shown(3.93700787401575e-8, "decimal"), "≈ 0.0000000393701");
  assert.equal(copied(3.93700787401575e-8, "decimal"), "0.0000000393701");
  assert.equal(shown(2e20, "decimal"), "200000000000000000000");
});

test("scientific Notation always shows the exponent", () => {
  assert.equal(shown(25.4, "scientific"), "2.54 × 10¹");
  assert.equal(copied(25.4, "scientific"), "2.54e1");
  assert.equal(shown(0.001, "scientific"), "1 × 10⁻³");
});

test("engineering Notation uses exponents in steps of 3", () => {
  assert.equal(shown(3.93700787401575e-8, "engineering"), "≈ 39.3701 × 10⁻⁹");
  assert.equal(copied(3.93700787401575e-8, "engineering"), "39.3701e-9");
  assert.equal(shown(25.4, "engineering"), "25.4 × 10⁰");
  assert.equal(shown(4700, "engineering"), "4.7 × 10³");
  assert.equal(shown(470000, "engineering"), "470 × 10³");
});

test("rounding that carries into a new power of ten moves the exponent", () => {
  assert.equal(shown(999999.99999999, "engineering"), "≈ 1 × 10⁶");
  assert.equal(shown(999999.99999999), "≈ 1000000");
});

// ─── Fraction brackets ──────────────────────────────────────────────────────

test("a value on a 1/64 is that fraction, reduced", () => {
  assert.deepEqual(fractionBracket(0.375), { exact: "3/8" });
  assert.deepEqual(fractionBracket(0.5), { exact: "1/2" });
  assert.deepEqual(fractionBracket(0.015625), { exact: "1/64" });
});

test("whole inches come first: 1.40625 is 1 13/32", () => {
  assert.deepEqual(fractionBracket(1.40625), { exact: "1 13/32" });
});

test("a value between fractions gives the one below and the one above", () => {
  // 10 mm = 0.393700787… in, between 25/64 (0.390625) and 13/32 (0.40625)
  assert.deepEqual(fractionBracket(0.393700787401575), { below: "25/64", above: "13/32" });
  assert.deepEqual(fractionBracket(1.99), { below: "1 63/64", above: "2" });
});

test("whole inches need no bracket", () => {
  assert.equal(fractionBracket(2), null);
  assert.equal(fractionBracket(0), null);
});
