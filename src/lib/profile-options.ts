// Stored option values for the health profile.
//
// These values never change with the UI language — several are keys in the
// safety rules (lib/safety.ts) — so existing data keeps working in both languages.
// Display labels live in the dictionaries under `t.options.*`.

import { format, joinList, optionLabel, type Dictionary } from "@/i18n";

export const CHRONIC_DISEASES = [
  "diabetes",
  "hypertension",
  "hyperlipidemia",
  "gout",
  "obesity",
  "heart_disease",
  "kidney_disease",
] as const;

export const COMMON_ALLERGENS = ["花生", "坚果", "海鲜", "鱼", "鸡蛋", "牛奶", "小麦", "大豆", "芒果", "桃子"] as const;

export const ACTIVITY_LEVELS = ["sedentary", "light", "moderate", "active"] as const;

export const MEDICAL_RESTRICTIONS = ["控糖", "低盐", "低嘌呤", "少辛辣", "低脂", "高纤维"] as const;

export const HEALTH_GOALS = ["减脂", "控糖", "控血压", "增肌", "规律饮食", "维持健康"] as const;

/** Fields the AI needs before it can calculate nutrition targets. */
export const CRITICAL_FIELDS = ["age", "gender", "heightCm", "weightKg"] as const;

/** Valid ranges, mirrored from UserProfileSchema in lib/validations.ts */
export const RANGES = {
  age: { min: 1, max: 120 },
  heightCm: { min: 50, max: 300 },
  weightKg: { min: 10, max: 500 },
  bloodSugarMmol: { min: 0, max: 30 },
  bloodPressureSys: { min: 60, max: 250 },
  bloodPressureDia: { min: 40, max: 150 },
} as const;

type FieldKey = keyof Dictionary["fields"];

/** Localized name of a profile field, falling back to the raw key. */
export function fieldLabel(t: Dictionary, field: string): string {
  return (t.fields as Record<string, string>)[field] ?? field;
}

const VALUE_LABELS: Partial<Record<FieldKey, (t: Dictionary) => Record<string, string>>> = {
  gender: (t) => t.options.gender,
  activityLevel: (t) => t.options.activity,
  chronicDiseases: (t) => t.options.chronic,
  allergies: (t) => t.options.allergens,
  medicalRestrictions: (t) => t.options.restrictions,
  healthGoals: (t) => t.options.goals,
  dietStyle: (t) => t.options.dietStyle,
  cookingAbility: (t) => t.options.cooking,
  staplePreference: (t) => t.options.staple,
};

/** Human-readable value for any profile field, e.g. "balanced" → "均衡饮食" / "Balanced". */
export function formatProfileValue(t: Dictionary, field: string, value: unknown): string {
  if (value == null || value === "") return t.survey.notSet;

  const map = VALUE_LABELS[field as FieldKey]?.(t);
  const label = (v: unknown) => (map ? optionLabel(map, String(v)) : String(v));

  if (Array.isArray(value)) {
    return value.length > 0 ? joinList(t, value.map(label)) : t.survey.none;
  }

  switch (field) {
    case "age":
      return format(t.common.years, { n: String(value) });
    case "heightCm":
      return `${value} cm`;
    case "weightKg":
    case "targetWeightKg":
      return `${value} kg`;
    case "bloodSugarMmol":
      return `${value} mmol/L`;
    case "bloodPressureSys":
    case "bloodPressureDia":
      return `${value} mmHg`;
    case "budgetPerMeal":
      return format(t.common.yuan, { n: String(value) });
    case "maxCookTimeMinutes":
      return format(t.common.minutes, { n: String(value) });
    case "usualDiningPeople":
      return Number(value) === 1 ? t.common.onePerson : format(t.common.people, { n: String(value) });
    default:
      return label(value);
  }
}
