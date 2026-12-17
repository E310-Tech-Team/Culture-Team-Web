/** Letting go of an award card: thrown far or fast enough it goes, otherwise it falls back. */
import assert from "node:assert/strict";
import { it } from "node:test";
import { flickResult } from "../../src/lib/flick.ts";

it("reads a long drag or a quick flick to the right as nominate, and to the left as skip", () => {
  assert.equal(flickResult(140, 0), "nominate");
  assert.equal(flickResult(-140, 0), "skip");
  assert.equal(flickResult(40, 0.8), "nominate");
  assert.equal(flickResult(-40, -0.8), "skip");
});

it("puts the card back after a tap, a short drag, or a flick against the way it moved", () => {
  for (const [distance, speed] of [[0, 0], [10, 2], [60, 0.1], [60, -0.8], [-60, 0.8]]) {
    assert.equal(flickResult(distance, speed), null, `${distance} px at ${speed}`);
  }
});
