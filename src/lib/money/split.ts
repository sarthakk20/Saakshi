
export type SplitMember = {
  userId: string;
  weight?: number;
};

export type SplitMode = "EQUAL" | "WEIGHTS";

export function splitAmount(
  amountPaise: number,
  members: SplitMember[],
  mode: SplitMode
): { userId: string; amountPaise: number }[] {
  if (!Number.isSafeInteger(amountPaise) || amountPaise < 0) {
    throw new Error("Amount must be a non-negative safe integer.");
  }

  if (members.length === 0) {
    throw new Error("At least one member is required.");
  }

  const sorted = [...members].sort((a, b) =>
    a.userId.localeCompare(b.userId)
  );

  if (new Set(sorted.map((m) => m.userId)).size !== sorted.length) {
    throw new Error("Duplicate user IDs are not allowed.");
  }

  if (mode === "EQUAL") {
    const base = Math.floor(amountPaise / sorted.length);
    const remainder = amountPaise % sorted.length;

    return sorted.map((member, index) => ({
      userId: member.userId,
      amountPaise: base + (index < remainder ? 1 : 0),
    }));
  }

  if (mode === "WEIGHTS") {
    const weights: number[] = sorted.map(
      (member) => member.weight ?? NaN
    );

    if (weights.some((weight) => !Number.isFinite(weight) || weight <= 0)) {
      throw new Error("Every member must have a positive finite weight.");
    }

    const totalWeight = weights.reduce(
      (sum, weight) => sum + weight,
      0
    );

    if (!Number.isFinite(totalWeight) || totalWeight <= 0) {
      throw new Error("Total weight must be positive and finite.");
    }

    const exactShares = weights.map(
      (weight) => (amountPaise * weight) / totalWeight
    );

    const shares = exactShares.map(Math.floor);
    let remainder =
      amountPaise - shares.reduce((sum, share) => sum + share, 0);

    const remainderOrder = exactShares
      .map((exact, index) => ({
        index,
        fraction: exact - shares[index],
      }))
      .sort(
        (a, b) => b.fraction - a.fraction || a.index - b.index
      );

    for (let i = 0; i < remainder; i++) {
      shares[remainderOrder[i].index] += 1;
    }

    return sorted.map((member, index) => ({
      userId: member.userId,
      amountPaise: shares[index],
    }));
  }

  throw new Error("Unsupported split mode.");
}
