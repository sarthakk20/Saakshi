
import { withAuth } from "@/lib/middleware/auth.middleware";
import { successResponse, errorResponse } from "@/lib/middleware/standardResponse";
import { prisma } from "@/lib/prisma";
import { randomBytes } from "crypto";

function generateInviteCode() {
  return randomBytes(4).toString("hex").toUpperCase();
}
export const GET = withAuth(async (_request, user) => {
  const households = await prisma.household.findMany({
    where: {
      members: {
        some: {
          userId: user.userId,
          active: true,
        },
      },
    },
    include: {
      members: {
        where: { active: true },
        select: {
          id: true,
          userId: true,
          role: true,
          user: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return successResponse(households);
});

export const POST = withAuth(async (request, user) => {
  const body = await request.json().catch(() => null);

  if (
    !body ||
    typeof body.name !== "string" ||
    !body.name.trim()
  ) {
    return errorResponse(
      "VALIDATION_ERROR",
      "A valid household name is required.",
      400
    );
  }

  const name = body.name.trim();

  if (name.length > 80) {
    return errorResponse(
      "VALIDATION_ERROR",
      "Household name must be 80 characters or fewer.",
      400
    );
  }

  // Retry if the generated invite code already exists.
  for (let attempt = 0; attempt < 5; attempt++) {
    const inviteCode = generateInviteCode();

    try {
      const household = await prisma.$transaction(async (tx) => {
        const createdHousehold = await tx.household.create({
          data: {
            name,
            inviteCode,
            defaultSplit: { method: "EQUAL" },
          },
        });

        await tx.membership.create({
          data: {
            householdId: createdHousehold.id,
            userId: user.userId,
            role: "ADMIN",
            active: true,
          },
        });

        await tx.auditEvent.create({
          data: {
            householdId: createdHousehold.id,
            actorId: user.userId,
            kind: "HOUSEHOLD_CREATED",
            entityType: "Household",
            entityId: createdHousehold.id,
            payload: { name },
          },
        });

        return createdHousehold;
      });

      return successResponse(household, 201);
    } catch (error) {
      // Retry only when the invite code caused a unique constraint conflict.
      if (
        attempt < 4 &&
        error instanceof Error &&
        "code" in error &&
        error.code === "P2002"
      ) {
        continue;
      }

      throw error;
    }
  }

  return errorResponse(
    "CONFLICT",
    "Could not generate a unique invite code. Please try again.",
    409
  );
});
