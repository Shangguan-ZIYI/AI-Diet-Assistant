"use client";

import { useState } from "react";
import { mutate } from "swr";
import { mealKey, updateMealInPlans } from "@/hooks/useMealPlan";
import type { MealItemData } from "@/types/meal";

export type FeedbackType = "ate" | "dislike" | "too_complex" | "too_expensive" | "swap";
export type FeedbackResult = "swapped" | "saved" | "error";

/**
 * "ate" just records the meal. Every other type also asks the AI for a
 * replacement — this hook puts the new meal into the caches so both the detail
 * page and the home card show it right away.
 */
export function useFeedback(mealId: string) {
  const [pending, setPending] = useState<FeedbackType | null>(null);
  const [ate, setAte] = useState(false);
  const [result, setResult] = useState<FeedbackResult | null>(null);
  const [newMealName, setNewMealName] = useState<string | null>(null);

  async function submitFeedback(
    type: FeedbackType,
    note?: string
  ): Promise<{ result: FeedbackResult | null; meal: MealItemData | null }> {
    if (pending) return { result: null, meal: null };
    setPending(type);
    setResult(null);

    const finish = (r: FeedbackResult, meal: MealItemData | null = null) => {
      setResult(r);
      return { result: r, meal };
    };

    try {
      const res = await fetch(`/api/meals/${mealId}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, note }),
      });
      const json = await res.json().catch(() => null);

      if (!json?.success) return finish("error");

      if (type === "ate") {
        setAte(true);
        return finish("saved");
      }

      const newMeal: MealItemData | undefined = json.data?.newMeal;
      if (newMeal) {
        await mutate(mealKey(mealId), newMeal, false);
        await updateMealInPlans(newMeal);
        setAte(false); // "ate" referred to the previous meal
        setNewMealName(newMeal.dishName);
        return finish("swapped", newMeal);
      }

      return finish(json.data?.swapFailed ? "error" : "saved");
    } catch (err) {
      console.error("Feedback error:", err);
      return finish("error");
    } finally {
      setPending(null);
    }
  }

  return {
    submitFeedback,
    pending,
    ate,
    result,
    newMealName,
    clearResult: () => setResult(null),
  };
}
