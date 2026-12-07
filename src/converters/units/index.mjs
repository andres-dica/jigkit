// The Units Converter: answers Queries like `1 in to mm`.
//
// Plumbing only. What a Unit *is* lives in units.mjs; this file reads the
// Query, finds the Units it names, and does the arithmetic.

import { UNITS, REGIONS } from "./units.mjs";
import { SI_PREFIXES } from "./si-prefixes.mjs";
import { formatNumber, fractionBracket } from "../../engine/format.mjs";

export const id = "units";

// [Δ|delta] <number> <unit> <connector> <unit>, e.g. "1 in to mm",
// "2.5km -> m", "Δ10 °C to °F". The number accepts decimals and exponents
// (1e-3). Units may be several words ("nautical miles"): the first
// " to " / " in " / " -> " / " = " splits them. Arithmetic is out of v1.
const QUERY = /^\s*(Δ|delta)?\s*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)\s*(.+?)\s+(?:to|in|->|=)\s+(.+?)\s*$/i;

/** The symbols of a Unit that SI prefixes may attach to. */
export function prefixable(unit) {
  if (unit.siPrefixes === true) return unit.symbols;
  if (Array.isArray(unit.siPrefixes)) return unit.siPrefixes;
  return [];
}

/**
 * Every reading of a typed unit (ADR 0002: ambiguity shows all readings).
 * @returns {Array<{unit: object, factor: number, offset: number, inverse: boolean}>}
 *          factor = how many base Units one of the typed unit is, prefix
 *          included; offset = the Unit's offset (0 for all but °C, °F…);
 *          inverse = true for Units like mpg that run against the base.
 */
