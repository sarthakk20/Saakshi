import { randomUUID } from "crypto";
import { Prisma } from "@prisma/client";
import { errorResponse } from "./standardResponse";

export type ErrorContext = {
  method?: string;
  path?: string;
  userId?: string;
};

/** Maps well-known database failures to a plain-English likely cause. */
function diagnose(error: unknown): string | undefined {
  const message = error instanceof Error ? error.message : String(error);

  if (error instanceof Prisma.PrismaClientInitializationError) {
    return "Cannot reach or authenticate with the database. Check DATABASE_URL / DATABASE_URL_UNPOOLED, host, port and password on this environment.";
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case "P1001":
      case "P1002":
        return "Database server unreachable or timed out. Check host/port and that the DB is running.";
      case "P1017":
        return "Database closed the connection. Often a pooler/connection-limit issue.";
      case "P2021":
        return "A table is missing. Migrations have probably not been applied to this database (run `prisma migrate deploy`).";
      case "P2022":
        return "A column is missing. The database schema is behind the code; apply the latest migrations.";
      case "P2028":
        return "Transaction API error (timeout or lost connection). If using the Supabase pooler, check pgbouncer=true and the port.";
      case "P2034":
        return "Transaction conflict / deadlock. Safe to retry.";
    }
  }

  if (/prepared statement/i.test(message)) {
    return "Prepared-statement error: DATABASE_URL points at a pgbouncer pooler without `?pgbouncer=true`.";
  }

  if (/Environment variable not found/i.test(message)) {
    return "A required environment variable is not set on this deployment.";
  }

  return undefined;
}

/**
 * Logs one single-line JSON entry per failure so it is easy to find and
 * filter in Vercel logs (search for "API_ERROR" or the requestId).
 */
function logApiError(error: unknown, requestId: string, context: ErrorContext) {
  const err = error instanceof Error ? error : new Error(String(error));
  const prismaError =
    error instanceof Prisma.PrismaClientKnownRequestError ? error : undefined;

  // Prisma messages are long and multi-line; the useful part is the last lines.
  const messageLines = err.message.trim().split("\n");
  const shortMessage = messageLines.slice(-3).join(" | ").slice(0, 600);

  console.error(
    JSON.stringify({
      level: "error",
      tag: "API_ERROR",
      requestId,
      method: context.method,
      path: context.path,
      userId: context.userId,
      errorName: err.name,
      prismaCode: prismaError?.code,
      prismaMeta: prismaError?.meta,
      message: shortMessage,
      likelyCause: diagnose(error),
      stack: err.stack?.split("\n").slice(0, 6).join(" | "),
    })
  );
}

export function handlePrismaError(error: unknown, context: ErrorContext = {}) {
  const requestId = randomUUID();
  logApiError(error, requestId, context);

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return errorResponse("CONFLICT", "Resource already exists.", 409, { requestId });
    }

    if (error.code === "P2003") {
      return errorResponse(
        "VALIDATION_ERROR",
        "Invalid foreign key reference.",
        400,
        { requestId }
      );
    }

    if (error.code === "P2025") {
      return errorResponse("NOT_FOUND", "Resource not found.", 404, { requestId });
    }
  }

  return errorResponse(
    "INTERNAL_SERVER_ERROR",
    "An unexpected error occurred.",
    500,
    {
      requestId,
      // Opt-in only: set API_DEBUG_ERRORS=true on a non-production/test deployment.
      ...(process.env.API_DEBUG_ERRORS === "true"
        ? {
            debug: {
              name: error instanceof Error ? error.name : "Unknown",
              cause: diagnose(error),
            },
          }
        : {}),
    }
  );
}

// Keep the existing import working in auth.middleware.ts
export const handleApiError = handlePrismaError;
