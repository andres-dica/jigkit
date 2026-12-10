// ' and " for feet and inches, in and out.
//   In:  3/4" to mm, 6' to m, 5'6" to cm, 5' 6 1/2", 5 ft 6 in, 5′6″, 5’6”
//   Out: 170 cm to ft-in → 5' 6 15/16" (nearest 1/64), then decimal ft, in
// ' and " are also arcminutes and arcseconds; the target decides (ADR 0002).

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";
import { formatFeetInches } from "../src/engine/format.mjs";

const top = (query, options) => answer(query, options)[0];

const cases = [
  ['3/4" to mm', 19.05],
  ["6' to m", 1.8288],
  ['5\'6" to cm', 167.64],
  ["5'6 to cm", 167.64],
  ['5\' 6 1/2" to cm', 166.37 + 2.54],
  ["5 ft 6 in to cm", 167.64],
  ["5ft 6in to cm", 167.64],
  ["5′6″ to cm", 167.64],
  ["5’6” to cm", 167.64],
  ["30' to deg", 0.5],
  ['30" to arcmin', 0.5],
];

for (const [query, expected] of cases) {
  test(`${query} = ${expected}`, () => {
    const result = top(query);
    assert.ok(result, `no Result for "${query}"`);
    assert.equal(result.value, Number(expected.toPrecision(15)));
  });
}

test("5 ft to in and 1 ft3 to L are still plain conversions, not feet-inches", () => {
  assert.equal(top("5 ft to in").value, 60);
  assert.equal(top("1 ft3 to L").value, 28.316846592);
});

test("the Working shows the feet-inches as typed", () => {
  assert.equal(top('5\'6" to cm').working, '5\'6" × 2.54 cm/in = 167.64 cm');
});

test("formatFeetInches rounds the inches to the nearest 1/64", () => {
  assert.deepEqual(formatFeetInches(66), { shown: '5\' 6"', copy: '5\' 6"', approximate: false });
  assert.deepEqual(formatFeetInches(66.375), { shown: '5\' 6 3/8"', copy: '5\' 6 3/8"', approximate: false });
  assert.deepEqual(formatFeetInches(66.9291338582677), { shown: '≈ 5\' 6 59/64"', copy: '5\' 6 59/64"', approximate: true });
  assert.deepEqual(formatFeetInches(71.999), { shown: '≈ 6\' 0"', copy: '6\' 0"', approximate: true });
  assert.deepEqual(formatFeetInches(-30), { shown: '-2\' 6"', copy: '-2\' 6"', approximate: false });
});

test("170 cm to ft-in: feet-inches first, then decimal feet and inches", () => {
  const results = answer("170 cm to ft-in");
  assert.deepEqual(results.map((r) => r.shown), ['≈ 5\' 6 59/64"', "≈ 5.57743", "≈ 66.9291"]);
  assert.deepEqual(results.map((r) => r.unit), ["", "ft", "in"]);
  assert.equal(results[0].copy, '5\' 6 59/64"');
  assert.equal(results[0].copyWithUnit, '5\' 6 59/64"');
  assert.equal(results[0].copyFull, '5\' 6.9291338582677"');
  assert.equal(results[0].working, "170 cm ÷ 2.54 cm/in ≈ 66.9291 in ≈ 5' 6 59/64\"");
});

test("other ways to ask for feet-inches", () => {
  for (const target of ['\'"', "feet and inches", "ft in", "feet-inches"]) {
    assert.equal(top(`1 m to ${target}`).shown, '≈ 3\' 3 3/8"', target);
  }
});

test("a length without a target offers feet-inches once it's a foot or more", () => {
  const results = answer("170 cm", { region: "us" });
  assert.ok(results.some((r) => r.shown === '≈ 5\' 6 59/64"'), results.map((r) => r.shown).join());
  assert.ok(!answer("10 cm", { region: "us" }).some((r) => r.unit === ""));
});

test("feet-inches without a target converts the whole length", () => {
  assert.ok(answer('5\'6"').some((r) => r.unit === "cm" && r.value === 167.64));
});
