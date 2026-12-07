import { cn } from "@/lib/utils";

type Tone = "neutral" | "success" | "error";

const TONES: Record<Tone, string> = {
  neutral: "bg-warm-900/95 text-white",
  success: "bg-primary-700 text-white",
  error: "bg-red-600 text-white",
};

interface FloatingNoticeProps {
  tone?: Tone;
  icon?: React.ReactNode;
  title: string;
  description?: string;
}

/** Toast-style notice floating just above the bottom navigation. */
export function FloatingNotice({ tone = "neutral", icon, title, description }: FloatingNoticeProps) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      aria-live={tone === "error" ? "assertive" : "polite"}
      className="pointer-events-none fixed inset-x-0 bottom-[calc(76px+env(safe-area-inset-bottom))] z-overlay mx-auto w-full max-w-mobile px-4"
    >
      <div className={cn("flex items-center gap-3 rounded-2xl px-4 py-3 shadow-float animate-slide-up", TONES[tone])}>
        {icon && <span className="shrink-0">{icon}</span>}
        <div className="min-w-0">
          <p className="text-sm font-semibold leading-snug">{title}</p>
          {description && <p className="mt-0.5 text-xs text-white/75">{description}</p>}
        </div>
      </div>
    </div>
  );
}
