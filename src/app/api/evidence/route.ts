
import { withAuth } from "@/lib/middleware/auth.middleware";
import { requireHouseholdMember } from "@/lib/middleware/household.middleware";
import { successResponse, errorResponse } from "@/lib/middleware/standardResponse";
import { createEvidence, updateSpendDraft } from "@/lib/services/evidenceService";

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
    typeof body.source !== "string" ||
    !validSources.includes(body.source as (typeof validSources)[number])
  ) {
    return errorResponse("VALIDATION_ERROR", "Valid householdId and source are required.", 400);
  }

  const householdId = body.householdId.trim();

  const membership = await requireHouseholdMember(householdId, user.userId);
  if (!membership.authorized) return membership.response;

  if (body.source === "MANUAL") {
    if (
      typeof body.amountPaise !== "number" ||
      !Number.isSafeInteger(body.amountPaise) ||
      body.amountPaise <= 0 ||
      typeof body.merchant !== "string" ||
      !body.merchant.trim() ||
      body.merchant.trim().length > 120
    ) {
      return errorResponse("VALIDATION_ERROR", "A valid amount and description are required.", 400);
    }

    const result = await createEvidence({
      householdId,
      createdById: user.userId,
      source: "MANUAL",
      rawPayload: `Manual entry: ${body.merchant.trim()}`,
      manual: {
        amountPaise: body.amountPaise,
        merchant: body.merchant.trim(),
      },
    });

    return successResponse(result, 201);
  }

  if (typeof body.rawPayload !== "string" || !body.rawPayload.trim()) {
    return errorResponse("VALIDATION_ERROR", "A valid rawPayload is required.", 400);
  }

  const result = await createEvidence({
    householdId,
    createdById: user.userId,
    source: body.source,
    rawPayload: body.rawPayload.trim(),
  });

  return successResponse(result, 201);
});

export const PATCH = withAuth(async (request, user) => {
  const body = await request.json().catch(() => null);

  if (
    !body ||
    typeof body.evidenceId !== "string" ||
    !body.evidenceId.trim() ||
    typeof body.amountPaise !== "number" ||
    !Number.isSafeInteger(body.amountPaise) ||
    body.amountPaise <= 0 ||
    typeof body.merchant !== "string" ||
    !body.merchant.trim() ||
    body.merchant.trim().length > 120
  ) {
    return errorResponse("VALIDATION_ERROR", "Valid evidenceId, amountPaise, and merchant are required.", 400);
  }

  const evidence = await import("@/lib/prisma").then(({ prisma }) =>
    prisma.evidence.findUnique({
      where: { id: body.evidenceId.trim() },
      select: { householdId: true },
    })
  );

  if (!evidence) {
    return errorResponse("NOT_FOUND", "Evidence not found.", 404);
  }

  const membership = await requireHouseholdMember(evidence.householdId, user.userId);
  if (!membership.authorized) return membership.response;

  const spendDraft = await updateSpendDraft({
    evidenceId: body.evidenceId.trim(),
    householdId: evidence.householdId,
    actorId: user.userId,
    amountPaise: body.amountPaise,
    merchant: body.merchant.trim(),
  });

  return successResponse({ spendDraft });
});
