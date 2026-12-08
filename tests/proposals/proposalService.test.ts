import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  assertNoExistingProposal,
  ProposalServiceError,
} from "../../src/lib/services/proposalService";

describe("proposalService", () => {
  it("rejects creating a second proposal for the same evidence", () => {
    assert.throws(
      () => assertNoExistingProposal("existing-proposal-id"),
      (error: unknown) =>
        error instanceof ProposalServiceError &&
        error.code === "CONFLICT"
    );
  });

  it("allows proposal creation when no proposal exists", () => {
    assert.doesNotThrow(() => assertNoExistingProposal(null));
  });
});
