import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { generateJSON } from "@/lib/claude";
import { apiError, getRouteContext } from "@/lib/api";
import {
  buildSingleMealPrompt,
  type GeneratedMealSummary,
  type MealGenerationContext,
  type MealSlot,
} from "@/lib/meal-prompts";
import { formatMealPlan, stripForbiddenIngredients, toMealItemFields, type GeneratedMeal } from "@/lib/meals";
import { format } from "@/i18n/config";
import { todayString } from "@/lib/utils";
import { getUserProfile } from "@/lib/user-profile";

const SLOTS: MealSlot[] = ["breakfast", "lunch", "dinner"];

export async function POST(req: NextRequest) {
  const { userId, locale, t, unauthorized } = await getRouteContext();
  if (!userId) return unauthorized();

  const body = await req.json().catch(() => ({}));
  const date: string = body.date ?? todayString();
  const force = body.force === true;

  const existing = await prisma.mealPlan.findUnique({
    where: { userId_date: { userId, date } },
    include: { meals: true },
  });

  if (existing && !force) {
    return NextResponse.json({ success: true, data: formatMealPlan(existing) });
  }

  const userProfile = await getUserProfile(userId);
  if (!userProfile) {
    return apiError("NO_PROFILE", t.api.noProfile, 400);
  }

  const { healthCtx, dietCtx } = userProfile;
  const ctx: MealGenerationContext = { health: healthCtx, diet: dietCtx, date, locale };

  // Serial generation: breakfast → lunch → dinner.
  // Each step passes the previous meals as dedup context.
  const previousMeals: GeneratedMealSummary[] = [];
  const results = {} as Record<MealSlot, GeneratedMeal>;

  for (const slot of SLOTS) {
    try {
      const { system, user } = buildSingleMealPrompt(ctx, slot, previousMeals);
      const meal = await generateJSON<GeneratedMeal>(system, user);
      results[slot] = meal;

      previousMeals.push({
        slot,
        mealTitle: meal.mealTitle ?? meal.dishName ?? "?",
        mainProtein: meal.mainProtein ?? "?",
        mainCookMethod: meal.mainCookMethod ?? "?",
        mainTaste: meal.mainTaste ?? "?",
      });
    } catch (err) {
      console.error(`Meal generation failed for ${slot}:`, err);
      // The existing plan (if any) is untouched — nothing is deleted until all three meals succeed.
      return apiError("AI_ERROR", format(t.api.generateFailed, { slot: t.slots[slot] }), 500);
    }
  }

  // Backstop: remove any allergen / never-eat ingredient that slipped through
  const forbidden = [...healthCtx.allergies, ...healthCtx.forbiddenIngredients];
  for (const slot of SLOTS) stripForbiddenIngredients(results[slot], forbidden, slot);

  const createData = {
    userId,
    date,
    locale,
    meals: {
      create: SLOTS.map((slot) => ({ slot, ...toMealItemFields(results[slot], dietCtx.usualDiningPeople) })),
    },
  };

  try {
    // Replace atomically: the old plan is only removed once the new one is ready.
    const mealPlan = await prisma.$transaction(async (tx) => {
      if (existing) await tx.mealPlan.delete({ where: { id: existing.id } });
      return tx.mealPlan.create({ data: createData, include: { meals: true } });
    });
    return NextResponse.json({ success: true, data: formatMealPlan(mealPlan) });
  } catch (err) {
    // A concurrent request created today's plan first — return that one.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      const winner = await prisma.mealPlan.findUnique({
        where: { userId_date: { userId, date } },
        include: { meals: true },
      });
      if (winner) return NextResponse.json({ success: true, data: formatMealPlan(winner) });
    }
    console.error("Saving meal plan failed:", err);
    return apiError("SERVER_ERROR", t.api.serverError, 500);
  }
}
