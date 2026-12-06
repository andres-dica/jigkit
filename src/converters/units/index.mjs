// The Units Converter: answers Queries like `1 in to mm`.
//
// Plumbing only. What a Unit *is* lives in units.mjs; this file reads the
// Query, finds the Units it names, and does the arithmetic.

import { UNITS } from "./units.mjs";
import { SI_PREFIXES } from "./si-prefixes.mjs";

export const id = "units";

// <number> <unit> <connector> <unit>, e.g. "1 in to mm", "2.5km -> m".
// The number accepts decimals and exponents (1e-3). Arithmetic is out of v1.
const QUERY = /^\s*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)\s*(\S+)\s+(?:to|in|->|=)\s+(\S+)\s*$/i;

/** The symbols of a Unit that SI prefixes may attach to. */
export function prefixable(unit) {
  if (unit.siPrefixes === true) return unit.symbols;
  if (Array.isArray(unit.siPrefixes)) return unit.siPrefixes;
  return [];
}

/**
 * Every reading of a typed unit (ADR 0002: ambiguity shows all readings).
 * @returns {Array<{unit: object, factor: number}>} factor = how many base
 *          Units one of the typed unit is, prefix included.
 */
export function readUnit(text) {
  const readings = [];
  const lower = text.toLowerCase();

  for (const unit of UNITS) {
    if (unit.symbols.includes(text) || unit.names.some((n) => n.toLowerCase() === lower)) {
      readings.push({ unit, factor: unit.toBase });
    }
  }

  for (const prefix of SI_PREFIXES) {
    if (!text.startsWith(prefix.symbol)) continue;
    const rest = text.slice(prefix.symbol.length);
    for (const unit of UNITS) {
      if (prefixable(unit).includes(rest)) {
        readings.push({ unit, factor: prefix.factor * unit.toBase });
      }
    }
  }

  return readings;
}

// Floating point can't store most decimals exactly, so 0.3048 / 0.0254
// comes out as 12.000000000000002. Rounding to 15 significant digits (about
// what a double can honestly hold) removes that noise without losing data.
function clean(x) {
  return Number(x.toPrecision(15));
}

/** @returns {Array<object>} Results, or [] if this Query isn't for Units. */
export function answer(query) {
  const match = QUERY.exec(query);
  if (!match) return [];
  const [, numberText, fromText, toText] = match;
  const amount = Number(numberText);

  const results = [];
  for (const from of readUnit(fromText)) {
    for (const to of readUnit(toText)) {
      if (from.unit.dimension !== to.unit.dimension) continue;
      const value = clean((amount * from.factor) / to.factor);
      results.push({
        converter: id,
        value,
        unit: toText,
        copy: String(value),
        // Which Units this reading used, so ambiguous Queries (`ton`) can
        // label each Result (ADR 0002).
        from: from.unit.id,
        to: to.unit.id,
      });
    }
  }
  return results;
}
