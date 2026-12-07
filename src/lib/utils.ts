import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function parseJSON<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function serializeJSON(value: unknown): string {
  return JSON.stringify(value);
}

/**
 * "YYYY-MM-DD" in the *local* timezone. (toISOString() is UTC, which made
 * "today" roll over at 08:00 in China and at 19:00 on the US east coast.)
 */
export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function todayString(): string {
  return formatDate(new Date());
}

export type GreetingKey = "morning" | "noon" | "afternoon" | "evening";

/** Time-of-day key; the text comes from the dictionary (`t.greeting[key]`). */
export function getGreetingKey(date = new Date()): GreetingKey {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 14) return "noon";
  if (hour >= 14 && hour < 18) return "afternoon";
  return "evening";
}

/** Season name for AI prompts (prompts are written in Chinese). */
export function getCurrentSeason(): string {
  const month = new Date().getMonth() + 1;
  if (month >= 3 && month <= 5) return "春季";
  if (month >= 6 && month <= 8) return "夏季";
  if (month >= 9 && month <= 11) return "秋季";
  return "冬季";
}

/** Parse a numeric form field; empty or invalid → null. */
export function toNumberOrNull(value: string, integer = false): number | null {
  if (value.trim() === "") return null;
  const n = integer ? Number.parseInt(value, 10) : Number.parseFloat(value);
  return Number.isFinite(n) ? n : null;
}
