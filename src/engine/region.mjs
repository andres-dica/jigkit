// The Region: which way of measuring the user wants first when a Query is
// ambiguous (us, uk or metric). The user switches it in the overlay; this
// only picks where it starts, from the system locale (LANG, or Qt's
// locale name in QML).
//
// Countries still on US customary units: the US and Liberia. The UK gets
// its own Region (imperial pints, long tons, UK mpg). Everyone else, and a
// missing or "C" locale, gets metric.

const US = new Set(["US", "LR"]);

/** "en_US.UTF-8" → "us", "en-GB" → "uk", "de_DE" → "metric". */
export function regionFromLocale(locale) {
  const country = /^[a-z]{2,3}[_-]([A-Z]{2})\b/.exec(locale ?? "")?.[1];
  if (US.has(country)) return "us";
  if (country === "GB") return "uk";
  return "metric";
}
