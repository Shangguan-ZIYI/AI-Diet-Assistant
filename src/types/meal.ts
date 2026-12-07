import type { Locale } from "@/i18n/config";

export interface Ingredient {
  name: string;
  amount: string;
  unit: string;
}

export interface CookingStep {
  step: number;
  description: string;
}

export interface NutritionInfo {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG?: number;
}

/** A single dish within a meal (主菜/配菜/汤/主食 — or Main/Side/Soup/Staple in English) */
export interface DishItem {
  dishName: string;
  role: string;
  cookMethod?: string;
  ingredients: Ingredient[];
  steps: CookingStep[];
}

/** A complete meal (整顿饭) */
export interface MealItemData {
  id: string;
  slot: string;
  dishName: string; // the meal title (column kept as dishName for DB compat)
  recommendReason: string;
  imageUrl?: string | null;
  cookTimeMinutes?: number | null;
  difficulty?: string | null;
  servings: number;
  /** Per-dish recipes. Empty for meals generated before this column existed. */
  dishes: DishItem[];
  // Flattened from dishes (legacy meals only have these)
  ingredients: Ingredient[];
  cookingSteps: CookingStep[];
  nutrition: NutritionInfo;
  alternatives: AlternativeMeal[];
  tags: string[];
  createdAt: string;
}

/**
 * An alternative for a meal slot. Fresh AI alternatives are summaries only (their
 * recipe is generated when the user switches to them). An entry with `previous`
 * is the meal that was shown before a switch, with its full recipe kept, so
 * switching back is instant.
 */
export interface AlternativeMeal {
  mealTitle: string;
  mealStructure?: string;
  reason: string;
  difference?: string;
  nutrition?: Partial<NutritionInfo>;
  tags?: string[];
  difficulty?: string | null;
  cookTimeMinutes?: number | null;
  previous?: boolean;
  // Full recipe snapshot (present on `previous` entries)
  recommendReason?: string;
  servings?: number;
  dishes?: DishItem[];
  ingredients?: Ingredient[];
  cookingSteps?: CookingStep[];
  // Legacy compat
  dishName?: string;
}

export interface MealPlanData {
  id: string;
  date: string;
  generatedAt: string;
  /** Language the plan's AI text was written in */
  locale: Locale;
  meals: MealItemData[];
}
