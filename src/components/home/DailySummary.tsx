"use client";

import { useI18n } from "@/i18n/I18nProvider";
import { NutritionRing } from "@/components/home/NutritionRing";
import type { NutritionTargets } from "@/lib/nutrition";
import type { MealItemData } from "@/types/meal";

const MACROS = [
  { key: "proteinG", label: "protein", bar: "bg-sky-500", track: "bg-sky-100" },
  { key: "carbsG", label: "carbs", bar: "bg-amber-500", track: "bg-amber-100" },
  { key: "fatG", label: "fat", bar: "bg-rose-400", track: "bg-rose-100" },
] as const;

/** Today's planned calories vs target, plus protein / carbs / fat vs their targets. */
export function DailySummary({ meals, targets }: { meals: MealItemData[]; targets: NutritionTargets }) {
  const { t } = useI18n();

  const total = (key: "calories" | "proteinG" | "carbsG" | "fatG") =>
    Math.round(meals.reduce((sum, m) => sum + (Number(m.nutrition?.[key]) || 0), 0));

  const calories = total("calories");
  if (calories <= 0) return null;

  return (
    <section className="rounded-3xl border border-warm-200/70 bg-white p-4 shadow-card animate-slide-up">
      <h2 className="mb-3 text-sm font-semibold text-warm-900">{t.home.todaySummary}</h2>
      <div className="flex items-center gap-5">
        <NutritionRing planned={calories} target={targets.dailyCalories} />
        <dl className="min-w-0 flex-1 space-y-3">
          {MACROS.map(({ key, label, bar, track }) => {
            const value = total(key);
            const target = targets[key];
            const ratio = target > 0 ? Math.min(value / target, 1) : 0;
            return (
              <div key={key}>
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-xs font-medium text-warm-600">{t.nutrition[label]}</dt>
                  <dd className="text-xs tabular-nums text-warm-500">
                    <span className="font-semibold text-warm-900">{value}</span> / {target}g
                  </dd>
                </div>
                <div className={`mt-1.5 h-1.5 overflow-hidden rounded-full ${track}`} aria-hidden>
                  <div
                    className={`h-full rounded-full transition-[width] duration-700 ease-out ${bar}`}
                    style={{ width: `${ratio * 100}%` }}
                  />
                </div>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
