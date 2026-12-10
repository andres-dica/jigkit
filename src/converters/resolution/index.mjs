// The Resolution Converter: answers Queries about a Resolution.
//
//   2560x1440, 4K          its name, aspect ratio and megapixels
//   2560x1440 27"          Pixel density, pixel pitch, screen size
//   6000x4000 at 300 dpi   Print density → print size
//   8x10 in at 300 dpi     print size → pixels
//   2560x1440 at 1.25x     Scale factor → Logical resolution
//
// A Resolution is typed as WxH or as a Resolution name (names.mjs); a name
// with several readings answers for each (ADR 0002).
//
// Runs in Qt 6.12's JavaScript too: no object spread, no flatMap, and the
// names come from a function, built once per Query.

import { resolutionNames } from "./names.mjs";
import { formatNumber } from "../../engine/format.mjs";

export const id = "resolution";
export const scopes = ["resolution", "res"];

const NUM = String.raw`(\d+(?:\.\d+)?|\.\d+)`;
const BY = String.raw`\s*[x×X*]\s*`;
const AT = String.raw`(?:\s+at\s*|\s*@\s*)`;
const WXH = new RegExp(String.raw`^(\d+)${BY}(\d+)$`);
const PRINT_PIXELS = new RegExp(String.raw`^\s*${NUM}${BY}${NUM}\s*(in|inch|inches|"|″|cm|mm)${AT}${NUM}\s*(?:dpi|ppi)\s*$`, "i");
const PRINT = new RegExp(String.raw`^\s*(.+?)${AT}${NUM}\s*(?:dpi|ppi)\s*$`, "i");
const SCALE = new RegExp(String.raw`^\s*(.+?)${AT}${NUM}\s*(x|×|%)\s*$`, "i");
const DENSITY = new RegExp(String.raw`^\s*(.+?)(?:\s+(?:at|on)\s+|\s*@\s*|\s+)${NUM}\s*-?\s*("|″|''|in|inch|inches|cm|mm)\s*$`, "i");

const MM_PER_INCH = 25.4;
const CM_PER_INCH = 2.54;

/** Length units a diagonal or print size may be typed in, per inch. */
function perInch(unit) {
  const u = unit.toLowerCase();
  if (u === "cm") return CM_PER_INCH;
  if (u === "mm") return MM_PER_INCH;
  return 1;
}
const unitLabel = (unit) => (perInch(unit) === 1 ? "in" : unit.toLowerCase());

const normal = (text) => text.toLowerCase().replace(/\s+/g, " ").trim();

/**
 * Every reading of a typed Resolution: [{ width, height, label }], label
 * "" for WxH. [] if the text isn't a Resolution.
 */
export function readResolution(text, names = resolutionNames()) {
  const wxh = WXH.exec(text.trim());
  if (wxh) {
    const width = Number(wxh[1]);
    const height = Number(wxh[2]);
    return width > 0 && height > 0 ? [{ width, height, label: "" }] : [];
  }
  const key = normal(text);
  return names
    .filter((entry) => entry.names.some((n) => normal(n) === key))
    .map((entry) => ({ width: entry.width, height: entry.height, label: entry.label }));
}

/** 16:9, 16:10 (not 8:5), and x:1 when the terms get large (2.39:1). */
export function aspectRatio(width, height) {
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const g = gcd(width, height);
  const [a, b] = [width / g, height / g];
  if (a === 8 && b === 5) return "16:10";
  if (a <= 21 && b <= 21) return `${a}:${b}`;
  return `${(width / height).toFixed(2)}:1`;
}

const strip = (shown) => shown.replace(/^≈ /, "");

/** Two numbers, as a × b: one ≈ for the pair. */
function pair(a, b, notation) {
  const fa = formatNumber(a, notation);
  const fb = formatNumber(b, notation);
  const approximate = fa.approximate || fb.approximate;
  return {
    shown: (approximate ? "≈ " : "") + `${strip(fa.shown)} × ${strip(fb.shown)}`,
    copy: `${fa.copy}x${fb.copy}`,
    approximate,
  };
}

