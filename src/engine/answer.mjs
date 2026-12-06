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
//   { converter: "units", value: 25.4, unit: "mm", copy: "25.4" }

import * as units from "../converters/units/index.mjs";

const CONVERTERS = [units];

/**
 * @param {string} query  what the user typed
 * @returns {Array<object>} Results, best first
 */
export function answer(query) {
  return CONVERTERS.flatMap((converter) => converter.answer(query));
}
