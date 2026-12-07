"use client";

import { useState, useEffect } from "react";
import { BellRing, CircleCheck, CircleExclamationPoint } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { TopBar } from "@/components/layout/TopBar";
import { PageContainer } from "@/components/layout/PageContainer";
import { SlotBadge } from "@/components/shared/SlotTheme";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { cn } from "@/lib/utils";

const MEAL_SLOTS = [
  { slot: "breakfast", defaultTime: "07:30" },
  { slot: "lunch", defaultTime: "12:00" },
  { slot: "dinner", defaultTime: "18:30" },
  { slot: "snack", defaultTime: "15:00" },
] as const;

type Slot = (typeof MEAL_SLOTS)[number]["slot"];

export default function RemindersPage() {
  const { t } = useI18n();
  const [reminders, setReminders] = useState(
    MEAL_SLOTS.map((s) => ({ slot: s.slot as Slot, enabled: s.slot !== "snack", time: s.defaultTime as string }))
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");

  useEffect(() => {
    fetch("/api/reminders")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.data?.length > 0) {
          setReminders((prev) =>
            prev.map((r) => {
              const saved = data.data.find((s: { slot: string }) => s.slot === r.slot);
              return saved ? { ...r, enabled: saved.enabled, time: saved.timeHHMM } : r;
            })
          );
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function update(slot: Slot, patch: Partial<{ enabled: boolean; time: string }>) {
    setReminders((prev) => prev.map((r) => (r.slot === slot ? { ...r, ...patch } : r)));
    setSaveStatus("idle");
  }

  async function handleSave() {
    setSaving(true);
    setSaveStatus("idle");
    try {
      const res = await fetch("/api/reminders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reminders: reminders.map((r) => ({ slot: r.slot, timeHHMM: r.time, enabled: r.enabled })),
        }),
      });
      const data = await res.json().catch(() => null);
      setSaveStatus(data?.success ? "success" : "error");
    } catch {
      setSaveStatus("error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <TopBar title={t.reminders.title} showBack backHref="/profile" />
      <PageContainer>
        <p className="mb-5 text-sm leading-relaxed text-warm-600">{t.reminders.desc}</p>

        <ul className={cn("overflow-hidden rounded-3xl border border-warm-200/70 bg-white shadow-card", loading && "animate-pulse")}>
          {reminders.map(({ slot, enabled, time }, i) => {
            const labelId = `reminder-${slot}-label`;
            return (
              <li key={slot} className={cn("px-4 py-3.5", i > 0 && "border-t border-warm-100")}>
                <div className="flex items-center gap-3">
                  <SlotBadge slot={slot} />
                  <span id={labelId} className="flex-1 text-[15px] font-semibold text-warm-900">
                    {t.reminders.slot[slot]}
                  </span>
                  <Switch checked={enabled} onChange={(v) => update(slot, { enabled: v })} labelledBy={labelId} disabled={loading} />
                </div>
                {enabled && (
                  <div className="ml-12 mt-2.5 flex items-center justify-between gap-3 animate-fade-in">
                    <label htmlFor={`reminder-${slot}-time`} className="text-xs text-warm-500">
                      {t.reminders.time}
                    </label>
                    <input
                      id={`reminder-${slot}-time`}
                      type="time"
                      value={time}
                      onChange={(e) => update(slot, { time: e.target.value })}
                      className="h-10 rounded-xl border border-warm-200 bg-warm-50 px-3 text-sm font-semibold tabular-nums text-warm-900 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <div className="mt-6">
          <Button onClick={handleSave} loading={saving} disabled={loading}>
            {saving ? t.common.saving : t.reminders.save}
          </Button>
        </div>

        {saveStatus === "success" && (
          <div className="mt-3 flex items-start gap-3 rounded-2xl border border-primary-200 bg-primary-50 p-4 animate-fade-in" role="status">
            <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary-600" aria-hidden />
            <div>
              <p className="text-sm font-semibold text-primary-900">{t.reminders.saved}</p>
              <p className="mt-1 flex items-start gap-1.5 text-xs leading-relaxed text-primary-800/80">
                <BellRing className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                {t.reminders.savedNote}
              </p>
            </div>
          </div>
        )}
        {saveStatus === "error" && (
          <p role="alert" className="mt-3 flex items-center justify-center gap-1.5 rounded-2xl bg-red-50 p-3 text-sm font-medium text-red-700">
            <CircleExclamationPoint className="h-4 w-4" aria-hidden />
            {t.reminders.failed}
          </p>
        )}
      </PageContainer>
    </>
  );
}
