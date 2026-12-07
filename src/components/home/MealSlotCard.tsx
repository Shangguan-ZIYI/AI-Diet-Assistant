"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChefHat, ChevronRight, Clock, Flame, History, LoaderCircle, Repeat2 } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { useMealSwap } from "@/hooks/useMealSwap";
import { SlotBadge, slotTheme } from "@/components/shared/SlotTheme";
import { splitMealTitle } from "@/lib/meal-display";
import { cn } from "@/lib/utils";
import type { MealItemData, AlternativeMeal } from "@/types/meal";

interface MealSlotCardProps {
  slot: string;
  meal?: MealItemData;
  loading?: boolean;
  /** Stagger the entrance animation */
  index?: number;
}

const MAX_ALTERNATIVES = 3;

function MetaRow({ calories, minutes, difficulty }: { calories?: number; minutes?: number | null; difficulty?: string | null }) {
  const { t, fmt } = useI18n();
  const level = difficulty === "easy" || difficulty === "medium" || difficulty === "hard" ? difficulty : null;
  if (!calories && !minutes && !level) return null;
  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-warm-600">
      {!!calories && (
        <span className="flex items-center gap-1 tabular-nums">
          <Flame className="h-3.5 w-3.5 text-orange-500" aria-hidden />
          {calories} kcal
        </span>
      )}
      {!!minutes && (
        <span className="flex items-center gap-1">
          <Clock className="h-3.5 w-3.5 text-warm-500" aria-hidden />
          {fmt(t.common.minutes, { n: minutes })}
        </span>
      )}
      {level && (
        <span className="flex items-center gap-1">
          <ChefHat className="h-3.5 w-3.5 text-warm-500" aria-hidden />
          {t.difficulty[level]}
        </span>
      )}
    </div>
  );
}

function MealTitle({ title }: { title: string }) {
  const { main, rest } = splitMealTitle(title);
  return (
    <>
      <h3 className="text-[17px] font-semibold leading-snug text-warm-900 text-pretty">{main}</h3>
      {rest && <p className="mt-0.5 line-clamp-1 text-sm text-warm-600">{rest}</p>}
    </>
  );
}

