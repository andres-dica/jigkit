// How a Result's number is written. Shared by every Converter, so the
// overlay shows numbers the same way whoever produced them.
//
// Decisions (see test/format.test.mjs for examples):
//   • Up to EXACT_DIGITS significant figures is treated as exact and shown
//     in full (453.59237). More is rounded to SHOWN_DIGITS and marked "≈".
//     Integers are always exact (2⁴⁰ bytes has 13 figures, all of them true).
//   • Notation: "decimal", "scientific", "engineering" (exponent a multiple
//     of 3, lining up with SI prefixes), or "auto": decimal, but scientific
//     below 10⁻⁶ or from 10¹⁵ so nobody has to count zeros.
//   • copy is what's shown minus "≈", with "e" for the exponent, because
//     spreadsheets, Python and CAD fields read 3.9e-8, not 3.9 × 10⁻⁸.

const EXACT_DIGITS = 10;
const SHOWN_DIGITS = 6;
const AUTO_SMALLEST = 1e-6;
const AUTO_LARGEST = 1e15;

const SUPERSCRIPT = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const superscript = (n) => [...String(n)].map((c) => SUPERSCRIPT[c]).join("");

/**
 * A positive number as its significant digits and the power of ten of the
 * first one: 0.0393 → { digits: "393", exponent: -2 }. JavaScript's
 * toExponential does the rounding; trailing zeros are dropped after it.
 */
function decompose(abs, figures) {
  const text = figures ? abs.toExponential(figures - 1) : abs.toExponential();
  const [mantissa, exponent] = text.split("e");
  const digits = mantissa.replace(".", "").replace(/0+$/, "") || "0";
  return { digits, exponent: Number(exponent) };
}

/** Digits with the decimal point after position `exponent` + 1. */
function plain(digits, exponent) {
  if (exponent < 0) return "0." + "0".repeat(-exponent - 1) + digits;
  if (digits.length <= exponent + 1) return digits + "0".repeat(exponent + 1 - digits.length);
  return digits.slice(0, exponent + 1) + "." + digits.slice(exponent + 1);
}

/**
 * @param {number} value
 * @param {"auto"|"decimal"|"scientific"|"engineering"} notation
 * @returns {{shown: string, copy: string, approximate: boolean}}
 */
export function formatNumber(value, notation = "auto") {
  if (!Number.isFinite(value)) {
    // 0 mpg → ∞ L/100 km. Honest, and nothing sensible to round.
    const text = Number.isNaN(value) ? "NaN" : value > 0 ? "∞" : "-∞";
    return { shown: text, copy: text, approximate: false };
  }

  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  const integer = Number.isSafeInteger(abs);
  const approximate = !integer && decompose(abs).digits.length > EXACT_DIGITS;
  const { digits, exponent } = decompose(abs, approximate ? SHOWN_DIGITS : 0);

  let style = notation;
  if (style === "auto") {
    style = abs === 0 || (abs >= AUTO_SMALLEST && abs < AUTO_LARGEST) ? "decimal" : "scientific";
  }

  let number;
  let power = null;
  if (style === "decimal") {
    number = plain(digits, exponent);
  } else if (style === "scientific") {
    number = plain(digits, 0);
    power = exponent;
  } else if (style === "engineering") {
    power = Math.floor(exponent / 3) * 3;
    number = plain(digits, exponent - power);
  } else {
    throw new Error(`unknown Notation "${notation}"`);
  }

  const shownNumber = sign + number + (power === null ? "" : ` × 10${superscript(power)}`);
  const copy = sign + number + (power === null ? "" : `e${power}`);
  return { shown: (approximate ? "≈ " : "") + shownNumber, copy, approximate };
}

/**
 * The fraction bracket of a length in inches, to the nearest 1/64":
 *   0.375    → { exact: "3/8" }              (on a 1/64, reduced)
 *   1.40625  → { exact: "1 13/32" }          (whole inches first)
 *   0.3937…  → { below: "25/64", above: "13/32" }
 *   2, 0     → null                          (whole inches need none)
 * Negative lengths get none either: a bracket is for finding the drill or
 * the tape mark, and neither is negative.
 */
export function fractionBracket(inches) {
  if (!Number.isFinite(inches) || inches < 0) return null;

  // Work in 64ths, where every fraction is a whole number. A converted value
  // carries float noise (0.375 may arrive as 0.37500000000000006), so "on a
  // 64th" means within a billionth of one: far below any real measurement.
  const sixtyFourths = inches * 64;
  const nearest = Math.round(sixtyFourths);
  if (Math.abs(sixtyFourths - nearest) < 1e-9) {
    return nearest % 64 === 0 ? null : { exact: writeSixtyFourths(nearest) };
  }
  return {
    below: writeSixtyFourths(Math.floor(sixtyFourths)),
    above: writeSixtyFourths(Math.ceil(sixtyFourths)),
  };
}

/** 90 → "1 13/32", 24 → "3/8", 128 → "2", 0 → "0". */
function writeSixtyFourths(count) {
  const whole = Math.floor(count / 64);
  let top = count % 64;
  let bottom = 64;
  // 64 is a power of 2, so halving while the top is even fully reduces it.
  while (top > 0 && top % 2 === 0) {
    top /= 2;
    bottom /= 2;
  }
  if (top === 0) return String(whole);
  return whole > 0 ? `${whole} ${top}/${bottom}` : `${top}/${bottom}`;
}

/**
 * A length in inches as feet and inches, the inches to the nearest 1/64":
 *   66      → 5' 6"
 *   66.375  → 5' 6 3/8"
 *   66.929… → ≈ 5' 6 59/64"   (rounded, so "≈")
 *   71.999  → ≈ 6' 0"         (rounding can carry into the feet)
 */
export function formatFeetInches(inches) {
  const sign = inches < 0 ? "-" : "";
  const sixtyFourths = Math.round(Math.abs(inches) * 64);
  const approximate = Math.abs(Math.abs(inches) * 64 - sixtyFourths) > 1e-9;
  const feet = Math.floor(sixtyFourths / (12 * 64));
  const rest = sixtyFourths - feet * 12 * 64;
  const text = `${sign}${feet}' ${writeSixtyFourths(rest)}"`;
  return { shown: (approximate ? "≈ " : "") + text, copy: text, approximate };
}
