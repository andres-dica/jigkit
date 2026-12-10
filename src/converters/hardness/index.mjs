// The Hardness Converter: answers Queries like `45 HRC to HB`.
//
// Plumbing only. The scales and the tables relating them live in
// scales.mjs; this file reads the Query, finds the scales it names, and
// reads each table between its rows. Every Result is approximate: the
// tables are measurements, not definitions (see scales.mjs).
//
// Runs in Qt 6.12's JavaScript too, whose garbage collector frees objects
// held at the top of an imported module while they're still in use, and
// then segfaults (taking the shell down). So scales.mjs hands out its data
// from functions, and each Query builds it once and passes it along.

import { scales, tables } from "./scales.mjs";
import { AMOUNT, parseAmount } from "../../engine/amount.mjs";
import { formatNumber } from "../../engine/format.mjs";

export const id = "hardness";
export const scopes = ["hardness", "hard"];

const CONNECTOR = String.raw`\s+(?:to|in|->|=)\s+(.+?)`;
// `45 HRC to HB`, `45HRC`, `70 Shore A`: the amount first.
const AMOUNT_FIRST = new RegExp(String.raw`^\s*(${AMOUNT})\s*(.+?)(?:${CONNECTOR})?\s*$`, "i");
// `HRC 45 to HB`, `Mohs 7`: the scale first, as hardness is often written.
const SCALE_FIRST = new RegExp(String.raw`^\s*([a-z][a-z0-9 /]*?)\s*(${AMOUNT})(?:${CONNECTOR})?\s*$`, "i");

const normal = (text) => text.toLowerCase().replace(/\s+/g, "");

/** The scale a text names, ignoring case and spaces, or null. */
export function readScale(text, scaleList = scales()) {
  const key = normal(text);
  for (const scale of scaleList) {
    if (scale.symbols.concat(scale.names).some((s) => normal(s) === key)) return scale;
  }
  return null;
}

/** { amount, amountText, from, toText } or null if this isn't hardness. */
function parseQuery(query, scaleList) {
  let amountText, fromText, toText;
  const first = AMOUNT_FIRST.exec(query);
  if (first && readScale(first[2], scaleList)) {
    [, amountText, fromText, toText] = first;
  } else {
    const scaleFirst = SCALE_FIRST.exec(query);
    if (!scaleFirst || !readScale(scaleFirst[1], scaleList)) return null;
    [, fromText, amountText, toText] = scaleFirst;
  }
  const amount = parseAmount(amountText);
  if (Number.isNaN(amount)) return null;
  return { amount, amountText: amountText.trim(), from: readScale(fromText, scaleList), toText: toText ?? null };
}

/**
 * Reads a table from one scale to another at x.
 * @returns {{value: number, exact: boolean, below?: number[], above?: number[]} | null}
 *          null outside the table's range or when it lacks either scale.
 *          below/above are the [from, to] rows interpolated between.
 */
export function readTable(table, fromId, toId, x) {
  const f = table.columns.indexOf(fromId);
  const t = table.columns.indexOf(toId);
  if (f === -1 || t === -1) return null;
  const points = table.rows.filter((row) => row[f] !== null && row[t] !== null).map((row) => [row[f], row[t]]);

  // On a printed row. Coarse scales repeat a number (HK 75, 75): average.
  const on = points.filter((p) => p[0] === x);
  if (on.length > 0) return { value: on.reduce((sum, p) => sum + p[1], 0) / on.length, exact: true };

  // Between two rows. Columns run together (scales.mjs), so the rows
  // around x are neighbours, whichever way the table is printed.
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    if ((a[0] < x && x < b[0]) || (b[0] < x && x < a[0])) {
      const [low, high] = a[0] < b[0] ? [a, b] : [b, a];
      const value = low[1] + ((x - low[0]) / (high[0] - low[0])) * (high[1] - low[1]);
      return { value, exact: false, below: low, above: high };
    }
  }
  return null;
}

/** Rounds to a scale's decimals: 452.4 HV → 452, 73.35 HRC → 73.4. */
function round(value, decimals) {
  const scale = 10 ** decimals;
  // The tiny nudge keeps 73.35, stored as 73.34999…, from rounding down.
  return Math.round(value * scale + 1e-9 * Math.sign(value)) / scale;
}

/**
 * One Result per (target scale, material and source): the first table of
 * that material and source that covers the amount answers.
 */
function convert(q, to, tableList, notation) {
  const results = [];
  const answered = [];
  for (const table of tableList) {
    const reading = `${table.material} · ${table.source}`;
    if (answered.indexOf(reading) !== -1) continue;
    const read = readTable(table, q.from.id, to.id, q.amount);
    if (read === null) continue;
    answered.push(reading);
    results.push(toResult(q, to, table, reading, read, notation));
  }
  return results;
}

function toResult(q, to, table, reading, read, notation) {
  const value = round(read.value, to.decimals);
  const formatted = formatNumber(value, notation);
  const shown = formatted.shown.startsWith("≈") ? formatted.shown : `≈ ${formatted.shown}`;
  const where = `in the ${table.material} table of ${table.source}`;
  const from = q.from.id;
  const working = read.exact
    ? `${q.amountText} ${from} = ${formatted.copy} ${to.id} ${where}`
    : `${q.amountText} ${from} ≈ ${formatted.copy} ${to.id}, between ` +
      `${read.below[0]} ${from} = ${read.below[1]} ${to.id} and ${read.above[0]} ${from} = ${read.above[1]} ${to.id} ${where}`;
  return {
    converter: id,
    value,
    unit: to.id,
    shown,
    approximate: true,
    copy: formatted.copy, // Enter
    copyWithUnit: `${formatted.copy} ${to.id}`, // Shift+Enter
    // A table is good to the digits it prints: there's no more to copy.
    copyFull: formatted.copy, // Ctrl+Shift+Enter
    working,
    from,
    to: to.id,
    fromName: q.from.names[0],
    toName: to.names[0],
    // Which table answered: the overlay labels each Result with it.
    reading,
  };
}

/**
 * @param {{notation?: string}} options  the overlay's Notation. Region
 *        doesn't rank hardness yet.
 * @returns {Array<object>} Results, or [] if this Query isn't hardness.
 */
export function answer(query, { notation = "auto" } = {}) {
  const scaleList = scales();
  const q = parseQuery(query, scaleList);
  if (!q) return [];
  const tableList = tables();
  if (q.toText === null) {
    // `45 HRC`: every other scale, in scales.mjs order.
    const others = scaleList.filter((s) => s.id !== q.from.id);
    return [].concat(...others.map((to) => convert(q, to, tableList, notation)));
  }
  // After a Shore scale the target may be just its letter: 70 Shore A to D.
  let to = readScale(q.toText, scaleList);
  if (!to && q.from.id.indexOf("Shore ") === 0) to = readScale(`Shore ${q.toText}`, scaleList);
  return to ? convert(q, to, tableList, notation) : [];
}
