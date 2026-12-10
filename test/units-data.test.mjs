// Checks the shape of every entry in units.mjs, with messages that say
// exactly what to fix. This runs before any conversion is tried, so a typo
// in the data shows up here instead of as a mysterious wrong answer.

import { test } from "node:test";
import assert from "node:assert/strict";
import { DIMENSIONS, UNITS, SYSTEMS, REGIONS, COMMON_TARGETS } from "../src/converters/units/units.mjs";
import { SI_PREFIXES } from "../src/converters/units/si-prefixes.mjs";
import { prefixable, readUnit } from "../src/converters/units/index.mjs";

for (const unit of UNITS) {
  test(`Unit "${unit.id}" is complete`, () => {
    assert.ok(unit.dimension in DIMENSIONS, `dimension "${unit.dimension}" is not one of DIMENSIONS`);
    assert.ok(Array.isArray(unit.symbols), "symbols must be a list (it may be empty, e.g. a pinch has no symbol)");
    assert.ok(Array.isArray(unit.names) && unit.names.length > 0, "names needs at least one spelled-out name");
    assert.ok(Number.isFinite(unit.toBase) && unit.toBase > 0, "toBase must be a positive number");
    assert.ok(unit.power === undefined || [2, 3].includes(unit.power), "power, if given, must be 2 (area) or 3 (volume)");
    assert.ok(unit.offset === undefined || Number.isFinite(unit.offset), "offset, if given, must be a number");
    assert.ok(unit.system === undefined || SYSTEMS.includes(unit.system), `system "${unit.system}" is not one of SYSTEMS`);
    assert.ok(unit.inverse === undefined || unit.inverse === true, "inverse, if given, must be true");
    assert.ok(!(unit.inverse && (unit.offset || unit.siPrefixes)), "an inverse Unit can't have an offset or SI prefixes");
    for (const s of unit.sharedSymbols ?? []) assert.ok(unit.symbols.includes(s), `sharedSymbols lists "${s}", which isn't one of its symbols`);
    const listed = Array.isArray(unit.siPrefixes);
    assert.ok(typeof unit.siPrefixes === "boolean" || listed, "siPrefixes must be true, false, or a list of symbols");
    if (listed) {
      for (const s of unit.siPrefixes) assert.ok(unit.symbols.includes(s), `siPrefixes lists "${s}", which isn't one of its symbols`);
    }
  });
}

test("each Region prefers only known systems", () => {
  for (const [region, systems] of Object.entries(REGIONS)) {
    for (const system of systems) assert.ok(SYSTEMS.includes(system), `Region ${region} prefers unknown system "${system}"`);
  }
});

test("each Dimension's base Unit exists and has toBase 1", () => {
  for (const [dimension, { base }] of Object.entries(DIMENSIONS)) {
    const unit = UNITS.find((u) => u.id === base);
    assert.ok(unit, `base Unit "${base}" of ${dimension} is missing`);
    assert.equal(unit.toBase, 1, `base Unit "${base}" must have toBase 1`);
  }
});

test("no two Units share a symbol, unless all of them list it in sharedSymbols", () => {
  const seen = new Map();
  for (const unit of UNITS) {
    for (const symbol of unit.symbols ?? []) {
      const earlier = seen.get(symbol);
      if (earlier) {
        const onPurpose = [earlier, unit].every((u) => u.sharedSymbols?.includes(symbol));
        assert.ok(onPurpose, `"${symbol}" is used by both ${earlier.id} and ${unit.id}; if that's on purpose (ADR 0002), list it in both sharedSymbols`);
      }
      seen.set(symbol, unit);
    }
  }
});

test("a prefixed symbol never collides with another Unit's own symbol", () => {
  const own = new Map(UNITS.flatMap((u) => (u.symbols ?? []).map((s) => [s, u.id])));
  for (const unit of UNITS) {
    for (const symbol of prefixable(unit)) {
      for (const prefix of SI_PREFIXES) {
        const made = prefix.symbol + symbol;
        assert.ok(!own.has(made), `${prefix.name}-${unit.id} ("${made}") collides with ${own.get(made)}`);
      }
    }
  }
});

test("every Dimension has common targets, and each one is a Unit of it", () => {
  for (const dimension of Object.keys(DIMENSIONS)) {
    const groups = COMMON_TARGETS[dimension];
    assert.ok(groups, `COMMON_TARGETS has no list for ${dimension}`);
    for (const [group, entries] of Object.entries(groups)) {
      assert.ok(["metric", "customary", "shared"].includes(group), `${dimension}: unknown group "${group}"`);
      for (const text of entries) {
        const found = readUnit(text).some((r) => r.unit.dimension === dimension);
        assert.ok(found, `${dimension}: "${text}" isn't a ${dimension} Unit`);
      }
    }
  }
});
