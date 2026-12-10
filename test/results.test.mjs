// What a Result carries for the overlay: the shown text, the three copies
// (Enter, Shift+Enter, Ctrl+Shift+Enter) and, for inches, a fraction bracket.

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";

test("1 m to in: shown rounded, three ways to copy", () => {
  const [top] = answer("1 m to in");
  assert.equal(top.shown, "≈ 39.3701");
  assert.equal(top.copy, "39.3701"); // Enter
  assert.equal(top.copyWithUnit, "39.3701 in"); // Shift+Enter
  assert.equal(top.copyFull, "39.3700787401575"); // Ctrl+Shift+Enter
  assert.equal(top.approximate, true);
});

test("the Notation option re-writes the number, copies included", () => {
  const [top] = answer("1 nm to in", { notation: "engineering" });
  assert.equal(top.shown, "≈ 39.3701 × 10⁻⁹");
  assert.equal(top.copy, "39.3701e-9");
});

test("inch targets carry a fraction bracket; other Units don't", () => {
  assert.deepEqual(answer("10 mm to in")[0].fraction, { below: "25/64", above: "13/32" });
  assert.deepEqual(answer("9.525 mm to in")[0].fraction, { exact: "3/8" });
  assert.equal(answer("10 mm to ft")[0].fraction, undefined);
});
