
import test from "node:test";
import assert from "node:assert/strict";

import { toPaise, fromPaise, formatINR } from "../../src/lib/money/paise";

test("converts rupees to paise", () => {
  assert.equal(toPaise(100), 10000);
  assert.equal(toPaise(12.5), 1250);
});

test("converts paise to rupees", () => {
  assert.equal(fromPaise(10000), 100);
  assert.equal(fromPaise(1250), 12.5);
});

test("formats paise as Indian currency", () => {
  assert.equal(formatINR(10000), "₹100.00");
});
