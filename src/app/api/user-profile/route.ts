import { NextRequest, NextResponse } from "next/server";
import { apiError, getRouteContext } from "@/lib/api";
import { UserProfileSchema, localizeZodError } from "@/lib/validations";
import { getUserProfileRaw, upsertUserProfile, getProfileCompleteness } from "@/lib/user-profile";

export async function GET() {
  const { userId, unauthorized } = await getRouteContext();
  if (!userId) return unauthorized();

  const profile = await getUserProfileRaw(userId);

  if (!profile) {
    return NextResponse.json({
      success: true,
      data: null,
      completeness: {
        percentage: 0,
        missingCriticalFields: ["age", "gender", "heightCm", "weightKg"],
        missingSections: ["basicInfo", "healthMetrics", "dietaryRestrictions", "dietaryPreferences", "lifestyleContext", "healthGoals"],
      },
    });
  }

  return NextResponse.json({
    success: true,
    data: profile,
    completeness: getProfileCompleteness(profile),
  });
}

export async function PUT(req: NextRequest) {
  const { userId, t, unauthorized } = await getRouteContext();
  if (!userId) return unauthorized();

  const body = await req.json().catch(() => ({}));
  const parsed = UserProfileSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", localizeZodError(parsed.error, t), 400);
  }

  // Filter out undefined fields so we only update what was provided
  const updates: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(parsed.data)) {
    if (value !== undefined) {
      updates[key] = value;
    }
  }

  const profile = await upsertUserProfile(userId, updates);

  return NextResponse.json({
    success: true,
    data: profile,
    completeness: getProfileCompleteness(profile),
  });
}
