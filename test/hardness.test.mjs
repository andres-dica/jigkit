// The Hardness Converter: steel first. Hardness scales convert through
// measured tables (ASTM E140, ISO 18265), not factors, so every Result is
// approximate, holds only inside its table's range, and names the table
// it came from: the same Query can read differently in each.

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";

const ASTM = "steel · ASTM E140";
const ISO = "steel · ISO 18265";

const hardness = (query, options) => answer(query, options).filter((r) => r.converter === "hardness");
const reading = (query, label) => hardness(query).find((r) => r.reading === label);
const value = (query, label = ASTM) => reading(query, label)?.value;

// Rows printed in the tables come back as printed.
const rows = [
  ["45 HRC to HB", 421],
  ["45 HRC to HV", 446],
  ["60 HRC to HK", 732],
  ["60 HRC to HRA", 81.2],
  ["20 HRC to HB", 226],
  ["68 HRC to HV", 940],
  ["446 HV to HRC", 45],
  ["100 HRB to HV", 240],
  ["90 HRB to HB500", 157],
  ["0 HRB to HRF", 57],
];
for (const [query, expected] of rows) {
  test(`ASTM row: ${query} = ${expected}`, () => {
    assert.equal(value(query), expected);
  });
}

test("between rows: interpolated, rounded to how the scale is written", () => {
  assert.equal(value("45.5 HRC to HV"), 452); // halfway between 446 and 458
  assert.equal(value("45.2 HRC to HRA"), 73.2); // 73.1 + 0.2 × (73.6 − 73.1)
});

test("ISO 18265 reads the same Query on its own table", () => {
  assert.equal(value("450 HV to HRC", ISO), 45.3);
  // 45 HRC sits 5/8 of the way from 44.5 (440 HV) to 45.3 (450 HV).
  assert.equal(value("45 HRC to HV", ISO), 446);
  assert.equal(value("45 HRC to HB", ISO), 424);
});

test("each reading once: ASTM first, then ISO, each labelled", () => {
  assert.deepEqual(
    hardness("45 HRC to HB").map((r) => [r.reading, r.unit]),
    [[ASTM, "HB"], [ISO, "HB"]],
  );
});

test("every Result is approximate and shows ≈", () => {
  const [r] = hardness("45 HRC to HB");
  assert.equal(r.approximate, true);
  assert.equal(r.shown, "≈ 421");
  assert.equal(r.copy, "421");
  assert.equal(r.copyWithUnit, "421 HB");
});

test("outside a table's range: no reading from that table", () => {
  assert.deepEqual(hardness("10 HRC to HV"), []);
  assert.deepEqual(hardness("75 HRC to HV"), []);
  // HB in the ASTM table starts at 65 HRC; ISO has no HB above 650 HV.
  assert.deepEqual(hardness("67 HRC to HB"), []);
});

test("scales are written many ways", () => {
  for (const query of ["45 hrc to hb", "45HRC to HB", "HRC 45 to HB", "45 Rockwell C to Brinell", "45 HRC -> HB", "45 HRC in HB"]) {
    assert.equal(value(query), 421, query);
  }
  assert.equal(value("80 HR15N to HRC"), 39.2); // 1/5 of the way from 79.9 (39) to 80.4 (40)
});

test("unknown scales and plain units are left to other Converters", () => {
  assert.deepEqual(hardness("45 HRC to mm"), []);
  assert.deepEqual(hardness("5 A to mA"), []);
  assert.deepEqual(hardness("1 in to mm"), []);
  assert.ok(answer("45 HRC to HB").every((r) => r.converter === "hardness"));
});

test("the hardness Scope", () => {
  assert.equal(answer("hardness: 45 HRC to HB")[0].value, 421);
  assert.equal(answer("hard: 45 HRC to HB")[0].value, 421);
  assert.deepEqual(answer("u: 45 HRC to HB"), []);
});

test("the Working names the table and the rows it used", () => {
  assert.equal(reading("45 HRC to HB", ASTM).working, "45 HRC = 421 HB in the steel table of ASTM E140");
  assert.equal(
    reading("45.5 HRC to HV", ASTM).working,
    "45.5 HRC ≈ 452 HV, between 45 HRC = 446 HV and 46 HRC = 458 HV in the steel table of ASTM E140",
  );
});

test("without a target: every other scale, each table's reading", () => {
  const results = hardness("45 HRC");
  const pairs = results.map((r) => `${r.unit} ${r.reading}`);
  for (const expected of [`HV ${ASTM}`, `HV ${ISO}`, `HB ${ASTM}`, `HB ${ISO}`, `HK ${ASTM}`, `HRA ${ASTM}`, `HR30N ${ISO}`]) {
    assert.ok(pairs.includes(expected), expected);
  }
  assert.ok(results.every((r) => r.unit !== "HRC"), "never the scale typed");
  // One Result per scale and table: no repeats.
  assert.equal(new Set(pairs).size, pairs.length);
});

test("without a target, Vickers leads", () => {
  assert.equal(hardness("45 HRC")[0].unit, "HV");
});
