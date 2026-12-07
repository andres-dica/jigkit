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
//               "M" is not). Example: ["m"]. May be empty ([]) for Units
//               that only have names, like a pinch.
//   names       Spelled-out names, matched ignoring case. Include plurals and
//               spelling variants. Example: ["metre", "meter", "metres", ...].
//   toBase      How many of the Dimension's base Unit one of this Unit is.
//               The base Unit of length is the metre, so the metre's toBase
//               is 1, and a Unit twice as long as a metre would have 2.
//   offset      Only for scales whose zero isn't "nothing" (°C, °F). How
//               far the scale's zero sits above absolute zero, in the
//               Unit's own degrees: base = (value + offset) × toBase.
//               Leave it out for every other Unit; it means 0.
//   power       Only for squared or cubed symbols (m², m³): 2 or 3. A prefix
//               gets raised to it, so km² is (1000 m)², not 1000 m².
//               Leave it out for every other Unit; it means 1.
//   siPrefixes  true if SI prefixes may be stuck onto the symbols, so "km",
//               "mm" and "µm" all work without their own entries. A list of
//               symbols (["Da"]) allows prefixes on just those ones.
//   sharedSymbols  Only for a symbol that truly means several Units, like
//               "GB" (10⁹ or 2³⁰ bytes) or "F" (farad or °F). Every Unit
//               that has the symbol lists it here, so the data test knows
//               the clash is on purpose and the Query shows each reading
//               (ADR 0002). Leave it out for every other Unit.
//   system      Only for Units that belong to one country's or one field's
//               way of measuring, where the same name means something else
//               elsewhere: "us", "imperial", "metric", "australian",
//               "japanese" (gallons, tons, cups), or "decimal" / "binary"
//               (GB vs GiB). It ranks the readings (see REGIONS below);
//               leave it out for Units that are the same everywhere.
//   inverse     Only for Units that run against their base, like mpg
//               against L/100 km (more mpg = less fuel): true. Then
//               base = toBase ÷ value. Leave it out for every other Unit.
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
  area: { base: "square-metre" },
  volume: { base: "cubic-metre" },
  time: { base: "second" },
  speed: { base: "metre-per-second" },
  acceleration: { base: "metre-per-second-squared" },
  force: { base: "newton" },
  pressure: { base: "pascal" },
  energy: { base: "joule" },
  power: { base: "watt" },
  // Torque is measured in N·m, the same physical dimension as energy (J),
  // but it means something different: a twist, not work done. Keeping them
  // apart stops "1 N·m to J" from giving a misleading answer.
  torque: { base: "newton-metre" },
  density: { base: "kilogram-per-cubic-metre" },
  angle: { base: "radian" },
  frequency: { base: "hertz" },
  // The byte, not the bit: storage is counted in bytes, and prefixes on
  // bytes are where the decimal-vs-binary trouble lives.
  data: { base: "byte" },
  "data-rate": { base: "bit-per-second" },
  // Fuel per distance, the way most of the world measures it. mpg and km/L
  // are distance per fuel, so they're `inverse` Units of this Dimension.
  "fuel-economy": { base: "litre-per-100-kilometre" },
  voltage: { base: "volt" },
  current: { base: "ampere" },
  resistance: { base: "ohm" },
  conductance: { base: "siemens" },
  capacitance: { base: "farad" },
  inductance: { base: "henry" },
  charge: { base: "coulomb" },
};

// Every value `system` may take.
export const SYSTEMS = ["us", "imperial", "metric", "australian", "japanese", "decimal", "binary"];

// Which systems each Region wants first when a Query is ambiguous. The UK
// has no imperial tablespoon, so after imperial it takes metric. Decimal vs
// binary is a computing convention, not a country's, so no Region names it.
export const REGIONS = {
  us: ["us"],
  uk: ["imperial", "metric"],
  metric: ["metric"],
};

// Exact definitions that several Units below build on (toBase in m³).
const US_GALLON = 231 * 0.0254 ** 3; // 231 in³ = 3.785411784 L, exact
const IMPERIAL_GALLON = 0.00454609; // 4.54609 L, exact by UK law (1985)

// Seconds in a day, and the two lengths of a year (toBase in seconds).
const DAY = 86_400;
const GREGORIAN_YEAR = 365.2425 * DAY; // average calendar year: 97 leap years per 400
const JULIAN_YEAR = 365.25 * DAY; // astronomy's year, used by the light-year

// Mechanics constants, all exact by definition.
const STANDARD_GRAVITY = 9.80665; // m/s², fixed by the CGPM in 1901
const POUND_FORCE = 0.45359237 * STANDARD_GRAVITY; // N: a pound under standard gravity
const PSI = POUND_FORCE / 0.0254 ** 2; // Pa: one pound-force per square inch
// The International Table BTU, exact: defined via the IT calorie (4.1868 J).
const BTU = 1055.05585262;
// Conventional mercury density for pressure gauges (kg/m³), by definition.
const MERCURY = 13_595.1;

// ─── Data multiples ─────────────────────────────────────────────────────────
// Storage and bandwidth use two families of multiples:
//   decimal (SI):  kB, MB, GB… = 1000, 1000², 1000³… bytes
//   binary (IEC):  KiB, MiB, GiB… = 1024, 1024², 1024³… bytes
// Windows, RAM and JEDEC write the binary ones as "KB", "MB", "GB", so
// plain kB/KB/MB/GB… show both readings, decimal first (ADR 0002). "GiB"
// or "binary gigabyte" narrows to binary, "decimal gigabyte" to decimal.
// Bits are always decimal (networking never used 1024).
//
// (No flatMap or other ES2019+ here: the shell's QML engine, Qt 6.12, runs
// this file too, and test/qml-engine.test.mjs checks it still loads.)
//
// That's 6 sizes × bytes and bits × both families × sizes and rates, so
// the entries are made by the functions below instead of written out.
// SI prefixes are NOT used for any of them: "mb" would be a millibit, and
// people who type "500 mb" mean megabytes. Better no answer than that.

const DECIMAL_MULTIPLES = [
  // [symbol prefix, name prefix, power of 1000]; kilo also takes "K".
  [["k", "K"], "kilo", 1],
  [["M"], "mega", 2],
  [["G"], "giga", 3],
  [["T"], "tera", 4],
  [["P"], "peta", 5],
  [["E"], "exa", 6],
];
const BINARY_MULTIPLES = [
  // [symbol prefix, name prefix, its decimal look-alike's name prefix]
  ["Ki", "kibi", "kilo"],
  ["Mi", "mebi", "mega"],
  ["Gi", "gibi", "giga"],
  ["Ti", "tebi", "tera"],
  ["Pi", "pebi", "peta"],
  ["Ei", "exbi", "exa"],
];

/** "binary gigabyte per second" → it and "binary gigabytes per second". */
const plural = (name) => [name, name.replace(/(byte|bit)\b/, "$1s")];

function dataSizes() {
  const units = [];
  DECIMAL_MULTIPLES.forEach(([prefixes, name, n]) => {
    const symbols = prefixes.map((p) => `${p}B`);
    units.push({
      id: `${name}byte`,
      dimension: "data",
      system: "decimal",
      symbols,
      sharedSymbols: symbols,
      names: [...plural(`${name}byte`), ...plural(`decimal ${name}byte`)],
      toBase: 1000 ** n,
      siPrefixes: false,
    });
    units.push({
      id: `${name}bit`,
      dimension: "data",
      system: "decimal",
      symbols: [].concat(...prefixes.map((p) => [`${p}bit`, `${p}b`])),
      names: plural(`${name}bit`),
      toBase: 1000 ** n / 8,
      siPrefixes: false,
    });
  });
  BINARY_MULTIPLES.forEach(([prefix, name, lookAlike], i) => {
    const n = i + 1;
    const shared = DECIMAL_MULTIPLES[i][0].map((p) => `${p}B`);
    units.push({
      id: `${name}byte`,
      dimension: "data",
      system: "binary",
      symbols: [`${prefix}B`, ...shared],
      sharedSymbols: shared,
      names: [...plural(`${name}byte`), ...plural(`binary ${lookAlike}byte`), ...plural(`${lookAlike}byte`)],
      toBase: 1024 ** n,
      siPrefixes: false,
    });
    units.push({
      id: `${name}bit`,
      dimension: "data",
      system: "binary",
      symbols: [`${prefix}bit`, `${prefix}b`],
      names: plural(`${name}bit`),
      toBase: 1024 ** n / 8,
      siPrefixes: false,
    });
  });
  return units;
}

