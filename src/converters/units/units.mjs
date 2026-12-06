// The Units Converter's data: every Dimension and every Unit it knows.
//
// This file is pure data. Adding a Unit means adding an entry here; no code
// changes. That makes it the place where most community contributions land.
//
// ─── How a Unit is written ──────────────────────────────────────────────────
//
//   id          A unique name used inside the code: lowercase, no spaces.
//   dimension   Which Dimension it belongs to: a key of DIMENSIONS below.
//               Only Units of the same Dimension convert into each other.
//   symbols     What people type, matched EXACTLY (case matters: "m" is metre,
//               "M" is not). Example: ["m"].
//   names       Spelled-out names, matched ignoring case. Include plurals and
//               spelling variants. Example: ["metre", "meter", "metres", ...].
//   toBase      How many of the Dimension's base Unit one of this Unit is.
//               The base Unit of length is the metre, so the metre's toBase
//               is 1, and a Unit twice as long as a metre would have 2.
//   siPrefixes  true if SI prefixes may be stuck onto the symbols, so "km",
//               "mm" and "µm" all work without their own entries.
//
// ─── Your turn ──────────────────────────────────────────────────────────────
//
// Fill in the two entries marked TODO, then run `npm test`.
// `test/units-data.test.mjs` checks each entry's shape and tells you what's
// missing; `test/tracer-bullet.test.mjs` passes once both are right.
//
// Things worth thinking about while you fill them in:
//   1. Where does the inch's exact size come from? (Look up the 1959
//      international yard and pound agreement.) Is it exact or rounded?
//   2. Should the inch accept SI prefixes? What would "min" mean if it did?
//   3. Which symbols do people actually type for an inch? Feet-inches like
//      5'6" come later, so for now only add what works on its own.

export const DIMENSIONS = {
  length: { base: "metre" },
};

export const UNITS = [
  {
    id: "metre",
    dimension: "length",
    symbols: [/* TODO */],
    names: [/* TODO */],
    toBase: undefined, // TODO
    siPrefixes: undefined, // TODO: true or false
  },
  {
    id: "inch",
    dimension: "length",
    symbols: [/* TODO */],
    names: [/* TODO */],
    toBase: undefined, // TODO
    siPrefixes: undefined, // TODO: true or false
  },
];
