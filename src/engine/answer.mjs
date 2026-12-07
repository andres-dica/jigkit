// The engine's single entry point: turn a Query into a ranked list of Results.
//
// This file is an ES module (.mjs) so the same code runs in two places:
// Node, for the tests, and the Omarchy shell, where QML imports it with
// `import "engine/answer.mjs" as Engine`.
//
// Every Converter exports `answer(query)` returning its own Results (or []).
// Adding a Converter means adding it to this list; none of them know about
// each other.
//
// A Result looks like:
//   { converter: "units", value: 25.4, unit: "mm", shown: "25.4",
//     copy: "25.4", copyWithUnit: "25.4 mm", copyFull: "25.4", ... }
// Numbers are written by format.mjs, so every Converter looks the same.

import * as units from "../converters/units/index.mjs";

const CONVERTERS = [units];

/**
 * @param {string} query  what the user typed
 * @param {{notation?: string, region?: string}} options
 *        e.g. { notation: "engineering", region: "uk" }
 * @returns {Array<object>} Results, best first
 */
export function answer(query, options = {}) {
  return CONVERTERS.flatMap((converter) => converter.answer(query, options));
}
