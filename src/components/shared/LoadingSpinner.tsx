"use client";

import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function LoadingSpinner({ size = "md", className }: LoadingSpinnerProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block animate-spin rounded-full border-2 border-warm-200 border-t-primary-600",
        size === "sm" && "h-4 w-4",
        size === "md" && "h-6 w-6",
        size === "lg" && "h-10 w-10",
        className
      )}
    />
  );
}

export function PageLoader() {
  const { t } = useI18n();
  return (
    <div role="status" className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
      <LoadingSpinner size="lg" />
      <span className="sr-only">{t.common.loading}</span>
    </div>
  );
}
