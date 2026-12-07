"use client";

import { use, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  ChefHat,
  ChevronDown,
  CircleCheck,
  CircleExclamationPoint,
  Clock,
  Flame,
  History,
  LoaderCircle,
  Repeat2,
  SearchX,
  Shuffle,
  Sparkles,
  ThumbsDown,
  Users,
  Wallet,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { useMealItem } from "@/hooks/useMealPlan";
import { useFeedback, type FeedbackType } from "@/hooks/useFeedback";
import { useMealSwap } from "@/hooks/useMealSwap";
import { TopBar } from "@/components/layout/TopBar";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageLoader } from "@/components/shared/LoadingSpinner";
import { SlotBadge, slotTheme } from "@/components/shared/SlotTheme";
import { StatusCard } from "@/components/shared/StatusCard";
import { FloatingNotice } from "@/components/shared/FloatingNotice";
import { Button, buttonClasses } from "@/components/ui/Button";
import { formatAmount, splitMealTitle } from "@/lib/meal-display";
import { cn } from "@/lib/utils";
import type { CookingStep, DishItem, Ingredient } from "@/types/meal";

// ─── Recipe building blocks ──────────────────────────────────────────────────

function IngredientList({ items }: { items: Ingredient[] }) {
  if (!items?.length) return null;
  return (
    <ul className="divide-y divide-dashed divide-warm-200">
      {items.map((item, i) => (
        <li key={`${item.name}-${i}`} className="flex items-baseline justify-between gap-4 py-2.5 text-sm">
          <span className="text-warm-800">{item.name}</span>
          <span className="shrink-0 tabular-nums text-warm-500">{formatAmount(item.amount, item.unit)}</span>
        </li>
      ))}
    </ul>
  );
}

function StepList({ steps }: { steps: CookingStep[] }) {
  if (!steps?.length) return null;
  return (
    <ol className="space-y-3.5">
      {steps.map((step, i) => (
        <li key={i} className="flex gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-800">
            {i + 1}
          </span>
          <p className="pt-1 text-sm leading-relaxed text-warm-700">{step.description}</p>
        </li>
      ))}
    </ol>
  );
}