function dataRates() {
  const units = [];
  DECIMAL_MULTIPLES.forEach(([prefixes, name, n]) => {
    const bytes = prefixes.map((p) => `${p}B/s`);
    units.push({
      id: `${name}byte-per-second`,
      dimension: "data-rate",
      system: "decimal",
      symbols: bytes,
      sharedSymbols: bytes,
      names: [...plural(`${name}byte per second`), ...plural(`decimal ${name}byte per second`)],
      toBase: 8 * 1000 ** n,
      siPrefixes: false,
    });
    units.push({
      id: `${name}bit-per-second`,
      dimension: "data-rate",
      system: "decimal",
      symbols: [].concat(...prefixes.map((p) => [`${p}bit/s`, `${p}b/s`, `${p}bps`])),
      names: plural(`${name}bit per second`),
      toBase: 1000 ** n,
      siPrefixes: false,
    });
  });
  BINARY_MULTIPLES.forEach(([prefix, name, lookAlike], i) => {
    const n = i + 1;
    const shared = DECIMAL_MULTIPLES[i][0].map((p) => `${p}B/s`);
    units.push({
      id: `${name}byte-per-second`,
      dimension: "data-rate",
      system: "binary",
      symbols: [`${prefix}B/s`, ...shared],
      sharedSymbols: shared,
      names: [
        ...plural(`${name}byte per second`),
        ...plural(`binary ${lookAlike}byte per second`),
        ...plural(`${lookAlike}byte per second`),
      ],
      toBase: 8 * 1024 ** n,
      siPrefixes: false,
    });
    units.push({
      id: `${name}bit-per-second`,
      dimension: "data-rate",
      system: "binary",
      symbols: [`${prefix}bit/s`, `${prefix}b/s`, `${prefix}bps`],
      names: plural(`${name}bit per second`),
      toBase: 1024 ** n,
      siPrefixes: false,
    });
  });
  return units;
}

