// The overlay's logic, in plain JavaScript so Node can test it. The QML
// (shell/Overlay.qml) only draws what this returns and calls it on keys.
// Like the engine, it must run in Qt 6.12's JavaScript: no object spread,
// no flatMap, no relying on a stable Array.sort.

import { regionFromLocale } from "../engine/region.mjs";

const NOTATIONS = ["auto", "decimal", "scientific", "engineering"];
const REGION_CYCLE = ["us", "uk", "metric"];

const next = (list, current) => list[(list.indexOf(current) + 1) % list.length];

/** Tab: auto → decimal → scientific → engineering → auto. */
export const nextNotation = (notation) => next(NOTATIONS, notation);

/** Ctrl+R: us → uk → metric → us. */
export const nextRegion = (region) => next(REGION_CYCLE, region);

/**
 * Where the Region starts, from the environment: LC_ALL overrides
 * LC_MEASUREMENT, which overrides LANG (POSIX order). LC_MEASUREMENT is
 * the one that's actually about units, so it beats LANG.
 */
export function startingRegion(env) {
  return regionFromLocale(env.LC_ALL || env.LC_MEASUREMENT || env.LANG || "");
}

/** What a copy key copies: Enter, Shift+Enter, Ctrl+Shift+Enter. */
export function copyFor(result, { shift = false, ctrl = false } = {}) {
  if (shift && ctrl) return result.copyFull;
  if (shift) return result.copyWithUnit;
  return result.copy;
}

const distinct = (values) => new Set(values).size;

/**
 * One row per Result, with what the overlay shows beside the number:
 *   reading      which reading this is, when the Query had several
 *                ("us gallon", "us gallon → us quart"), else ""
 *   temperature  "level" or "difference" when both are shown, else ""
 * The unit column already tells targets apart when they differ (`5 ft`),
 * so the target is named only when they all share one typed unit (`qt`).
 * A Result that carries its own reading (hardness: which table answered)
 * shows it when the Results don't all share it.
 */
export function rows(results) {
  const severalSources = distinct(results.map((r) => r.from)) > 1;
  const sameUnitColumn = distinct(results.map((r) => r.unit)) === 1;
  const severalTargets = sameUnitColumn && distinct(results.map((r) => r.to)) > 1;
  const bothKinds = distinct(results.map((r) => r.temperature).filter(Boolean)) > 1;
  const severalReadings = distinct(results.map((r) => r.reading).filter(Boolean)) > 1;

  return results.map((result) => {
    let reading = "";
    if (severalReadings && result.reading) reading = result.reading;
    else if (severalSources && severalTargets) reading = `${result.fromName} → ${result.toName}`;
    else if (severalSources) reading = result.fromName;
    else if (severalTargets) reading = result.toName;
    return { result, reading, temperature: bothKinds ? result.temperature : "" };
  });
}
