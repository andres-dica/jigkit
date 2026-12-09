// The Units Converter: answers Queries like `1 in to mm`.
//
// Plumbing only. What a Unit *is* lives in units.mjs; this file reads the
// Query, finds the Units it names, and does the arithmetic.

import { UNITS, REGIONS, COMMON_TARGETS } from "./units.mjs";
import { SI_PREFIXES } from "./si-prefixes.mjs";
import { formatNumber, fractionBracket, formatFeetInches } from "../../engine/format.mjs";
import { working } from "./working.mjs";
import { AMOUNT, parseAmount } from "../../engine/amount.mjs";

export const id = "units";
export const scopes = ["units", "u"];

// [Δ|delta] <amount> <unit> <connector> <unit>, e.g. "1 in to mm",
// "2.5km -> m", "Δ10 °C to °F", "1 3/8 in to mm". The amount is a decimal
// (1e-3) or a fraction (3/8, 1-3/8, ⅜): see engine/amount.mjs. Units may
// be several words ("nautical miles"): the first
// " to " / " in " / " -> " / " = " splits them. Arithmetic is out of v1.
const QUERY = new RegExp(String.raw`^\s*(Δ|delta)?\s*(${AMOUNT})\s*(.+?)\s+(?:to|in|->|=)\s+(.+?)\s*$`, "i");

// The same without a target: "5 ft", "Δ10 °C". Tried only when QUERY fails.
const NO_TARGET = new RegExp(String.raw`^\s*(Δ|delta)?\s*(${AMOUNT})\s*(.+?)\s*$`, "i");

// Feet and inches at the start of a Query: 5'6", 5' 6 1/2", 5'6, 5 ft 6 in,
// 5′6″ (primes), 5’6” (phones). The inch mark is optional after the feet,
// as people write 5'6. Tried before QUERY; the rest is "" or a target.
// A word mark needs a space or comma after it, so `1 ft3` (cubic feet)
// isn't read as 1' 3"; a symbol can touch the inches, as in 5'6.
const FEET_MARK = String.raw`(?:['′’]|(?:feet|foot|ft)(?=[\s,]))`;
const INCH_MARK = String.raw`(?:"|″|”|inches|inch|in(?![a-z]))`;
const FEET_INCHES = new RegExp(String.raw`^\s*(${AMOUNT})\s*${FEET_MARK}\s*,?\s*(${AMOUNT})(?:\s*${INCH_MARK})?`, "i");
const TARGET = /^\s+(?:to|in|->|=)\s+(.+?)\s*$/i;

