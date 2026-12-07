"use client";

import { useState } from "react";
import { mutate } from "swr";
import { useI18n } from "@/i18n/I18nProvider";
import { mealKey, updateMealInPlans } from "@/hooks/useMealPlan";
import type { MealItemData } from "@/types/meal";

/**
 * Switch a meal to one of its alternatives. Fresh AI alternatives need their
 * recipe generated (10–20 s); a "previous" alternative switches back instantly.
 */
export function useMealSwap(mealId: string | undefined) {
  const { t } = useI18n();
  const [swappingIndex, setSwappingIndex] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function swapToAlternative(index: number): Promise<{ meal: MealItemData | null; error: string | null }> {
    if (!mealId || swappingIndex !== null) return { meal: null, error: null };
    setSwappingIndex(index);
    setError(null);

    const fail = (message: string) => {
      setError(message);
      return { meal: null, error: message };
    };

    try {
      const res = await fetch(`/api/meals/${mealId}/swap-alternative`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alternativeIndex: index }),
      });
      const json = await res.json().catch(() => null);

      if (!json?.success) return fail(json?.error?.message ?? t.mealCard.switchFailed);

      const updated: MealItemData = json.data;
      await mutate(mealKey(mealId), updated, false);
      await updateMealInPlans(updated);
      return { meal: updated, error: null };
    } catch (err) {
      console.error("Swap alternative error:", err);
      return fail(t.api.network);
    } finally {
      setSwappingIndex(null);
    }
  }

  return {
    swapToAlternative,
    swappingIndex,
    isSwapping: swappingIndex !== null,
    error,
    clearError: () => setError(null),
  };
}
