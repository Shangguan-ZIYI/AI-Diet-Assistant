import { cn } from "@/lib/utils";

type Tone = "neutral" | "primary" | "warning" | "danger";

const CARD: Record<Tone, string> = {
  neutral: "border-warm-200 bg-white",
  primary: "border-primary-100 bg-primary-50",
  warning: "border-amber-200 bg-amber-50",
  danger: "border-red-200 bg-red-50",
};

const ICON: Record<Tone, string> = {
  neutral: "bg-warm-100 text-warm-600",
  primary: "bg-white text-primary-700",
  warning: "bg-white text-amber-700",
  danger: "bg-white text-red-600",
};

interface StatusCardProps {
  icon: React.ReactNode;
  title: string;
  description?: React.ReactNode;
  tone?: Tone;
  children?: React.ReactNode;
  className?: string;
}

/** Empty / error / attention state with an icon, message and actions. */
export function StatusCard({ icon, title, description, tone = "neutral", children, className }: StatusCardProps) {
  return (
    <section
      role={tone === "danger" ? "alert" : undefined}
      className={cn("animate-fade-in rounded-3xl border p-6 text-center", CARD[tone], className)}
    >
      <div className={cn("mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl shadow-card", ICON[tone])}>
        {icon}
      </div>
      <h2 className="text-base font-semibold text-warm-900 text-balance">{title}</h2>
      {description && <div className="mt-1.5 text-sm leading-relaxed text-warm-600 text-pretty">{description}</div>}
      {children && <div className="mt-5 space-y-2">{children}</div>}
    </section>
  );
}
