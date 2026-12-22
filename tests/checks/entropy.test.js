import test from "node:test";
import assert from "node:assert/strict";

import { calculateEntropy, poolSize } from "../../src/checks/entropy.js";

test("pool size counts each character class once", () => {
  assert.equal(poolSize(""), 0);
  assert.equal(poolSize("abc"), 26);
  assert.equal(poolSize("aB"), 52);
  assert.equal(poolSize("aB3"), 62);
  assert.equal(poolSize("aB3!"), 95);
});

test("entropy is length * log2(pool)", () => {
  assert.equal(calculateEntropy(""), 0);
  assert.equal(calculateEntropy("aaaa"), 4 * Math.log2(26));
  assert.equal(calculateEntropy("aB3!aB3!"), 8 * Math.log2(95));
});

import { effectiveEntropy } from "../../src/checks/entropy.js";

test("effective entropy penalises repetition and sequences", () => {
  assert.ok(effectiveEntropy("Aa1!".repeat(60)) < 40);
  assert.ok(effectiveEntropy("aaaaaaaa") < 15);
  assert.ok(effectiveEntropy("abcdefgh") < calculateEntropy("abcdefgh") / 2);
  assert.equal(effectiveEntropy(""), 0);
});

test("effective entropy counts code points", () => {
  // one emoji is one code point (not two UTF-16 units)
  assert.ok(Math.abs(effectiveEntropy("😀") - Math.log2(33)) < 1e-9);
  assert.equal(effectiveEntropy("x7#Lq!9vR2@m") > 70, true);
});