// Fuel economy: litres of fuel per 100 km, from the mile and the gallons.
const MILE_KM = 1.609344; // exact since 1959
const L_PER_100KM_AT_1_US_MPG = (100 * US_GALLON * 1000) / MILE_KM; // ≈ 235.215
const L_PER_100KM_AT_1_IMPERIAL_MPG = (100 * IMPERIAL_GALLON * 1000) / MILE_KM; // ≈ 282.481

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
    // "in" is what people type, and " for inches: 3/4", 5'6". The prime ″
    // and the curly ” (phones type it) work too. " and ″ are also the
    // arcsecond's: the other side of the Query decides (ADR 0002).
    symbols: ["in", "\"", "″", "”"],
    sharedSymbols: ["\"", "″"],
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
    // ' (and ′, ’) for feet: 6', 5'6". ' and ′ are also the arcminute's.
    symbols: ["ft", "'", "′", "’"],
    sharedSymbols: ["'", "′"],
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
    id: "micron",
    dimension: "length",
    // The old name for the micrometre, still everywhere in machining,
    // filters and optics. Symbol-free: "µm" and "um" already work through
    // SI prefixes, and "µ" alone is too ambiguous.
    symbols: [],
    names: ["micron", "microns"],
    toBase: 1e-6,
    siPrefixes: false,
  },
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
    toBase: 299_792_458 * JULIAN_YEAR, // = 9,460,730,472,580,800 m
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
    system: "metric",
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
    system: "imperial", // UK body weight; the US never uses it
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
    id: "stick-of-butter-mass",
    dimension: "mass",
    // A US stick of butter weighs 4 oz (113.4 g). The volume reading (8 tbsp)
    // shares the name; the target Unit decides which one applies.
    symbols: [],
    names: ["stick of butter", "sticks of butter", "stick", "sticks"],
    toBase: 453.59237 / 4,
    siPrefixes: false,
  },
  {
    id: "short-ton",
    dimension: "mass",
    system: "us",
    // The US ton, 2000 lb.
    symbols: ["tn"],
    names: ["short ton", "short tons", "us ton", "us tons", "ton", "tons"],
    toBase: 2000 * 453.59237,
    siPrefixes: false,
  },
  {
    id: "long-ton",
    dimension: "mass",
    system: "imperial",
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
    // Bare "C" is also the coulomb (charge). Both readings are tried and
    // the other side of the Query decides: °C never converts to a coulomb.
    // "℃" is the single-character symbol.
    symbols: ["°C", "℃", "degC", "C"],
    sharedSymbols: ["C"],
    names: ["celsius", "degree celsius", "degrees celsius", "centigrade"],
    toBase: 1, // a Celsius degree is the same size as a kelvin…
    offset: 273.15, // …but 0 °C sits 273.15 K above absolute zero (exact)
    siPrefixes: false,
  },
  {
    id: "fahrenheit",
    dimension: "temperature",
    // Bare "F" is also the farad (capacitance); the target decides.
    symbols: ["°F", "℉", "degF", "F"],
    sharedSymbols: ["F"],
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

  // ─── Area ─────────────────────────────────────────────────────────────────
  // toBase is in m². Each squared symbol has power: 2, so prefixes square
  // too. Imperial areas are exact: they're squares of exact lengths.

  {
    id: "square-metre",
    dimension: "area",
    // "m2" and "m^2" for keyboards without ², which is most of them.
    symbols: ["m²", "m2", "m^2"],
    names: ["square metre", "square metres", "square meter", "square meters", "sq m"],
    toBase: 1,
    power: 2,
    siPrefixes: true, // km², cm², mm²… each squared
  },
  {
    id: "hectare",
    dimension: "area",
    // 100 m × 100 m: land and farming.
    symbols: ["ha"],
    names: ["hectare", "hectares"],
    toBase: 10_000,
    siPrefixes: false,
  },
  {
    id: "square-inch",
    dimension: "area",
    symbols: ["in²", "in2", "in^2"],
    names: ["square inch", "square inches", "sq in"],
    toBase: 0.0254 ** 2,
    siPrefixes: false,
  },
  {
    id: "square-foot",
    dimension: "area",
    symbols: ["ft²", "ft2", "ft^2", "sqft"],
    names: ["square foot", "square feet", "sq ft"],
    toBase: 0.3048 ** 2,
    siPrefixes: false,
  },
  {
    id: "square-yard",
    dimension: "area",
    symbols: ["yd²", "yd2", "yd^2"],
    names: ["square yard", "square yards", "sq yd"],
    toBase: 0.9144 ** 2,
    siPrefixes: false,
  },
  {
    id: "acre",
    dimension: "area",
    // 43,560 ft², the international acre (the old US survey acre is gone).
    symbols: ["ac"],
    names: ["acre", "acres"],
    toBase: 43_560 * 0.3048 ** 2,
    siPrefixes: false,
  },
  {
    id: "square-mile",
    dimension: "area",
    symbols: ["mi²", "mi2", "mi^2"],
    names: ["square mile", "square miles", "sq mi"],
    toBase: 1609.344 ** 2,
    siPrefixes: false,
  },

  // ─── Volume ───────────────────────────────────────────────────────────────
  // toBase is in m³. US and imperial measures share names (gallon, pint,
  // fluid ounce): a plain name shows both readings (ADR 0002), and the
  // "us"/"imp" symbols narrow it to one. The ratios between them are
  // exact by definition, so they're written as fractions of the gallon.

  {
    id: "cubic-metre",
    dimension: "volume",
    symbols: ["m³", "m3", "m^3"],
    names: ["cubic metre", "cubic metres", "cubic meter", "cubic meters", "cu m"],
    toBase: 1,
    power: 3,
    siPrefixes: true, // cm³, mm³, dm³… each cubed
  },
  {
    id: "litre",
    dimension: "volume",
    // Both cases are official SI symbols; "L" avoids confusion with "1".
    // The litre is NOT a power Unit: mL is a thousandth of a litre.
    symbols: ["L", "l"],
    names: ["litre", "litres", "liter", "liters"],
    toBase: 0.001,
    siPrefixes: true, // mL, µL, cL, dL, hL
  },
  {
    id: "cubic-centimetre-cc",
    dimension: "volume",
    // Same as cm³ (which already works through prefixes), but medicine and
    // engines write "cc", so it gets its own symbol.
    symbols: ["cc"],
    names: ["cubic centimetre", "cubic centimetres", "cubic centimeter", "cubic centimeters"],
    toBase: 1e-6,
    siPrefixes: false,
  },
  {
    id: "cubic-inch",
    dimension: "volume",
    symbols: ["in³", "in3", "in^3"],
    names: ["cubic inch", "cubic inches", "cu in"],
    toBase: 0.0254 ** 3,
    siPrefixes: false,
  },
  {
    id: "cubic-foot",
    dimension: "volume",
    symbols: ["ft³", "ft3", "ft^3"],
    names: ["cubic foot", "cubic feet", "cu ft"],
    toBase: 0.3048 ** 3,
    siPrefixes: false,
  },
  {
    id: "cubic-yard",
    dimension: "volume",
    // Concrete, gravel, mulch.
    symbols: ["yd³", "yd3", "yd^3"],
    names: ["cubic yard", "cubic yards", "cu yd"],
    toBase: 0.9144 ** 3,
    siPrefixes: false,
  },
  {
    id: "us-gallon",
    dimension: "volume",
    system: "us",
    symbols: ["usgal"],
    names: ["us gallon", "us gallons", "us gal", "gallon", "gallons", "gal"],
    toBase: US_GALLON,
    siPrefixes: false,
  },
  {
    id: "imperial-gallon",
    dimension: "volume",
    system: "imperial",
    symbols: ["impgal"],
    names: ["imperial gallon", "imperial gallons", "uk gallon", "uk gallons", "imp gal", "gallon", "gallons", "gal"],
    toBase: IMPERIAL_GALLON,
    siPrefixes: false,
  },
  {
    id: "us-quart",
    dimension: "volume",
    system: "us",
    symbols: ["usqt"],
    names: ["us quart", "us quarts", "us qt", "quart", "quarts", "qt"],
    toBase: US_GALLON / 4,
    siPrefixes: false,
  },
  {
    id: "imperial-quart",
    dimension: "volume",
    system: "imperial",
    symbols: ["impqt"],
    names: ["imperial quart", "imperial quarts", "uk quart", "uk quarts", "imp qt", "quart", "quarts", "qt"],
    toBase: IMPERIAL_GALLON / 4,
    siPrefixes: false,
  },
  {
    id: "us-pint",
    dimension: "volume",
    system: "us",
    symbols: ["uspt"],
    names: ["us pint", "us pints", "us pt", "pint", "pints", "pt"],
    toBase: US_GALLON / 8,
    siPrefixes: false,
  },
  {
    id: "imperial-pint",
    dimension: "volume",
    system: "imperial",
    // The UK pub pint: 20 imperial fluid ounces, about 20% more than US.
    symbols: ["imppt"],
    names: ["imperial pint", "imperial pints", "uk pint", "uk pints", "imp pt", "pint", "pints", "pt"],
    toBase: IMPERIAL_GALLON / 8,
    siPrefixes: false,
  },
  {
    id: "us-fluid-ounce",
    dimension: "volume",
    system: "us",
    // 1/128 US gallon. "oz" is the mass ounce's symbol, but listed as a name
    // here: `1 oz to mL` can only mean a fluid ounce, `1 oz to g` only mass.
    symbols: ["usfloz"],
    names: ["us fluid ounce", "us fluid ounces", "us fl oz", "fluid ounce", "fluid ounces", "fl oz", "oz"],
    toBase: US_GALLON / 128,
    siPrefixes: false,
  },
  {
    id: "imperial-fluid-ounce",
    dimension: "volume",
    system: "imperial",
    // 1/160 imperial gallon: slightly SMALLER than the US fluid ounce, even
    // though the imperial gallon and pint are bigger.
    symbols: ["impfloz"],
    names: ["imperial fluid ounce", "imperial fluid ounces", "uk fluid ounce", "uk fluid ounces", "imp fl oz", "fluid ounce", "fluid ounces", "fl oz", "oz"],
    toBase: IMPERIAL_GALLON / 160,
    siPrefixes: false,
  },
  {
    id: "us-cup",
    dimension: "volume",
    system: "us",
    // The US customary cup: 8 US fl oz. (Nutrition labels use a 240 mL
    // "legal cup"; not included, to keep "cup" to two readings.)
    symbols: ["uscup"],
    names: ["us cup", "us cups", "cup", "cups"],
    toBase: US_GALLON / 16,
    siPrefixes: false,
  },
  {
    id: "metric-cup",
    dimension: "volume",
    system: "metric",
    // 250 mL: Australia, New Zealand, Canada, South Africa.
    symbols: ["metriccup"],
    names: ["metric cup", "metric cups", "cup", "cups"],
    toBase: 0.00025,
    siPrefixes: false,
  },
  {
    id: "us-tablespoon",
    dimension: "volume",
    system: "us",
    symbols: ["ustbsp"],
    names: ["us tablespoon", "us tablespoons", "us tbsp", "tablespoon", "tablespoons", "tbsp"],
    toBase: US_GALLON / 256,
    siPrefixes: false,
  },
  {
    id: "metric-tablespoon",
    dimension: "volume",
    system: "metric",
    // 15 mL. (Australia's tablespoon is 20 mL: not included.)
    symbols: ["metrictbsp"],
    names: ["metric tablespoon", "metric tablespoons", "metric tbsp", "tablespoon", "tablespoons", "tbsp"],
    toBase: 15e-6,
    siPrefixes: false,
  },
  {
    id: "us-teaspoon",
    dimension: "volume",
    system: "us",
    symbols: ["ustsp"],
    names: ["us teaspoon", "us teaspoons", "us tsp", "teaspoon", "teaspoons", "tsp"],
    toBase: US_GALLON / 768,
    siPrefixes: false,
  },
  {
    id: "metric-teaspoon",
    dimension: "volume",
    system: "metric",
    symbols: ["metrictsp"],
    names: ["metric teaspoon", "metric teaspoons", "metric tsp", "teaspoon", "teaspoons", "tsp"],
    toBase: 5e-6,
    siPrefixes: false,
  },
  {
    id: "oil-barrel",
    dimension: "volume",
    // 42 US gallons: oil and gas. (Beer and other barrels differ.)
    symbols: ["bbl"],
    names: ["barrel", "barrels", "oil barrel", "oil barrels"],
    toBase: 42 * US_GALLON,
    siPrefixes: false,
  },

  // ─── More cooking ─────────────────────────────────────────────────────────
  // Cups, spoons and gills differ by country, so a plain "cup" shows every
  // reading (ADR 0002). Pinch, dash, smidgen and drop aren't official
  // anywhere: the values below are the common measuring-spoon conventions.

  {
    id: "us-legal-cup",
    dimension: "volume",
    system: "us",
    // 240 mL: the cup on US nutrition labels (FDA), not the cooking cup.
    symbols: [],
    names: ["legal cup", "legal cups", "us legal cup", "us legal cups", "cup", "cups"],
    toBase: 0.00024,
    siPrefixes: false,
  },
  {
    id: "imperial-cup",
    dimension: "volume",
    system: "imperial",
    // Half an imperial pint (10 imp fl oz, ~284 mL): older British recipes.
    symbols: [],
    names: ["imperial cup", "imperial cups", "uk cup", "uk cups", "cup", "cups"],
    toBase: IMPERIAL_GALLON / 16,
    siPrefixes: false,
  },
  {
    id: "japanese-cup",
    dimension: "volume",
    system: "japanese",
    // 200 mL: Japanese recipes and measuring cups.
    symbols: [],
    names: ["japanese cup", "japanese cups", "cup", "cups"],
    toBase: 0.0002,
    siPrefixes: false,
  },
  {
    id: "rice-cup",
    dimension: "volume",
    // The gō, the cup that comes with rice cookers: 2401/13310 L (~180 mL),
    // from the traditional Japanese shakkanhō system. Not called "cup" on
    // its own, so it doesn't crowd every cup Query.
    symbols: ["gō"],
    names: ["rice cup", "rice cups", "go"],
    toBase: 2401 / 13310 / 1000,
    siPrefixes: false,
  },
  {
    id: "australian-tablespoon",
    dimension: "volume",
    system: "australian",
    // 20 mL (4 metric teaspoons), not 15 like the rest of the metric world.
    symbols: [],
    names: ["australian tablespoon", "australian tablespoons", "au tbsp", "tablespoon", "tablespoons", "tbsp"],
    toBase: 20e-6,
    siPrefixes: false,
  },
  {
    id: "dessert-spoon",
    dimension: "volume",
    // 10 mL: UK, Ireland, Australia, New Zealand.
    symbols: ["dsp"],
    names: ["dessert spoon", "dessert spoons", "dessertspoon", "dessertspoons"],
    toBase: 10e-6,
    siPrefixes: false,
  },
  {
    id: "us-gill",
    dimension: "volume",
    system: "us",
    // Half a US cup, 4 US fl oz. Rare today, but in old recipes.
    symbols: [],
    names: ["us gill", "us gills", "gill", "gills"],
    toBase: US_GALLON / 32,
    siPrefixes: false,
  },
  {
    id: "imperial-gill",
    dimension: "volume",
    system: "imperial",
    // A quarter imperial pint, 5 imp fl oz.
    symbols: [],
    names: ["imperial gill", "imperial gills", "uk gill", "uk gills", "gill", "gills"],
    toBase: IMPERIAL_GALLON / 32,
    siPrefixes: false,
  },
  {
    id: "dash",
    dimension: "volume",
    // 1/8 US teaspoon, by measuring-spoon convention.
    symbols: [],
    names: ["dash", "dashes"],
    toBase: US_GALLON / 768 / 8,
    siPrefixes: false,
  },
  {
    id: "pinch",
    dimension: "volume",
    // 1/16 US teaspoon, by measuring-spoon convention.
    symbols: [],
    names: ["pinch", "pinches"],
    toBase: US_GALLON / 768 / 16,
    siPrefixes: false,
  },
  {
    id: "smidgen",
    dimension: "volume",
    // 1/32 US teaspoon, by measuring-spoon convention.
    symbols: [],
    names: ["smidgen", "smidgens", "smidge", "smidges"],
    toBase: US_GALLON / 768 / 32,
    siPrefixes: false,
  },
  {
    id: "drop",
    dimension: "volume",
    // 0.05 mL (20 drops per mL): the metric medical convention. Real drops
    // vary with the liquid and the dropper. "gtt" is the pharmacy symbol.
    symbols: ["gtt"],
    names: ["drop", "drops"],
    toBase: 0.05e-6,
    siPrefixes: false,
  },
  {
    id: "stick-of-butter-volume",
    dimension: "volume",
    // Half a US cup, 8 US tablespoons. The mass reading (4 oz) shares the
    // name; the target Unit decides which one applies.
    symbols: [],
    names: ["stick of butter", "sticks of butter", "stick", "sticks"],
    toBase: US_GALLON / 32,
    siPrefixes: false,
  },

  // ─── Time ─────────────────────────────────────────────────────────────────
  // toBase is in seconds. Everything up to the week is exact. Months and
  // years vary on a real calendar, so these are averages; date arithmetic
  // (Jan 31 + 1 month) belongs to the Dates Converter, not here.

  {
    id: "second",
    dimension: "time",
    symbols: ["s"],
    names: ["second", "seconds", "sec", "secs"],
    toBase: 1,
    siPrefixes: true, // ms, µs, ns, ps, ks…
  },
  {
    id: "minute",
    dimension: "time",
    // "min", never "m": that's the metre.
    symbols: ["min"],
    names: ["minute", "minutes", "mins"],
    toBase: 60,
    siPrefixes: false,
  },
  {
    id: "hour",
    dimension: "time",
    symbols: ["h"],
    names: ["hour", "hours", "hr", "hrs"],
    toBase: 3600,
    siPrefixes: false,
  },
  {
    id: "day",
    dimension: "time",
    // A plain 86,400 s day. (Leap seconds and DST are calendar matters.)
    symbols: ["d"],
    names: ["day", "days"],
    toBase: DAY,
    siPrefixes: false,
  },
  {
    id: "week",
    dimension: "time",
    symbols: ["wk"],
    names: ["week", "weeks", "wks"],
    toBase: 7 * DAY,
    siPrefixes: false,
  },
  {
    id: "fortnight",
    dimension: "time",
    symbols: [],
    names: ["fortnight", "fortnights"],
    toBase: 14 * DAY,
    siPrefixes: false,
  },
  {
    id: "month",
    dimension: "time",
    // The AVERAGE month: 1/12 of a Gregorian year, 30.436875 days.
    symbols: [],
    names: ["month", "months", "mo", "mos"],
    toBase: GREGORIAN_YEAR / 12,
    siPrefixes: false,
  },
  {
    id: "gregorian-year",
    dimension: "time",
    // The average calendar year (365.2425 d). Shares "year" with the
    // Julian year: a plain "year" shows both readings (ADR 0002).
    symbols: [],
    names: ["gregorian year", "gregorian years", "calendar year", "calendar years", "year", "years", "yr", "yrs", "y"],
    toBase: GREGORIAN_YEAR,
    siPrefixes: false,
  },
  {
    id: "julian-year",
    dimension: "time",
    // 365.25 d, the year of science: "a" (annum) is its IUPAC symbol, and
    // the light-year is defined with it.
    // No prefixes: geology's ka/Ma would make "ha" a hecto-annum and steal
    // the hectare.
    symbols: ["a"],
    names: ["julian year", "julian years", "annum", "year", "years", "yr", "yrs", "y"],
    toBase: JULIAN_YEAR,
    siPrefixes: false,
  },
  {
    id: "decade",
    dimension: "time",
    symbols: [],
    names: ["decade", "decades"],
    toBase: 10 * GREGORIAN_YEAR,
    siPrefixes: false,
  },
  {
    id: "century",
    dimension: "time",
    symbols: [],
    names: ["century", "centuries"],
    toBase: 100 * GREGORIAN_YEAR,
    siPrefixes: false,
  },
  {
    id: "millennium",
    dimension: "time",
    symbols: [],
    names: ["millennium", "millennia", "millenniums"],
    toBase: 1000 * GREGORIAN_YEAR,
    siPrefixes: false,
  },

  // ─── Speed ────────────────────────────────────────────────────────────────
  // toBase is in m/s. Combined symbols like "km/h" are listed as they're
  // written; general "any length / any time" parsing is arithmetic, which
  // is out of v1. SI prefixes on "m/s" give km/s, mm/s, cm/s.

  {
    id: "metre-per-second",
    dimension: "speed",
    symbols: ["m/s"],
    names: ["metre per second", "metres per second", "meter per second", "meters per second"],
    toBase: 1,
    siPrefixes: true, // km/s, mm/s, cm/s: the prefix lands on the metre
  },
  {
    id: "kilometre-per-hour",
    dimension: "speed",
    symbols: ["km/h", "kph", "kmh", "kmph"],
    names: ["kilometre per hour", "kilometres per hour", "kilometer per hour", "kilometers per hour"],
    toBase: 1000 / 3600,
    siPrefixes: false,
  },
  {
    id: "mile-per-hour",
    dimension: "speed",
    symbols: ["mph", "mi/h"],
    names: ["mile per hour", "miles per hour"],
    toBase: 1609.344 / 3600,
    siPrefixes: false,
  },
  {
    id: "foot-per-second",
    dimension: "speed",
    // "fps" is also frames per second; when frequency arrives, the target
    // Unit's Dimension tells them apart.
    symbols: ["ft/s", "fps"],
    names: ["foot per second", "feet per second"],
    toBase: 0.3048,
    siPrefixes: false,
  },
  {
    id: "knot",
    dimension: "speed",
    // One nautical mile per hour: ships and aircraft.
    symbols: ["kn", "kt", "kts"],
    names: ["knot", "knots"],
    toBase: 1852 / 3600,
    siPrefixes: false,
  },
  {
    id: "millimetre-per-minute",
    dimension: "speed",
    // CNC and 3D-printer feed rates.
    symbols: ["mm/min"],
    names: ["millimetre per minute", "millimetres per minute", "millimeter per minute", "millimeters per minute"],
    toBase: 0.001 / 60,
    siPrefixes: false,
  },
  {
    id: "inch-per-minute",
    dimension: "speed",
    // CNC feed rates in imperial shops ("IPM").
    symbols: ["in/min", "ipm"],
    names: ["inch per minute", "inches per minute"],
    toBase: 0.0254 / 60,
    siPrefixes: false,
  },
  {
    id: "foot-per-minute",
    dimension: "speed",
    // Machining surface speed ("SFM") and air flow.
    symbols: ["ft/min", "fpm", "sfm"],
    names: ["foot per minute", "feet per minute"],
    toBase: 0.3048 / 60,
    siPrefixes: false,
  },
  {
    id: "speed-of-light",
    dimension: "speed",
    // Exact: the metre is defined from it. No "c": that's the coulomb soon.
    symbols: [],
    names: ["speed of light", "light speed", "lightspeed"],
    toBase: 299_792_458,
    siPrefixes: false,
  },

  // ─── Acceleration ─────────────────────────────────────────────────────────
  // toBase is in m/s².

  {
    id: "metre-per-second-squared",
    dimension: "acceleration",
    symbols: ["m/s²", "m/s2", "m/s^2"],
    names: ["metre per second squared", "metres per second squared", "meter per second squared", "meters per second squared"],
    toBase: 1,
    siPrefixes: false,
  },
  {
    id: "standard-gravity",
    dimension: "acceleration",
    // "g" is the gram's symbol, so here it's a NAME: `1 g to kg` reads the
    // gram, `1 g to m/s2` reads gravity. The target Unit decides.
    symbols: ["gₙ", "g0"],
    names: ["standard gravity", "g-force", "gee", "g"],
    toBase: STANDARD_GRAVITY,
    siPrefixes: false,
  },
  {
    id: "foot-per-second-squared",
    dimension: "acceleration",
    symbols: ["ft/s²", "ft/s2", "ft/s^2"],
    names: ["foot per second squared", "feet per second squared"],
    toBase: 0.3048,
    siPrefixes: false,
  },
  {
    id: "gal",
    dimension: "acceleration",
    // The galileo, 1 cm/s²: geophysics and gravimetry. Capital G, so it
    // doesn't take the gallon's lowercase "gal".
    symbols: ["Gal"],
    names: ["galileo", "galileos"],
    toBase: 0.01,
    siPrefixes: false,
  },

  // ─── Force ────────────────────────────────────────────────────────────────
  // toBase is in newtons (kg·m/s²). The "-force" Units are a mass under
  // standard gravity, so they're exact too.

  {
    id: "newton",
    dimension: "force",
    symbols: ["N"],
    names: ["newton", "newtons"],
    toBase: 1,
    siPrefixes: true, // kN, MN, mN, and daN (common for loads in Europe)
  },
  {
    id: "kilogram-force",
    dimension: "force",
    symbols: ["kgf", "kp"],
    names: ["kilogram-force", "kilograms-force", "kilogram force", "kilopond", "kiloponds"],
    toBase: STANDARD_GRAVITY,
    siPrefixes: false,
  },
  {
    id: "gram-force",
    dimension: "force",
    // Small motors, springs and load cells.
    symbols: ["gf"],
    names: ["gram-force", "grams-force", "gram force"],
    toBase: STANDARD_GRAVITY / 1000,
    siPrefixes: false,
  },
  {
    id: "pound-force",
    dimension: "force",
    symbols: ["lbf"],
    names: ["pound-force", "pounds-force", "pound force"],
    toBase: POUND_FORCE,
    siPrefixes: false,
  },
  {
    id: "ounce-force",
    dimension: "force",
    // Servo and hobby-motor specs.
    symbols: ["ozf"],
    names: ["ounce-force", "ounces-force", "ounce force"],
    toBase: POUND_FORCE / 16,
    siPrefixes: false,
  },
  {
    id: "kip",
    dimension: "force",
    // 1000 lbf: structural engineering in the US.
    symbols: ["kip"],
    names: ["kip", "kips", "kilopound", "kilopounds"],
    toBase: 1000 * POUND_FORCE,
    siPrefixes: false,
  },
  {
    id: "dyne",
    dimension: "force",
    // The CGS force: 1 g·cm/s². Older physics and surface tension.
    symbols: ["dyn"],
    names: ["dyne", "dynes"],
    toBase: 1e-5,
    siPrefixes: false,
  },

  // ─── Pressure ─────────────────────────────────────────────────────────────
  // toBase is in pascals (N/m²). Gauge vs absolute (psig, psia, barg) needs
  // an atmospheric offset, like temperature; it's on the later list.

  {
    id: "pascal",
    dimension: "pressure",
    symbols: ["Pa"],
    names: ["pascal", "pascals"],
    toBase: 1,
    siPrefixes: true, // kPa, MPa, GPa, hPa (weather)
  },
  {
    id: "bar",
    dimension: "pressure",
    symbols: ["bar"],
    names: ["bar", "bars"],
    toBase: 100_000,
    siPrefixes: true, // mbar (weather), kbar
  },
  {
    id: "atmosphere",
    dimension: "pressure",
    // Standard atmosphere: exact by definition.
    symbols: ["atm"],
    names: ["atmosphere", "atmospheres", "standard atmosphere"],
    toBase: 101_325,
    siPrefixes: false,
  },
  {
    id: "psi",
    dimension: "pressure",
    symbols: ["psi"],
    names: ["pound per square inch", "pounds per square inch", "lbf/in2", "lbf/in²"],
    toBase: PSI,
    siPrefixes: false,
  },
  {
    id: "ksi",
    dimension: "pressure",
    // 1000 psi: material strength in US engineering.
    symbols: ["ksi", "kpsi"],
    names: ["kilopound per square inch", "kilopounds per square inch"],
    toBase: 1000 * PSI,
    siPrefixes: false,
  },
  {
    id: "torr",
    dimension: "pressure",
    // Exactly 1/760 atm: vacuum work.
    symbols: ["Torr", "torr"],
    names: ["torrs"],
    toBase: 101_325 / 760,
    siPrefixes: true, // mTorr, common in vacuum systems
  },
  {
    id: "millimetre-of-mercury",
    dimension: "pressure",
    // Conventional: a 1 mm column of mercury at 13595.1 kg/m³ under
    // standard gravity. Blood pressure. Within 0.000015% of a torr.
    symbols: ["mmHg"],
    names: ["millimetre of mercury", "millimetres of mercury", "millimeter of mercury", "millimeters of mercury"],
    toBase: MERCURY * STANDARD_GRAVITY * 0.001,
    siPrefixes: false,
  },
  {
    id: "inch-of-mercury",
    dimension: "pressure",
    // Weather (US) and aviation altimeters, same conventional column.
    symbols: ["inHg"],
    names: ["inch of mercury", "inches of mercury"],
    toBase: MERCURY * STANDARD_GRAVITY * 0.0254,
    siPrefixes: false,
  },
  {
    id: "inch-of-water",
    dimension: "pressure",
    // Conventional water column (1000 kg/m³): HVAC, fans, manometers.
    symbols: ["inH2O", "inH₂O", "inWC"],
    names: ["inch of water", "inches of water", "inch of water column"],
    toBase: 1000 * STANDARD_GRAVITY * 0.0254,
    siPrefixes: false,
  },
  {
    id: "millimetre-of-water",
    dimension: "pressure",
    symbols: ["mmH2O", "mmH₂O", "mmWC"],
    names: ["millimetre of water", "millimetres of water", "millimeter of water", "millimeters of water"],
    toBase: 1000 * STANDARD_GRAVITY * 0.001,
    siPrefixes: false,
  },
  {
    id: "kilogram-force-per-square-centimetre",
    dimension: "pressure",
    // The "technical atmosphere": older gauges, tyres and hydraulics.
    symbols: ["kgf/cm2", "kgf/cm²"],
    names: ["kilogram-force per square centimetre", "technical atmosphere", "technical atmospheres"],
    toBase: STANDARD_GRAVITY / 0.01 ** 2,
    siPrefixes: false,
  },

  // ─── Energy ───────────────────────────────────────────────────────────────
  // toBase is in joules.

  {
    id: "joule",
    dimension: "energy",
    symbols: ["J"],
    names: ["joule", "joules"],
    toBase: 1,
    siPrefixes: true, // kJ, MJ, mJ
  },
  {
    id: "calorie",
    dimension: "energy",
    // The small (thermochemical) calorie, exactly 4.184 J. With prefixes,
    // kcal = 4184 J. Shares the name "calorie" with the food Calorie, which
    // is 1000× bigger: a plain "calorie" shows both (ADR 0002).
    symbols: ["cal"],
    names: ["calorie", "calories", "small calorie", "small calories", "gram calorie"],
    toBase: 4.184,
    siPrefixes: true,
  },
  {
    id: "food-calorie",
    dimension: "energy",
    // The Calorie on food labels: one kilocalorie. Capital C, exact symbol.
    symbols: ["Cal"],
    names: ["food calorie", "food calories", "calorie", "calories", "large calorie"],
    toBase: 4184,
    siPrefixes: false,
  },
  {
    id: "watt-hour",
    dimension: "energy",
    // Electricity bills (kWh) and batteries (Wh, mWh).
    symbols: ["Wh"],
    names: ["watt-hour", "watt-hours", "watt hour", "watt hours"],
    toBase: 3600,
    siPrefixes: true,
  },
  {
    id: "btu",
    dimension: "energy",
    // The International Table BTU: heating, cooling and gas in the US.
    symbols: ["BTU", "Btu"],
    names: ["british thermal unit", "british thermal units", "btus"],
    toBase: BTU,
    siPrefixes: false,
  },
  {
    id: "electronvolt",
    dimension: "energy",
    // Exact since 2019, when the elementary charge was fixed.
    symbols: ["eV"],
    names: ["electronvolt", "electronvolts", "electron volt", "electron volts"],
    toBase: 1.602176634e-19,
    siPrefixes: true, // meV, keV, MeV, GeV, TeV
  },
  {
    id: "erg",
    dimension: "energy",
    // The CGS energy: 1 dyn·cm.
    symbols: ["erg"],
    names: ["ergs"],
    toBase: 1e-7,
    siPrefixes: false,
  },
  {
    id: "foot-pound-force",
    dimension: "energy",
    // Work: a pound-force through one foot. "ft-lb" also names the torque
    // Unit; the target decides which one you meant.
    symbols: ["ft·lbf", "ft-lbf", "ftlbf"],
    names: ["foot-pound", "foot-pounds", "foot pound", "foot pounds", "ft-lb", "ft·lb", "ft lb"],
    toBase: POUND_FORCE * 0.3048,
    siPrefixes: false,
  },

  // ─── Power ────────────────────────────────────────────────────────────────
  // toBase is in watts. "hp" has three meanings, all shown (ADR 0002).

  {
    id: "watt",
    dimension: "power",
    symbols: ["W"],
    names: ["watt", "watts"],
    toBase: 1,
    siPrefixes: true, // mW, kW, MW, GW
  },
  {
    id: "mechanical-horsepower",
    dimension: "power",
    // 550 ft·lbf/s, exact: US and UK engines.
    symbols: [],
    names: ["mechanical horsepower", "imperial horsepower", "horsepower", "hp"],
    toBase: 550 * 0.3048 * POUND_FORCE,
    siPrefixes: false,
  },
  {
    id: "metric-horsepower",
    dimension: "power",
    // 75 kgf·m/s, exact: European car specs (PS in German, CV in French,
    // Spanish and Italian).
    symbols: ["PS", "CV"],
    names: ["metric horsepower", "horsepower", "hp"],
    toBase: 75 * STANDARD_GRAVITY,
    siPrefixes: false,
  },
  {
    id: "electrical-horsepower",
    dimension: "power",
    // Exactly 746 W: electric motor ratings.
    symbols: [],
    names: ["electrical horsepower", "electric horsepower", "horsepower", "hp"],
    toBase: 746,
    siPrefixes: false,
  },
  {
    id: "btu-per-hour",
    dimension: "power",
    // Air conditioners and furnaces.
    symbols: ["BTU/h", "Btu/h", "BTU/hr", "Btu/hr", "BTUH"],
    names: ["btu per hour", "btus per hour"],
    toBase: BTU / 3600,
    siPrefixes: false,
  },
  {
    id: "ton-of-refrigeration",
    dimension: "power",
    // 12,000 BTU/h: the heat to melt a short ton of ice in a day. Shares
    // "ton" with the mass tons; `1 ton to W` can only mean this one.
    symbols: ["TR"],
    names: ["ton of refrigeration", "tons of refrigeration", "refrigeration ton", "refrigeration tons", "ton", "tons"],
    toBase: (12_000 * BTU) / 3600,
    siPrefixes: false,
  },

  // ─── Torque ───────────────────────────────────────────────────────────────
  // toBase is in N·m. Fasteners, motors, servos and steppers.

  {
    id: "newton-metre",
    dimension: "torque",
    symbols: ["N·m", "Nm", "N-m", "N*m", "N m"],
    names: ["newton-metre", "newton-metres", "newton-meter", "newton-meters", "newton metre", "newton meter"],
    toBase: 1,
    siPrefixes: true, // kN·m, mN·m (small motors)
  },
  {
    id: "pound-force-foot",
    dimension: "torque",
    // Car wheel nuts and engine specs in the US.
    symbols: ["lbf·ft", "lbf-ft", "lbf ft", "lb·ft", "lb-ft"],
    names: ["pound-foot", "pound-feet", "pound foot", "pound feet", "ft-lb", "ft·lb", "ft lb"],
    toBase: POUND_FORCE * 0.3048,
    siPrefixes: false,
  },
  {
    id: "pound-force-inch",
    dimension: "torque",
    // Smaller fasteners and torque screwdrivers.
    symbols: ["lbf·in", "lbf-in", "in-lb", "in·lbf", "in-lbf", "lb-in"],
    names: ["pound-inch", "pound-inches", "inch-pound", "inch-pounds", "inch pound", "inch pounds"],
    toBase: POUND_FORCE * 0.0254,
    siPrefixes: false,
  },
  {
    id: "ounce-force-inch",
    dimension: "torque",
    // Stepper and servo specs.
    symbols: ["ozf·in", "oz-in", "oz·in", "ozin"],
    names: ["ounce-inch", "ounce-inches", "ounce inch", "ounce inches"],
    toBase: (POUND_FORCE / 16) * 0.0254,
    siPrefixes: false,
  },
  {
    id: "kilogram-force-centimetre",
    dimension: "torque",
    // Hobby servo specs ("kg·cm").
    symbols: ["kgf·cm", "kgf-cm", "kg-cm", "kg·cm", "kgcm"],
    names: ["kilogram-force centimetre", "kilogram-force centimeter", "kilogram centimetre", "kilogram centimeter"],
    toBase: STANDARD_GRAVITY * 0.01,
    siPrefixes: false,
  },
  {
    id: "kilogram-force-metre",
    dimension: "torque",
    symbols: ["kgf·m", "kgf-m", "kg-m", "kg·m", "kgm"],
    names: ["kilogram-force metre", "kilogram-force meter", "kilogram metre", "kilogram meter"],
    toBase: STANDARD_GRAVITY,
    siPrefixes: false,
  },

  // ─── Density ──────────────────────────────────────────────────────────────
  // toBase is in kg/m³.

  {
    id: "kilogram-per-cubic-metre",
    dimension: "density",
    symbols: ["kg/m³", "kg/m3", "kg/m^3"],
    names: ["kilogram per cubic metre", "kilograms per cubic metre", "kilogram per cubic meter", "kilograms per cubic meter"],
    toBase: 1,
    siPrefixes: false,
  },
  {
    id: "gram-per-cubic-centimetre",
    dimension: "density",
    // Materials tables. g/mL and g/cc are the same thing.
    symbols: ["g/cm³", "g/cm3", "g/cm^3", "g/cc", "g/mL", "g/ml"],
    names: ["gram per cubic centimetre", "grams per cubic centimetre", "gram per cubic centimeter", "grams per cubic centimeter", "gram per millilitre", "grams per millilitre"],
    toBase: 1000,
    siPrefixes: false,
  },
  {
    id: "kilogram-per-litre",
    dimension: "density",
    symbols: ["kg/L", "kg/l"],
    names: ["kilogram per litre", "kilograms per litre", "kilogram per liter", "kilograms per liter"],
    toBase: 1000,
    siPrefixes: false,
  },
  {
    id: "gram-per-litre",
    dimension: "density",
    // Solutions and concentrations; numerically equal to kg/m³.
    symbols: ["g/L", "g/l"],
    names: ["gram per litre", "grams per litre", "gram per liter", "grams per liter"],
    toBase: 1,
    siPrefixes: false,
  },
  {
    id: "pound-per-cubic-foot",
    dimension: "density",
    symbols: ["lb/ft³", "lb/ft3", "lb/ft^3", "pcf"],
    names: ["pound per cubic foot", "pounds per cubic foot"],
    toBase: 0.45359237 / 0.3048 ** 3,
    siPrefixes: false,
  },
  {
    id: "pound-per-cubic-inch",
    dimension: "density",
    symbols: ["lb/in³", "lb/in3", "lb/in^3"],
    names: ["pound per cubic inch", "pounds per cubic inch"],
    toBase: 0.45359237 / 0.0254 ** 3,
    siPrefixes: false,
  },
  {
    id: "pound-per-us-gallon",
    dimension: "density",
    system: "us",
    // Fluids and coatings in the US. "lb/gal" shows both gallons.
    symbols: ["lb/usgal"],
    names: ["pound per us gallon", "pounds per us gallon", "lb/gal", "ppg"],
    toBase: 0.45359237 / US_GALLON,
    siPrefixes: false,
  },
  {
    id: "pound-per-imperial-gallon",
    dimension: "density",
    system: "imperial",
    symbols: ["lb/impgal"],
    names: ["pound per imperial gallon", "pounds per imperial gallon", "lb/gal"],
    toBase: 0.45359237 / IMPERIAL_GALLON,
    siPrefixes: false,
  },

  // ─── Angle ────────────────────────────────────────────────────────────────
  // toBase is in radians. Everything is an exact fraction of a turn (2π);
  // only π itself is rounded, to the ~16 digits a double can hold.
  // Slope in % (rise/run) isn't here: it's a tangent, not a ratio, so it
  // can't be a toBase number. It's on the later list.

  {
    id: "radian",
    dimension: "angle",
    symbols: ["rad"],
    names: ["radian", "radians"],
    toBase: 1,
    siPrefixes: true, // mrad, µrad
  },
  {
    id: "degree",
    dimension: "angle",
    // "°" on its own is an angle; "°C" and "°F" are their own symbols.
    symbols: ["°", "deg"],
    names: ["degree", "degrees", "degs"],
    toBase: Math.PI / 180,
    siPrefixes: false,
  },
  {
    id: "arcminute",
    dimension: "angle",
    // 1/60 degree. Uses the prime "′", not the apostrophe "'", which is
    // kept for feet (5'6"). MOA, "minute of angle", is the same thing.
    // ' and ′ are also feet; the target decides (ADR 0002).
    symbols: ["′", "'", "arcmin"],
    sharedSymbols: ["′", "'"],
    names: ["arcminute", "arcminutes", "arc minute", "arc minutes", "minute of angle", "minutes of angle", "moa"],
    toBase: Math.PI / 10_800,
    siPrefixes: false,
  },
  {
    id: "arcsecond",
    dimension: "angle",
    // 1/60 arcminute: astronomy and surveying.
    // " and ″ are also inches; the target decides.
    symbols: ["″", "\"", "arcsec"],
    sharedSymbols: ["″", "\""],
    names: ["arcsecond", "arcseconds", "arc second", "arc seconds"],
    toBase: Math.PI / 648_000,
    siPrefixes: false,
  },
  {
    id: "gradian",
    dimension: "angle",
    // 1/400 turn, so a right angle is 100: surveying in parts of Europe.
    symbols: ["grad", "gon"],
    names: ["gradian", "gradians", "grads", "gons"],
    toBase: Math.PI / 200,
    siPrefixes: false,
  },
  {
    id: "turn",
    dimension: "angle",
    // A full rotation.
    symbols: ["tr", "rev"],
    names: ["turn", "turns", "revolution", "revolutions", "revs", "rotation", "rotations"],
    toBase: 2 * Math.PI,
    siPrefixes: false,
  },
  {
    id: "milliradian",
    dimension: "angle",
    // Same as mrad (which works through prefixes), listed again because
    // scopes and ballistics call it "mil". The thou is also "mil" (length),
    // and so is the NATO mil below: the target decides, and both angular
    // readings show (ADR 0002).
    symbols: [],
    names: ["milliradian", "milliradians", "mil", "mils"],
    toBase: 0.001,
    siPrefixes: false,
  },
  {
    id: "nato-mil",
    dimension: "angle",
    // 1/6400 turn, close to a milliradian (1/6283) but rounder for
    // artillery and compasses. (The Warsaw Pact used 1/6000.)
    symbols: [],
    names: ["nato mil", "nato mils", "mil", "mils"],
    toBase: (2 * Math.PI) / 6400,
    siPrefixes: false,
  },

  // ─── Frequency ────────────────────────────────────────────────────────────
  // toBase is in hertz (cycles per second). Rotation speeds live here too,
  // with one cycle = one full turn = 2π rad, so rpm ↔ rad/s works for
  // motors and spindles. (Physicists keep angular velocity separate; for a
  // converter, joining them is what people actually need.)

  {
    id: "hertz",
    dimension: "frequency",
    symbols: ["Hz", "1/s", "s⁻¹", "s^-1"],
    names: ["hertz", "cycles per second", "cps"],
    toBase: 1,
    siPrefixes: ["Hz"], // kHz, MHz, GHz, mHz (not "k1/s")
  },
  {
    id: "revolution-per-minute",
    dimension: "frequency",
    // Motors, spindles, fans, drills.
    symbols: ["rpm", "RPM", "rev/min", "r/min"],
    names: ["revolution per minute", "revolutions per minute", "revs per minute"],
    toBase: 1 / 60,
    siPrefixes: false,
  },
  {
    id: "revolution-per-second",
    dimension: "frequency",
    symbols: ["rps", "rev/s"],
    names: ["revolution per second", "revolutions per second"],
    toBase: 1,
    siPrefixes: false,
  },
  {
    id: "radian-per-second",
    dimension: "frequency",
    // Angular velocity: 2π rad/s is one turn per second.
    symbols: ["rad/s"],
    names: ["radian per second", "radians per second"],
    toBase: 1 / (2 * Math.PI),
    siPrefixes: false,
  },
  {
    id: "degree-per-second",
    dimension: "frequency",
    // Gyroscopes and servo speeds: 360 °/s is one turn per second.
    symbols: ["deg/s", "°/s"],
    names: ["degree per second", "degrees per second"],
    toBase: 1 / 360,
    siPrefixes: false,
  },
  {
    id: "beat-per-minute",
    dimension: "frequency",
    // Music tempo and heart rate.
    symbols: ["bpm", "BPM"],
    names: ["beat per minute", "beats per minute"],
    toBase: 1 / 60,
    siPrefixes: false,
  },
  {
    id: "frame-per-second",
    dimension: "frequency",
    // Video and displays. "fps" is the foot per second's symbol, so here
    // it's a name: `1 fps to Hz` reads frames, `1 fps to m/s` reads feet.
    symbols: [],
    names: ["frame per second", "frames per second", "fps"],
    toBase: 1,
    siPrefixes: false,
  },

  // ─── Data size ────────────────────────────────────────────────────────────
  // toBase is in bytes. The multiples (kB, KiB, Gb…) come from dataSizes()
  // above, which explains the decimal-vs-binary readings.

  {
    id: "byte",
    dimension: "data",
    symbols: ["B"],
    names: ["byte", "bytes", "octet", "octets"],
    toBase: 1,
    siPrefixes: false, // see "Data multiples" above
  },
  {
    id: "bit",
    dimension: "data",
    symbols: ["bit", "b"],
    names: ["bit", "bits"],
    toBase: 1 / 8,
    siPrefixes: false,
  },
  {
    id: "nibble",
    dimension: "data",
    // Half a byte: one hex digit.
    symbols: [],
    names: ["nibble", "nibbles", "nybble", "nybbles"],
    toBase: 1 / 2,
    siPrefixes: false,
  },
  ...dataSizes(),

  // ─── Data rate ────────────────────────────────────────────────────────────
  // toBase is in bits per second, the unit ISPs sell. File copies show
  // bytes per second, so 100 Mbps to MB/s is the everyday Query.

  {
    id: "bit-per-second",
    dimension: "data-rate",
    symbols: ["bit/s", "b/s", "bps"],
    names: ["bit per second", "bits per second"],
    toBase: 1,
    siPrefixes: false,
  },
  {
    id: "byte-per-second",
    dimension: "data-rate",
    // No "Bps": one capital letter away from bps, 8× off.
    symbols: ["B/s"],
    names: ["byte per second", "bytes per second"],
    toBase: 8,
    siPrefixes: false,
  },
  ...dataRates(),

  // ─── Fuel economy ─────────────────────────────────────────────────────────
  // toBase is in L/100 km. mpg and km/L are distance per fuel, the inverse:
  // for them base = toBase ÷ value (see "inverse" at the top).

  {
    id: "litre-per-100-kilometre",
    dimension: "fuel-economy",
    symbols: ["L/100km", "L/100 km", "l/100km", "l/100 km"],
    names: [
      "litre per 100 km", "litres per 100 km", "liter per 100 km", "liters per 100 km",
      "litres per 100 kilometres", "liters per 100 kilometers",
    ],
    toBase: 1,
    siPrefixes: false,
  },
  {
    id: "kilometre-per-litre",
    dimension: "fuel-economy",
    // Common in Latin America, India and Japan.
    symbols: ["km/L", "km/l", "kmpl"],
    names: ["kilometre per litre", "kilometres per litre", "kilometer per liter", "kilometers per liter"],
    toBase: 100,
    inverse: true,
    siPrefixes: false,
  },
  {
    id: "us-mile-per-gallon",
    dimension: "fuel-economy",
    system: "us",
    // Plain "mpg" is US or imperial (a UK mpg is 20% bigger): both show.
    symbols: [],
    names: ["mpg", "miles per gallon", "us mpg", "mpg us", "miles per us gallon"],
    toBase: L_PER_100KM_AT_1_US_MPG,
    inverse: true,
    siPrefixes: false,
  },
  {
    id: "imperial-mile-per-gallon",
    dimension: "fuel-economy",
    system: "imperial",
    symbols: [],
    names: [
      "mpg", "miles per gallon", "imperial mpg", "mpg imperial", "uk mpg", "mpg uk",
      "miles per imperial gallon",
    ],
    toBase: L_PER_100KM_AT_1_IMPERIAL_MPG,
    inverse: true,
    siPrefixes: false,
  },

  // ─── Electrical ───────────────────────────────────────────────────────────
  // All SI and exact. Each quantity is its own Dimension: a volt never
  // converts to an ampere without a resistance, which is arithmetic (later).

  {
    id: "volt",
    dimension: "voltage",
    symbols: ["V"],
    names: ["volt", "volts"],
    toBase: 1,
    siPrefixes: true, // mV, kV, µV
  },
  {
    id: "ampere",
    dimension: "current",
    symbols: ["A"],
    names: ["ampere", "amperes", "amp", "amps"],
    toBase: 1,
    siPrefixes: true, // mA, µA, kA
  },
  {
    id: "ohm",
    dimension: "resistance",
    // Ω is the Greek omega; Ω (U+2126) is the ohm sign, which looks the
    // same. "ohm" is a symbol too, so "kohm" works on any keyboard.
    symbols: ["Ω", "\u2126", "ohm"],
    names: ["ohm", "ohms"],
    toBase: 1,
    siPrefixes: true, // kΩ, MΩ, mΩ, kohm
  },
  {
    id: "siemens",
    dimension: "conductance",
    // The mho (ohm backwards) is its old name. No SI prefixes: "PS" is
    // the metric horsepower, so mS and µS get their own entries below.
    symbols: ["S", "℧"],
    names: ["siemens", "mho", "mhos"],
    toBase: 1,
    siPrefixes: false,
  },
  {
    id: "millisiemens",
    dimension: "conductance",
    symbols: ["mS"],
    names: ["millisiemens"],
    toBase: 1e-3,
    siPrefixes: false,
  },
  {
    id: "microsiemens",
    dimension: "conductance",
    // Water conductivity meters read µS (per cm).
    symbols: ["µS", "μS", "uS"],
    names: ["microsiemens"],
    toBase: 1e-6,
    siPrefixes: false,
  },
  {
    id: "farad",
    dimension: "capacitance",
    // Bare "F" is also °F; the target decides (see "sharedSymbols").
    symbols: ["F"],
    sharedSymbols: ["F"],
    names: ["farad", "farads"],
    toBase: 1,
    siPrefixes: true, // pF, nF, µF, uF
  },
  {
    id: "henry",
    dimension: "inductance",
    symbols: ["H"],
    names: ["henry", "henries", "henrys"],
    toBase: 1,
    siPrefixes: true, // µH, mH
  },
  {
    id: "coulomb",
    dimension: "charge",
    // Bare "C" is also °C; the target decides.
    symbols: ["C"],
    sharedSymbols: ["C"],
    names: ["coulomb", "coulombs"],
    toBase: 1,
    siPrefixes: true,
  },
  {
    id: "ampere-hour",
    dimension: "charge",
    // Battery capacity: 1 A for an hour = 3600 C.
    symbols: ["Ah"],
    names: ["ampere hour", "ampere hours", "amp hour", "amp hours", "amp-hour", "amp-hours"],
    toBase: 3600,
    siPrefixes: ["Ah"], // mAh
  },
];

