import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-primary-600 text-white shadow-sm shadow-primary-900/10 hover:bg-primary-700 active:bg-primary-800",
  secondary: "bg-primary-50 text-primary-700 hover:bg-primary-100 active:bg-primary-200",
  outline: "border border-warm-200 bg-white text-warm-800 hover:bg-warm-50 active:bg-warm-100",
  ghost: "text-warm-600 hover:bg-warm-100 hover:text-warm-900 active:bg-warm-200",
  danger: "border border-red-200 bg-white text-red-600 hover:bg-red-50 active:bg-red-100",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 gap-1.5 rounded-lg px-3 text-sm",
  md: "h-11 gap-2 rounded-xl px-4 text-sm",
  lg: "h-12 gap-2 rounded-xl px-5 text-[15px]",
};

interface ButtonStyleOptions {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
}

/** Button styles, also usable on <Link> so links and buttons look identical. */
export function buttonClasses({ variant = "primary", size = "lg", fullWidth = true }: ButtonStyleOptions = {}) {
  return cn(
    "inline-flex cursor-pointer select-none items-center justify-center font-semibold",
    "transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.98]",
    "disabled:pointer-events-none disabled:opacity-50",
    VARIANTS[variant],
    SIZES[size],
    fullWidth && "w-full"
  );
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, ButtonStyleOptions {
  /** Shows a spinner and disables the button */
  loading?: boolean;
  icon?: React.ReactNode;
}

export function Button({
  variant,
  size,
  fullWidth,
  loading = false,
  icon,
  className,
  children,
  disabled,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonClasses({ variant, size, fullWidth }), className)}
      {...props}
    >
      {loading ? <LoaderCircle className="h-4 w-4 shrink-0 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
}
