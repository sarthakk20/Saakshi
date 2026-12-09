
import { prisma } from "@/lib/prisma";
import type { EvidenceSource } from "@prisma/client";
import { parseService } from "./parseService";

type CreateEvidenceInput = {
  householdId: string;
  createdById: string;
  source: EvidenceSource;
  rawPayload: string;
  manual?: {
    amountPaise: number;
    merchant: string;
  };
};

export async function createEvidence(input: CreateEvidenceInput) {
  const isManual = input.source === "MANUAL";

  if (isManual && !input.manual) {
    throw new Error("Manual amount and description are required.");
  }

  const parsed = isManual ? null : parseService(input.rawPayload);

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
        amountPaise: isManual
          ? input.manual!.amountPaise
          : parsed!.amountPaise,
        merchant: isManual
          ? input.manual!.merchant
          : parsed!.merchant,
        category: parsed?.category ?? null,
        paidAt: parsed?.paidAt ? new Date(parsed.paidAt) : null,
        confidence: isManual ? 1 : parsed!.confidence,
        rationale: isManual
          ? "Manually entered by user."
          : parsed!.rationale,
        override: isManual,
        parserVersion: isManual ? "manual-v1" : "rules-v1",
      },
    });

    await tx.auditEvent.create({
      data: {
        householdId: input.householdId,
        actorId: input.createdById,
        kind: isManual ? "MANUAL_EVIDENCE_CREATED" : "EVIDENCE_CREATED",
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

type UpdateSpendDraftInput = {
  evidenceId: string;
  householdId: string;
  actorId: string;
  amountPaise: number;
  merchant: string;
};

export async function updateSpendDraft(input: UpdateSpendDraftInput) {
  return prisma.$transaction(async (tx) => {
    const evidence = await tx.evidence.findUnique({
      where: { id: input.evidenceId },
      include: { spendDraft: true },
    });

    if (!evidence || evidence.householdId !== input.householdId) {
      throw new Error("Evidence not found in this household.");
    }

    if (!evidence.spendDraft) {
      throw new Error("Spend draft not found.");
    }

    const previous = {
      amountPaise: evidence.spendDraft.amountPaise,
      merchant: evidence.spendDraft.merchant,
    };

    const spendDraft = await tx.spendDraft.update({
      where: { evidenceId: input.evidenceId },
      data: {
        amountPaise: input.amountPaise,
        merchant: input.merchant,
        override: true,
      },
    });

    await tx.auditEvent.create({
      data: {
        householdId: input.householdId,
        actorId: input.actorId,
        kind: "SPEND_DRAFT_UPDATED",
        entityType: "SpendDraft",
        entityId: spendDraft.id,
        payload: {
          evidenceId: input.evidenceId,
          previous,
          updated: {
            amountPaise: input.amountPaise,
            merchant: input.merchant,
          },
        },
      },
    });

    return spendDraft;
  });
}
