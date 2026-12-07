
import { withAuth } from "@/lib/middleware/auth.middleware";
import { requireHouseholdMember } from "@/lib/middleware/household.middleware";
import { successResponse, errorResponse } from "@/lib/middleware/standardResponse";
import { createEvidence } from "@/lib/services/evidenceService";

const validSources = [
  "UPI_TEXT",
  "RECEIPT_IMAGE",
  "MANUAL",
  "VOICE",
] as const;

export const POST = withAuth(async (request, user) => {
  const body = await request.json().catch(() => null);

  if (
    !body ||
    typeof body.householdId !== "string" ||
    !body.householdId.trim() ||
    typeof body.rawPayload !== "string" ||
    !body.rawPayload.trim() ||
    typeof body.source !== "string" ||
    !validSources.includes(body.source as (typeof validSources)[number])
  ) {
    return errorResponse(
      "VALIDATION_ERROR",
      "Valid householdId, source, and rawPayload are required.",
      400
    );
  }

  const householdId = body.householdId.trim();
  const rawPayload = body.rawPayload.trim();

  const membership = await requireHouseholdMember(
    householdId,
    user.userId
  );

  if (!membership.authorized) {
    return membership.response;
  }

  const result = await createEvidence({
    householdId,
    createdById: user.userId,
    source: body.source,
    rawPayload,
  });

  return successResponse(result, 201);
});
