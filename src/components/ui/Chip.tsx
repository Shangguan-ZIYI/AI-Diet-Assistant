import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "primary" | "danger" | "warning";

const SELECTED: Record<Tone, string> = {
  primary: "border-primary-500 bg-primary-50 text-primary-800",
  danger: "border-red-400 bg-red-50 text-red-800",
  warning: "border-amber-400 bg-amber-50 text-amber-900",
};

interface ChipToggleProps {
  label: string;
  selected: boolean;
  onToggle: () => void;
  tone?: Tone;
}

/** Multi-select option chip (aria-pressed toggle button). */
export function ChipToggle({ label, selected, onToggle, tone = "primary" }: ChipToggleProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={cn(
        "inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors",
        selected ? SELECTED[tone] : "border-warm-200 bg-white text-warm-700 hover:border-warm-300 hover:bg-warm-50"
      )}
    >
      {selected && <Check className="h-3.5 w-3.5 shrink-0 animate-pop" strokeWidth={3} aria-hidden />}
      {label}
    </button>
  );
}

const TAG_TONES: Record<Tone | "neutral", string> = {
  neutral: "border-warm-200 bg-warm-50 text-warm-700",
  primary: "border-primary-200 bg-primary-50 text-primary-800",
  danger: "border-red-200 bg-red-50 text-red-800",
  warning: "border-amber-200 bg-amber-50 text-amber-900",
};

/** Read-only tag. */
export function Tag({ children, tone = "neutral", className }: { children: React.ReactNode; tone?: Tone | "neutral"; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium", TAG_TONES[tone], className)}>
      {children}
    </span>
  );
}
