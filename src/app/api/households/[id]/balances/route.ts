
import { withAuth } from "@/lib/middleware/auth.middleware";
import {
  errorResponse,
  successResponse,
} from "@/lib/middleware/standardResponse";
import { requireHouseholdMember } from "@/lib/middleware/household.middleware";
import { getHouseholdBalances } from "@/lib/services/balanceService";

export const GET = withAuth(async (request, user) => {
  const segments = new URL(request.url).pathname.split("/");
  const householdId = segments[segments.length - 2];

  if (!householdId || householdId === "balances") {
    return errorResponse(
      "VALIDATION_ERROR",
      "Valid household ID is required.",
      400
    );
  }

  const membership = await requireHouseholdMember(
    householdId,
    user.userId
  );

  if (!membership.authorized) {
    return membership.response;
  }

  const balances = await getHouseholdBalances(householdId);

  return successResponse(balances);
});
