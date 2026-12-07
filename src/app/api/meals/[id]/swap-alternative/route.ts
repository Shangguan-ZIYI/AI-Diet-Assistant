import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateJSON } from "@/lib/claude";
import { apiError, getRouteContext } from "@/lib/api";
import { buildExpandAlternativePrompt, type MealSlot } from "@/lib/meal-prompts";
import {
  formatMealItem,
  hasFullRecipe,
  snapshotAsAlternative,
  stripForbiddenIngredients,
  toMealItemFields,
  type GeneratedMeal,
} from "@/lib/meals";
import { parseJSON, serializeJSON } from "@/lib/utils";
import { getUserProfile } from "@/lib/user-profile";
import type { AlternativeMeal } from "@/types/meal";

/**
 * Promote one of a meal's alternatives to be the main meal.
 *
 * - An alternative that carries a full recipe (a meal shown earlier) is restored as-is.
 * - A fresh AI alternative is only a summary, so its recipe is generated first —
 *   otherwise the page would show the new title over the old meal's ingredients.
 *
 * The meal being replaced is kept (with its recipe) as a "previous" alternative.
 */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { userId, locale, t, unauthorized } = await getRouteContext();
  if (!userId) return unauthorized();

  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const altIndex = body.alternativeIndex;

  if (typeof altIndex !== "number" || !Number.isInteger(altIndex) || altIndex < 0) {
    return apiError("BAD_REQUEST", t.api.altIndexRequired, 400);
  }

  const meal = await prisma.mealItem.findUnique({
    where: { id },
    include: { mealPlan: { select: { userId: true, date: true } } },
  });

  if (!meal || meal.mealPlan.userId !== userId) {
    return apiError("NOT_FOUND", t.api.notFound, 404);
  }

  const alternatives = parseJSON<AlternativeMeal[]>(meal.alternatives, []);
  if (altIndex >= alternatives.length) {
    return apiError("BAD_REQUEST", t.api.altOutOfRange, 400);
  }

  const selected = alternatives[altIndex];
  const title = selected.mealTitle ?? selected.dishName ?? meal.dishName;
  const newAlternatives = [snapshotAsAlternative(meal), ...alternatives.filter((_, i) => i !== altIndex)];

  let mainFields: ReturnType<typeof toMealItemFields>;

  if (hasFullRecipe(selected)) {
    mainFields = {
      dishName: title,
      recommendReason: selected.recommendReason ?? selected.reason ?? "",
      cookTimeMinutes: selected.cookTimeMinutes ?? null,
      difficulty: selected.difficulty ?? null,
      servings: selected.servings ?? meal.servings,
      dishes: serializeJSON(selected.dishes ?? []),
      ingredients: serializeJSON(selected.ingredients ?? []),
      cookingSteps: serializeJSON(selected.cookingSteps ?? []),
      nutrition: serializeJSON(selected.nutrition ?? {}),
      alternatives: "[]",
      tags: serializeJSON(selected.tags ?? []),
    };
  } else {
    const userProfile = await getUserProfile(userId);
    if (!userProfile) return apiError("NO_PROFILE", t.api.noProfile, 400);

    const { healthCtx, dietCtx } = userProfile;
    const { system, user } = buildExpandAlternativePrompt(
      { health: healthCtx, diet: dietCtx, date: meal.mealPlan.date, locale },
      meal.slot as MealSlot,
      { mealTitle: title, mealStructure: selected.mealStructure, reason: selected.reason }
    );

    try {
      const generated = await generateJSON<GeneratedMeal>(system, user);
      stripForbiddenIngredients(generated, [...healthCtx.allergies, ...healthCtx.forbiddenIngredients], `alternative:${meal.slot}`);
      mainFields = toMealItemFields(generated, meal.servings);
      mainFields.dishName = title; // keep the name the user picked
      if (!mainFields.recommendReason) mainFields.recommendReason = selected.reason ?? "";
    } catch (err) {
      console.error("Expanding alternative failed:", err);
      return apiError("AI_ERROR", t.api.swapFailed, 502);
    }
  }

  const updated = await prisma.mealItem.update({
    where: { id },
    data: { ...mainFields, alternatives: serializeJSON(newAlternatives) },
  });

  return NextResponse.json({ success: true, data: formatMealItem(updated) });
}
