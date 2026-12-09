
import { prisma } from "@/lib/prisma";
import { Prisma, type ProposalActionType } from "@prisma/client";

type EditShare = {
  userId: string;
  amountPaise: number;
};

type ProposalActionInput = {
  proposalId: string;
  actorId: string;
  type: ProposalActionType;
  payload?: {
    shares?: EditShare[];
    reason?: string;
  };
};

export class ProposalActionError extends Error {
  constructor(
    public code:
      | "NOT_FOUND"
      | "FORBIDDEN"
      | "VALIDATION_ERROR"
      | "CONFLICT",
    message: string
  ) {
    super(message);
    this.name = "ProposalActionError";
  }
}

function getActionVersion(payload: Prisma.JsonValue | null): number {
  if (
    payload &&
    typeof payload === "object" &&
    !Array.isArray(payload) &&
    "version" in payload &&
    typeof payload.version === "number" &&
    Number.isSafeInteger(payload.version) &&
    payload.version >= 0
  ) {
    return payload.version;
  }

  return 0;
}

async function runSerializableTransaction<T>(
  operation: (tx: Prisma.TransactionClient) => Promise<T>
): Promise<T> {
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await prisma.$transaction(operation, {
        maxWait: 10000,
        timeout: 20000,
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      });
    } catch (error) {
      const isRetryable =
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2034";

      if (!isRetryable || attempt === maxAttempts) {
        throw error;
      }

      await new Promise((resolve) =>
        setTimeout(resolve, 50 * attempt)
      );
    }
  }

  throw new Error("Transaction retry limit exceeded.");
}