// ─── Common targets ─────────────────────────────────────────────────────────
// What a Query without a target (`5 ft`) converts to: the everyday Units of
// each Dimension, written as people type them (that text is also the label
// shown). The engine keeps only readable answers (0.01 to 100,000), skips
// the Unit typed, and caps the list at 8 (test/no-target.test.mjs).
//
//   metric     Units metric countries reach for.
//   customary  US and UK Units. Ones with a `system` (us gal, imp pt) are
//              offered only to their own Region, or to sources of their
//              own system; untagged ones (ft, lb) to everyone.
//   shared     Units everyone uses (seconds, volts, bytes).
//
// The Region's group comes first: customary for us and uk, metric for
// metric. An ambiguous entry (MB, hp) takes the reading that matches the
// source's system, else the first one. Short and boring on purpose: this
// list is the answer to "what would I want to see?", not "what exists?".

export const COMMON_TARGETS = {
  length: {
    metric: ["nm", "µm", "mm", "cm", "m", "km"],
    customary: ["thou", "in", "ft", "yd", "mi"],
  },
  mass: {
    metric: ["mg", "g", "kg", "t"],
    customary: ["oz", "lb", "st", "tn", "LT"],
  },
  temperature: {
    metric: ["°C", "K"],
    customary: ["°F"],
  },
  area: {
    metric: ["mm²", "cm²", "m²", "ha", "km²"],
    customary: ["in²", "ft²", "yd²", "ac", "mi²"],
  },
  volume: {
    metric: ["mL", "L", "m³"],
    customary: [
      "in³", "ft³",
      "us fl oz", "us cup", "us pint", "us quart", "us gallon",
      "imp fl oz", "imperial pint", "imperial quart", "imp gal",
    ],
  },
  time: {
    shared: ["ms", "s", "min", "h", "d", "wk", "month", "yr"],
  },
  speed: {
    metric: ["m/s", "km/h"],
    customary: ["mph", "ft/s"],
    shared: ["kn"],
  },
  acceleration: {
    metric: ["m/s²"],
    customary: ["ft/s²"],
    shared: ["gₙ"],
  },
  force: {
    metric: ["N", "kN", "kgf"],
    customary: ["lbf", "kip"],
  },
  pressure: {
    metric: ["Pa", "kPa", "MPa", "bar", "mbar"],
    customary: ["psi", "inHg"],
    shared: ["atm", "mmHg"],
  },
  energy: {
    metric: ["J", "kJ", "MJ", "Wh", "kWh"],
    customary: ["BTU", "ft·lbf"],
    shared: ["cal", "kcal", "eV"],
  },
  power: {
    metric: ["W", "kW", "MW", "PS"],
    customary: ["hp", "BTU/h"],
  },
  torque: {
    metric: ["N·m"],
    customary: ["lbf·ft", "lbf·in"],
  },
  density: {
    metric: ["kg/m³", "g/cm³", "kg/L"],
    customary: ["lb/ft³", "lb/in³"],
  },
  angle: {
    shared: ["°", "rad", "mrad", "arcmin", "arcsec", "grad", "turn"],
  },
  frequency: {
    shared: ["Hz", "kHz", "MHz", "GHz", "rpm", "rad/s"],
  },
  data: {
    shared: ["bit", "B", "kB", "MB", "GB", "TB", "KiB", "MiB", "GiB", "TiB", "Mb", "Gb"],
  },
  "data-rate": {
    shared: ["bps", "kbps", "Mbps", "Gbps", "kB/s", "MB/s", "GB/s", "MiB/s"],
  },
  "fuel-economy": {
    metric: ["L/100km", "km/L"],
    customary: ["us mpg", "imperial mpg"],
  },
  voltage: { shared: ["µV", "mV", "V", "kV"] },
  current: { shared: ["µA", "mA", "A"] },
  resistance: { shared: ["mΩ", "Ω", "kΩ", "MΩ"] },
  conductance: { shared: ["µS", "mS", "S"] },
  capacitance: { shared: ["pF", "nF", "µF", "mF", "F"] },
  inductance: { shared: ["nH", "µH", "mH", "H"] },
  charge: { shared: ["mC", "C", "mAh", "Ah"] },
};
