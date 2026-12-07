import { Apple, Moon, Sun, Sunrise, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface SlotTheme {
  icon: LucideIcon;
  /** icon circle */
  badge: string;
  /** card gradient + border */
  card: string;
  /** small progress bars */
  bar: string;
}

// Each meal slot has its own colour + icon, used consistently on the home cards,
// meal detail header, nutrition bars and reminders.
const THEMES: Record<string, SlotTheme> = {
  breakfast: {
    icon: Sunrise,
    badge: "bg-amber-100 text-amber-700",
    card: "border-amber-100 from-amber-50 to-orange-50/50",
    bar: "bg-amber-400",
  },
  lunch: {
    icon: Sun,
    badge: "bg-primary-100 text-primary-700",
    card: "border-primary-100 from-primary-50 to-teal-50/50",
    bar: "bg-primary-500",
  },
  dinner: {
    icon: Moon,
    badge: "bg-indigo-100 text-indigo-700",
    card: "border-indigo-100 from-indigo-50 to-violet-50/50",
    bar: "bg-indigo-400",
  },
  snack: {
    icon: Apple,
    badge: "bg-rose-100 text-rose-700",
    card: "border-rose-100 from-rose-50 to-pink-50/50",
    bar: "bg-rose-400",
  },
};

export function slotTheme(slot: string): SlotTheme {
  return THEMES[slot] ?? THEMES.lunch;
}

export function SlotBadge({ slot, size = "md" }: { slot: string; size?: "sm" | "md" | "lg" }) {
  const { icon: Icon, badge } = slotTheme(slot);
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full",
        badge,
        size === "sm" && "h-7 w-7",
        size === "md" && "h-9 w-9",
        size === "lg" && "h-12 w-12"
      )}
    >
      <Icon className={cn(size === "sm" ? "h-4 w-4" : size === "lg" ? "h-6 w-6" : "h-[18px] w-[18px]")} strokeWidth={2.2} />
    </span>
  );
}
