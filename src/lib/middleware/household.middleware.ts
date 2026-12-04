
import { prisma } from "@/lib/prisma";
import { errorResponse } from "./standardResponse";

export async function requireHouseholdMember(
  householdId: string,
  userId: string
) {
  if (!householdId) {
    return {
      authorized: false as const,
      response: errorResponse(
        "VALIDATION_ERROR",
        "Household ID is required.",
        400
      ),
    };
  }

  const membership = await prisma.membership.findFirst({
    where: {
      householdId,
      userId,
      active: true,
    },
    select: {
      id: true,
      householdId: true,
      userId: true,
      role: true,
    },
  });

  if (!membership) {
    return {
      authorized: false as const,
      response: errorResponse(
        "FORBIDDEN",
        "You are not an active member of this household.",
        403
      ),
    };
  }

  return {
    authorized: true as const,
    membership,
  };
}
