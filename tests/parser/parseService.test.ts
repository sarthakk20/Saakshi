
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parserFixtures } from "./fixtures";
import { parseService } from "../../src/lib/services/parseService";

describe("parseService", () => {
  for (const fixture of parserFixtures) {
    it(`parses correctly: ${fixture.name}`, () => {
      const result = parseService(fixture.rawPayload);

      assert.equal(result.amountPaise, fixture.expectedAmountPaise);
      assert.equal(result.currency, "INR");
      assert.equal(result.merchant, fixture.expectedMerchant);
      assert.equal(result.category, fixture.expectedCategory);
      assert.equal(result.engine, "rules-v1");
    });
  }

  it("handles amounts with commas", () => {
    const result = parseService("Paid Rs. 12,500.50 to merchant");
    assert.equal(result.amountPaise, 1250050);
  });

  it("handles the INR symbol", () => {
    const result = parseService("Payment of ₹250 to merchant");
    assert.equal(result.amountPaise, 25000);
  });

  it("returns null for zero amount", () => {
    const result = parseService("Paid Rs.0 to merchant");
    assert.equal(result.amountPaise, null);
  });

  it("returns null for text without an amount", () => {
    const result = parseService("Payment successful");
    assert.equal(result.amountPaise, null);
  });

  it("does not invent an amount when none is present", () => {
    const result = parseService("Payment successful to swiggy@oksbi");

    assert.equal(result.amountPaise, null);
    assert.equal(result.engine, "rules-v1");
  });

  it("prioritizes debited amount over available balance", () => {
    const result = parseService(
      "Available balance is INR 12,500.00. Your account has been debited by INR 450.00."
    );

    assert.equal(result.amountPaise, 45000);
  });
});
