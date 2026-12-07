// Pure nutrition math — no server dependencies, safe to import from client components.
// The home page and the AI prompts both use these, so the targets they show agree.

export interface NutritionInputs {
  age?: number | null;
  gender?: string | null;
  heightCm?: number | null;
  weightKg?: number | null;
  targetWeightKg?: number | null;
  activityLevel?: string | null;
}

export interface NutritionTargets {
  dailyCalories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

const ACTIVITY_MULTIPLIERS: Record<string, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

/** Share of the daily calorie target given to each meal. */
export const SLOT_CALORIE_RATIOS: Record<string, number> = {
  breakfast: 0.25,
  lunch: 0.4,
  dinner: 0.35,
};

// ─── TDEE (Mifflin-St Jeor) ──────────────────────────────────────────────────

export function calculateTDEE(ctx: NutritionInputs): NutritionTargets {
  const age = ctx.age ?? 30;
  const heightCm = ctx.heightCm ?? 170;
  const weightKg = ctx.weightKg ?? 65;
  const gender = ctx.gender ?? "male";

  const bmr =
    gender === "female"
      ? 10 * weightKg + 6.25 * heightCm - 5 * age - 161
      : 10 * weightKg + 6.25 * heightCm - 5 * age + 5;

  const multiplier = ACTIVITY_MULTIPLIERS[ctx.activityLevel ?? "sedentary"] ?? 1.2;
  let tdee = Math.round(bmr * multiplier);

  // Adjust for weight goal
  if (ctx.targetWeightKg && ctx.weightKg) {
    if (ctx.targetWeightKg < ctx.weightKg) {
      tdee = Math.max(tdee - 400, gender === "female" ? 1200 : 1500);
    } else if (ctx.targetWeightKg > ctx.weightKg) {
      tdee = tdee + 300;
    }
  }

  // Macro split (balanced: 30P / 40C / 30F)
  return {
    dailyCalories: tdee,
    proteinG: Math.round((tdee * 0.3) / 4),
    carbsG: Math.round((tdee * 0.4) / 4),
    fatG: Math.round((tdee * 0.3) / 9),
  };
}

// ─── BMI (Chinese adult standard, WS/T 428-2013) ─────────────────────────────

export type BmiCategory = "underweight" | "normal" | "overweight" | "obese";

export const BMI_BOUNDS = { underweight: 18.5, overweight: 24, obese: 28 } as const;

export function calculateBMI(heightCm?: number | null, weightKg?: number | null): number | null {
  if (!heightCm || !weightKg) return null;
  return Math.round((weightKg / (heightCm / 100) ** 2) * 10) / 10;
}

export function getBmiCategory(bmi: number): BmiCategory {
  if (bmi < BMI_BOUNDS.underweight) return "underweight";
  if (bmi < BMI_BOUNDS.overweight) return "normal";
  if (bmi < BMI_BOUNDS.obese) return "overweight";
  return "obese";
}
