
import { Prisma } from "@prisma/client";
import { errorResponse } from "./standardResponse";

export function handlePrismaError(error: unknown) {
  console.error("API Error:", error);

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return errorResponse(
        "CONFLICT",
        "Resource already exists.",
        409
      );
    }

    if (error.code === "P2003") {
      return errorResponse(
        "VALIDATION_ERROR",
        "Invalid foreign key reference.",
        400
      );
    }

    if (error.code === "P2025") {
      return errorResponse(
        "NOT_FOUND",
        "Resource not found.",
        404
      );
    }
  }

  return errorResponse(
    "INTERNAL_SERVER_ERROR",
    "An unexpected error occurred.",
    500
  );
}

// Keep the existing import working in auth.middleware.ts
export const handleApiError = handlePrismaError;
