"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";
import { Button } from "./Button";
import { Input } from "./Field";

interface TagInputProps {
  id: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  tone?: "danger" | "neutral";
  /** Values already represented elsewhere (e.g. preset chips) are not listed again */
  hiddenValues?: readonly string[];
}

// Split pasted lists on Chinese/English commas and semicolons — but NOT on spaces,
// so multi-word English items like "animal blood" stay intact.
const SEPARATORS = /[、,，;；\n]+/;

/** Free-text tags: type, press Enter (or Add), remove with ×. */
export function TagInput({ id, values, onChange, placeholder, tone = "neutral", hiddenValues = [] }: TagInputProps) {
  const { t, fmt } = useI18n();
  const [draft, setDraft] = useState("");

  function commit() {
    const parts = draft
      .split(SEPARATORS)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    onChange([...new Set([...values, ...parts])]);
    setDraft("");
  }

  const visible = values.filter((v) => !hiddenValues.includes(v));

  return (
    <div>
      <div className="flex gap-2">
        <Input
          id={id}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            // Enter that confirms an IME candidate (Chinese input) must not add a tag.
            // keyCode 229 covers Safari, which ends composition before this keydown.
            if (e.nativeEvent.isComposing || e.keyCode === 229) return;
            commit();
          }}
          onBlur={commit}
          placeholder={placeholder}
          enterKeyHint="done"
          className="flex-1"
        />
        <Button
          variant="outline"
          size="md"
          fullWidth={false}
          onClick={commit}
          disabled={!draft.trim()}
          icon={<Plus className="h-4 w-4" aria-hidden />}
          className="h-auto shrink-0"
        >
          {t.common.add}
        </Button>
      </div>
      {visible.length > 0 && (
        <ul className="mt-2.5 flex flex-wrap gap-2">
          {visible.map((value) => (
            <li
              key={value}
              className={cn(
                "inline-flex items-center gap-1 rounded-full border py-1 pl-3 pr-1 text-sm font-medium",
                tone === "danger" ? "border-red-200 bg-red-50 text-red-800" : "border-warm-200 bg-warm-50 text-warm-800"
              )}
            >
              {value}
              <button
                type="button"
                onClick={() => onChange(values.filter((v) => v !== value))}
                aria-label={fmt(t.common.remove, { item: value })}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full hover:bg-black/5"
              >
                <X className="h-3.5 w-3.5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
