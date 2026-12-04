
import test from "node:test";
import assert from "node:assert/strict";

import { splitAmount } from "../../src/lib/money/split";

test("splits equally among members and distributes remainder", () => {
  const result = splitAmount(
    100,
    [{ userId: "user3" }, { userId: "user1" }, { userId: "user2" }],
    "EQUAL"
  );

  assert.deepEqual(result, [
    { userId: "user1", amountPaise: 34 },
    { userId: "user2", amountPaise: 33 },
    { userId: "user3", amountPaise: 33 },
  ]);
});

test("splits according to weights", () => {
  const result = splitAmount(
    1000,
    [
      { userId: "user2", weight: 2 },
      { userId: "user1", weight: 1 },
    ],
    "WEIGHTS"
  );

  assert.deepEqual(result, [
    { userId: "user1", amountPaise: 333 },
    { userId: "user2", amountPaise: 667 },
  ]);
});

test("rejects invalid weights", () => {
  assert.throws(
    () =>
      splitAmount(
        1000,
        [
          { userId: "user1", weight: 0 },
          { userId: "user2", weight: 1 },
        ],
        "WEIGHTS"
      ),
    /positive finite weight/
  );
});

test("rejects duplicate user IDs", () => {
  assert.throws(
    () =>
      splitAmount(
        100,
        [{ userId: "user1" }, { userId: "user1" }],
        "EQUAL"
      ),
    /Duplicate user IDs/
  );
});