function Collapsible({
  header,
  defaultOpen = false,
  children,
}: {
  header: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();
  return (
    <div className="overflow-hidden rounded-3xl border border-warm-200/70 bg-white shadow-card">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full cursor-pointer items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-warm-50"
      >
        <span className="flex min-w-0 flex-1 items-center gap-2">{header}</span>
        <ChevronDown className={cn("h-5 w-5 shrink-0 text-warm-400 transition-transform duration-200", open && "rotate-180")} aria-hidden />
      </button>
      {open && (
        <div id={panelId} className="border-t border-warm-100 px-4 pb-4 pt-1 animate-fade-in">
          {children}
        </div>
      )}
    </div>
  );
}

function DishSection({ dish, defaultOpen }: { dish: DishItem; defaultOpen: boolean }) {
  const { t } = useI18n();
  return (
    <Collapsible
      defaultOpen={defaultOpen}
      header={
        <>
          {dish.role && (
            <span className="shrink-0 rounded-full bg-primary-50 px-2 py-0.5 text-[11px] font-semibold text-primary-700">
              {dish.role}
            </span>
          )}
          <span className="truncate text-[15px] font-semibold text-warm-900">{dish.dishName}</span>
          {dish.cookMethod && <span className="shrink-0 text-xs text-warm-500">· {dish.cookMethod}</span>}
        </>
      }
    >
      {dish.ingredients?.length > 0 && (
        <>
          <h4 className="mb-0.5 mt-3 text-xs font-semibold uppercase tracking-wider text-warm-500">{t.meal.ingredients}</h4>
          <IngredientList items={dish.ingredients} />
        </>
      )}
      {dish.steps?.length > 0 && (
        <>
          <h4 className="mb-3 mt-4 text-xs font-semibold uppercase tracking-wider text-warm-500">{t.meal.steps}</h4>
          <StepList steps={dish.steps} />
        </>
      )}
    </Collapsible>
  );
}

function MetaChip({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold text-warm-800 shadow-sm">
      <Icon className="h-3.5 w-3.5 text-warm-500" aria-hidden />
      {children}
    </span>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

const REASONS: Array<{ type: Exclude<FeedbackType, "ate">; icon: LucideIcon }> = [
  { type: "dislike", icon: ThumbsDown },
  { type: "too_complex", icon: Workflow },
  { type: "too_expensive", icon: Wallet },
  { type: "swap", icon: Shuffle },
];

type Notice = { tone: "success" | "error" | "neutral"; title: string };

export default function MealDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t, fmt } = useI18n();
  const { data: meal, isLoading } = useMealItem(id);
  const feedback = useFeedback(id);
  const swap = useMealSwap(id);
  const [notice, setNotice] = useState<Notice | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(noticeTimer.current), []);

  function showNotice(next: Notice) {
    clearTimeout(noticeTimer.current);
    setNotice(next);
    noticeTimer.current = setTimeout(() => setNotice(null), 3500);
  }

  // Replacing a meal calls the AI (10–20 s) — everything else waits
  const busy = (feedback.pending !== null && feedback.pending !== "ate") || swap.isSwapping;

  async function onReason(type: Exclude<FeedbackType, "ate">) {
    const { result, meal: next } = await feedback.submitFeedback(type);
    if (result === "swapped" && next) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      showNotice({ tone: "success", title: fmt(t.meal.swapped, { name: next.dishName }) });
    } else if (result === "saved") {
      showNotice({ tone: "neutral", title: t.meal.feedbackSaved });
    } else if (result === "error") {
      showNotice({ tone: "error", title: t.meal.swapFailed });
    }
  }

  async function onSwapAlternative(index: number) {
    const { meal: next, error } = await swap.swapToAlternative(index);
    if (next) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      showNotice({ tone: "success", title: fmt(t.meal.swapped, { name: next.dishName }) });
    } else if (error) {
      showNotice({ tone: "error", title: error });
    }
  }

  if (isLoading) {
    return (
      <>
        <TopBar showBack />
        <PageLoader />
      </>
    );
  }

  if (!meal) {
    return (
      <>
        <TopBar title={t.meal.title} showBack />
        <PageContainer>
          <StatusCard icon={<SearchX className="h-7 w-7" aria-hidden />} title={t.meal.notFound} className="mt-6">
            <Link href="/home" className={buttonClasses({ variant: "outline" })}>
              {t.meal.backHome}
            </Link>
          </StatusCard>
        </PageContainer>
      </>
    );
  }

  const slotLabel = t.slots[meal.slot as keyof typeof t.slots] ?? meal.slot;
  const theme = slotTheme(meal.slot);
  const { main, rest } = splitMealTitle(meal.dishName);
  const dishes = meal.dishes ?? [];
  const n = meal.nutrition ?? { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 };
  const difficulty = meal.difficulty === "easy" || meal.difficulty === "medium" || meal.difficulty === "hard" ? meal.difficulty : null;

  // Share of energy from each macro (4 / 4 / 9 kcal per gram)
  const energy = { protein: (n.proteinG || 0) * 4, carbs: (n.carbsG || 0) * 4, fat: (n.fatG || 0) * 9 };
  const energyTotal = energy.protein + energy.carbs + energy.fat;

  const nutritionTiles = [
    { label: t.nutrition.calories, value: n.calories, unit: "kcal", tone: "bg-orange-50 text-orange-800" },
    { label: t.nutrition.protein, value: n.proteinG, unit: "g", tone: "bg-sky-50 text-sky-800" },
    { label: t.nutrition.carbs, value: n.carbsG, unit: "g", tone: "bg-amber-50 text-amber-900" },
    { label: t.nutrition.fat, value: n.fatG, unit: "g", tone: "bg-rose-50 text-rose-800" },
  ];

  return (
    <>
      <TopBar title={slotLabel} showBack />
      <PageContainer className="space-y-6" aria-busy={busy}>
        {/* Header */}
        <section className={cn("rounded-3xl border bg-gradient-to-br p-5 shadow-card animate-fade-in", theme.card)}>
          <div className="flex items-center gap-2.5">
            <SlotBadge slot={meal.slot} />
            <span className="text-sm font-semibold text-warm-700">{slotLabel}</span>
          </div>
          <h1 className="mt-3 text-[26px] font-bold leading-tight tracking-tight text-warm-900 text-balance">{main}</h1>
          {rest && <p className="mt-1 text-[15px] text-warm-600">{rest}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            {!!n.calories && <MetaChip icon={Flame}>{n.calories} kcal</MetaChip>}
            {!!meal.cookTimeMinutes && <MetaChip icon={Clock}>{fmt(t.common.minutes, { n: meal.cookTimeMinutes })}</MetaChip>}
            {difficulty && <MetaChip icon={ChefHat}>{t.difficulty[difficulty]}</MetaChip>}
            {meal.servings > 0 && <MetaChip icon={Users}>{fmt(t.common.servings, { n: meal.servings })}</MetaChip>}
          </div>
          {meal.tags?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {meal.tags.map((tag) => (
                <span key={tag} className="rounded-full border border-white/60 bg-white/50 px-2.5 py-0.5 text-[11px] font-medium text-warm-700">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Why */}
        {meal.recommendReason && (
          <section className="rounded-3xl border border-primary-100 bg-primary-50/70 p-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-primary-800">
              <Sparkles className="h-4 w-4" aria-hidden />
              {t.meal.why}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-primary-900/90 text-pretty">{meal.recommendReason}</p>
          </section>
        )}

        {/* Nutrition */}
        <section aria-labelledby="nutrition-title">
          <h2 id="nutrition-title" className="mb-3 text-base font-bold tracking-tight text-warm-900">
            {t.nutrition.title}
          </h2>
          <dl className="grid grid-cols-4 gap-2">
            {nutritionTiles.map(({ label, value, unit, tone }) => (
              <div key={label} className={cn("rounded-2xl px-2 py-3 text-center", tone)}>
                <dd className="text-lg font-bold leading-none tabular-nums">{value ?? "–"}</dd>
                <span className="mt-1 block text-[10px] opacity-75">{unit}</span>
                <dt className="mt-1 text-[11px] font-medium">{label}</dt>
              </div>
            ))}
          </dl>
          {energyTotal > 0 && (
            <div className="mt-3" aria-hidden>
              <div className="flex h-2 overflow-hidden rounded-full bg-warm-100">
                <span className="bg-sky-500" style={{ width: `${(energy.protein / energyTotal) * 100}%` }} />
                <span className="bg-amber-500" style={{ width: `${(energy.carbs / energyTotal) * 100}%` }} />
                <span className="bg-rose-400" style={{ width: `${(energy.fat / energyTotal) * 100}%` }} />
              </div>
              <div className="mt-1.5 flex justify-between text-[11px] tabular-nums text-warm-500">
                <span>{t.nutrition.protein} {Math.round((energy.protein / energyTotal) * 100)}%</span>
                <span>{t.nutrition.carbs} {Math.round((energy.carbs / energyTotal) * 100)}%</span>
                <span>{t.nutrition.fat} {Math.round((energy.fat / energyTotal) * 100)}%</span>
              </div>
            </div>
          )}
        </section>

        {/* Recipe — per dish when available, flat lists for older meals */}
        {(dishes.length > 0 || meal.ingredients?.length > 0 || meal.cookingSteps?.length > 0) && (
          <section aria-labelledby="recipe-title" className="space-y-2.5">
            <h2 id="recipe-title" className="mb-3 text-base font-bold tracking-tight text-warm-900">
              {t.meal.recipe}
            </h2>
            {dishes.length > 0 ? (
              dishes.map((dish, i) => <DishSection key={`${meal.dishName}-${i}`} dish={dish} defaultOpen={i === 0} />)
            ) : (
              <>
                {meal.ingredients?.length > 0 && (
                  <Collapsible defaultOpen header={<span className="text-[15px] font-semibold text-warm-900">{fmt(t.meal.ingredientsCount, { n: meal.ingredients.length })}</span>}>
                    <IngredientList items={meal.ingredients} />
                  </Collapsible>
                )}
                {meal.cookingSteps?.length > 0 && (
                  <Collapsible header={<span className="text-[15px] font-semibold text-warm-900">{fmt(t.meal.stepsCount, { n: meal.cookingSteps.length })}</span>}>
                    <div className="pt-3">
                      <StepList steps={meal.cookingSteps} />
                    </div>
                  </Collapsible>
                )}
              </>
            )}
          </section>
        )}

        {/* Alternatives */}
        {meal.alternatives?.length > 0 && (
          <section aria-labelledby="alternatives-title">
            <h2 id="alternatives-title" className="mb-3 text-base font-bold tracking-tight text-warm-900">
              {t.meal.alternativesTitle}
            </h2>
            <ul className="space-y-2">
              {meal.alternatives.map((alt, i) => {
                const swappingThis = swap.swappingIndex === i;
                return (
                  <li key={`${alt.mealTitle}-${i}`}>
                    <button
                      type="button"
                      onClick={() => onSwapAlternative(i)}
                      disabled={busy}
                      aria-busy={swappingThis || undefined}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-warm-200/70 bg-white p-3.5 text-left shadow-card transition-colors hover:border-primary-200 hover:bg-primary-50/40 disabled:cursor-wait disabled:opacity-60"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-1.5 text-sm font-semibold text-warm-900">
                          {alt.previous && <History className="h-3.5 w-3.5 shrink-0 text-warm-500" aria-label={t.mealCard.previous} />}
                          <span className="truncate">{alt.mealTitle ?? alt.dishName}</span>
                        </p>
                        {(alt.difference || alt.reason) && (
                          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-warm-600">{alt.difference || alt.reason}</p>
                        )}
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        {!!alt.nutrition?.calories && (
                          <span className="text-[11px] tabular-nums text-warm-500">{alt.nutrition.calories} kcal</span>
                        )}
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700">
                          {swappingThis ? (
                            <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden />
                          ) : (
                            <Repeat2 className="h-3.5 w-3.5" aria-hidden />
                          )}
                          {t.meal.switchToThis}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Feedback */}
        <section aria-labelledby="feedback-title">
          <h2 id="feedback-title" className="mb-3 text-base font-bold tracking-tight text-warm-900">
            {t.meal.feedbackTitle}
          </h2>

          {feedback.ate ? (
            <div className="flex items-center gap-3 rounded-3xl border border-primary-200 bg-primary-50 p-4 animate-pop" role="status">
              <CircleCheck className="h-9 w-9 shrink-0 text-primary-600" aria-hidden />
              <div>
                <p className="text-[15px] font-semibold text-primary-900">{t.meal.ateDone}</p>
                <p className="mt-0.5 text-xs text-primary-800/80">{t.meal.ateDoneDesc}</p>
              </div>
            </div>
          ) : (
            <Button
              onClick={() => feedback.submitFeedback("ate")}
              loading={feedback.pending === "ate"}
              disabled={busy}
              icon={<Check className="h-[18px] w-[18px]" strokeWidth={2.5} aria-hidden />}
            >
              {t.meal.ate}
            </Button>
          )}

          <div className="mt-3 rounded-3xl border border-warm-200/70 bg-white p-4 shadow-card">
            <p className="text-sm text-warm-700">{t.meal.swapPrompt}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {REASONS.map(({ type, icon: Icon }) => {
                const pendingThis = feedback.pending === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => onReason(type)}
                    disabled={busy || feedback.pending !== null}
                    aria-busy={pendingThis || undefined}
                    className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-warm-200 bg-warm-50 px-3 text-sm font-semibold text-warm-800 transition-colors hover:border-warm-300 hover:bg-warm-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {pendingThis ? (
                      <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
                    ) : (
                      <Icon className="h-4 w-4 text-warm-500" aria-hidden />
                    )}
                    {t.meal.reasons[type]}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <p className="px-2 text-center text-[11px] leading-relaxed text-warm-500">{t.common.aiDisclaimer}</p>
      </PageContainer>

      {busy ? (
        <FloatingNotice
          icon={<LoaderCircle className="h-5 w-5 animate-spin" aria-hidden />}
          title={t.meal.swapping}
          description={t.meal.swappingHint}
        />
      ) : (
        notice && (
          <FloatingNotice
            tone={notice.tone}
            icon={
              notice.tone === "error" ? (
                <CircleExclamationPoint className="h-5 w-5" aria-hidden />
              ) : (
                <CircleCheck className="h-5 w-5" aria-hidden />
              )
            }
            title={notice.title}
          />
        )
      )}
    </>
  );
}
