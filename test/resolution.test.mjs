// The Resolution Converter: Resolution names, Pixel density, Print density,
// and Scale factor → Logical resolution (GLOSSARY.md, Resolution).

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";

const resolution = (query, options) => answer(query, options).filter((r) => r.converter === "resolution");
const byUnit = (query, unit, options) => resolution(query, options).find((r) => r.unit === unit);

// ─── A Resolution on its own ────────────────────────────────────────────────

test("WxH: its name, aspect ratio and megapixels", () => {
  const results = resolution("2560x1440");
  assert.deepEqual(
    results.map((r) => [r.reading, r.shown, r.unit]),
    [["name", "QHD", ""], ["aspect ratio", "16:9", ""], ["", "3.6864", "MP"]],
  );
});

test("WxH is written with x, ×, X or *, spaced or not", () => {
  for (const query of ["2560x1440", "2560 x 1440", "2560×1440", "2560X1440", "2560*1440"]) {
    assert.equal(resolution(query).find((r) => r.reading === "aspect ratio")?.shown, "16:9", query);
  }
});

test("aspect ratios as people write them", () => {
  const ratio = (query) => resolution(query).find((r) => r.reading === "aspect ratio").shown;
  assert.equal(ratio("1920x1200"), "16:10"); // reduces to 8:5, but nobody says that
  assert.equal(ratio("1024x768"), "4:3");
  assert.equal(ratio("1280x1024"), "5:4");
  assert.equal(ratio("3440x1440"), "2.39:1"); // 43:18 reduced: written as x:1
  assert.equal(ratio("1366x768"), "1.78:1");
});

test("an unnamed Resolution has no name Result", () => {
  assert.ok(resolution("1234x567").every((r) => r.reading !== "name"));
});

test("a name: its Resolution, every reading (ADR 0002)", () => {
  assert.deepEqual(
    resolution("4K").map((r) => [r.reading, r.shown, r.copy]),
    [["UHD", "3840 × 2160", "3840x2160"], ["DCI", "4096 × 2160", "4096x2160"]],
  );
  assert.deepEqual(resolution("1080p").map((r) => r.copy), ["1920x1080"]);
  assert.deepEqual(resolution("full hd").map((r) => r.copy), ["1920x1080"]);
  assert.deepEqual(resolution("QHD").map((r) => r.copy), ["2560x1440"]);
});

test("the Working of a name gives its aspect ratio and megapixels", () => {
  assert.equal(resolution("FHD")[0].working, "FHD = 1920 × 1080 · 16:9 · 2.0736 MP");
});

test("4K is also 4 kelvin: the Units Converter answers first", () => {
  const results = answer("4K");
  assert.equal(results[0].converter, "units");
  assert.ok(results.some((r) => r.converter === "resolution"));
  assert.deepEqual(resolution("300 K"), []);
});

// ─── Pixel density ──────────────────────────────────────────────────────────

test('2560x1440 27": ppi, pixel pitch and screen size', () => {
  const query = '2560x1440 27"';
  assert.equal(byUnit(query, "ppi").shown, "≈ 108.786");
  assert.equal(byUnit(query, "mm").shown, "≈ 0.233487"); // 25.4 mm ÷ ppi
  assert.equal(byUnit(query, "in").shown, "≈ 23.5325 × 13.2371");
});

test("the diagonal is written many ways", () => {
  for (const query of ['2560x1440 27"', "2560x1440 27 in", "2560x1440 27in", "2560x1440 27-inch", "2560x1440 at 27 inch", "2560x1440 on 27\"", "2560x1440 68.58 cm", "2560x1440 685.8 mm"]) {
    assert.equal(byUnit(query, "ppi")?.shown, "≈ 108.786", query);
  }
});

test("screen size comes in inches and cm, cm first in the metric Region", () => {
  const units = (region) => resolution('2560x1440 27"', { region }).map((r) => r.unit);
  assert.deepEqual(units("us"), ["ppi", "mm", "in", "cm"]);
  assert.deepEqual(units("metric"), ["ppi", "mm", "cm", "in"]);
});

test("a name with a diagonal: each reading, labelled", () => {
  const ppi = resolution('4K 32"').filter((r) => r.unit === "ppi");
  assert.deepEqual(ppi.map((r) => [r.reading, r.shown]), [["UHD", "≈ 137.682"], ["DCI", "≈ 144.707"]]);
});

test("the Working of a Pixel density", () => {
  assert.equal(byUnit('1920x1080 24"', "ppi").working, '√(1920² + 1080²) px ÷ 24" ≈ 91.7878 ppi');
});

// ─── Print density ──────────────────────────────────────────────────────────

test("6000x4000 at 300 dpi: the print size", () => {
  assert.equal(byUnit("6000x4000 at 300 dpi", "in").shown, "≈ 20 × 13.3333");
  assert.equal(byUnit("6000x4000 at 300 dpi", "in").copy, "20x13.3333");
  assert.equal(byUnit("6000x4000 at 300 dpi", "cm").shown, "≈ 50.8 × 33.8667");
  assert.equal(byUnit("6000x4000 @300dpi", "in").shown, "≈ 20 × 13.3333");
  assert.equal(byUnit("6000x4000 at 300 ppi", "in").shown, "≈ 20 × 13.3333"); // photographers say ppi too
});

test("an exact print size isn't marked ≈", () => {
  assert.equal(byUnit("3000x2400 at 300 dpi", "in").shown, "10 × 8");
});

test("8x10 in at 300 dpi: the pixels it needs", () => {
  const [r] = resolution("8x10 in at 300 dpi");
  assert.equal(r.shown, "2400 × 3000");
  assert.equal(r.unit, "px");
  assert.equal(r.working, "8 in × 300 dpi = 2400 px, 10 in × 300 dpi = 3000 px");
  assert.equal(resolution("10x15 cm at 300 dpi")[0].shown, "≈ 1181 × 1772"); // rounded to whole pixels
  assert.equal(resolution('8x10" at 300 dpi')[0].shown, "2400 × 3000");
});

// ─── Scale factor → Logical resolution ──────────────────────────────────────

test("2560x1440 at 1.25x: the Logical resolution", () => {
  const [r] = resolution("2560x1440 at 1.25x");
  assert.equal(r.shown, "2048 × 1152");
  assert.equal(r.copy, "2048x1152");
  assert.equal(r.working, "2560 × 1440 ÷ 1.25 = 2048 × 1152");
  assert.equal(resolution("2560x1440 @ 125%")[0].shown, "2048 × 1152");
  assert.equal(resolution("3840x2160 at 2×")[0].shown, "1920 × 1080");
  assert.equal(resolution("2560x1600 at 1.5x")[0].shown, "≈ 1707 × 1067"); // whole pixels
  assert.deepEqual(resolution("4K at 1.5x").map((r) => r.shown), ["2560 × 1440", "≈ 2731 × 1440"]);
});

// ─── Not Resolutions ────────────────────────────────────────────────────────

test("other Queries are left to other Converters", () => {
  assert.deepEqual(resolution("1 in to mm"), []);
  assert.deepEqual(resolution("45 HRC"), []);
  assert.deepEqual(resolution("16:9"), []);
  assert.deepEqual(resolution("2560x0"), []);
});

test("the resolution Scope", () => {
  assert.equal(answer("res: 2560x1440 at 1.25x")[0].shown, "2048 × 1152");
  assert.equal(answer("resolution: 4K")[0].reading, "UHD");
});
