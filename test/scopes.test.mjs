// Scopes: a name and a colon at the start of a Query (`chem: co`) restrict
// it to one Converter. Each Converter declares its own names; case and
// spaces don't matter; an unknown Scope gives no Results rather than
// quietly running the Query everywhere.

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer, readScope, createEngine } from "../src/engine/answer.mjs";
import * as units from "../src/converters/units/index.mjs";

// A stand-in Converter, so Scopes can be tested before Chemistry exists.
const echo = {
  id: "echo",
  scopes: ["echo", "e"],
  answer: (query) => [{ converter: "echo", value: query }],
};
const engine = createEngine([units, echo]);

test("u: and units: restrict a Query to the Units Converter", () => {
  assert.equal(answer("u: 1 in to mm")[0].value, 25.4);
  assert.equal(answer("units:1 in to mm")[0].value, 25.4);
  assert.equal(answer("UNITS : 5 ft").length > 0, true);
});

test("without a Scope every Converter is asked", () => {
  assert.deepEqual(new Set(engine.answer("1 in to mm").map((r) => r.converter)), new Set(["units", "echo"]));
});

test("with a Scope only that Converter is asked, without the Scope", () => {
  assert.deepEqual(engine.answer("e: hello"), [{ converter: "echo", value: "hello" }]);
  assert.deepEqual(engine.answer("u: 1 in to mm").map((r) => r.converter), ["units"]);
});

test("an unknown Scope gives no Results", () => {
  assert.deepEqual(answer("foo: 1 in to mm"), []);
});

test("a Scope on its own gives no Results (for now)", () => {
  assert.deepEqual(answer("u:"), []);
  assert.deepEqual(engine.answer("e:  "), []);
});

test("readScope tells the overlay what was typed", () => {
  assert.deepEqual(readScope("chem: co"), { name: "chem", rest: "co", converter: null });
  assert.deepEqual(readScope("U: 5 ft"), { name: "u", rest: "5 ft", converter: "units" });
  assert.equal(readScope("5 ft"), null);
});

test("only letters make a Scope: 16:9 and 12:30 are not", () => {
  assert.equal(readScope("16:9"), null);
  assert.equal(readScope("12:30 h to min"), null);
});

test("two Converters can't claim the same Scope name", () => {
  const clash = { id: "clash", scopes: ["u"], answer: () => [] };
  assert.throws(() => createEngine([units, clash]), /Scope "u" is claimed by both units and clash/);
});
