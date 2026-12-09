
import test from "node:test";
import assert from "node:assert/strict";

import {
  buildBriefAggregate,
  escapeBriefHtml,
  formatBriefRupees,
} from "../../src/lib/services/briefHelpers";

test("calculates total and category totals correctly", () => {
  const result = buildBriefAggregate([
    { merchant: "Swiggy", category: "Food", amountPaise: 25000 },
    { merchant: "Amazon", category: "Shopping", amountPaise: 50000 },
    { merchant: "Restaurant", category: "Food", amountPaise: 15000 },
  ]);

  assert.equal(result.totalPaise, 90000);
  assert.equal(result.expenseCount, 3);

  assert.deepEqual(result.categories, [
    { category: "Food", amountPaise: 40000, count: 2 },
    { category: "Shopping", amountPaise: 50000, count: 1 },
  ].sort((a, b) => b.amountPaise - a.amountPaise));
});

test("ignores null, zero, negative and unsafe amounts", () => {
  const result = buildBriefAggregate([
    { merchant: "Valid", category: "Food", amountPaise: 10000 },
    { merchant: "Null", category: "Food", amountPaise: null },
    { merchant: "Zero", category: "Food", amountPaise: 0 },
    { merchant: "Negative", category: "Food", amountPaise: -500 },
    {
      merchant: "Unsafe",
      category: "Food",
      amountPaise: Number.MAX_SAFE_INTEGER + 1,
    },
  ]);

  assert.equal(result.totalPaise, 10000);
  assert.equal(result.expenseCount, 1);
});

test("uses fallback merchant and category names", () => {
  const result = buildBriefAggregate([
    { merchant: null, category: null, amountPaise: 5000 },
  ]);

  assert.equal(result.expenses[0].merchant, "Unknown merchant");
  assert.equal(result.expenses[0].category, "Uncategorized");
});

test("escapes HTML special characters", () => {
  assert.equal(
    escapeBriefHtml("<script>alert('x')</script>"),
    "&lt;script&gt;alert(&#39;x&#39;)&lt;/script&gt;"
  );
});

test("formats paise as Indian rupees", () => {
  assert.equal(formatBriefRupees(12345), "\u20B9123.45");
  assert.equal(formatBriefRupees(0), "\u20B90.00");
});

test("rejects unsafe category totals", () => {
  assert.throws(
    () =>
      buildBriefAggregate([
        {
          merchant: "A",
          category: "Food",
          amountPaise: Number.MAX_SAFE_INTEGER,
        },
        {
          merchant: "B",
          category: "Food",
          amountPaise: 1,
        },
      ]),
    /safe integer range/
  );
});
