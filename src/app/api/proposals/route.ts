
import { withAuth } from "@/lib/middleware/auth.middleware";
import {
  successResponse,
  errorResponse,
} from "@/lib/middleware/standardResponse";
import { requireHouseholdMember } from "@/lib/middleware/household.middleware";
import { prisma } from "@/lib/prisma";
import {
  createProposal,
  ProposalServiceError,
} from "@/lib/services/proposalService";

export const GET = withAuth(async (request, user) => {
  const householdId = new URL(request.url).searchParams.get("householdId");

  if (!householdId?.trim()) {
    return errorResponse(
      "VALIDATION_ERROR",
      "A valid householdId is required.",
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

  const proposals = await prisma.proposal.findMany({
    where: { householdId },
    select: {
      id: true,
      status: true,
      shares: {
        select: {
          userId: true,
          amountPaise: true,
          involved: true,
        },
      },
      actions: {
        select: {
          actorId: true,
          type: true,
          payload: true,
        },
      },
      evidence: {
        select: {
          createdAt: true,
        },
      },
      payer: {
        select: {
          id: true,
          name: true,
        },
      },
      spendDraft: {
        select: {
          amountPaise: true,
          merchant: true,
          category: true,
        },
      },
    },
    orderBy: {
      evidence: {
        createdAt: "desc",
      },
    },
    take: 10,
  });

  return successResponse(proposals);
});

export const POST = withAuth(async (request, user) => {
  const body = await request.json().catch(() => null);

  if (
    !body ||
    typeof body.householdId !== "string" ||
    !body.householdId.trim() ||
    typeof body.evidenceId !== "string" ||
    !body.evidenceId.trim() ||
    typeof body.payerId !== "string" ||
    !body.payerId.trim() ||
    !Array.isArray(body.involvedUserIds) ||
    !body.involvedUserIds.every(
      (id: unknown) => typeof id === "string" && id.trim().length > 0
    )
  ) {
    return errorResponse(
      "VALIDATION_ERROR",
      "Valid householdId, evidenceId, payerId, and involvedUserIds are required.",
      400
    );
  }

  if (body.split !== undefined) {
    if (
      !body.split ||
      typeof body.split !== "object" ||
      Array.isArray(body.split) ||
      (body.split.mode !== undefined &&
        body.split.mode !== "EQUAL" &&
        body.split.mode !== "WEIGHTS") ||
      (body.split.weights !== undefined &&
        (!body.split.weights ||
          typeof body.split.weights !== "object" ||
          Array.isArray(body.split.weights) ||
          !Object.values(body.split.weights).every(
            (weight) =>
              typeof weight === "number" &&
              Number.isFinite(weight) &&
              weight > 0
          )))
    ) {
      return errorResponse(
        "VALIDATION_ERROR",
        "Invalid split configuration.",
        400
      );
    }
  }

  const membership = await requireHouseholdMember(
    body.householdId,
    user.userId
  );

  if (!membership.authorized) {
    return membership.response;
  }

  try {
    const proposal = await createProposal({
      householdId: body.householdId,
      evidenceId: body.evidenceId,
      payerId: body.payerId,
      involvedUserIds: body.involvedUserIds,
      split: body.split,
      actorId: user.userId,
    });

    return successResponse(proposal, 201);
  } catch (error) {
    if (error instanceof ProposalServiceError) {
      const status =
        error.code === "NOT_FOUND" ? 404 :
        error.code === "CONFLICT" ? 409 : 400;

      return errorResponse(error.code, error.message, status);
    }

    throw error;
  }
});
