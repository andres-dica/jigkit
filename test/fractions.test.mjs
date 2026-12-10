// Fractions in the amount: 3/8, 1 3/8, 1-3/8 (lumber and hardware), and
// the single-character ones pasted from recipes and spec sheets (⅜, 1⅜).
// Any Unit takes them; the Working shows the fraction as typed.

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";
import { parseAmount } from "../src/engine/amount.mjs";

const clean = (x) => Number(x.toPrecision(15));
const top = (query, options) => answer(query, options)[0];

const cases = [
  ["3/8 in to mm", 9.525],
  ["1 3/8 in to mm", 34.925],
  ["1-3/8 in to mm", 34.925],
  ["⅜ in to mm", 9.525],
  ["1⅜ in to mm", 34.925],
  ["1 ⅜ in to mm", 34.925],
  ["½ us cup to mL", 118.29411825],
  ["1/3 us cup to us tablespoons", clean(16 / 3)],
  ["-1 1/2 °C to °F", 29.3],
  ["3/4\" to mm", 19.05],
];

for (const [query, expected] of cases) {
  test(`${query} = ${expected}`, () => {
    const result = top(query);
    if (expected === undefined) return assert.equal(result, undefined);
    assert.ok(result, `no Result for "${query}"`);
    assert.equal(result.value, expected);
  });
}

test("parseAmount reads every form, and rejects a zero denominator", () => {
  assert.equal(parseAmount("3/8"), 0.375);
  assert.equal(parseAmount("1 3/8"), 1.375);
  assert.equal(parseAmount("1-3/8"), 1.375);
  assert.equal(parseAmount("-1 1/2"), -1.5);
  assert.equal(parseAmount("⅞"), 0.875);
  assert.equal(parseAmount("2½"), 2.5);
  assert.equal(parseAmount("2.5e3"), 2500);
  assert.ok(Number.isNaN(parseAmount("1/0")));
});

test("1/0 gives no Result", () => {
  assert.deepEqual(answer("1/0 in to mm"), []);
});

test("Queries without a target take fractions too", () => {
  assert.ok(answer("3/4 us teaspoon").length > 0);
});

test("the Working shows the fraction as typed", () => {
  assert.equal(top("1 3/8 in to mm").working, "1 3/8 in × 25.4 mm/in = 34.925 mm");
  assert.equal(top("⅜ in to mm").working, "⅜ in × 25.4 mm/in = 9.525 mm");
});

test("1/s is still the hertz symbol, not a fraction", () => {
  assert.equal(top("10 1/s to Hz").value, 10);
});

test("a fraction in inches comes back as a fraction bracket", () => {
  assert.deepEqual(top("9.525 mm to in").fraction, { exact: "3/8" });
  assert.deepEqual(top("3/8 in to in")?.fraction, { exact: "3/8" });
});

// Typing inches alone shows the other form first: a fraction gets its
// decimal (3/8" → 0.375 in), a decimal gets its fraction (0.375 in → = 3/8").
// One row does both: the decimal inches, with the fraction bracket beside it.
const inchRow = (query) => answer(query, { region: "us" })[0];

test("a fraction in inches without a target shows the decimal inches first", () => {
  for (const query of ['3/8"', "3/8 in", "⅜ in", "3/8 inch", '3/8″']) {
    const row = inchRow(query);
    assert.equal(row?.to, "inch", query);
    assert.equal(row.shown, "0.375", query);
    assert.equal(row.unit, "in", query);
    assert.deepEqual(row.fraction, { exact: "3/8" }, query);
  }
  const mixed = inchRow('1 3/8"');
  assert.equal(mixed.shown, "1.375");
  assert.deepEqual(mixed.fraction, { exact: "1 3/8" });
});

test("decimal inches without a target show the fraction first", () => {
  for (const query of ["0.375 in", '0.375"', ".375 in"]) {
    assert.deepEqual(inchRow(query)?.fraction, { exact: "3/8" }, query);
  }
  assert.deepEqual(inchRow("1.375 in").fraction, { exact: "1 3/8" });
  assert.deepEqual(inchRow("0.39 in").fraction, { below: "3/8", above: "25/64" });
});

test("the inch row doesn't repeat whole inches, and stays with the inch reading", () => {
  assert.ok(!answer("2 in", { region: "us" }).some((r) => r.to === "inch"));
  assert.ok(!answer('2"', { region: "us" }).some((r) => r.to === "inch"));
  // " is also arcseconds: that reading gets no inch row.
  assert.equal(answer('3/8"', { region: "us" }).filter((r) => r.to === "inch").length, 1);
});

test("the conversions still follow the inch row", () => {
  const results = answer('3/8"', { region: "us" });
  assert.ok(results.some((r) => r.unit === "mm" && r.value === 9.525));
});

// Inches typed alone are mostly hardware and shop sizes, read in mm. The
// overlay shows only the first few rows, so mm can't wait behind ft and yd.
test("mm comes right after the inch row, in every Region", () => {
  for (const region of ["us", "uk", "metric"]) {
    for (const query of ['3/8"', "3/8 in", "0.375 in"]) {
      const results = answer(query, { region });
      assert.equal(results[1]?.unit, "mm", `${query} (${region})`);
      assert.equal(results[1].value, 9.525);
    }
    // Whole inches have no inch row, so mm leads.
    assert.equal(answer("2 in", { region })[0]?.unit, "mm", `2 in (${region})`);
  }
});

test("long inches get both the fraction and feet-inches", () => {
  const results = answer("18.375 in", { region: "us" });
  assert.deepEqual(results[0].fraction, { exact: "18 3/8" });
  assert.ok(results.some((r) => r.shown === '1\' 6 3/8"'));
});

test("the inch row's Working just rewrites the amount, without × 1 in/in", () => {
  assert.equal(inchRow("3/8 in").working, "3/8 in = 0.375 in");
  assert.equal(top("3/8 in to in").working, "3/8 in = 0.375 in");
});

test("feet-inches from inches doesn't repeat the inches in its Working", () => {
  const row = answer("18.375 in", { region: "us" }).find((r) => r.to === "feet-inches");
  assert.equal(row.working, "18.375 in = 1' 6 3/8\"");
  assert.equal(top('5\'6" to cm').working, '5\'6" × 2.54 cm/in = 167.64 cm');
});
