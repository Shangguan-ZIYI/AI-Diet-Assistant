"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

interface Option<T extends string> {
  value: T;
  label: React.ReactNode;
}

interface SegmentedControlProps<T extends string> {
  options: Option<T>[];
  value: T | "" | null | undefined;
  onChange: (value: T) => void;
  /** Accessible name for the group */
  label: string;
  invalid?: boolean;
  size?: "md" | "lg";
  className?: string;
}

/** Single-choice radio group styled as a segmented control (arrow keys move the selection). */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
  invalid,
  size = "md",
  className,
}: SegmentedControlProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const selectedIndex = options.findIndex((o) => o.value === value);

  function onKeyDown(e: React.KeyboardEvent, index: number) {
    const delta = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (index + delta + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-invalid={invalid || undefined}
      className={cn(
        "grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-warm-100 p-1",
        invalid && "ring-1 ring-red-400",
        className
      )}
    >
      {options.map((option, index) => {
        const selected = option.value === value;
        // Roving tabindex: only the selected (or first) option is in the tab order
        const tabbable = selected || (selectedIndex === -1 && index === 0);
        return (
          <button
            key={option.value}
            ref={(el) => {
              refs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={tabbable ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(e) => onKeyDown(e, index)}
            className={cn(
              "cursor-pointer rounded-lg px-3 text-sm font-semibold transition-all",
              size === "lg" ? "h-11" : "h-9",
              selected ? "bg-white text-warm-900 shadow-sm" : "text-warm-600 hover:text-warm-900"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