/** Whole pixels: ≈ when rounding changed them. */
function pixels(width, height) {
  const w = Math.round(width);
  const h = Math.round(height);
  const approximate = Math.abs(w - width) > 1e-9 || Math.abs(h - height) > 1e-9;
  return { w, h, shown: (approximate ? "≈ " : "") + `${w} × ${h}`, copy: `${w}x${h}`, approximate };
}

function result({ value, shown, copy, approximate, unit = "", working, reading = "" }) {
  return {
    converter: id,
    value,
    unit,
    shown,
    approximate,
    copy, // Enter
    copyWithUnit: unit ? `${copy} ${unit}` : copy, // Shift+Enter
    copyFull: Array.isArray(value) ? copy : String(value), // Ctrl+Shift+Enter
    working,
    // Which reading of a name this is ("UHD", "DCI"), or which fact a
    // unitless Result is ("aspect ratio"): the overlay labels with it.
    reading,
  };
}

const sign = (approximate) => (approximate ? "≈" : "=");

// ─── A Resolution on its own ────────────────────────────────────────────────

function describe(text, readings, names, notation) {
  const typedWxH = readings.length === 1 && readings[0].label === "";
  if (typedWxH) {
    const { width, height } = readings[0];
    const results = [];
    for (const entry of names.filter((e) => e.width === width && e.height === height)) {
      results.push(result({ value: entry.label, shown: entry.label, copy: entry.label, approximate: false, working: `${width} × ${height} is ${entry.label}`, reading: "name" }));
    }
    const ratio = aspectRatio(width, height);
    results.push(result({ value: ratio, shown: ratio, copy: ratio, approximate: false, working: `${width} : ${height} = ${ratio}`, reading: "aspect ratio" }));
    const mp = formatNumber((width * height) / 1e6, notation);
    results.push(result({ value: (width * height) / 1e6, shown: mp.shown, copy: mp.copy, approximate: mp.approximate, unit: "MP", working: `${width} × ${height} = ${width * height} px ${sign(mp.approximate)} ${mp.copy} MP` }));
    return results;
  }
  const several = readings.length > 1;
  return readings.map(({ width, height, label }) => {
    const mp = formatNumber((width * height) / 1e6, notation);
    return result({
      value: [width, height],
      shown: `${width} × ${height}`,
      copy: `${width}x${height}`,
      approximate: false,
      unit: "px",
      working: `${text.trim()} = ${width} × ${height}${several ? ` (${label})` : ""} · ${aspectRatio(width, height)} · ${mp.copy} MP`,
      reading: label,
    });
  });
}

// ─── Pixel density ──────────────────────────────────────────────────────────

function density(readings, diagonal, unit, { notation, region }) {
  const inches = diagonal / perInch(unit);
  const diag = `${formatNumber(inches, notation).copy}"`;
  const results = [];
  for (const { width, height, label } of readings) {
    const across = Math.hypot(width, height);
    const ppi = across / inches;
    const fp = formatNumber(ppi, notation);
    results.push(result({ value: ppi, shown: fp.shown, copy: fp.copy, approximate: fp.approximate, unit: "ppi", reading: label, working: `√(${width}² + ${height}²) px ÷ ${diag} ${sign(fp.approximate)} ${fp.copy} ppi` }));

    const pitch = MM_PER_INCH / ppi;
    const fpitch = formatNumber(pitch, notation);
    results.push(result({ value: pitch, shown: fpitch.shown, copy: fpitch.copy, approximate: fpitch.approximate, unit: "mm", reading: label, working: `25.4 mm ÷ ${fp.copy} ppi ${sign(fpitch.approximate)} ${fpitch.copy} mm pixel pitch` }));

    const sizes = [["in", 1], ["cm", CM_PER_INCH]];
    if (region === "metric") sizes.reverse();
    for (const [sizeUnit, factor] of sizes) {
      const w = ((inches * width) / across) * factor;
      const h = ((inches * height) / across) * factor;
      const p = pair(w, h, notation);
      results.push(result({ value: [w, h], shown: p.shown, copy: p.copy, approximate: p.approximate, unit: sizeUnit, reading: label, working: `${diag} diagonal at ${aspectRatio(width, height)} ${sign(p.approximate)} ${strip(p.shown)} ${sizeUnit} screen` }));
    }
  }
  return results;
}

