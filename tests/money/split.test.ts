
import * as assert from "node:assert/strict";
import { test } from "node:test";
import { splitAmount, type SplitMode } from "../../src/lib/money/split";

test("splits equal amounts and sorts members deterministically", () => {
  assert.deepEqual(
    splitAmount(
      1000,
      [{ userId: "c" }, { userId: "a" }, { userId: "b" }],
      "EQUAL"
    ),
    [
      { userId: "a", amountPaise: 334 },
      { userId: "b", amountPaise: 333 },
      { userId: "c", amountPaise: 333 },
    ]
  );
});

test("distributes equal-split remainder deterministically", () => {
  assert.deepEqual(
    splitAmount(
      10,
      [{ userId: "c" }, { userId: "a" }, { userId: "b" }],
      "EQUAL"
    ),
    [
      { userId: "a", amountPaise: 4 },
      { userId: "b", amountPaise: 3 },
      { userId: "c", amountPaise: 3 },
    ]
  );
});

test("supports zero amount in equal split", () => {
  assert.deepEqual(
    splitAmount(0, [{ userId: "a" }, { userId: "b" }], "EQUAL"),
    [
      { userId: "a", amountPaise: 0 },
      { userId: "b", amountPaise: 0 },
    ]
  );
});

test("splits weighted amounts correctly", () => {
  assert.deepEqual(
    splitAmount(
      1000,
      [
        { userId: "a", weight: 1 },
        { userId: "b", weight: 2 },
        { userId: "c", weight: 1 },
      ],
      "WEIGHTS"
    ),
    [
      { userId: "a", amountPaise: 250 },
      { userId: "b", amountPaise: 500 },
      { userId: "c", amountPaise: 250 },
    ]
  );
});

test("distributes weighted remainders deterministically", () => {
  assert.deepEqual(
    splitAmount(
      10,
      [
        { userId: "a", weight: 1 },
        { userId: "b", weight: 1 },
        { userId: "c", weight: 1 },
      ],
      "WEIGHTS"
    ),
    [
      { userId: "a", amountPaise: 4 },
      { userId: "b", amountPaise: 3 },
      { userId: "c", amountPaise: 3 },
    ]
  );
});

test("handles large finite weights without multiplication overflow", () => {
  assert.deepEqual(
    splitAmount(
      100,
      [
        { userId: "a", weight: Number.MAX_VALUE / 2 },
        { userId: "b", weight: Number.MAX_VALUE / 2 },
      ],
      "WEIGHTS"
    ),
    [
      { userId: "a", amountPaise: 50 },
      { userId: "b", amountPaise: 50 },
    ]
  );
});

test("rejects negative, fractional and unsafe amounts", () => {
  assert.throws(() => splitAmount(-1, [{ userId: "a" }], "EQUAL"));
  assert.throws(() => splitAmount(1.5, [{ userId: "a" }], "EQUAL"));
  assert.throws(() =>
    splitAmount(Number.MAX_SAFE_INTEGER + 1, [{ userId: "a" }], "EQUAL")
  );
});

test("rejects empty member lists", () => {
  assert.throws(() => splitAmount(100, [], "EQUAL"));
});

test("rejects duplicate user IDs", () => {
  assert.throws(
    () =>
      splitAmount(
        100,
        [{ userId: "a" }, { userId: "a" }],
        "EQUAL"
      ),
    /Duplicate user IDs/
  );
});

test("rejects invalid weights", () => {
  assert.throws(() =>
    splitAmount(100, [{ userId: "a" }], "WEIGHTS")
  );

  assert.throws(() =>
    splitAmount(100, [{ userId: "a", weight: 0 }], "WEIGHTS")
  );

  assert.throws(() =>
    splitAmount(100, [{ userId: "a", weight: -1 }], "WEIGHTS")
  );

  assert.throws(() =>
    splitAmount(100, [{ userId: "a", weight: Infinity }], "WEIGHTS")
  );
});

test("rejects non-finite total weight", () => {
  assert.throws(
    () =>
      splitAmount(
        100,
        [
          { userId: "a", weight: Number.MAX_VALUE },
          { userId: "b", weight: Number.MAX_VALUE },
        ],
        "WEIGHTS"
      ),
    /Total weight/
  );
});

test("rejects unsupported split modes", () => {
  assert.throws(() =>
    splitAmount(100, [{ userId: "a" }], "UNKNOWN" as SplitMode)
  );
});
