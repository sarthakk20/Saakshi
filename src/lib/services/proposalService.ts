
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import {
  splitAmount,
  type SplitMember,
  type SplitMode,
} from "@/lib/money/split";

type CreateProposalInput = {
  householdId: string;
  evidenceId: string;
  payerId: string;
  involvedUserIds: string[];
  split?: {
    mode?: SplitMode;
    weights?: Record<string, number>;
  };
  actorId: string;
};

type ProposalServiceErrorCode =
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "CONFLICT";

export class ProposalServiceError extends Error {
  constructor(
    public code: ProposalServiceErrorCode,
    message: string
  ) {
    super(message);
    this.name = "ProposalServiceError";
  }
}

export function assertNoExistingProposal(
  existingProposalId: string | null
) {
  if (existingProposalId) {
    throw new ProposalServiceError(
      "CONFLICT",
      "A proposal already exists for this evidence."
    );
  }
}

export async function createProposal(input: CreateProposalInput) {
  const involvedUserIds = [...new Set(input.involvedUserIds)].sort();

  if (
    involvedUserIds.length === 0 ||
    involvedUserIds.length !== input.involvedUserIds.length
  ) {
    throw new ProposalServiceError(
      "VALIDATION_ERROR",
      "Provide unique involved household members."
    );
  }

  if (!involvedUserIds.includes(input.payerId)) {
    throw new ProposalServiceError(
      "VALIDATION_ERROR",
      "The payer must be an involved member."
    );
  }

  try {
    return await prisma.$transaction(
      async (tx) => {
        const household = await tx.household.findUnique({
          where: { id: input.householdId },
          select: {
            id: true,
            defaultSplit: true,
          },
        });

        if (!household) {
          throw new ProposalServiceError(
            "NOT_FOUND",
            "Household not found."
          );
        }

        // Verify that the actor is an active household member.
        const actorMembership = await tx.membership.findFirst({
          where: {
            householdId: input.householdId,
            userId: input.actorId,
            active: true,
          },
          select: {
            id: true,
          },
        });

        if (!actorMembership) {
          throw new ProposalServiceError(
            "VALIDATION_ERROR",
            "The actor must be an active household member."
          );
        }

        const evidence = await tx.evidence.findFirst({
          where: {
            id: input.evidenceId,
            householdId: input.householdId,
          },
          include: {
            spendDraft: true,
          },
        });

        if (!evidence || !evidence.spendDraft) {
          throw new ProposalServiceError(
            "NOT_FOUND",
            "Evidence or its spend draft was not found in this household."
          );
        }

        if (!evidence.spendDraft.isShared) {
          throw new ProposalServiceError(
            "VALIDATION_ERROR",
            "Personal expenses cannot be added to household proposals."
          );
        }

        const existingProposal = await tx.proposal.findFirst({
          where: {
            OR: [
              { evidenceId: evidence.id },
              { spendDraftId: evidence.spendDraft.id },
            ],
          },
          select: {
            id: true,
          },
        });

        assertNoExistingProposal(existingProposal?.id ?? null);

        const amountPaise = evidence.spendDraft.amountPaise;

        if (
          amountPaise === null ||
          !Number.isSafeInteger(amountPaise) ||
          amountPaise <= 0
        ) {
          throw new ProposalServiceError(
            "VALIDATION_ERROR",
            "The spend draft must have a valid positive amount."
          );
        }

        const memberships = await tx.membership.findMany({
          where: {
            householdId: input.householdId,
            active: true,
          },
          select: {
            userId: true,
          },
        });

        const activeUserIds = new Set(
          memberships.map((membership) => membership.userId)
        );

        if (involvedUserIds.some((id) => !activeUserIds.has(id))) {
          throw new ProposalServiceError(
            "VALIDATION_ERROR",
            "Every involved user must be an active household member."
          );
        }

        if (!activeUserIds.has(input.payerId)) {
          throw new ProposalServiceError(
            "VALIDATION_ERROR",
            "The payer must be an active household member."
          );
        }

        const storedSplit = household.defaultSplit as {
          method?: string;
          mode?: string;
          weights?: Record<string, number>;
        };

        const mode =
          input.split?.mode ??
          (storedSplit.mode ?? storedSplit.method ?? "EQUAL");

        if (mode !== "EQUAL" && mode !== "WEIGHTS") {
          throw new ProposalServiceError(
            "VALIDATION_ERROR",
            "Unsupported split mode."
          );
        }

        const weights =
          input.split?.weights ?? storedSplit.weights ?? {};

        const members: SplitMember[] = involvedUserIds.map((userId) => ({
          userId,
          ...(mode === "WEIGHTS"
            ? { weight: weights[userId] }
            : {}),
        }));

        let shares: {
          userId: string;
          amountPaise: number;
        }[];

        try {
          shares = splitAmount(
            amountPaise,
            members,
            mode as SplitMode
          );
        } catch (error) {
          throw new ProposalServiceError(
            "VALIDATION_ERROR",
            error instanceof Error
              ? error.message
              : "Invalid split configuration."
          );
        }

        const shareTotal = shares.reduce(
          (total, share) => total + share.amountPaise,
          0
        );

        if (shareTotal !== amountPaise) {
          throw new ProposalServiceError(
            "VALIDATION_ERROR",
            "Proposal shares must equal the spend draft amount."
          );
        }

        const proposal = await tx.proposal.create({
          data: {
            householdId: input.householdId,
            evidenceId: evidence.id,
            spendDraftId: evidence.spendDraft.id,
            payerId: input.payerId,
            status: "PROPOSED",
            shares: {
              create: shares.map((share) => ({
                userId: share.userId,
                amountPaise: share.amountPaise,
                involved: true,
              })),
            },
          },
          include: {
            shares: true,
          },
        });

        await tx.auditEvent.create({
          data: {
            householdId: input.householdId,
            actorId: input.actorId,
            kind: "PROPOSAL_CREATED",
            entityType: "Proposal",
            entityId: proposal.id,
            payload: {
              status: "PROPOSED",
              amountPaise,
              splitMode: mode,
              involvedUserIds,
            } satisfies Prisma.InputJsonValue,
          },
        });

        return proposal;
      },
      {
        maxWait: 10000,
        timeout: 20000,
      }
    );
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new ProposalServiceError(
        "CONFLICT",
        "A proposal already exists for this evidence."
      );
    }

    throw error;
  }
}
