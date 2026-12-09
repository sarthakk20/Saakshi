
import { prisma } from "@/lib/prisma";

export type BalanceEdge = {
  fromUserId: string;
  toUserId: string;
  amountPaise: number;
};

export type HouseholdBalances = {
  nets: BalanceEdge[];
  pendingProposals: number;
};

/**
 * Calculates household debts from AGREED proposals,
 * then subtracts recorded settlements.
 *
 * Direction: fromUserId owes toUserId.
 */
export function calculateNets(
  proposals: {
    payerId: string;
    shares: {
      userId: string;
      amountPaise: number;
      involved: boolean;
    }[];
  }[],
  settlements: {
    fromUserId: string;
    toUserId: string;
    amountPaise: number;
  }[]
): BalanceEdge[] {
  const grossDebts = new Map<string, number>();
  const settlementTotals = new Map<string, number>();

  const pairKey = (from: string, to: string) =>
    JSON.stringify([from, to]);

  // Step 1: Calculate gross debts from agreed proposal shares.
  for (const proposal of proposals) {
    for (const share of proposal.shares) {
      if (!share.involved || share.userId === proposal.payerId) {
        continue;
      }

      if (
        !Number.isSafeInteger(share.amountPaise) ||
        share.amountPaise < 0
      ) {
        throw new Error("Invalid proposal share amount.");
      }

      if (share.amountPaise === 0) continue;

      const key = pairKey(share.userId, proposal.payerId);
      const total = (grossDebts.get(key) ?? 0) + share.amountPaise;

      if (!Number.isSafeInteger(total)) {
        throw new Error("Debt total exceeds the safe integer range.");
      }

      grossDebts.set(key, total);
    }
  }

  // Step 2: Net debts in opposite directions.
  const processed = new Set<string>();
  const nets: BalanceEdge[] = [];

  for (const [key, amount] of grossDebts) {
    if (processed.has(key)) continue;

    const [fromUserId, toUserId] = JSON.parse(key) as [string, string];
    const reverseKey = pairKey(toUserId, fromUserId);
    const reverseAmount = grossDebts.get(reverseKey) ?? 0;
    const netAmount = amount - reverseAmount;

    processed.add(key);
    processed.add(reverseKey);

    if (netAmount > 0) {
      nets.push({ fromUserId, toUserId, amountPaise: netAmount });
    } else if (netAmount < 0) {
      nets.push({
        fromUserId: toUserId,
        toUserId: fromUserId,
        amountPaise: -netAmount,
      });
    }
  }

  // Step 3: Aggregate recorded settlements.
  for (const settlement of settlements) {
    if (
      !Number.isSafeInteger(settlement.amountPaise) ||
      settlement.amountPaise <= 0 ||
      settlement.fromUserId === settlement.toUserId
    ) {
      throw new Error("Invalid settlement amount.");
    }

    const key = pairKey(settlement.fromUserId, settlement.toUserId);
    const total =
      (settlementTotals.get(key) ?? 0) + settlement.amountPaise;

    if (!Number.isSafeInteger(total)) {
      throw new Error("Settlement total exceeds the safe integer range.");
    }

    settlementTotals.set(key, total);
  }

  // Step 4: Subtract settlements only from the matching outstanding debt.
  for (const [key, settledAmount] of settlementTotals) {
    const [fromUserId, toUserId] = JSON.parse(key) as [string, string];

    const edge = nets.find(
      (item) =>
        item.fromUserId === fromUserId &&
        item.toUserId === toUserId
    );

    if (!edge || settledAmount > edge.amountPaise) {
      throw new Error("Settlement exceeds outstanding debt.");
    }

    edge.amountPaise -= settledAmount;
  }

  return nets.filter((edge) => edge.amountPaise > 0);
}

export async function getHouseholdBalances(
  householdId: string
): Promise<HouseholdBalances> {
  const [proposals, settlements, pendingProposals] =
    await Promise.all([
      prisma.proposal.findMany({
        where: {
  householdId,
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

      prisma.settlement.findMany({
        where: { householdId },
        select: {
          fromUserId: true,
          toUserId: true,
          amountPaise: true,
        },
      }),

      prisma.proposal.count({
        where: {
          householdId,
          status: "PROPOSED",
        },
      }),
    ]);

  return {
    nets: calculateNets(proposals, settlements),
    pendingProposals,
  };
}
