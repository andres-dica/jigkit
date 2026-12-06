// The tracer bullet: the thinnest end-to-end slice of Jigkit.
// Once this passes in Node, we wire the same engine into the overlay.

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";

test("`1 in to mm` gives 25.4 mm as the top Result, and Enter copies 25.4", () => {
  const [top] = answer("1 in to mm");

  assert.ok(top, "expected at least one Result");
  assert.equal(top.converter, "units");
  assert.equal(top.value, 25.4);
  assert.equal(top.unit, "mm");
  assert.equal(top.copy, "25.4");
});
