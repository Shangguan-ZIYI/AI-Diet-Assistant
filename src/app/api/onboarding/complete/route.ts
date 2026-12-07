import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, getRouteContext } from "@/lib/api";

export async function POST(req: NextRequest) {
  const { userId, t, unauthorized } = await getRouteContext();
  if (!userId) return unauthorized();

  try {
    const body = await req.json().catch(() => ({}));
    const steps = body.steps ?? ["welcome", "privacy", "profile-setup"];

    await prisma.onboardingState.upsert({
      where: { userId },
      update: { surveyCompleted: true, currentStep: "complete", completedSteps: JSON.stringify(steps) },
      create: {
        userId,
        surveyCompleted: true,
        currentStep: "complete",
        completedSteps: JSON.stringify(steps),
      },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[onboarding/complete] Error:", err);
    return apiError("SERVER_ERROR", t.api.serverError, 500);
  }
}
