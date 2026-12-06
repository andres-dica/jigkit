// Checks the shape of every entry in units.mjs, with messages that say
// exactly what to fix. This runs before any conversion is tried, so a typo
// in the data shows up here instead of as a mysterious wrong answer.

import { test } from "node:test";
import assert from "node:assert/strict";
import { DIMENSIONS, UNITS } from "../src/converters/units/units.mjs";
import { SI_PREFIXES } from "../src/converters/units/si-prefixes.mjs";

for (const unit of UNITS) {
  test(`Unit "${unit.id}" is complete`, () => {
    assert.ok(unit.dimension in DIMENSIONS, `dimension "${unit.dimension}" is not one of DIMENSIONS`);
    assert.ok(Array.isArray(unit.symbols) && unit.symbols.length > 0, "symbols needs at least one symbol, e.g. [\"m\"]");
    assert.ok(Array.isArray(unit.names) && unit.names.length > 0, "names needs at least one spelled-out name");
    assert.ok(Number.isFinite(unit.toBase) && unit.toBase > 0, "toBase must be a positive number");
    assert.equal(typeof unit.siPrefixes, "boolean", "siPrefixes must be true or false");
  });
}

test("each Dimension's base Unit exists and has toBase 1", () => {
  for (const [dimension, { base }] of Object.entries(DIMENSIONS)) {
    const unit = UNITS.find((u) => u.id === base);
    assert.ok(unit, `base Unit "${base}" of ${dimension} is missing`);
    assert.equal(unit.toBase, 1, `base Unit "${base}" must have toBase 1`);
  }
});

test("no two Units share a symbol", () => {
  const seen = new Map();
  for (const unit of UNITS) {
    for (const symbol of unit.symbols ?? []) {
      assert.ok(!seen.has(symbol), `"${symbol}" is used by both ${seen.get(symbol)} and ${unit.id}`);
      seen.set(symbol, unit.id);
    }
  }
});

test("a prefixed symbol never collides with another Unit's own symbol", () => {
  const own = new Map(UNITS.flatMap((u) => (u.symbols ?? []).map((s) => [s, u.id])));
  for (const unit of UNITS.filter((u) => u.siPrefixes)) {
    for (const symbol of unit.symbols) {
      for (const prefix of SI_PREFIXES) {
        const made = prefix.symbol + symbol;
        assert.ok(!own.has(made), `${prefix.name}-${unit.id} ("${made}") collides with ${own.get(made)}`);
      }
    }
  }
});
