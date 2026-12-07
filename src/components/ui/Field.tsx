"use client";

import { CircleExclamationPoint } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";

export const inputClasses = cn(
  "block w-full rounded-xl border border-warm-200 bg-white px-4 py-3 text-[15px] text-warm-900",
  "placeholder:text-warm-400 outline-none transition-[border-color,box-shadow]",
  "focus:border-primary-500 focus:ring-4 focus:ring-primary-100",
  "aria-[invalid=true]:border-red-400 aria-[invalid=true]:focus:ring-red-100",
  "disabled:bg-warm-50 disabled:text-warm-500"
);

interface FieldProps {
  /** id of the control this label describes */
  htmlFor: string;
  label: React.ReactNode;
  hint?: React.ReactNode;
  error?: string | null;
  optional?: boolean;
  className?: string;
  children: React.ReactNode;
}

/** Label + control + hint/error, wired up for screen readers. */
export function Field({ htmlFor, label, hint, error, optional, className, children }: FieldProps) {
  const { t } = useI18n();
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1.5 flex items-baseline gap-2 text-sm font-medium text-warm-800">
        {label}
        {optional && <span className="text-xs font-normal text-warm-500">{t.common.optional}</span>}
      </label>
      {children}
      <FieldMessage id={htmlFor} hint={hint} error={error} />
    </div>
  );
}

/** For groups of buttons/chips (gender, activity…), which need fieldset/legend. */
export function FieldGroup({
  legend,
  hint,
  error,
  optional,
  className,
  children,
  id,
}: Omit<FieldProps, "htmlFor" | "label"> & { legend: React.ReactNode; id: string }) {
  const { t } = useI18n();
  return (
    <fieldset className={className} aria-describedby={hint || error ? `${id}-msg` : undefined}>
      <legend className="mb-1.5 flex items-baseline gap-2 text-sm font-medium text-warm-800">
        {legend}
        {optional && <span className="text-xs font-normal text-warm-500">{t.common.optional}</span>}
      </legend>
      {hint && !error && <p id={`${id}-msg`} className="-mt-0.5 mb-2.5 text-xs text-warm-500">{hint}</p>}
      {children}
      {error && <FieldMessage id={id} error={error} />}
    </fieldset>
  );
}

function FieldMessage({ id, hint, error }: { id: string; hint?: React.ReactNode; error?: string | null }) {
  if (error) {
    return (
      <p id={`${id}-msg`} className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
        <CircleExclamationPoint className="h-3.5 w-3.5 shrink-0" aria-hidden />
        {error}
      </p>
    );
  }
  if (hint) {
    return (
      <p id={`${id}-msg`} className="mt-1.5 text-xs text-warm-500">
        {hint}
      </p>
    );
  }
  return null;
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
  /** Unit shown inside the right edge, e.g. "kg" */
  unit?: string;
}

export function Input({ invalid, unit, className, id, ...props }: InputProps) {
  const input = (
    <input
      id={id}
      aria-invalid={invalid || undefined}
      aria-describedby={id ? `${id}-msg` : undefined}
      className={cn(inputClasses, unit && "pr-16", className)}
      {...props}
    />
  );
  if (!unit) return input;
  return (
    <div className="relative">
      {input}
      <span
        className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-warm-500"
        aria-hidden
      >
        {unit}
      </span>
    </div>
  );
}

export function Textarea({ className, id, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      id={id}
      aria-describedby={id ? `${id}-msg` : undefined}
      className={cn(inputClasses, "min-h-[88px] resize-none leading-relaxed", className)}
      {...props}
    />
  );
}
