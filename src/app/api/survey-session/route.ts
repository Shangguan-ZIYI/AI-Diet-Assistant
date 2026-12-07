import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, getRouteContext } from "@/lib/api";
import { serializeJSON } from "@/lib/utils";

export async function GET() {
  const { userId, unauthorized } = await getRouteContext();
  if (!userId) return unauthorized();

  const latest = await prisma.surveySession.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ success: true, data: latest });
}

export async function POST(req: NextRequest) {
  const { userId, unauthorized } = await getRouteContext();
  if (!userId) return unauthorized();

  const body = await req.json().catch(() => ({}));
  const { messages, extractedResult, suggestedUpdates, appliedFields, status } =
    body;

  const record = await prisma.surveySession.create({
    data: {
      userId,
      messages: typeof messages === "string" ? messages : serializeJSON(messages ?? []),
      extractedResult: extractedResult
        ? typeof extractedResult === "string"
          ? extractedResult
          : serializeJSON(extractedResult)
        : null,
      suggestedUpdates: suggestedUpdates
        ? typeof suggestedUpdates === "string"
          ? suggestedUpdates
          : serializeJSON(suggestedUpdates)
        : null,
      appliedFields: appliedFields
        ? typeof appliedFields === "string"
          ? appliedFields
          : serializeJSON(appliedFields)
        : null,
      status: status ?? "completed",
    },
  });

  return NextResponse.json({ success: true, data: record });
}

export async function PATCH(req: NextRequest) {
  const { userId, t, unauthorized } = await getRouteContext();
  if (!userId) return unauthorized();

  const body = await req.json().catch(() => ({}));
  const { id, appliedFields, status } = body;

  if (!id) {
    return apiError("BAD_REQUEST", t.api.sessionIdRequired, 400);
  }

  // Scope the update to the caller's own session
  const owned = await prisma.surveySession.findFirst({ where: { id, userId }, select: { id: true } });
  if (!owned) {
    return apiError("NOT_FOUND", t.api.badRequest, 404);
  }

  const record = await prisma.surveySession.update({
    where: { id },
    data: {
      appliedFields: appliedFields
        ? typeof appliedFields === "string"
          ? appliedFields
          : serializeJSON(appliedFields)
        : undefined,
      status: status ?? "applied",
    },
  });

  return NextResponse.json({ success: true, data: record });
}
