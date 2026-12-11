
import { withAuth } from "@/lib/middleware/auth.middleware";
import {
  errorResponse,
  successResponse,
} from "@/lib/middleware/standardResponse";
import {
  createBrief,
  BriefServiceError,
} from "@/lib/services/briefService";

function parseDateOnly(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    return null;
  }

  return date;
}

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

  if (
    (rangeStart && !rangeEnd) ||
    (!rangeStart && rangeEnd)
  ) {
    return errorResponse(
      "VALIDATION_ERROR",
      "Provide both rangeStart and rangeEnd, or omit both.",
      400
    );
  }

  let rangeStartDate: Date;
  let rangeEndDate: Date;

  if (rangeStart && rangeEnd) {
    const parsedStart = parseDateOnly(rangeStart);
    const parsedEnd = parseDateOnly(rangeEnd);

    if (!parsedStart || !parsedEnd) {
      return errorResponse(
        "VALIDATION_ERROR",
        "Dates must be valid YYYY-MM-DD dates.",
        400
      );
    }

    rangeStartDate = parsedStart;
    rangeEndDate = new Date(parsedEnd);
    rangeEndDate.setUTCDate(rangeEndDate.getUTCDate() + 1);
  } else {
    rangeEndDate = new Date();
    rangeStartDate = new Date(
      rangeEndDate.getTime() - 7 * 24 * 60 * 60 * 1000
    );
  }

  if (rangeStartDate >= rangeEndDate) {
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

    const status =
      result.brief.aggregate &&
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
