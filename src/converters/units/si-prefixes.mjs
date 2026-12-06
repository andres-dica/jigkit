// SI prefixes: the power-of-ten multipliers that attach to a Unit's symbol.
// Source: BIPM, The International System of Units (SI), 9th edition, 2019,
// including ronna/quetta/ronto/quecto added in 2022.
//
// "u" is accepted for micro because "µ" is hard to type on most keyboards.
// Longer symbols come first so "da" (deca) is tried before "d" (deci).

export const SI_PREFIXES = [
  { symbol: "da", name: "deca", factor: 1e1 },
  { symbol: "Q", name: "quetta", factor: 1e30 },
  { symbol: "R", name: "ronna", factor: 1e27 },
  { symbol: "Y", name: "yotta", factor: 1e24 },
  { symbol: "Z", name: "zetta", factor: 1e21 },
  { symbol: "E", name: "exa", factor: 1e18 },
  { symbol: "P", name: "peta", factor: 1e15 },
  { symbol: "T", name: "tera", factor: 1e12 },
  { symbol: "G", name: "giga", factor: 1e9 },
  { symbol: "M", name: "mega", factor: 1e6 },
  { symbol: "k", name: "kilo", factor: 1e3 },
  { symbol: "h", name: "hecto", factor: 1e2 },
  { symbol: "d", name: "deci", factor: 1e-1 },
  { symbol: "c", name: "centi", factor: 1e-2 },
  { symbol: "m", name: "milli", factor: 1e-3 },
  { symbol: "µ", name: "micro", factor: 1e-6 },
  { symbol: "μ", name: "micro", factor: 1e-6 }, // Greek mu, which looks identical
  { symbol: "u", name: "micro", factor: 1e-6 },
  { symbol: "n", name: "nano", factor: 1e-9 },
  { symbol: "p", name: "pico", factor: 1e-12 },
  { symbol: "f", name: "femto", factor: 1e-15 },
  { symbol: "a", name: "atto", factor: 1e-18 },
  { symbol: "z", name: "zepto", factor: 1e-21 },
  { symbol: "y", name: "yocto", factor: 1e-24 },
  { symbol: "r", name: "ronto", factor: 1e-27 },
  { symbol: "q", name: "quecto", factor: 1e-30 },
];
