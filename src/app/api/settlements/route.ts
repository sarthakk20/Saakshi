
import { withAuth } from "@/lib/middleware/auth.middleware";
import {
  successResponse,
  errorResponse,
} from "@/lib/middleware/standardResponse";
import { requireHouseholdMember } from "@/lib/middleware/household.middleware";
import {
  createSettlement,
  SettlementServiceError,
} from "@/lib/services/settlementService";

export const POST = withAuth(async (request, user) => {
  const body = await request.json().catch(() => null);

  if (
    !body ||
    typeof body.householdId !== "string" ||
    !body.householdId.trim() ||
    typeof body.fromUserId !== "string" ||
    !body.fromUserId.trim() ||
    typeof body.toUserId !== "string" ||
    !body.toUserId.trim() ||
    typeof body.amountPaise !== "number" ||
    !Number.isSafeInteger(body.amountPaise) ||
    body.amountPaise <= 0 ||
    (body.note !== undefined && typeof body.note !== "string")
  ) {
    return errorResponse(
      "VALIDATION_ERROR",
      "Valid householdId, fromUserId, toUserId, and positive integer amountPaise are required.",
      400
    );
  }

  const membership = await requireHouseholdMember(
    body.householdId,
    user.userId
  );

  if (!membership.authorized) {
    return membership.response;
  }

  try {
    const settlement = await createSettlement({
      householdId: body.householdId,
      fromUserId: body.fromUserId,
      toUserId: body.toUserId,
      amountPaise: body.amountPaise,
      note: body.note,
      actorId: user.userId,
    });

    return successResponse(settlement, 201);
  } catch (error) {
    if (error instanceof SettlementServiceError) {
      const status =
        error.code === "NOT_FOUND" ? 404 :
        error.code === "FORBIDDEN" ? 403 :
        error.code === "CONFLICT" ? 409 : 400;

      return errorResponse(error.code, error.message, status);
    }

    throw error;
  }
});
