// Shore hardness, for rubbers and plastics: Shore 00, 0, A and D, and
// IRHD. Their tables are rougher than the metal ones (durometers read in
// steps of about 5, and charts disagree: Teknor Apex puts 95 A at 50 D,
// Walker Rubber at 46 D), so the Results name the chart they came from.

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";

const hardness = (query) => answer(query).filter((r) => r.converter === "hardness");
const value = (query) => hardness(query)[0]?.value;

const rows = [
  ["70 Shore A to Shore D", 22],
  ["22 Shore D to Shore A", 70],
  ["70 Shore A to Shore 00", 95],
  ["70 Shore A to Shore 0", 75],
  ["70 Shore A to IRHD", 68],
  ["100 Shore A to Shore D", 58],
  ["29 Shore D to Shore 00", 98],
];
for (const [query, expected] of rows) {
  test(`chart row: ${query} = ${expected}`, () => {
    assert.equal(value(query), expected);
  });
}

test("between rows, rounded to whole degrees", () => {
  assert.equal(value("71 Shore A to Shore D"), 23); // 22 + 1/5 × 3 = 22.6
});

test("Shore is written many ways", () => {
  for (const query of ["70 ShA to ShD", "70 shore a to shore d", "Shore A 70 to Shore D", "70 Sh A -> Sh D", "70 durometer A to durometer D"]) {
    assert.equal(value(query), 22, query);
  }
});

test("after a Shore scale, the target may be just its letter", () => {
  assert.equal(value("70 Shore A to D"), 22);
  assert.equal(value("22 Shore D to A"), 70);
  assert.equal(value("70 Shore A to 00"), 95);
});

test("a bare letter is never Shore: A stays the ampere", () => {
  assert.deepEqual(hardness("70 A to D"), []);
  assert.deepEqual(hardness("5 A to mA"), []);
});

test("Shore and metal scales never convert into each other", () => {
  assert.deepEqual(hardness("70 Shore A to HV"), []);
  assert.deepEqual(hardness("45 HRC to Shore D"), []);
});

test("outside the chart: no Result", () => {
  assert.deepEqual(hardness("2 Shore A to Shore D"), []); // the chart starts at 5 A
  assert.deepEqual(hardness("10 Shore A to Shore D"), []); // D starts at 30 A
});

test("one chart answers, so the Result names it in the Working only", () => {
  const [r] = hardness("70 Shore A to Shore D");
  assert.equal(r.shown, "≈ 22");
  assert.equal(r.unit, "Shore D");
  assert.equal(r.reading, "rubber · Walker Rubber");
  assert.equal(r.working, "70 Shore A = 22 Shore D in the rubber table of Walker Rubber");
});

test("without a target: the other Shore scales and IRHD", () => {
  assert.deepEqual(
    hardness("70 Shore A").map((r) => `${r.value} ${r.unit}`),
    ["22 Shore D", "95 Shore 00", "75 Shore 0", "68 IRHD"],
  );
});
