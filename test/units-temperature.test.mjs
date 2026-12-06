// Temperature: the first Dimension with an offset, and the first where one
// Query means two things — a Temperature level or a Temperature difference.

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";

const level = (query) => answer(query).find((r) => r.temperature === "level")?.value;
const difference = (query) => answer(query).find((r) => r.temperature === "difference")?.value;

const levels = [
  ["0 °C to °F", 32],
  ["100 °C to °F", 212],
  ["98.6 °F to °C", 37],
  ["-40 °C to °F", -40],
  ["0 K to °C", -273.15],
  ["0 °C to K", 273.15],
  ["32 °F to K", 273.15],
  ["0 °F to °R", 459.67],
  ["491.67 °R to °C", 0],
  ["20 celsius to fahrenheit", 68],
  ["300 mK to K", 0.3],
];

for (const [query, expected] of levels) {
  test(`level: ${query} = ${expected}`, () => {
    assert.equal(level(query), expected);
  });
}

test("10 °C to °F shows the level first, then the difference", () => {
  const results = answer("10 °C to °F");
  assert.deepEqual(
    results.map((r) => [r.temperature, r.value]),
    [["level", 50], ["difference", 18]],
  );
});

test("a difference ignores offsets: Δ10 K is Δ10 °C and Δ18 °F", () => {
  assert.equal(difference("10 K to °C"), 10);
  assert.equal(difference("10 K to °F"), 18);
  assert.equal(difference("9 °R to °C"), 5);
});

test("Δ or delta narrows the Query to the difference only", () => {
  for (const query of ["Δ10 °C to °F", "delta 10 °C to °F", "delta10 °C to °F"]) {
    const results = answer(query);
    assert.deepEqual(results.map((r) => [r.temperature, r.value]), [["difference", 18]], query);
  }
});

test("between two offset-free Units level and difference agree, so only one Result", () => {
  const results = answer("10 K to °R");
  assert.equal(results.length, 1);
  assert.equal(results[0].value, 18);
});

test("Results outside temperature say nothing about level or difference", () => {
  assert.equal(answer("1 m to ft")[0].temperature, undefined);
});
