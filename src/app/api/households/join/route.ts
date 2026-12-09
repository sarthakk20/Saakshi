import { canAddMember } from "@/lib/households/membership";
import { Prisma } from "@prisma/client";
import { withAuth } from "@/lib/middleware/auth.middleware";
import {
  successResponse,
  errorResponse,
} from "@/lib/middleware/standardResponse";
import { prisma } from "@/lib/prisma";

export const POST = withAuth(async (request, user) => {
  const body = await request.json().catch(() => null);

  if (
    !body ||
    typeof body.inviteCode !== "string" ||
    !body.inviteCode.trim()
  ) {
    return errorResponse(
      "VALIDATION_ERROR",
      "A valid invite code is required.",
      400
    );
  }

  const inviteCode = body.inviteCode.trim().toUpperCase();

  const household = await prisma.household.findUnique({
    where: { inviteCode },
    select: {
      id: true,
      name: true,
      inviteCode: true,
    },
  });

  if (!household) {
    return errorResponse(
      "NOT_FOUND",
      "Household not found. Check the invite code.",
      404
    );
  }

  // Serializable transactions protect the member limit
  // when multiple users try to join simultaneously.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const result = await prisma.$transaction(
        async (tx) => {
          const existingMembership =
            await tx.membership.findUnique({
              where: {
                householdId_userId: {
                  householdId: household.id,
                  userId: user.userId,
                },
              },
            });

          if (existingMembership?.active) {
            return { status: "ALREADY_MEMBER" as const };
          }

          const membershipCount = await tx.membership.count({
            where: {
              householdId: household.id,
              active: true,
            },
          });

          if (!canAddMember(membershipCount)) {
            return { status: "HOUSEHOLD_FULL" as const };
          }

          const membership = existingMembership
            ? await tx.membership.update({
                where: { id: existingMembership.id },
                data: {
                  active: true,
                  role: "MEMBER",
                },
              })
            : await tx.membership.create({
                data: {
                  householdId: household.id,
                  userId: user.userId,
                  role: "MEMBER",
                  active: true,
                },
              });

          await tx.auditEvent.create({
            data: {
              householdId: household.id,
              actorId: user.userId,
              kind: "HOUSEHOLD_JOINED",
              entityType: "Membership",
              entityId: membership.id,
              payload: {
                householdName: household.name,
              },
            },
          });

          return {
            status: "JOINED" as const,
            membership,
          };
        },
        {
          isolationLevel:
            Prisma.TransactionIsolationLevel.Serializable,
        }
      );

      if (result.status === "ALREADY_MEMBER") {
        return errorResponse(
          "CONFLICT",
          "You are already a member of this household.",
          409
        );
      }

      if (result.status === "HOUSEHOLD_FULL") {
        return errorResponse(
          "CONFLICT",
          "This household already has the maximum of 5 active members.",
          409
        );
      }

      return successResponse(
        {
          household,
          membership: result.membership,
        },
        201
      );
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2034" &&
        attempt < 2
      ) {
        continue;
      }

      throw error;
    }
  }

  return errorResponse(
    "CONFLICT",
    "The household membership changed. Please try again.",
    409
  );
});
