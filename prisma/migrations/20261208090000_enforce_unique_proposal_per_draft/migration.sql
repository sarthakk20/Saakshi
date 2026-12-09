-- Prevent one evidence/spend draft from being proposed more than once.
CREATE UNIQUE INDEX "Proposal_evidenceId_key" ON "Proposal"("evidenceId");
CREATE UNIQUE INDEX "Proposal_spendDraftId_key" ON "Proposal"("spendDraftId");
