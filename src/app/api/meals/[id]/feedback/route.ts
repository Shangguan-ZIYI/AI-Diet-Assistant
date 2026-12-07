import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateJSON } from "@/lib/claude";
import { apiError, getRouteContext } from "@/lib/api";
import { buildSwapMealPrompt, type MealSlot } from "@/lib/meal-prompts";
import { formatMealItem, stripForbiddenIngredients, toMealItemFields, type GeneratedMeal } from "@/lib/meals";
import { MealFeedbackSchema, localizeZodError } from "@/lib/validations";
import { getUserProfile } from "@/lib/user-profile";

// Reasons are passed to the (Chinese) prompt, independent of the UI language
const FEEDBACK_REASONS: Record<string, string> = {
  dislike: "不喜欢这道菜",
  too_complex: "太复杂了，做不来",
  too_expensive: "食材太贵了",
  swap: "想换一道菜",
};

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { userId, locale, t, unauthorized } = await getRouteContext();
  if (!userId) return unauthorized();

  const { id } = await params;

  const body = await req.json().catch(() => ({}));
  const parsed = MealFeedbackSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", localizeZodError(parsed.error, t), 400);
  }

  const meal = await prisma.mealItem.findUnique({
    where: { id },
    include: { mealPlan: { select: { userId: true, date: true } } },
  });

  if (!meal || meal.mealPlan.userId !== userId) {
    return apiError("NOT_FOUND", t.api.notFound, 404);
  }

  await prisma.mealFeedback.create({
    data: { userId, mealId: id, type: parsed.data.type, note: parsed.data.note },
  });

  if (parsed.data.type === "ate") {
    return NextResponse.json({ success: true, data: { feedback: "saved" } });
  }

  // Negative feedback → generate a replacement meal for this slot
  const userProfile = await getUserProfile(userId);
  if (!userProfile) {
    return NextResponse.json({ success: true, data: { feedback: "saved" } });
  }

  const { healthCtx, dietCtx } = userProfile;
  const { system, user } = buildSwapMealPrompt(
    { health: healthCtx, diet: dietCtx, date: meal.mealPlan.date, locale },
    meal.slot as MealSlot,
    meal.dishName,
    FEEDBACK_REASONS[parsed.data.type] ?? parsed.data.type
  );

  try {
    const generated = await generateJSON<GeneratedMeal>(system, user);
    stripForbiddenIngredients(generated, [...healthCtx.allergies, ...healthCtx.forbiddenIngredients], `swap:${meal.slot}`);

    const updated = await prisma.mealItem.update({
      where: { id },
      data: toMealItemFields(generated, meal.servings),
    });

    return NextResponse.json({
      success: true,
      data: { feedback: "saved", newMeal: formatMealItem(updated) },
    });
  } catch (err) {
    // Feedback is saved even if the replacement fails; the client says so.
    console.error("Swap meal generation failed:", err);
    return NextResponse.json({ success: true, data: { feedback: "saved", swapFailed: true } });
  }
}
