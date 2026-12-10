// The amount at the start of a Query: a decimal ("2.5", "1e-3") or a
// fraction ("3/8", "1 3/8", "1-3/8", "⅜", "1⅜"). Shared by Converters so
// every one reads numbers the same way. Runs in Qt 6.12's JavaScript too.

// The single-character fractions Unicode has, and their values.
const VULGAR = {
  "½": 1 / 2, "⅓": 1 / 3, "⅔": 2 / 3, "¼": 1 / 4, "¾": 3 / 4,
  "⅕": 1 / 5, "⅖": 2 / 5, "⅗": 3 / 5, "⅘": 4 / 5, "⅙": 1 / 6, "⅚": 5 / 6,
  "⅐": 1 / 7, "⅛": 1 / 8, "⅜": 3 / 8, "⅝": 5 / 8, "⅞": 7 / 8, "⅑": 1 / 9, "⅒": 1 / 10,
};
const VULGAR_CLASS = `[${Object.keys(VULGAR).join("")}]`;

// Tried in this order, longest first, so "1 3/8" isn't read as 1 then a
// unit "3/8". A fraction needs digits on both sides of the slash, so "1/s"
// (the hertz) is never one. The whole part of "1-3/8" takes a hyphen with
// no spaces, as lumber and hardware write it.
const MIXED = String.raw`\d+(?:\s+|-)\d+\/\d+`;
const SIMPLE = String.raw`\d+\/\d+`;
const WITH_VULGAR = String.raw`\d*\s?${VULGAR_CLASS}`;
const DECIMAL = String.raw`(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?`;

/** A regex source for an amount, to build Query patterns from. */
export const AMOUNT = String.raw`[-+]?(?:${MIXED}|${SIMPLE}|${WITH_VULGAR}|${DECIMAL})`;

/**
 * The value of an amount AMOUNT matched: "1 3/8" → 1.375, "⅜" → 0.375.
 * NaN for a zero denominator, so the Query gets no Result.
 */
export function parseAmount(text) {
  const trimmed = text.trim();
  const sign = trimmed.startsWith("-") ? -1 : 1;
  const body = trimmed.replace(/^[-+]/, "");

  const vulgar = new RegExp(String.raw`^(\d*)\s?(${VULGAR_CLASS})$`).exec(body);
  if (vulgar) return sign * (Number(vulgar[1] || 0) + VULGAR[vulgar[2]]);

  const fraction = /^(?:(\d+)(?:\s+|-))?(\d+)\/(\d+)$/.exec(body);
  if (fraction) {
    const [, whole, top, bottom] = fraction;
    if (Number(bottom) === 0) return NaN;
    return sign * (Number(whole || 0) + Number(top) / Number(bottom));
  }

  return sign * Number(body);
}
