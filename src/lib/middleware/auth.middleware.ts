import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "./error.middleware";
import type { AuthUser } from "@/lib/types/api.types";
import { errorResponse } from "./standardResponse";

type AuthenticatedHandler = (
  request: Request,
  user: AuthUser
) => Promise<NextResponse>;

export function withAuth(handler: AuthenticatedHandler) {
  return async (request: Request): Promise<NextResponse> => {
    let userId: string | undefined;

    try {
      const supabase = await createClient();

      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error || !user || !user.email) {
  return errorResponse(
    "UNAUTHORIZED",
    "Authentication required.",
    401
  );
}

      const fullName = user.user_metadata?.full_name;
      const metadataName = user.user_metadata?.name;

      const name =
        (typeof fullName === "string" && fullName) ||
        (typeof metadataName === "string" && metadataName) ||
        user.email.split("@")[0];

      // Read first: writing the user row on every request costs extra round trips.
      let dbUser = await prisma.user.findUnique({
        where: { supabaseUserId: user.id },
        select: { id: true, email: true },
      });

      if (!dbUser || dbUser.email !== user.email) {
        dbUser = await prisma.user.upsert({
          where: { supabaseUserId: user.id },
          update: { email: user.email },
          create: { supabaseUserId: user.id, email: user.email, name },
          select: { id: true, email: true },
        });
      }

      userId = dbUser.id;

      return await handler(request, {
        userId: dbUser.id,
        email: dbUser.email,
      });
    } catch (error) {
      return handleApiError(error, {
        method: request.method,
        path: new URL(request.url).pathname,
        userId,
      });
    }
  };
}