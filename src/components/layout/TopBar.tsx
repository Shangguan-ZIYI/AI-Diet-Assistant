"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";

interface TopBarProps {
  title?: string;
  showBack?: boolean;
  /** Where "back" goes when there is no in-app history (e.g. a deep link) */
  backHref?: string;
  rightAction?: React.ReactNode;
  className?: string;
  transparent?: boolean;
}

export function TopBar({
  title,
  showBack = false,
  backHref = "/home",
  rightAction,
  className,
  transparent = false,
}: TopBarProps) {
  const router = useRouter();
  const { t } = useI18n();

  function goBack() {
    if (window.history.length > 1) router.back();
    else router.push(backHref);
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-nav pt-safe",
        transparent ? "bg-transparent" : "border-b border-warm-200/60 bg-background/85 backdrop-blur-md",
        className
      )}
    >
      <div className="flex min-h-topbar items-center gap-1 px-2">
        {showBack ? (
          <button
            type="button"
            onClick={goBack}
            aria-label={t.common.back}
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-warm-800 transition-colors hover:bg-warm-100"
          >
            <ChevronLeft className="h-6 w-6" aria-hidden />
          </button>
        ) : (
          <span className="w-2" aria-hidden />
        )}

        {title && <h1 className="min-w-0 flex-1 truncate text-[17px] font-semibold text-warm-900">{title}</h1>}

        {rightAction && <div className="ml-auto flex shrink-0 items-center pr-2">{rightAction}</div>}
      </div>
    </header>
  );
}
