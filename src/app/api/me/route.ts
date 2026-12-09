import { withAuth } from "@/lib/middleware/auth.middleware";
import { successResponse } from "@/lib/middleware/standardResponse";

export const GET = withAuth(async (_request, user) => {
  return successResponse({
    userId: user.userId,
    email: user.email,
  });
});