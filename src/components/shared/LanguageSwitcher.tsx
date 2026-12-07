"use client";

import { Languages } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import type { Locale } from "@/i18n/config";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { cn } from "@/lib/utils";

// Each language is always labelled in itself, so someone who can't read the
// current UI language can still find their own.
const NATIVE_NAME: Record<Locale, string> = { zh: "中文", en: "English" };
const LANG_ATTR: Record<Locale, string> = { zh: "zh-CN", en: "en" };

/** Compact pill for screens before login: shows the language you can switch TO. */
export function LanguageToggle({ className }: { className?: string }) {
  const { locale, setLocale, t } = useI18n();
  const next: Locale = locale === "zh" ? "en" : "zh";

  return (
    <button
      type="button"
      onClick={() => setLocale(next)}
      aria-label={`${t.language.switchTo}: ${NATIVE_NAME[next]}`}
      className={cn(
        "relative inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-warm-200 bg-white/80 px-3.5",
        "text-sm font-semibold text-warm-700 backdrop-blur transition-colors hover:bg-white hover:text-warm-900",
        className
      )}
    >
      <Languages className="h-4 w-4" aria-hidden />
      <span lang={LANG_ATTR[next]}>{NATIVE_NAME[next]}</span>
    </button>
  );
}

/** Segmented 中文 | English control for the settings screen. */
export function LanguageSegmented() {
  const { locale, setLocale, t } = useI18n();
  return (
    <SegmentedControl<Locale>
      label={t.language.label}
      value={locale}
      onChange={(value) => value !== locale && setLocale(value)}
      options={(["zh", "en"] as const).map((value) => ({
        value,
        label: <span lang={LANG_ATTR[value]}>{NATIVE_NAME[value]}</span>,
      }))}
    />
  );
}
