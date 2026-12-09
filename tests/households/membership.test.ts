import test from "node:test";
import assert from "node:assert/strict";

import {
  canAddMember,
  MAX_HOUSEHOLD_MEMBERS,
} from "../../src/lib/households/membership";

test("allows adding members below the limit", () => {
  assert.equal(canAddMember(1), true);
  assert.equal(canAddMember(3), true);
  assert.equal(canAddMember(4), true);
});

test("rejects adding members when household is full", () => {
  assert.equal(canAddMember(5), false);
  assert.equal(canAddMember(6), false);
});

test("maximum household members is five", () => {
  assert.equal(MAX_HOUSEHOLD_MEMBERS, 5);
});
test("rejects invalid member counts", () => {
  assert.equal(canAddMember(-1), false);
  assert.equal(canAddMember(2.5), false);
  assert.equal(canAddMember(NaN), false);
});