export function MealSlotCard({ slot, meal, loading, index = 0 }: MealSlotCardProps) {
  const { t, fmt } = useI18n();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const { swapToAlternative, swappingIndex, isSwapping, error, clearError } = useMealSwap(meal?.id);

  const alternatives = meal?.alternatives?.slice(0, MAX_ALTERNATIVES) ?? [];
  const totalSlides = 1 + alternatives.length;
  const slotLabel = t.slots[slot as keyof typeof t.slots] ?? slot;

  const slideOffset = useCallback((i: number) => {
    const el = scrollRef.current;
    const slides = el ? (Array.from(el.children) as HTMLElement[]) : [];
    if (!el || !slides[i]) return 0;
    return slides[i].offsetLeft - (slides[0]?.offsetLeft ?? 0);
  }, []);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    let best = 0;
    let bestDistance = Infinity;
    for (let i = 0; i < el.children.length; i++) {
      const distance = Math.abs(slideOffset(i) - el.scrollLeft);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = i;
      }
    }
    setActiveIdx(best);
  }, [slideOffset]);

  const scrollTo = useCallback(
    (i: number) => scrollRef.current?.scrollTo({ left: slideOffset(i), behavior: "smooth" }),
    [slideOffset]
  );

  // A different main meal (after a swap or a new plan) → back to the first card
  const mealSignature = meal ? `${meal.id}:${meal.dishName}` : "";
  useEffect(() => {
    scrollRef.current?.scrollTo({ left: 0 });
    setActiveIdx(0);
  }, [mealSignature]);

  async function handleSwap(i: number) {
    clearError();
    await swapToAlternative(i);
  }

  if (loading) {
    return (
      <div className="rounded-3xl border border-warm-200/70 bg-white p-4" aria-hidden>
        <div className="flex animate-pulse items-center gap-2.5">
          <div className="h-9 w-9 rounded-full bg-warm-100" />
          <div className="h-3.5 w-14 rounded-full bg-warm-100" />
        </div>
        <div className="mt-3.5 h-5 w-2/3 animate-pulse rounded-full bg-warm-100" />
        <div className="mt-2 h-3.5 w-1/2 animate-pulse rounded-full bg-warm-100" />
        <div className="mt-3.5 flex gap-3">
          <div className="h-3 w-16 animate-pulse rounded-full bg-warm-100" />
          <div className="h-3 w-12 animate-pulse rounded-full bg-warm-100" />
        </div>
      </div>
    );
  }

  if (!meal) {
    return (
      <div className="flex items-center gap-3 rounded-3xl border border-dashed border-warm-300 bg-warm-50 p-4">
        <SlotBadge slot={slot} />
        <div>
          <p className="text-sm font-semibold text-warm-700">{slotLabel}</p>
          <p className="text-xs text-warm-500">{t.mealCard.empty}</p>
        </div>
      </div>
    );
  }

  const theme = slotTheme(slot);
  const cardClass = cn("h-full rounded-3xl border bg-gradient-to-br p-4 shadow-card", theme.card);
  const hasAlternatives = alternatives.length > 0;

  return (
    <div className="animate-slide-up" style={{ animationDelay: `${index * 70}ms` }}>
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className={cn(
          "scrollbar-hide relative flex snap-x snap-mandatory gap-3 overflow-x-auto",
          // bleed to the screen edge so the next card can peek in
          hasAlternatives && "-mx-4 scroll-px-4 px-4"
        )}
      >
        {/* Main meal → detail page */}
        <Link
          href={`/meal/${meal.id}`}
          className={cn("block shrink-0 snap-start transition-transform active:scale-[0.99]", hasAlternatives ? "w-[86%]" : "w-full")}
        >
          <article className={cardClass}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <SlotBadge slot={slot} />
                <span className="text-sm font-semibold text-warm-700">{slotLabel}</span>
                {hasAlternatives && (
                  <span className="rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-primary-700">
                    {t.mealCard.recommended}
                  </span>
                )}
              </div>
              <ChevronRight className="h-5 w-5 text-warm-400" aria-hidden />
            </div>
            <div className="mt-3">
              <MealTitle title={meal.dishName} />
            </div>
            <MetaRow calories={meal.nutrition?.calories} minutes={meal.cookTimeMinutes} difficulty={meal.difficulty} />
            {meal.tags?.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {meal.tags.slice(0, 3).map((tag) => (
                  <span key={tag} className="rounded-full bg-white/75 px-2.5 py-0.5 text-[11px] font-medium text-warm-700">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </article>
        </Link>

        {/* Alternatives → tap to make it the main meal */}
        {alternatives.map((alt: AlternativeMeal, i: number) => {
          const swappingThis = swappingIndex === i;
          return (
            <button
              key={`${alt.mealTitle}-${i}`}
              type="button"
              onClick={() => handleSwap(i)}
              disabled={isSwapping}
              aria-busy={swappingThis || undefined}
              className="block w-[86%] shrink-0 cursor-pointer snap-start text-left disabled:cursor-wait"
            >
              <article className={cn(cardClass, "flex flex-col bg-none bg-white", isSwapping && !swappingThis && "opacity-60")}>
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1 rounded-full bg-warm-100 px-2 py-0.5 text-[11px] font-semibold text-warm-700">
                    {alt.previous && <History className="h-3 w-3" aria-hidden />}
                    {alt.previous ? t.mealCard.previous : fmt(t.mealCard.option, { n: i + 1 })}
                  </span>
                  <span className="text-xs text-warm-500">{slotLabel}</span>
                </div>
                <div className="mt-3">
                  <MealTitle title={alt.mealTitle ?? alt.dishName ?? ""} />
                </div>
                {(alt.difference || alt.reason) && (
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-warm-600">{alt.difference || alt.reason}</p>
                )}
                <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                  <span className="text-xs tabular-nums text-warm-500">
                    {alt.nutrition?.calories ? `${alt.nutrition.calories} kcal` : ""}
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold",
                      swappingThis ? "bg-primary-600 text-white" : "bg-primary-50 text-primary-700"
                    )}
                  >
                    {swappingThis ? (
                      <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden />
                    ) : (
                      <Repeat2 className="h-3.5 w-3.5" aria-hidden />
                    )}
                    {swappingThis ? t.mealCard.switching : t.mealCard.tapToSwitch}
                  </span>
                </div>
              </article>
            </button>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="mt-2 text-center text-xs font-medium text-red-600">
          {error}
        </p>
      )}

      {hasAlternatives && (
        <div className="mt-2.5 flex items-center justify-center gap-2">
          <div className="flex items-center">
            {Array.from({ length: totalSlides }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => scrollTo(i)}
                aria-label={fmt(t.mealCard.slideLabel, { slot: slotLabel, n: i + 1 })}
                aria-current={i === activeIdx || undefined}
                className="flex h-6 cursor-pointer items-center px-[3px]"
              >
                <span
                  className={cn(
                    "block h-1.5 rounded-full transition-all duration-300",
                    i === activeIdx ? "w-4 bg-primary-600" : "w-1.5 bg-warm-300"
                  )}
                />
              </button>
            ))}
          </div>
          {activeIdx === 0 && <span className="text-[11px] text-warm-500">{t.mealCard.swipeHint}</span>}
        </div>
      )}
    </div>
  );
}
