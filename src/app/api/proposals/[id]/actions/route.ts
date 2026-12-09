
import { withAuth } from "@/lib/middleware/auth.middleware";
import {
  successResponse,
  errorResponse,
} from "@/lib/middleware/standardResponse";
import {
  performProposalAction,
  ProposalActionError,
} from "@/lib/services/proposalActionsService";

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

export const POST = withAuth(async (request, user) => {
  const url = new URL(request.url);
  const segments = url.pathname.split("/");
  const proposalId = segments[segments.length - 2];

  if (!proposalId || proposalId === "actions") {
    return errorResponse(
      "VALIDATION_ERROR",
      "A valid proposal ID is required.",
      400
    );
  }

  const body = await request.json().catch(() => null);

  if (
    !isRecord(body) ||
    !["ACCEPT", "EDIT", "DISPUTE"].includes(
      typeof body.type === "string" ? body.type : ""
    )
  ) {
    return errorResponse(
      "VALIDATION_ERROR",
      "Action type must be ACCEPT, EDIT, or DISPUTE.",
      400
    );
  }

  const type = body.type;

  if (
    body.payload !== undefined &&
    !isRecord(body.payload)
  ) {
    return errorResponse(
      "VALIDATION_ERROR",
      "Action payload must be an object.",
      400
    );
  }

  const payload = body.payload as
    | Record<string, unknown>
    | undefined;

  if (type === "EDIT") {
    const shares = payload?.shares;

    if (
      !Array.isArray(shares) ||
      shares.length === 0 ||
      !shares.every(
        (share) =>
          isRecord(share) &&
          typeof share.userId === "string" &&
          share.userId.trim().length > 0 &&
          typeof share.amountPaise === "number" &&
          Number.isSafeInteger(share.amountPaise) &&
          share.amountPaise >= 0
      )
    ) {
      return errorResponse(
        "VALIDATION_ERROR",
        "EDIT requires valid shares with userId and non-negative amountPaise.",
        400
      );
    }
  }

  if (type === "DISPUTE") {
    const reason = payload?.reason;

    if (
      typeof reason !== "string" ||
      reason.trim().length === 0 ||
      reason.trim().length > 500
    ) {
      return errorResponse(
        "VALIDATION_ERROR",
        "DISPUTE requires a reason between 1 and 500 characters.",
        400
      );
    }
  }

  try {
    const result = await performProposalAction({
      proposalId,
      actorId: user.userId,
      type: type as "ACCEPT" | "EDIT" | "DISPUTE",
      payload: payload as
        | { shares?: { userId: string; amountPaise: number }[]; reason?: string }
        | undefined,
    });

    return successResponse(result, 200);
  } catch (error) {
    if (error instanceof ProposalActionError) {
      const status =
        error.code === "NOT_FOUND" ? 404 :
        error.code === "FORBIDDEN" ? 403 :
        error.code === "CONFLICT" ? 409 : 400;

      return errorResponse(error.code, error.message, status);
    }

    throw error;
  }
});