// ─── Print density ──────────────────────────────────────────────────────────

function printSize(readings, dpi, { notation, region }) {
  const results = [];
  const sizes = [["in", 1], ["cm", CM_PER_INCH]];
  if (region === "metric") sizes.reverse();
  for (const { width, height, label } of readings) {
    for (const [unit, factor] of sizes) {
      const w = (width / dpi) * factor;
      const h = (height / dpi) * factor;
      const p = pair(w, h, notation);
      const fw = formatNumber(w, notation);
      const fh = formatNumber(h, notation);
      const via = factor === 1 ? "" : " × 2.54 cm/in";
      results.push(result({
        value: [w, h], shown: p.shown, copy: p.copy, approximate: p.approximate, unit, reading: label,
        working: `${width} px ÷ ${dpi} dpi${via} ${sign(fw.approximate)} ${fw.copy} ${unit}, ${height} px ÷ ${dpi} dpi${via} ${sign(fh.approximate)} ${fh.copy} ${unit}`,
      }));
    }
  }
  return results;
}

function printPixels(width, height, unit, dpi) {
  const per = perInch(unit);
  const p = pixels((width / per) * dpi, (height / per) * dpi);
  const label = unitLabel(unit);
  const step = (length, px, raw) => {
    const via = per === 1 ? `${length} in × ${dpi} dpi` : `${length} ${label} ÷ ${per} ${label}/in × ${dpi} dpi`;
    return `${via} ${sign(Math.abs(px - raw) > 1e-9)} ${px} px`;
  };
  return [result({
    value: [p.w, p.h], shown: p.shown, copy: p.copy, approximate: p.approximate, unit: "px",
    working: `${step(width, p.w, (width / per) * dpi)}, ${step(height, p.h, (height / per) * dpi)}`,
  })];
}

// ─── Scale factor → Logical resolution ──────────────────────────────────────

function logical(readings, factor, factorText) {
  return readings.map(({ width, height, label }) => {
    const p = pixels(width / factor, height / factor);
    return result({
      value: [p.w, p.h], shown: p.shown, copy: p.copy, approximate: p.approximate, unit: "px", reading: label,
      working: `${width} × ${height} ÷ ${factorText} ${sign(p.approximate)} ${p.w} × ${p.h}`,
    });
  });
}

/**
 * @param {{notation?: string, region?: string}} options  as the overlay sets them
 * @returns {Array<object>} Results, or [] if this Query isn't about a Resolution.
 */
export function answer(query, { notation = "auto", region } = {}) {
  const options = { notation, region };
  const names = resolutionNames();

  const printPx = PRINT_PIXELS.exec(query);
  if (printPx) {
    const [, w, h, unit, dpi] = printPx;
    if (Number(w) > 0 && Number(h) > 0 && Number(dpi) > 0) return printPixels(Number(w), Number(h), unit, Number(dpi));
  }

  const print = PRINT.exec(query);
  if (print) {
    const readings = readResolution(print[1], names);
    const dpi = Number(print[2]);
    return readings.length > 0 && dpi > 0 ? printSize(readings, dpi, options) : [];
  }

  const scale = SCALE.exec(query);
  if (scale) {
    const readings = readResolution(scale[1], names);
    const factor = scale[3] === "%" ? Number(scale[2]) / 100 : Number(scale[2]);
    const factorText = formatNumber(factor).copy;
    return readings.length > 0 && factor > 0 ? logical(readings, factor, factorText) : [];
  }

  const diag = DENSITY.exec(query);
  if (diag) {
    const readings = readResolution(diag[1], names);
    const size = Number(diag[2]);
    if (readings.length > 0 && size > 0) return density(readings, size, diag[3], options);
  }

  const readings = readResolution(query, names);
  return readings.length > 0 ? describe(query, readings, names, notation) : [];
}