export async function performProposalAction(input: ProposalActionInput) {
  return runSerializableTransaction(async (tx) => {
    const proposal = await tx.proposal.findUnique({
      where: { id: input.proposalId },
      include: {
        shares: true,
        spendDraft: true,
        actions: {
          where: {
            type: {
              in: ["ACCEPT", "EDIT"],
            },
          },
          select: {
            actorId: true,
            type: true,
            payload: true,
          },
        },
      },
    });

    if (!proposal) {
      throw new ProposalActionError("NOT_FOUND", "Proposal not found.");
    }

    const membership = await tx.membership.findFirst({
      where: {
        householdId: proposal.householdId,
        userId: input.actorId,
        active: true,
      },
    });

    if (!membership) {
      throw new ProposalActionError(
        "FORBIDDEN",
        "You are not an active household member."
      );
    }

    const actorShare = proposal.shares.find(
      (share) => share.userId === input.actorId && share.involved
    );

    if (!actorShare) {
      throw new ProposalActionError(
        "FORBIDDEN",
        "Only involved members can perform proposal actions."
      );
    }

    if (proposal.status !== "PROPOSED") {
      throw new ProposalActionError(
        "CONFLICT",
        `Cannot perform this action on a ${proposal.status} proposal.`
      );
    }

    const editActions = proposal.actions.filter(
      (action) => action.type === "EDIT"
    );

    const currentVersion = editActions.reduce(
      (version, action) =>
        Math.max(version, getActionVersion(action.payload)),
      0
    );

    if (input.type === "ACCEPT") {
      const alreadyAccepted = proposal.actions.some(
        (action) =>
          action.type === "ACCEPT" &&
          action.actorId === input.actorId &&
          getActionVersion(action.payload) === currentVersion
      );

      if (alreadyAccepted) {
        throw new ProposalActionError(
          "CONFLICT",
          "You have already accepted this version of the proposal."
        );
      }

      await tx.proposalAction.create({
        data: {
          proposalId: proposal.id,
          actorId: input.actorId,
          type: "ACCEPT",
          payload: {
            version: currentVersion,
          },
        },
      });

      const acceptedUserIds = new Set([
        ...proposal.actions
          .filter(
            (action) =>
              action.type === "ACCEPT" &&
              getActionVersion(action.payload) === currentVersion
          )
          .map((action) => action.actorId),
        input.actorId,
      ]);

      const involvedMembers = proposal.shares.filter(
        (share) => share.involved
      );

      const allAccepted =
        involvedMembers.length > 0 &&
        involvedMembers.every((share) =>
          acceptedUserIds.has(share.userId)
        );

      const updated = await tx.proposal.update({
        where: { id: proposal.id },
        data: {
          ...(allAccepted ? { status: "AGREED" } : {}),
        },
        include: { shares: true },
      });

      await tx.auditEvent.create({
        data: {
          householdId: proposal.householdId,
          actorId: input.actorId,
          kind: "PROPOSAL_ACCEPTED",
          entityType: "Proposal",
          entityId: proposal.id,
          payload: {
            version: currentVersion,
            acceptedCount: acceptedUserIds.size,
            involvedCount: involvedMembers.length,
            status: allAccepted ? "AGREED" : "PROPOSED",
          } satisfies Prisma.InputJsonValue,
        },
      });

      return updated;
    }

    if (input.type === "EDIT") {
      const shares = input.payload?.shares;

      if (
        !Array.isArray(shares) ||
        shares.length === 0 ||
        shares.some(
          (share) =>
            !share ||
            typeof share !== "object" ||
            typeof share.userId !== "string" ||
            !Number.isSafeInteger(share.amountPaise) ||
            share.amountPaise < 0
        )
      ) {
        throw new ProposalActionError(
          "VALIDATION_ERROR",
          "Edited shares must contain valid user IDs and non-negative integer amounts."
        );
      }

      const involvedShares = proposal.shares.filter(
        (share) => share.involved
      );

      const expectedUserIds = involvedShares
        .map((share) => share.userId)
        .sort();

      const editedUserIds = shares
        .map((share) => share.userId)
        .sort();

      if (
        new Set(editedUserIds).size !== editedUserIds.length ||
        expectedUserIds.length !== editedUserIds.length ||
        expectedUserIds.some(
          (id, index) => id !== editedUserIds[index]
        )
      ) {
        throw new ProposalActionError(
          "VALIDATION_ERROR",
          "Edited shares must include every involved member exactly once."
        );
      }

      const total = shares.reduce(
        (sum, share) => sum + share.amountPaise,
        0
      );

      if (
        !Number.isSafeInteger(total) ||
        total !== proposal.spendDraft.amountPaise
      ) {
        throw new ProposalActionError(
          "VALIDATION_ERROR",
          "Edited shares must equal the original spend amount."
        );
      }

      const nextVersion = currentVersion + 1;

      await tx.proposalShare.deleteMany({
        where: {
          proposalId: proposal.id,
          involved: true,
        },
      });

      await tx.proposalShare.createMany({
        data: shares.map((share) => ({
          proposalId: proposal.id,
          userId: share.userId,
          amountPaise: share.amountPaise,
          involved: true,
        })),
      });

      await tx.proposalAction.create({
        data: {
          proposalId: proposal.id,
          actorId: input.actorId,
          type: "EDIT",
          payload: {
            shares,
            version: nextVersion,
          } satisfies Prisma.InputJsonValue,
        },
      });

      await tx.auditEvent.create({
        data: {
          householdId: proposal.householdId,
          actorId: input.actorId,
          kind: "PROPOSAL_EDITED",
          entityType: "Proposal",
          entityId: proposal.id,
          payload: {
            shares,
            totalPaise: total,
            version: nextVersion,
          } satisfies Prisma.InputJsonValue,
        },
      });

      return tx.proposal.findUnique({
        where: { id: proposal.id },
        include: { shares: true },
      });
    }

    if (input.type === "DISPUTE") {
      const reason = input.payload?.reason?.trim();

      if (!reason || reason.length > 500) {
        throw new ProposalActionError(
          "VALIDATION_ERROR",
          "A dispute reason of 1-500 characters is required."
        );
      }

      await tx.proposalAction.create({
        data: {
          proposalId: proposal.id,
          actorId: input.actorId,
          type: "DISPUTE",
          payload: { reason },
        },
      });

      const updated = await tx.proposal.update({
        where: { id: proposal.id },
        data: { status: "DISPUTED" },
        include: { shares: true },
      });

      await tx.auditEvent.create({
        data: {
          householdId: proposal.householdId,
          actorId: input.actorId,
          kind: "PROPOSAL_DISPUTED",
          entityType: "Proposal",
          entityId: proposal.id,
          payload: { reason },
        },
      });

      return updated;
    }

    throw new ProposalActionError(
      "VALIDATION_ERROR",
      "Unsupported proposal action."
    );
  });
}
