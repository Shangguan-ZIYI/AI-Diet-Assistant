"use client";

import { useI18n } from "@/i18n/I18nProvider";

interface NutritionRingProps {
  planned: number;
  target: number;
}

export function NutritionRing({ planned, target }: NutritionRingProps) {
  const { t, fmt } = useI18n();
  const ratio = target > 0 ? planned / target : 0;
  const isOver = ratio > 1.1; // within ±10% of target counts as on target
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - Math.min(ratio, 1));
  const ringColor = isOver ? "#D97706" : "#2D9C7D";

  return (
    <div className="flex shrink-0 flex-col items-center">
      <div
        className="relative h-[112px] w-[112px]"
        role="img"
        aria-label={`${t.home.planned} ${planned} kcal / ${fmt(t.home.target, { n: target })}`}
      >
        <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100" aria-hidden>
          <circle cx="50" cy="50" r={radius} fill="none" stroke="#ECEAE4" strokeWidth="9" />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={ringColor}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset] duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden>
          <span className="text-[11px] font-medium text-warm-500">{t.home.planned}</span>
          <span className="text-2xl font-bold leading-tight tracking-tight tabular-nums text-warm-900">{planned}</span>
          <span className="text-[11px] text-warm-500">kcal</span>
        </div>
      </div>
      <p className="mt-1.5 text-xs tabular-nums text-warm-600" aria-hidden>
        {fmt(t.home.target, { n: target })}
      </p>
      {isOver && <p className="text-[11px] font-semibold text-amber-700">{t.home.over}</p>}
    </div>
  );
}
