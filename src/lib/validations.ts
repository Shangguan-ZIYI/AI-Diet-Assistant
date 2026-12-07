import { z } from "zod";
import type { Dictionary } from "@/i18n";
import { fieldLabel } from "@/lib/profile-options";
import { format } from "@/i18n/config";

// Custom messages are keys into `t.validation` (see localizeZodError), so API
// errors come back in the user's language.

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const RegisterSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, "identifierRequired")
    .refine(
      (v) => /^1[3-9]\d{9}$/.test(v) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      "identifierInvalid"
    ),
  password: z.string().min(6, "passwordMin").max(100),
  name: z.string().trim().min(1, "nameRequired").max(50).optional(),
});

export const LoginSchema = z.object({
  identifier: z.string().min(1, "identifierRequired"),
  password: z.string().min(1, "passwordRequired"),
});

/** First zod issue → a message in the user's language. */
export function localizeZodError(error: z.ZodError, t: Dictionary): string {
  const issue = error.errors[0];
  if (!issue) return t.api.invalidInput;
  const custom = (t.validation as Record<string, string>)[issue.message];
  if (custom) return custom;
  const field = issue.path[0];
  return field != null ? format(t.api.invalidField, { field: fieldLabel(t, String(field)) }) : t.api.invalidInput;
}

// ─── Unified User Profile ────────────────────────────────────────────────────
// All fields optional/nullable to support partial updates from any source
// (manual form, AI survey, or individual field edits)

export const UserProfileSchema = z.object({
  // basicInfo
  age: z.number().int().min(1).max(120).optional().nullable(),
  gender: z.enum(["male", "female", "other"]).optional().nullable(),
  heightCm: z.number().min(50).max(300).optional().nullable(),
  weightKg: z.number().min(10).max(500).optional().nullable(),
  targetWeightKg: z.number().min(10).max(500).optional().nullable(),
  activityLevel: z
    .enum(["sedentary", "light", "moderate", "active", "very_active"])
    .optional()
    .nullable(),

  // healthMetrics
  bloodSugarMmol: z.number().min(0).max(30).optional().nullable(),
  bloodPressureSys: z.number().int().min(60).max(250).optional().nullable(),
  bloodPressureDia: z.number().int().min(40).max(150).optional().nullable(),
  bodyFatPercent: z.number().min(0).max(80).optional().nullable(),
  uricAcidUmol: z.number().min(0).max(1000).optional().nullable(),
  cholesterolMmol: z.number().min(0).max(20).optional().nullable(),
  chronicDiseases: z.array(z.string()).optional(),

  // dietaryRestrictions (4-level severity)
  allergies: z.array(z.string()).optional(),
  medicalRestrictions: z.array(z.string()).optional(),
  forbiddenIngredients: z.array(z.string()).optional(),
  avoidIngredients: z.array(z.string()).optional(),
  doctorNotes: z.string().max(500).optional().nullable(),

  // dietaryPreferences
  tastePref: z.array(z.string()).optional(),
  cuisinePref: z.array(z.string()).optional(),
  dietStyle: z.string().optional().nullable(),
  staplePreference: z.string().optional().nullable(),
  proteinPreference: z.array(z.string()).optional(),
  cookingMethodPref: z.array(z.string()).optional(),

  // lifestyleContext
  budgetPerMeal: z.number().int().min(5).max(500).optional().nullable(),
  cookingAbility: z.string().optional().nullable(),
  maxCookTimeMinutes: z.number().int().min(5).max(180).optional().nullable(),
  usualDiningPeople: z.number().int().min(1).max(10).optional().nullable(),

  // healthGoals
  healthGoals: z.array(z.string()).optional(),
});

// ─── Survey Extracted Result ─────────────────────────────────────────────────
// Matches the full structure AI can extract from conversation.
// Same shape as UserProfileSchema but used for survey-specific validation.

export const SurveyExtractedResultSchema = UserProfileSchema.extend({
  notes: z.string().optional().nullable(),
});

// ─── Meal Feedback ────────────────────────────────────────────────────────────

export const MealFeedbackSchema = z.object({
  type: z.enum(["ate", "dislike", "too_complex", "too_expensive", "swap"]),
  note: z.string().max(200).optional(),
});

// ─── Types ────────────────────────────────────────────────────────────────────

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type UserProfileInput = z.infer<typeof UserProfileSchema>;
export type SurveyExtractedResult = z.infer<typeof SurveyExtractedResultSchema>;
export type MealFeedbackInput = z.infer<typeof MealFeedbackSchema>;