export function readUnit(text) {
  const readings = [];
  const lower = text.toLowerCase();

  for (const unit of UNITS) {
    if (unit.symbols.includes(text) || unit.names.some((n) => n.toLowerCase() === lower)) {
      readings.push({ unit, factor: unit.toBase, offset: unit.offset ?? 0, inverse: unit.inverse ?? false });
    }
  }

  for (const prefix of SI_PREFIXES) {
    if (!text.startsWith(prefix.symbol)) continue;
    const rest = text.slice(prefix.symbol.length);
    for (const unit of UNITS) {
      if (prefixable(unit).includes(rest)) {
        // On m² or m³ the prefix is squared or cubed too: km² = (1000 m)².
        const factor = prefix.factor ** (unit.power ?? 1) * unit.toBase;
        readings.push({ unit, factor, offset: unit.offset ?? 0, inverse: unit.inverse ?? false });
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

// Offsets make it worse: 491.67 °R → °C subtracts two numbers near 273 and
// leaves 0.0000000000000568 instead of 0. That error is tiny next to 273,
// not next to the answer, so we round relative to the largest number the
// calculation touched, keeping 12 significant digits of it: still far more
// than the 6 shown on screen.
function cleanAgainst(x, ...touched) {
  const scale = Math.max(Math.abs(x), ...touched.map(Math.abs));
  if (scale === 0 || !Number.isFinite(scale)) return x;
  const decimals = 11 - Math.floor(Math.log10(scale));
  const rounded = decimals >= 0
    ? Math.round(x * 10 ** decimals) / 10 ** decimals
    : Math.round(x / 10 ** -decimals) * 10 ** -decimals;
  return clean(rounded) + 0; // + 0 turns -0 into 0
}

// A Temperature level goes through the offsets: base = (x + offset) × factor.
// A Temperature difference ignores them, exactly like any other Unit:
// heating something BY 10 °C adds 10 K, not 283.15 K.
function convertLevel(amount, from, to) {
  const shifted = amount + from.offset;
  const raw = (shifted * from.factor) / to.factor - to.offset;
  return cleanAgainst(raw, amount, shifted, raw + to.offset);
}
// An inverse Unit (mpg, km/L) grows as the base Unit (L/100 km) shrinks:
// base = toBase ÷ value, so going in or out of it divides instead of
// multiplies.
function convertDifference(amount, from, to) {
  const base = from.inverse ? from.factor / amount : amount * from.factor;
  return to.inverse ? to.factor / base : base / to.factor;
}

/**
 * Orders the readings of an ambiguous Query (ADR 0002 shows them all):
 *   1. matching pairs first. A pair is mixed when its target is from
 *      another system than its source AND that source also has a target
 *      from its own system: US gal → imperial qt is mixed (US gal → US qt
 *      exists), but GB → GiB isn't (there's no decimal GiB to prefer).
 *   2. the Region's systems first (REGIONS in units.mjs).
 *   3. otherwise units.mjs order; Array.sort keeps it for ties.
 */
function rank(pairs, region) {
  const preferred = region === undefined ? [] : REGIONS[region];
  if (!preferred) throw new Error(`unknown Region "${region}"`);
  const preference = (unit) => {
    const i = preferred.indexOf(unit.system);
    return i === -1 ? preferred.length : i;
  };

  const sourcesWithMatch = new Set(
    pairs.filter(({ from, to }) => from.unit.system && from.unit.system === to.unit.system).map(({ from }) => from.unit),
  );
  const mixed = ({ from, to }) => (sourcesWithMatch.has(from.unit) && from.unit.system !== to.unit.system ? 1 : 0);

  const key = (pair) => [mixed(pair), preference(pair.from.unit), preference(pair.to.unit)];
  return pairs
    .map((pair) => ({ pair, key: key(pair) }))
    .sort((a, b) => a.key[0] - b.key[0] || a.key[1] - b.key[1] || a.key[2] - b.key[2])
    .map(({ pair }) => pair);
}

/**
 * @param {{notation?: string, region?: string}} options  as the overlay
 *        sets them: Notation ("auto", "engineering"…) and Region ("us",
 *        "uk", "metric"; omitted = no preference).
 * @returns {Array<object>} Results, best first, or [] if this Query isn't
 *          for Units.
 */
export function answer(query, { notation = "auto", region } = {}) {
  const match = QUERY.exec(query);
  if (!match) return [];
  const [, delta, numberText, fromText, toText] = match;
  const amount = Number(numberText);

  const pairs = [];
  for (const from of readUnit(fromText)) {
    for (const to of readUnit(toText)) {
      if (from.unit.dimension === to.unit.dimension) pairs.push({ from, to });
    }
  }

  const results = [];
  for (const { from, to } of rank(pairs, region)) {
    const result = (raw, temperature) => {
      const value = clean(raw);
      const { shown, copy, approximate } = formatNumber(value, notation);
      const fraction = to.unit.id === "inch" ? fractionBracket(value) : null;
      return {
        converter: id,
        value,
        unit: toText,
        shown,
        approximate,
        copy, // Enter
        copyWithUnit: `${copy} ${toText}`, // Shift+Enter
        copyFull: String(value), // Ctrl+Shift+Enter
        ...(fraction && { fraction }),
        // Which Units this reading used, so ambiguous Queries (`ton`) can
        // label each Result (ADR 0002).
        from: from.unit.id,
        to: to.unit.id,
        // "level" or "difference" for temperature, absent otherwise.
        ...(temperature && { temperature }),
      };
    };

    if (from.unit.dimension !== "temperature") {
      results.push(result(convertDifference(amount, from, to)));
    } else if (delta) {
      results.push(result(convertDifference(amount, from, to), "difference"));
    } else if (from.offset === 0 && to.offset === 0) {
      // K and °R: level and difference are the same number, so one Result.
      results.push(result(convertLevel(amount, from, to), "level"));
    } else {
      // ADR 0002: both readings, the level first since it's more common.
      results.push(result(convertLevel(amount, from, to), "level"));
      results.push(result(convertDifference(amount, from, to), "difference"));
    }
  }
  return results;
}
