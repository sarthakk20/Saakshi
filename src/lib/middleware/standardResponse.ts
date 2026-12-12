
import { NextResponse } from "next/server";

export function successResponse<T>(
  data: T,
  status = 200
) {
  return NextResponse.json(
    {
      ok: true,
      data,
    },
    { status }
  );
}

export function errorResponse(
  code: string,
  message: string,
  status: number,
  extra: Record<string, unknown> = {}
) {
  return NextResponse.json(
    {
      ok: false,
      error: {
        code,
        message,
        ...extra,
      },
    },
    {
      status,
      headers:
        typeof extra.requestId === "string"
          ? { "x-request-id": extra.requestId }
          : undefined,
    }
  );
}
