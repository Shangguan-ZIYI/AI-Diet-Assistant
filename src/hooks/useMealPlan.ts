"use client";

import { useCallback, useRef, useState } from "react";
import useSWR, { mutate } from "swr";
import { useI18n } from "@/i18n/I18nProvider";
import { todayString } from "@/lib/utils";
import type { MealItemData, MealPlanData } from "@/types/meal";

/** API responses are `{ success, data }`; SWR caches the unwrapped `data`. */
export const fetcher = (url: string) =>
  fetch(url)
    .then((r) => r.json())
    .then((d) => d?.data ?? null);

export const planKey = (date: string) => `/api/meals?date=${date}`;
export const mealKey = (id: string) => `/api/meals/${id}`;
const isPlanKey = (key: unknown) => typeof key === "string" && key.startsWith("/api/meals?date=");

/** Put an updated meal into every cached plan (home cards update immediately). */
export function updateMealInPlans(updated: MealItemData) {
  return mutate<MealPlanData | null>(
    isPlanKey,
    (plan) => (plan ? { ...plan, meals: plan.meals.map((m) => (m.id === updated.id ? updated : m)) } : plan),
    { revalidate: false }
  );
}

export function useTodayMealPlan() {
  const { t } = useI18n();
  const date = todayString();
  const key = planKey(date);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  // Guards against double taps and React StrictMode's double-run effects —
  // each generation is three AI calls.
  const inFlight = useRef(false);

  const { data, error, isLoading } = useSWR<MealPlanData | null>(key, fetcher, {
    revalidateOnFocus: false,
  });

  const generatePlan = useCallback(
    async (force = false) => {
      if (inFlight.current) return;
      inFlight.current = true;
      setIsGenerating(true);
      setGenerateError(null);
      try {
        const res = await fetch("/api/ai/generate-plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ date, force }),
        });

        const text = await res.text();
        if (!text) {
          setGenerateError(t.api.emptyResponse);
          return;
        }

        let json;
        try {
          json = JSON.parse(text);
        } catch {
          setGenerateError(t.api.badResponse);
          return;
        }

        if (json.success) {
          await mutate(key, json.data, false);
        } else {
          setGenerateError(json.error?.message ?? t.api.generateFailedGeneric);
        }
      } catch (err) {
        console.error("Generate plan error:", err);
        setGenerateError(t.api.network);
      } finally {
        inFlight.current = false;
        setIsGenerating(false);
      }
    },
    [date, key, t]
  );

  return {
    plan: data,
    isLoading,
    isGenerating,
    generateError,
    error,
    generatePlan,
    date,
  };
}

export function useMealItem(id: string) {
  return useSWR<MealItemData | null>(id ? mealKey(id) : null, fetcher);
}
