
import { withAuth } from "@/lib/middleware/auth.middleware";
import {
  errorResponse,
  successResponse,
} from "@/lib/middleware/standardResponse";
import {
  createBrief,
  BriefServiceError,
} from "@/lib/services/briefService";

export const POST = withAuth(async (request, user) => {
  let body: {
    householdId?: string;
    rangeStart?: string;
    rangeEnd?: string;
  };

  try {
    body = await request.json();
  } catch {
    return errorResponse(
      "VALIDATION_ERROR",
      "Request body must be valid JSON.",
      400
    );
  }

  const { householdId, rangeStart, rangeEnd } = body;

  if (!householdId || typeof householdId !== "string") {
    return errorResponse(
      "VALIDATION_ERROR",
      "Household ID is required.",
      400
    );
  }

  // Default to the last seven days when neither date is supplied.
  if ((rangeStart && !rangeEnd) || (!rangeStart && rangeEnd)) {
    return errorResponse(
      "VALIDATION_ERROR",
      "Provide both rangeStart and rangeEnd, or omit both.",
      400
    );
  }

  const rangeEndDate = rangeEnd ? new Date(rangeEnd) : new Date();
  const rangeStartDate = rangeStart
    ? new Date(rangeStart)
    : new Date(rangeEndDate.getTime() - 7 * 24 * 60 * 60 * 1000);

  if (
    !Number.isFinite(rangeStartDate.getTime()) ||
    !Number.isFinite(rangeEndDate.getTime()) ||
    rangeStartDate >= rangeEndDate
  ) {
    return errorResponse(
      "VALIDATION_ERROR",
      "A valid date range is required.",
      400
    );
  }

  try {
    const result = await createBrief({
      householdId,
      rangeStart: rangeStartDate,
      rangeEnd: rangeEndDate,
      actorId: user.userId,
    });

    const status = result.brief.aggregate &&
    typeof result.brief.aggregate === "object" &&
    "expenseCount" in result.brief.aggregate &&
    result.brief.aggregate.expenseCount === 0
    ? 200
    : 201;

    return successResponse(result, status);
  } catch (error) {
    if (error instanceof BriefServiceError) {
      const status =
        error.code === "NOT_FOUND"
          ? 404
          : error.code === "FORBIDDEN"
            ? 403
            : 400;

      return errorResponse(error.code, error.message, status);
    }

    return errorResponse(
      "INTERNAL_ERROR",
      "Unable to generate the household brief.",
      500
    );
  }
});
