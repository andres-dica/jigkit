// Working: the calculation behind a Units Result, on one line, in the
// user's own Units ("1 in × 25.4 mm/in = 25.4 mm"). See test/working.test.mjs.

import { formatNumber } from "../../engine/format.mjs";

const clean = (x) => Number(x.toPrecision(15));
const MINUS = "−"; // a real minus sign, as on paper

/** A number in the Notation, "…" instead of "≈" when it had to be cut. */
function number(x, notation) {
  const { shown, approximate } = formatNumber(clean(x), notation);
  return approximate ? shown.replace("≈ ", "") + "…" : shown;
}

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

/**
 * The shortest exact way to apply a factor:
 *   25.4      → ["×", "25.4"]
 *   5/9       → ["×", "5/9"]     (no decimal is exact; a fraction is)
 *   1/3       → ["÷", "3"]       (dividing by 3 beats multiplying by 1/3)
 *   0.832674… → ["×", "0.832674…"]
 */
function factor(k, notation) {
  const direct = formatNumber(clean(k), notation);
  if (!direct.approximate) return ["×", direct.shown];
  for (let q = 2; q <= 100; q++) {
    const p = Math.round(k * q);
    if (p > 1 && gcd(p, q) === 1 && Math.abs(p / q - k) <= 1e-12 * k) return ["×", `${p}/${q}`];
  }
  const reciprocal = formatNumber(clean(1 / k), notation);
  if (!reciprocal.approximate) return ["÷", reciprocal.shown];
  return ["×", number(k, notation)];
}

/**
 * @param {object} c
 *   from, to       readings from readUnit (factor, offset, inverse)
 *   amountText     the number as typed ("212")
 *   sourceText     the whole source as typed, when it's one piece (5'6")
 *   fromLabel, toLabel   the Units as typed or listed ("°F", "°C")
 *   level          true for a Temperature level
 *   shown          the Result as shown ("≈ 39.3701")
 *   notation
 */
export function working({ from, to, amountText, sourceText, fromLabel, toLabel, level, shown, notation }) {
  const source = sourceText || `${amountText} ${fromLabel}`;
  const answer = shown.startsWith("≈ ") ? `≈ ${shown.slice(2)} ${toLabel}` : `= ${shown} ${toLabel}`;

  if (level) return `${temperatureLevel(from, to, source, notation)} ${answer}`;

  // The same Unit, only rewritten (3/8 in = 0.375 in): no "× 1 in/in".
  if (from.unit === to.unit && from.factor === to.factor) return `${source} ${answer}`;

  // Inverse Units: mpg = 235.215… ÷ L/100 km, and back.
  if (from.inverse !== to.inverse) {
    const k = from.inverse ? from.factor / to.factor : to.factor / from.factor;
    return `${number(k, notation)} ÷ ${source} ${answer}`;
  }

  // Both inverse (mpg → km/L) multiply like any other pair, by the ratio
  // the other way round.
  const k = from.inverse ? to.factor / from.factor : from.factor / to.factor;
  const [op, text] = factor(k, notation);
  // Temperature differences need no "°C/°F"; it reads oddly on a 5/9.
  if (from.unit.dimension === "temperature") return `${source} ${op} ${text} ${answer}`;
  // "(rad/s)/rpm", not "rad/s/rpm", which could be read two ways.
  const part = (label) => (label.includes("/") ? `(${label})` : label);
  const ratio = op === "×" ? `${part(toLabel)}/${part(fromLabel)}` : `${part(fromLabel)}/${part(toLabel)}`;
  return `${source} ${op} ${text} ${ratio} ${answer}`;
}

/**
 * A level goes through the offsets: out = (x + a) × k − b. Rewritten the
 * way textbooks do, whichever has a round shift:
 *   (x + s) × k     with s = a − b/k      (212 °F − 32) × 5/9
 *   x × k + s·k                          100 °C × 1.8 + 32
 * and without "× 1" for Units of the same size (K ↔ °C).
 */
function temperatureLevel(from, to, source, notation) {
  const k = clean(from.factor / to.factor);
  const before = Number((from.offset - to.offset / k).toPrecision(12));
  const after = Number((before * k).toPrecision(12));
  const signed = (s) => (s < 0 ? `${MINUS} ${number(-s, notation)}` : `+ ${number(s, notation)}`);

  if (before === 0) {
    const [op, text] = factor(k, notation);
    return `${source} ${op} ${text}`;
  }
  if (k === 1) return `${source} ${signed(before)}`;
  const [op, text] = factor(k, notation);
  const beforeIsRound = !formatNumber(before).approximate;
  const afterIsRound = !formatNumber(after).approximate;
  if (beforeIsRound || !afterIsRound) return `(${source} ${signed(before)}) ${op} ${text}`;
  return `${source} ${op} ${text} ${signed(after)}`;
}
