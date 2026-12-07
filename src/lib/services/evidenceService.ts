
import { prisma } from "@/lib/prisma";
import type { EvidenceSource } from "@prisma/client";
import { parseService } from "./parseService";

type CreateEvidenceInput = {
  householdId: string;
  createdById: string;
  source: EvidenceSource;
  rawPayload: string;
};

export async function createEvidence(input: CreateEvidenceInput) {
  const parsed = parseService(input.rawPayload);

  return prisma.$transaction(async (tx) => {
    const evidence = await tx.evidence.create({
      data: {
        householdId: input.householdId,
        createdById: input.createdById,
        source: input.source,
        rawPayload: input.rawPayload,
      },
    });

    const spendDraft = await tx.spendDraft.create({
      data: {
        evidenceId: evidence.id,
        amountPaise: parsed.amountPaise,
        merchant: parsed.merchant,
        category: parsed.category,
        paidAt: parsed.paidAt ? new Date(parsed.paidAt) : null,
        confidence: parsed.confidence,
        rationale: parsed.rationale,
        parserVersion: "rules-v1",
      },
    });

    await tx.auditEvent.create({
      data: {
        householdId: input.householdId,
        actorId: input.createdById,
        kind: "EVIDENCE_CREATED",
        entityType: "Evidence",
        entityId: evidence.id,
        payload: {
          source: input.source,
          spendDraftId: spendDraft.id,
        },
      },
    });

    return { evidence, spendDraft };
  });
}
