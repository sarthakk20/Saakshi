
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { calculateNets } from "@/lib/services/balanceService";

export type CreateSettlementInput = {
  householdId: string;
  fromUserId: string;
  toUserId: string;
  amountPaise: number;
  note?: string;
  actorId: string;
};

export class SettlementServiceError extends Error {
  constructor(
    public code:
      | "NOT_FOUND"
      | "FORBIDDEN"
      | "VALIDATION_ERROR"
      | "CONFLICT",
    message: string
  ) {
    super(message);
    this.name = "SettlementServiceError";
  }
}

async function runSerializableTransaction<T>(
  operation: (tx: Prisma.TransactionClient) => Promise<T>
): Promise<T> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      return await prisma.$transaction(operation, {
        maxWait: 10000,
        timeout: 20000,
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      });
    } catch (error) {
      const retryable =
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2034";

      if (!retryable || attempt === 3) {
        throw error;
      }

      await new Promise((resolve) => setTimeout(resolve, 50 * attempt));
    }
  }

  throw new Error("Settlement transaction retry limit exceeded.");
}

export async function createSettlement(input: CreateSettlementInput) {
  if (
    !Number.isSafeInteger(input.amountPaise) ||
    input.amountPaise <= 0
  ) {
    throw new SettlementServiceError(
      "VALIDATION_ERROR",
      "Settlement amount must be a positive integer in paise."
    );
  }

  if (
    !input.householdId ||
    !input.fromUserId ||
    !input.toUserId ||
    input.fromUserId === input.toUserId
  ) {
    throw new SettlementServiceError(
      "VALIDATION_ERROR",
      "Valid household and two different members are required."
    );
  }

  if (
    input.note !== undefined &&
    (typeof input.note !== "string" || input.note.length > 500)
  ) {
    throw new SettlementServiceError(
      "VALIDATION_ERROR",
      "Settlement note must be 500 characters or fewer."
    );
  }

  return runSerializableTransaction(async (tx) => {
    const memberships = await tx.membership.findMany({
      where: {
        householdId: input.householdId,
        active: true,
        userId: {
          in: [input.fromUserId, input.toUserId],
        },
      },
      select: { userId: true },
    });

    if (memberships.length !== 2) {
      throw new SettlementServiceError(
        "FORBIDDEN",
        "Both settlement members must be active household members."
      );
    }

    const [proposals, settlements] = await Promise.all([
      tx.proposal.findMany({
        where: {
          householdId: input.householdId,
          status: "AGREED",
          spendDraft: {
            isShared: true,
          },
        },
        select: {
          payerId: true,
          shares: {
            where: { involved: true },
            select: {
              userId: true,
              amountPaise: true,
              involved: true,
            },
          },
        },
      }),

      tx.settlement.findMany({
        where: { householdId: input.householdId },
        select: {
          fromUserId: true,
          toUserId: true,
          amountPaise: true,
        },
      }),
    ]);

    const nets = calculateNets(proposals, settlements);

    const outstanding = nets.find(
      (edge) =>
        edge.fromUserId === input.fromUserId &&
        edge.toUserId === input.toUserId
    );

    if (!outstanding || input.amountPaise > outstanding.amountPaise) {
      throw new SettlementServiceError(
        "CONFLICT",
        "Settlement amount exceeds the outstanding debt."
      );
    }

    const settlement = await tx.settlement.create({
      data: {
        householdId: input.householdId,
        fromUserId: input.fromUserId,
        toUserId: input.toUserId,
        amountPaise: input.amountPaise,
        note: input.note?.trim() || null,
        createdById: input.actorId,
      },
    });

    await tx.auditEvent.create({
      data: {
        householdId: input.householdId,
        actorId: input.actorId,
        kind: "SETTLEMENT_CREATED",
        entityType: "Settlement",
        entityId: settlement.id,
        payload: {
          fromUserId: input.fromUserId,
          toUserId: input.toUserId,
          amountPaise: input.amountPaise,
        },
      },
    });

    return settlement;
  });
}
