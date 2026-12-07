// Server-side helpers shared by the meal API routes: normalizing AI output into
// MealItem columns, the allergen backstop, and DB row → API shape.

import type { MealItem, MealPlan } from "@prisma/client";
import { expandForbiddenTerms, findTerms } from "@/lib/safety";
import { parseJSON, serializeJSON } from "@/lib/utils";
import { isLocale, DEFAULT_LOCALE } from "@/i18n/config";
import type { AlternativeMeal, DishItem, Ingredient, CookingStep, MealItemData, MealPlanData } from "@/types/meal";

/** Shape the AI returns (see OUTPUT_FORMAT in meal-prompts.ts) */
export interface GeneratedMeal {
  mealTitle?: string;
  mealType?: string;
  servings?: number;
  mealStructure?: string;
  cookTimeMinutes?: number | string;
  difficulty?: string;
  recommendReason?: string;
  mainProtein?: string;
  mainCookMethod?: string;
  mainTaste?: string;
  dishes?: DishItem[];
  nutrition?: { calories: number; proteinG: number; carbsG: number; fatG: number; fiberG?: number };
  tasteTags?: string[];
  alternatives?: Array<{
    mealTitle: string;
    mealStructure?: string;
    calories?: number;
    reason: string;
    difference?: string;
  }>;
  // Legacy single-dish format
  dishName?: string;
  ingredients?: Ingredient[];
  cookingSteps?: CookingStep[];
  tags?: string[];
}

// ─── Allergen / never-eat backstop ───────────────────────────────────────────

/**
 * Remove ingredients matching the user's allergies or never-eat list. The prompt
 * already forbids them; this catches the rare slip. Mutates and returns `meal`.
 */
export function stripForbiddenIngredients(meal: GeneratedMeal, forbidden: string[], label: string): GeneratedMeal {
  const terms = expandForbiddenTerms(forbidden);
  if (terms.length === 0) return meal;

  const keep = (ingredient: Ingredient) => {
    const hits = findTerms(ingredient.name ?? "", terms);
    if (hits.length > 0) console.warn(`[safety] removed "${ingredient.name}" from ${label} (matched: ${hits.join(", ")})`);
    return hits.length === 0;
  };

  for (const dish of meal.dishes ?? []) {
    dish.ingredients = (dish.ingredients ?? []).filter(keep);
  }
  if (meal.ingredients) meal.ingredients = meal.ingredients.filter(keep);
  return meal;
}

// ─── AI output → MealItem columns ────────────────────────────────────────────

function toIntOrNull(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number.parseInt(String(value ?? ""), 10);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}

function normalizeDifficulty(value: unknown): string | null {
  const v = String(value ?? "").trim().toLowerCase();
  if (["easy", "medium", "hard"].includes(v)) return v;
  if (["简单", "容易"].includes(v)) return "easy";
  if (["中等", "适中"].includes(v)) return "medium";
  if (["较难", "困难", "难"].includes(v)) return "hard";
  return null;
}

/** Number steps 1..n — flattened multi-dish steps otherwise repeat "1, 2, 1, 1". */
function renumber(steps: CookingStep[]): CookingStep[] {
  return steps.map((s, i) => ({ step: i + 1, description: s.description }));
}

export function toMealItemFields(meal: GeneratedMeal, fallbackServings: number) {
  const dishes = Array.isArray(meal.dishes) ? meal.dishes.filter((d) => d && d.dishName) : [];
  const ingredients = dishes.length > 0 ? dishes.flatMap((d) => d.ingredients ?? []) : meal.ingredients ?? [];
  const cookingSteps = dishes.length > 0 ? renumber(dishes.flatMap((d) => d.steps ?? [])) : meal.cookingSteps ?? [];

  const alternatives: AlternativeMeal[] = (meal.alternatives ?? [])
    .filter((alt) => alt && alt.mealTitle)
    .map((alt) => ({
      mealTitle: alt.mealTitle,
      dishName: alt.mealTitle,
      mealStructure: alt.mealStructure,
      reason: alt.reason ?? "",
      difference: alt.difference,
      nutrition: toIntOrNull(alt.calories) ? { calories: toIntOrNull(alt.calories)! } : undefined,
    }));

  return {
    dishName: meal.mealTitle ?? meal.dishName ?? "—",
    recommendReason: meal.recommendReason ?? "",
    cookTimeMinutes: toIntOrNull(meal.cookTimeMinutes),
    difficulty: normalizeDifficulty(meal.difficulty),
    servings: toIntOrNull(meal.servings) ?? fallbackServings,
    dishes: serializeJSON(dishes),
    ingredients: serializeJSON(ingredients),
    cookingSteps: serializeJSON(cookingSteps),
    nutrition: serializeJSON(meal.nutrition ?? {}),
    alternatives: serializeJSON(alternatives),
    tags: serializeJSON(meal.tasteTags ?? meal.tags ?? []),
  };
}

/** Snapshot of the current main meal, kept as an alternative so switching back is instant. */
export function snapshotAsAlternative(meal: MealItem): AlternativeMeal {
  return {
    previous: true,
    mealTitle: meal.dishName,
    dishName: meal.dishName,
    reason: meal.recommendReason,
    recommendReason: meal.recommendReason,
    nutrition: parseJSON(meal.nutrition, {}),
    tags: parseJSON<string[]>(meal.tags, []),
    difficulty: meal.difficulty,
    cookTimeMinutes: meal.cookTimeMinutes,
    servings: meal.servings,
    dishes: parseJSON<DishItem[]>(meal.dishes, []),
    ingredients: parseJSON<Ingredient[]>(meal.ingredients, []),
    cookingSteps: parseJSON<CookingStep[]>(meal.cookingSteps, []),
  };
}

/** Whether an alternative carries a full recipe (no AI call needed to switch to it). */
export function hasFullRecipe(alt: AlternativeMeal): boolean {
  return (alt.dishes?.length ?? 0) > 0 || (alt.ingredients?.length ?? 0) > 0;
}

// ─── DB row → API shape ──────────────────────────────────────────────────────

export function formatMealItem(m: MealItem): MealItemData {
  return {
    ...m,
    createdAt: m.createdAt.toISOString(),
    dishes: parseJSON(m.dishes, []),
    ingredients: parseJSON(m.ingredients, []),
    cookingSteps: parseJSON(m.cookingSteps, []),
    nutrition: parseJSON(m.nutrition, { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }),
    alternatives: parseJSON(m.alternatives, []),
    tags: parseJSON(m.tags, []),
  };
}

export function formatMealPlan(plan: MealPlan & { meals: MealItem[] }): MealPlanData {
  return {
    id: plan.id,
    date: plan.date,
    generatedAt: plan.generatedAt.toISOString(),
    locale: isLocale(plan.locale) ? plan.locale : DEFAULT_LOCALE,
    meals: plan.meals.map(formatMealItem),
  };
}
