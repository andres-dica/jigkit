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
//   offset      Only for scales whose zero isn't "nothing" (°C, °F). How
//               far the scale's zero sits above absolute zero, in the
//               Unit's own degrees: base = (value + offset) × toBase.
//               Leave it out for every other Unit; it means 0.
//   siPrefixes  true if SI prefixes may be stuck onto the symbols, so "km",
//               "mm" and "µm" all work without their own entries. A list of
//               symbols (["Da"]) allows prefixes on just those ones.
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
  // The SI base Unit of mass is the kilogram, but prefixes attach to the
  // GRAM (we write mg, not µkg). So the gram is our base here: which Unit
  // is "base" only changes the toBase numbers, never a conversion's result.
  mass: { base: "gram" },
  // Kelvin, not Celsius: its zero is absolute zero, so it needs no offset.
  temperature: { base: "kelvin" },
};

export const UNITS = [
  {
    id: "metre",
    dimension: "length",
    // Only the official SI symbol. "mm", "km", "µm" come from SI prefixes,
    // so they need no entries of their own.
    symbols: ["m"],
    // Both spellings: "metre" (SI/British) and "meter" (US), plus plurals.
    names: ["metre", "metres", "meter", "meters"],
    // The metre is the base Unit of length, so one metre is 1 metre.
    toBase: 1,
    // SI Units take SI prefixes: this one flag gives km, cm, mm, µm, nm…
    siPrefixes: true,
  },
  {
    id: "inch",
    dimension: "length",
    // "in" is what people type. Not '"' yet: on its own it's ambiguous
    // (inches? seconds of arc?) and belongs to feet-inches like 5'6" later.
    symbols: ["in"],
    names: ["inch", "inches"],
    // Exact by definition since the 1959 international yard and pound
    // agreement: 1 yard = 0.9144 m, so 1 inch = 0.9144 / 36 = 0.0254 m.
    // Not a measurement, not rounded: conversions to mm are exact.
    toBase: 0.0254,
    // No: the inch isn't an SI Unit, and prefixes would create nonsense or
    // clashes. "min" would read as milli-inch and steal minutes; "nin",
    // "kin" are nobody's units. Real "thou"/"mil" (0.001 in) gets its own
    // entry later.
    siPrefixes: false,
  },

  // ─── More length ──────────────────────────────────────────────────────────
  // Every imperial/US length below is EXACT by the same 1959 agreement:
  // 1 yard = 0.9144 m, and the rest follow from 1 yd = 3 ft = 36 in.

  {
    id: "thou",
    dimension: "length",
    // 1/1000 inch: wire gauges, coatings, machining tolerances.
    // "mil" also means a milliradian (angle) and the Scandinavian mil
    // (10 km); when those arrive, ADR 0002 says show every reading.
    symbols: ["thou", "mil"],
    names: ["thou", "thous", "mils"],
    toBase: 0.0000254, // 0.0254 m / 1000
    siPrefixes: false,
  },
  {
    id: "foot",
    dimension: "length",
    // Not "'" yet: it belongs to feet-inches like 5'6", coming later.
    symbols: ["ft"],
    // The plural is irregular, so "feet" must be listed or `3 feet` fails.
    names: ["foot", "feet"],
    toBase: 0.3048, // 12 × 0.0254 m
    siPrefixes: false,
  },
  {
    id: "yard",
    dimension: "length",
    symbols: ["yd"],
    names: ["yard", "yards"],
    toBase: 0.9144, // the defining value: 3 × 0.3048 m
    siPrefixes: false,
  },
  {
    id: "mile",
    dimension: "length",
    // The statute (land) mile. Not the old US survey mile, retired in 2023.
    symbols: ["mi"],
    names: ["mile", "miles"],
    toBase: 1609.344, // 1760 yd × 0.9144 m
    siPrefixes: false,
  },
  {
    id: "nautical-mile",
    dimension: "length",
    // Sea and air navigation. Exact by international agreement (1929).
    // Not "NM" or "nm": "nm" is the nanometre, and ADR 0002 forbids guessing.
    symbols: ["nmi"],
    names: ["nautical mile", "nautical miles"],
    toBase: 1852,
    siPrefixes: false,
  },

  // ─── Science lengths ──────────────────────────────────────────────────────

  {
    id: "angstrom",
    dimension: "length",
    // Atomic radii, bond lengths, X-ray wavelengths: 0.1 nm.
    symbols: ["Å"],
    names: ["angstrom", "angstroms", "ångström", "ångströms"],
    toBase: 1e-10,
    siPrefixes: false,
  },
  {
    id: "astronomical-unit",
    dimension: "length",
    // Roughly Earth–Sun distance, but defined exactly by the IAU in 2012.
    symbols: ["au", "AU"],
    names: ["astronomical unit", "astronomical units"],
    toBase: 149_597_870_700,
    siPrefixes: false,
  },
  {
    id: "light-year",
    dimension: "length",
    // Distance light travels in one Julian year (365.25 days): exact,
    // because both the speed of light and the Julian year are defined.
    symbols: ["ly"],
    names: ["light-year", "light-years", "light year", "light years"],
    toBase: 9_460_730_472_580_800,
    siPrefixes: false,
  },
  {
    id: "parsec",
    dimension: "length",
    // Defined by the IAU (2015) as 648000/π astronomical units.
    symbols: ["pc"],
    names: ["parsec", "parsecs"],
    toBase: (648_000 / Math.PI) * 149_597_870_700,
    // Yes, unlike the other non-SI Units: astronomers really write kpc and
    // Mpc. The data test proves none of these clash with another symbol.
    siPrefixes: true,
  },

  // ─── Mass ─────────────────────────────────────────────────────────────────
  // toBase is in grams. The pound is exact by the 1959 agreement:
  // 1 lb = 0.45359237 kg, and the other avoirdupois Units follow from it.

  {
    id: "gram",
    dimension: "mass",
    // With prefixes: kg, mg, µg/ug, ng, Mg (the megagram, = 1 tonne)…
    symbols: ["g"],
    names: ["gram", "grams", "gramme", "grammes"],
    toBase: 1,
    siPrefixes: true,
  },
  {
    id: "tonne",
    dimension: "mass",
    // The metric ton, 1000 kg. "ton" is also the name of the short and the
    // long ton: all three share it, and `1 ton` shows each reading.
    symbols: ["t"],
    names: ["tonne", "tonnes", "metric ton", "metric tons", "ton", "tons"],
    toBase: 1_000_000,
    // No: "kt" and "Mt" are real (explosive yield), but "ft" would be a
    // femto-tonne and steal the foot. The data test catches clashes like it.
    siPrefixes: false,
  },
  {
    id: "pound",
    dimension: "mass",
    // The avoirdupois pound, the everyday one.
    symbols: ["lb", "lbs"],
    names: ["pound", "pounds"],
    toBase: 453.59237,
    siPrefixes: false,
  },
  {
    id: "ounce",
    dimension: "mass",
    // The avoirdupois ounce, 1/16 lb. The fluid ounce (volume) will share
    // the name and symbol, so `oz` will show both readings.
    symbols: ["oz"],
    names: ["ounce", "ounces"],
    toBase: 453.59237 / 16, // 28.349523125 g, exact
    siPrefixes: false,
  },
  {
    id: "stone",
    dimension: "mass",
    // 14 lb. Body weight in the UK and Ireland.
    symbols: ["st"],
    names: ["stone", "stones"],
    toBase: 14 * 453.59237,
    siPrefixes: false,
  },
  {
    id: "grain",
    dimension: "mass",
    // 1/7000 lb: bullets, arrowheads, powders, aspirin doses.
    symbols: ["gr"],
    names: ["grain", "grains"],
    toBase: 0.06479891, // exact: 453.59237 / 7000
    siPrefixes: false,
  },
  {
    id: "troy-ounce",
    dimension: "mass",
    // Precious metals (gold, silver prices): 480 grains, heavier than oz.
    symbols: ["ozt"],
    names: ["troy ounce", "troy ounces"],
    toBase: 31.1034768, // exact: 480 × 0.06479891
    siPrefixes: false,
  },
  {
    id: "carat",
    dimension: "mass",
    // Gemstones, 200 mg. Not the karat (gold purity), which isn't a mass.
    symbols: ["ct"],
    names: ["carat", "carats"],
    toBase: 0.2,
    siPrefixes: false,
  },
  {
    id: "short-ton",
    dimension: "mass",
    // The US ton, 2000 lb.
    symbols: ["tn"],
    names: ["short ton", "short tons", "us ton", "us tons", "ton", "tons"],
    toBase: 2000 * 453.59237,
    siPrefixes: false,
  },
  {
    id: "long-ton",
    dimension: "mass",
    // The British (imperial) ton, 2240 lb.
    symbols: ["LT"],
    names: ["long ton", "long tons", "imperial ton", "imperial tons", "ton", "tons"],
    toBase: 2240 * 453.59237,
    siPrefixes: false,
  },
  {
    id: "dalton",
    dimension: "mass",
    // The atomic mass unit, for chemistry and biochemistry (a protein is
    // ~50 kDa). Unlike everything above, this one is MEASURED, not defined:
    // CODATA 2022 value, uncertain in its last two digits.
    symbols: ["Da", "u"],
    names: ["dalton", "daltons", "atomic mass unit", "atomic mass units", "amu"],
    toBase: 1.66053906892e-24,
    // Only on "Da": kDa and MDa are everyday in biochemistry. Prefixes on
    // "u" would make "au" an atto-dalton and steal the astronomical unit.
    siPrefixes: ["Da"],
  },

  // ─── Temperature ──────────────────────────────────────────────────────────
  // A temperature can be a Temperature level ("it's 10 °C") or a Temperature
  // difference ("heated by 10 °C"). Levels use the offset, differences don't;
  // the Converter shows both (ADR 0002). °C → °F level is ×9/5 + 32, but a
  // difference is just ×9/5: Δ10 °C = Δ18 °F.

  {
    id: "kelvin",
    dimension: "temperature",
    // No degree sign: it's "kelvin", not "degrees kelvin" (since 1967).
    symbols: ["K"],
    names: ["kelvin", "kelvins"],
    toBase: 1,
    // Yes: mK and µK are everyday in cryogenics and physics labs.
    siPrefixes: true,
  },
  {
    id: "celsius",
    dimension: "temperature",
    // Bare "C" is left out on purpose: it's also the coulomb (charge),
    // and electrical Units are coming. "℃" is the single-character symbol.
    symbols: ["°C", "℃", "degC"],
    names: ["celsius", "degree celsius", "degrees celsius", "centigrade"],
    toBase: 1, // a Celsius degree is the same size as a kelvin…
    offset: 273.15, // …but 0 °C sits 273.15 K above absolute zero (exact)
    siPrefixes: false,
  },
  {
    id: "fahrenheit",
    dimension: "temperature",
    // Bare "F" left out too: it's also the farad (capacitance).
    symbols: ["°F", "℉", "degF"],
    names: ["fahrenheit", "degree fahrenheit", "degrees fahrenheit"],
    toBase: 5 / 9, // a Fahrenheit degree is 5/9 of a kelvin
    offset: 459.67, // 0 °F is 459.67 °F above absolute zero (exact)
    siPrefixes: false,
  },
  {
    id: "rankine",
    dimension: "temperature",
    // Fahrenheit-sized degrees counted from absolute zero, like kelvin is
    // for Celsius. Still used in US thermodynamics and aerospace.
    symbols: ["°R", "degR"],
    names: ["rankine", "degree rankine", "degrees rankine"],
    toBase: 5 / 9,
    siPrefixes: false,
  },
];
