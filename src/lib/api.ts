import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getServerI18n } from "@/i18n/server";

/** `{ success: false, error: { code, message } }` with the given status. */
export function apiError(code: string, message: string, status: number) {
  return NextResponse.json({ success: false, error: { code, message } }, { status });
}

/**
 * Session + localized dictionary for a route handler. When `userId` is null the
 * caller should return `unauthorized`.
 */
export async function getRouteContext() {
  const [session, i18n] = await Promise.all([getServerSession(authOptions), getServerI18n()]);
  const userId = session?.user?.id ?? null;
  return {
    userId,
    ...i18n,
    unauthorized: () => apiError("UNAUTHORIZED", i18n.t.api.unauthorized, 401),
  };
}
