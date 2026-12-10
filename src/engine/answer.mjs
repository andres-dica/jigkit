// The engine's single entry point: turn a Query into a ranked list of Results.
//
// This file is an ES module (.mjs) so the same code runs in two places:
// Node, for the tests, and the Omarchy shell, where QML imports it with
// `import "engine/answer.mjs" as Engine`.
//
// Every Converter exports:
//   id                 its name ("units")
//   scopes             the Scope names that pick it (["units", "u"])
//   answer(query, options)  its own Results, or []
// Adding a Converter means adding it to CONVERTERS; none of them know
// about each other.
//
// A Result looks like:
//   { converter: "units", value: 25.4, unit: "mm", shown: "25.4",
//     copy: "25.4", copyWithUnit: "25.4 mm", copyFull: "25.4",
//     working: "1 in × 25.4 mm/in = 25.4 mm", ... }
// Numbers are written by format.mjs, so every Converter looks the same.

import * as units from "../converters/units/index.mjs";
import * as hardness from "../converters/hardness/index.mjs";
import * as resolution from "../converters/resolution/index.mjs";

// Order is ranking across Converters: `4K` is 4 kelvin before it is a
// Resolution name (user decision, 2026-12-10).
const CONVERTERS = [units, hardness, resolution];

// A Scope: letters, then a colon, at the very start ("chem: co", "U:5 ft").
// Only letters, so "16:9" and "12:30" are never mistaken for one.
const SCOPE = /^\s*([a-z]+)\s*:\s*(.*?)\s*$/i;

/**
 * Builds an engine over a list of Converters. The app uses the default one
 * below; tests build their own with stand-in Converters.
 */
export function createEngine(converters) {
  const byScope = new Map();
  for (const converter of converters) {
    for (const name of converter.scopes ?? []) {
      const key = name.toLowerCase();
      const other = byScope.get(key);
      if (other) throw new Error(`Scope "${key}" is claimed by both ${other.id} and ${converter.id}`);
      byScope.set(key, converter);
    }
  }

  /**
   * What Scope a Query starts with, for the overlay to show.
   * @returns {{name: string, rest: string, converter: string|null} | null}
   *          null without a Scope; converter null when no Converter has it.
   */
  function readScope(query) {
    const match = SCOPE.exec(query);
    if (!match) return null;
    const name = match[1].toLowerCase();
    return { name, rest: match[2], converter: byScope.get(name)?.id ?? null };
  }

  /**
   * @param {string} query  what the user typed
   * @param {{notation?: string, region?: string}} options
   *        e.g. { notation: "engineering", region: "uk" }
   * @returns {Array<object>} Results, best first
   */
  function answer(query, options = {}) {
    const scope = readScope(query);
    // concat, not flatMap: the shell's QML engine (Qt 6.12) lacks ES2019.
    if (!scope) return [].concat(...converters.map((converter) => converter.answer(query, options)));
    // An unknown Scope or an empty Query: nothing to answer. Running it
    // everywhere instead would ignore what the user asked for.
    const converter = byScope.get(scope.name);
    if (!converter || scope.rest === "") return [];
    return converter.answer(scope.rest, options);
  }

  return { answer, readScope };
}

export const { answer, readScope } = createEngine(CONVERTERS);