// Asking for feet and inches as the answer: 170 cm to ft-in.
const FEET_INCHES_TARGET = /^(?:ft[- +]?in|'"|feet[- ](?:and[- ]|&[- ]?)?inches)$/i;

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
 *   3. otherwise units.mjs order (stableSort keeps it for ties).
 */
// Array.sort is only guaranteed stable since ES2019, and the shell's QML
// engine (Qt 6.12) isn't: ties come back shuffled. Ranking leans on ties
// keeping units.mjs order, so every sort here breaks them by position.
function stableSort(list, compare) {
  return list
    .map((item, index) => ({ item, index }))
    .sort((a, b) => compare(a.item, b.item) || a.index - b.index)
    .map(({ item }) => item);
}

/** Ranks a Unit by the Region: 0 for its first system, 1 for its second… */
function preferenceIn(region) {
  const preferred = region === undefined ? [] : REGIONS[region];
  if (!preferred) throw new Error(`unknown Region "${region}"`);
  return (unit) => {
    const i = preferred.indexOf(unit.system);
    return i === -1 ? preferred.length : i;
  };
}

function rank(pairs, region) {
  const preference = preferenceIn(region);

  const sourcesWithMatch = new Set(
    pairs.filter(({ from, to }) => from.unit.system && from.unit.system === to.unit.system).map(({ from }) => from.unit),
  );
  const mixed = ({ from, to }) => (sourcesWithMatch.has(from.unit) && from.unit.system !== to.unit.system ? 1 : 0);

  const key = (pair) => [mixed(pair), preference(pair.from.unit), preference(pair.to.unit)];
  return stableSort(
    pairs.map((pair) => ({ pair, key: key(pair) })),
    (a, b) => a.key[0] - b.key[0] || a.key[1] - b.key[1] || a.key[2] - b.key[2],
  ).map(({ pair }) => pair);
}

/**
 * @param {{notation?: string, region?: string}} options  as the overlay
 *        sets them: Notation ("auto", "engineering"…) and Region ("us",
 *        "uk", "metric"; omitted = no preference).
 * @returns {Array<object>} Results, best first, or [] if this Query isn't
 *          for Units.
 */
export function answer(query, { notation = "auto", region } = {}) {
  const q = parseQuery(query);
  if (!q || Number.isNaN(q.amount)) return [];
  q.notation = notation;
  if (q.toText === null) return answerWithoutTarget(q, region);
  if (FEET_INCHES_TARGET.test(q.toText)) return answerInFeetInches(q, region);
  return answerTo(q, q.toText, region);
}

/**
 * A Query's parts: amount (a number), amountText (as typed), fromText,
 * toText (null without a target), delta, and sourceText when the source
 * was typed as one piece (5'6"), for the Working. null if it isn't one.
 */
function parseQuery(query) {
  const feetInches = FEET_INCHES.exec(query);
  if (feetInches) {
    const rest = query.slice(feetInches[0].length);
    const target = rest.trim() === "" ? null : TARGET.exec(rest);
    if (target !== null || rest.trim() === "") {
      const feet = parseAmount(feetInches[1]);
      const inches = parseAmount(feetInches[2]);
      const typed = feetInches[0].trim();
      return {
        amount: feet * 12 + (feet < 0 ? -inches : inches),
        amountText: typed,
        sourceText: typed,
        fromText: "in",
        toText: target ? target[1] : null,
        delta: false,
      };
    }
  }
  const match = QUERY.exec(query) || NO_TARGET.exec(query);
  if (!match) return null;
  const [, delta, amountText, fromText, toText] = match;
  return { amount: parseAmount(amountText), amountText, fromText, toText: toText ?? null, delta: Boolean(delta) };
}

/** Every reading of the source converted to every reading of toText. */
function answerTo(q, toText, region) {
  const pairs = [];
  for (const from of readUnit(q.fromText)) {
    for (const to of readUnit(toText)) {
      if (from.unit.dimension === to.unit.dimension) pairs.push({ from, to, label: toText });
    }
  }
  return toResults(rank(pairs, region), q);
}

/** 170 cm to ft-in: feet and inches first, then decimal feet and inches. */
function answerInFeetInches(q, region) {
  const inches = answerTo(q, "in", region);
  return inches.map(inFeetInches).concat(answerTo(q, "ft", region), inches);
}

/** A Result in inches, rewritten as feet and inches (5' 6 59/64"). */
function inFeetInches(result) {
  const { shown, copy, approximate } = formatFeetInches(result.value);
  const abs = Math.abs(result.value);
  const feet = Math.floor(abs / 12);
  const full = `${result.value < 0 ? "-" : ""}${feet}' ${clean(abs - feet * 12)}"`;
  const r = Object.assign({}, result, {
    to: "feet-inches",
    toName: "feet and inches",
    unit: "", // the ' and " are in the number
    shown,
    approximate,
    copy,
    copyWithUnit: copy,
    copyFull: full,
    // From inches, skip the "= 18.375 in" step: it only repeats the source.
    working: `${result.from === "inch" ? result.working.replace(/ [=≈] [^=≈]*$/, "") : result.working} ${approximate ? "≈" : "="} ${copy}`,
  });
  delete r.fraction;
  return r;
}

/**
 * Turns ranked { from, to, label } pairs into Results.
 * @param {object} q  the Query's parts: amount, amountText (as typed),
 *   fromText, delta, notation, and levelOnly (no-target temperatures).
 */
function toResults(pairs, { amount, amountText, sourceText, fromText, delta, notation, levelOnly = false }) {
  const results = [];
  for (const { from, to, label } of pairs) {
    const result = (raw, temperature) => {
      const value = clean(raw);
      const { shown, copy, approximate } = formatNumber(value, notation);
      const fraction = to.unit.id === "inch" ? fractionBracket(value) : null;
      // Built up, not with {...spread}: the shell's QML engine (Qt 6.12)
      // doesn't support object spread, and it runs this same file.
      const r = {
        converter: id,
        value,
        unit: label,
        shown,
        approximate,
        copy, // Enter
        copyWithUnit: `${copy} ${label}`, // Shift+Enter
        copyFull: String(value), // Ctrl+Shift+Enter
        working: working({
          from, to, amountText, sourceText, fromLabel: fromText.trim(), toLabel: label,
          level: temperature === "level",
          shown, notation,
        }),
        // Which Units this reading used, so ambiguous Queries (`ton`) can
        // label each Result (ADR 0002).
        from: from.unit.id,
        to: to.unit.id,
        // Their first names, for the overlay's reading labels.
        fromName: from.unit.names[0],
        toName: to.unit.names[0],
      };
      if (fraction) r.fraction = fraction;
      // "level" or "difference" for temperature, absent otherwise.
      if (temperature) r.temperature = temperature;
      return r;
    };

    if (from.unit.dimension !== "temperature") {
      results.push(result(convertDifference(amount, from, to)));
    } else if (delta) {
      results.push(result(convertDifference(amount, from, to), "difference"));
    } else if (levelOnly || (from.offset === 0 && to.offset === 0)) {
      // K and °R: level and difference are the same number, so one Result.
      // (Without a target, only the level: Δ asks for the difference.)
      results.push(result(convertLevel(amount, from, to), "level"));
    } else {
      // ADR 0002: both readings, the level first since it's more common.
      results.push(result(convertLevel(amount, from, to), "level"));
      results.push(result(convertDifference(amount, from, to), "difference"));
    }
  }
  return results;
}

// ─── Queries without a target ───────────────────────────────────────────────

const MAX_RESULTS = 8;
const READABLE_MIN = 0.01;
const READABLE_MAX = 100_000;
const FALLBACK_COUNT = 3;
const REGIONAL = new Set(["us", "imperial", "australian", "japanese"]);
// Which customary systems a Region is offered when the source has none.
const CUSTOMARY_FOR = { us: ["us"], uk: ["imperial"], metric: ["us", "imperial"] };

/** How far a value sits from 1, in powers of ten: 0.9 and 1.5 are close. */
const distanceFromOne = (value) => (value === 0 ? 0 : Math.abs(Math.log10(Math.abs(value))));
/** 0, or between 0.01 and 100,000 (not including 100,000). */
function isReadable(value) {
  const abs = Math.abs(value);
  return abs === 0 || (abs >= READABLE_MIN && abs < READABLE_MAX);
}
/** How far an unreadable value sits outside the range, in powers of ten. */
function distanceFromReadable(value) {
  const abs = Math.abs(value);
  return abs < READABLE_MIN ? Math.log10(READABLE_MIN / abs) : Math.log10(abs / READABLE_MAX);
}

/**
 * `5 ft`: each reading of the Unit, converted to COMMON_TARGETS. The
 * Region's group first (customary for us/uk, metric otherwise), each group
 * sorted nearest-1-first, readable answers only, at most 8 in all.
 */
function answerWithoutTarget(q, region) {
  const { amount, delta, fromText } = q;
  const preference = preferenceIn(region);
  const sources = stableSort(
    readUnit(fromText).filter((from) => COMMON_TARGETS[from.unit.dimension]),
    (a, b) => preference(a.unit) - preference(b.unit),
  );
  if (sources.length === 0) return [];

  // Ambiguous sources share the 8, but each gets at least 3.
  const quota = Math.max(FALLBACK_COUNT, Math.floor(MAX_RESULTS / sources.length));
  const results = [];
  for (const from of sources) {
    const pairs = targetsFor(from, amount, delta, region, quota);
    const converted = toResults(pairs, Object.assign({}, q, { levelOnly: true }));
    if (from.unit.dimension === "length") addFeetInches(converted, from, q);
    if (from.unit.id === "inch") addInchesBack(converted, from, q);
    results.push(...converted);
  }
  return results;
}

// Lengths of a foot or more (heights, lumber) also get feet and inches,
// placed with the other feet and inches, or last if there are none. Not
// for whole feet typed as feet: `5 ft` needn't say 5' 0".
function addFeetInches(results, from, q) {
  // Looked up here, not once at module level: in the shell's Qt 6.12
  // JavaScript, a module-level object built at load time from another
  // module's data (UNITS) made the garbage collector segfault the whole
  // shell a few Queries later (QV4::MarkStack::drain). Keep module-level
  // values to plain data; test/qml-engine.test.mjs catches a relapse.
  const INCH = readUnit("in").find((r) => r.unit.id === "inch");
  const inches = clean(convertDifference(q.amount, from, INCH));
  if (Math.abs(inches) < 12 || Math.abs(inches) >= 12_000) return;
  if (from.unit.id === "foot" && inches % 12 === 0) return;
  const [inInches] = toResults([{ from, to: INCH, label: "in" }], q);
  const at = results.findIndex((r) => r.to === "foot" || r.to === "inch");
  results.splice(at === -1 ? results.length : at, 0, inFeetInches(inInches));
}

// Inches typed alone come back first as inches, in the other form: 3/8"
// shows 0.375 in, and 0.375 in shows its fraction bracket (= 3/8"). The
// source Unit is otherwise never a target, so without this neither appears.
// Whole inches (2") have no other form, so they get none.
function addInchesBack(results, from, q) {
  const [inInches] = toResults([{ from, to: from, label: "in" }], q);
  if (inInches.fraction) results.unshift(inInches);
}

function targetsFor(from, amount, delta, region, quota) {
  const { metric = [], customary = [], shared = [] } = COMMON_TARGETS[from.unit.dimension];
  const metricFirst = region !== "us" && region !== "uk";
  const groups = metricFirst ? [[...metric, ...shared], customary] : [[...customary, ...shared], metric];

  // A tagged customary Unit (us gal) is offered to sources of its own
  // system; to an untagged or metric source, only if the Region wants it.
  const offered = (to) => {
    if (!REGIONAL.has(to.unit.system)) return true;
    if (REGIONAL.has(from.unit.system)) return to.unit.system === from.unit.system;
    return CUSTOMARY_FOR[region ?? "metric"].includes(to.unit.system);
  };

  // A Unit plus its prefix: mm and km are both the metre, at other factors.
  const key = (r) => `${r.unit.id} ${r.factor}`;
  const seen = new Set([key(from)]);
  const temperature = from.unit.dimension === "temperature";
  // Cleaned, so 99999.99999999999 Pa counts as the 100000 it really is.
  const value = (to) => clean(temperature && !delta ? convertLevel(amount, from, to) : convertDifference(amount, from, to));

  const candidates = groups.map((texts) => {
    const list = [];
    for (const text of texts) {
      const readings = readUnit(text).filter((r) => r.unit.dimension === from.unit.dimension);
      const to = readings.find((r) => r.unit.system && r.unit.system === from.unit.system) ?? readings[0];
      if (!to || seen.has(key(to)) || !offered(to)) continue;
      seen.add(key(to));
      list.push({ from, to, label: text, value: value(to) });
    }
    // Temperatures keep their order (°C, K); everything else nearest 1 first.
    return temperature ? list : stableSort(list, (a, b) => distanceFromOne(a.value) - distanceFromOne(b.value));
  });

  // Temperatures are always readable: −40 °F is as useful as 300 K.
  const readable = (c) => temperature || isReadable(c.value);
  const [first, second] = candidates.map((list) => list.filter(readable));

  if (first.length + second.length === 0) {
    // Nothing readable (`1 ly`): the few nearest, so there's still an answer.
    // [].concat, not .flat(): Qt 6.12's engine lacks it.
    return stableSort([].concat(...candidates), (a, b) => distanceFromReadable(a.value) - distanceFromReadable(b.value))
      .slice(0, FALLBACK_COUNT);
  }

  // The Region's group gets half the quota, or more if the other has fewer.
  const fromFirst = Math.min(first.length, Math.max(Math.ceil(quota / 2), quota - second.length));
  const fromSecond = Math.min(second.length, quota - fromFirst);
  return [...first.slice(0, fromFirst), ...second.slice(0, fromSecond)];
}
