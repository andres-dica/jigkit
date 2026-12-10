// Checks every entry in src/converters/hardness/scales.mjs, the way
// units-data.test.mjs checks units.mjs. Run `npm test` after adding a table.

import { test } from "node:test";
import assert from "node:assert/strict";
import { scales, tables } from "../src/converters/hardness/scales.mjs";

const SCALES = scales();
const TABLES = tables();
import { readUnit } from "../src/converters/units/index.mjs";

const normal = (text) => text.toLowerCase().replace(/\s+/g, "");
const scaleIds = new Set(SCALES.map((s) => s.id));

test("every scale has an id, symbols, names and decimals", () => {
  for (const s of SCALES) {
    assert.equal(typeof s.id, "string", JSON.stringify(s));
    assert.ok(Array.isArray(s.symbols) && s.symbols.length > 0, `${s.id}: symbols`);
    assert.ok(Array.isArray(s.names) && s.names.length > 0, `${s.id}: names`);
    assert.ok(Number.isInteger(s.decimals), `${s.id}: decimals`);
  }
});

test("no two scales share a symbol or name, however it's spaced or cased", () => {
  const seen = new Map();
  for (const s of SCALES) {
    for (const text of s.symbols.concat(s.names)) {
      const key = normal(text);
      assert.ok(!seen.has(key) || seen.get(key) === s.id, `"${text}" is both ${seen.get(key)} and ${s.id}`);
      seen.set(key, s.id);
    }
  }
});

test("no hardness symbol is also a Unit", () => {
  for (const s of SCALES) {
    for (const symbol of s.symbols) assert.deepEqual(readUnit(symbol), [], `${symbol} is a Unit too`);
  }
});

test("every table names its material and source, and only known scales", () => {
  for (const t of TABLES) {
    assert.ok(t.material && t.source, `${t.id}: material and source`);
    for (const c of t.columns) assert.ok(scaleIds.has(c), `${t.id}: unknown scale ${c}`);
    for (const row of t.rows) assert.equal(row.length, t.columns.length, `${t.id}: row ${row[0]} has ${row.length} cells`);
  }
});

// Harder by one scale is harder by all of them, so down a table every
// column runs the same way as the first. A cell that doesn't is a typo in
// the source: blank it (null) with a comment rather than guess the value.
test("every column rises with the table's first column", () => {
  const wrong = [];
  for (const t of TABLES) {
    const sign = Math.sign(t.rows[t.rows.length - 1][0] - t.rows[0][0]);
    for (let c = 1; c < t.columns.length; c++) {
      let last = null;
      for (const row of t.rows) {
        const v = row[c];
        if (v === null) continue;
        if (last !== null && sign * (v - last.v) < 0) {
          wrong.push(`${t.id}: ${t.columns[c]} goes ${last.v} → ${v} at ${t.columns[0]} ${last.key} → ${row[0]}`);
        }
        last = { v, key: row[0] };
      }
    }
  }
  assert.deepEqual(wrong, []);
});
