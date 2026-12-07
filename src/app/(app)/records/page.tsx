"use client";

import { useEffect, useMemo, useState } from "react";
import { CircleCheck, Droplet, HeartPulse, Scale, Sparkles, TriangleExclamationPoint, type LucideIcon } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import type { Dictionary } from "@/i18n";
import { TopBar } from "@/components/layout/TopBar";
import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { cn, todayString, toNumberOrNull } from "@/lib/utils";

interface HealthRecord {
  id: string;
  recordDate: string;
  weightKg: number | null;
  bloodSugarMmol: number | null;
  bloodPressureSys: number | null;
  bloodPressureDia: number | null;
  note: string | null;
}

function getAnomalyHint(record: HealthRecord, t: Dictionary): string | null {
  const hints: string[] = [];
  if (record.bloodSugarMmol && record.bloodSugarMmol > 7) hints.push(t.records.hints.sugarHigh);
  if (record.bloodPressureSys && record.bloodPressureSys > 140) hints.push(t.records.hints.sysHigh);
  if (record.bloodPressureDia && record.bloodPressureDia > 90) hints.push(t.records.hints.diaHigh);
  if (hints.length === 0) return null;
  return hints.join(t.records.hints.separator) + t.records.hints.disclaimer;
}

function MetricCard({
  icon: Icon,
  tone,
  title,
  htmlFor,
  hint,
  children,
}: {
  icon: LucideIcon;
  tone: string;
  title: string;
  htmlFor?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-warm-200/70 bg-white p-4 shadow-card">
      <div className="mb-3 flex items-center gap-2.5">
        <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl", tone)} aria-hidden>
          <Icon className="h-[18px] w-[18px]" />
        </span>
        {htmlFor ? (
          <label htmlFor={htmlFor} className="text-[15px] font-semibold text-warm-900">
            {title}
          </label>
        ) : (
          <h3 className="text-[15px] font-semibold text-warm-900">{title}</h3>
        )}
      </div>
      {children}
      {hint && <p className="mt-2 text-xs text-warm-500">{hint}</p>}
    </div>
  );
}

export default function RecordsPage() {
  const { t, fmt, languageTag } = useI18n();
  const [weight, setWeight] = useState("");
  const [bloodSugar, setBloodSugar] = useState("");
  const [bpSys, setBpSys] = useState("");
  const [bpDia, setBpDia] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(true);

  useEffect(() => {
    fetch("/api/health-records")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.data) setRecords(data.data.slice(0, 7));
      })
      .catch(() => {})
      .finally(() => setLoadingRecords(false));
  }, []);

  const hasAnyValue = [weight, bloodSugar, bpSys, bpDia].some((v) => v.trim() !== "");

  async function handleSave() {
    if (!hasAnyValue || saving) return;
    setSaving(true);
    setStatus("idle");
    try {
      const res = await fetch("/api/health-records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recordDate: todayString(),
          weightKg: toNumberOrNull(weight),
          bloodSugarMmol: toNumberOrNull(bloodSugar),
          bloodPressureSys: toNumberOrNull(bpSys, true),
          bloodPressureDia: toNumberOrNull(bpDia, true),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!data?.success) {
        setStatus("error");
        return;
      }
      setStatus("saved");
      setTimeout(() => setStatus((s) => (s === "saved" ? "idle" : s)), 2500);
      setRecords((prev) => [data.data, ...prev].slice(0, 7));
      setWeight("");
      setBloodSugar("");
      setBpSys("");
      setBpDia("");
    } catch {
      setStatus("error");
    } finally {
      setSaving(false);
    }
  }

  const formatRecordDate = useMemo(() => {
    const formatter = new Intl.DateTimeFormat(languageTag, { month: "short", day: "numeric", weekday: "short" });
    return (ymd: string) => {
      const [y, m, d] = ymd.split("-").map(Number);
      return y && m && d ? formatter.format(new Date(y, m - 1, d)) : ymd;
    };
  }, [languageTag]);

  const todayLabel = new Date().toLocaleDateString(languageTag, { month: "long", day: "numeric" });

  return (
    <>
      <TopBar title={t.records.title} showBack />
      <PageContainer>
        <p className="mb-4 text-sm font-medium text-warm-600">{fmt(t.records.today, { date: todayLabel })}</p>

        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            handleSave();
          }}
        >
          <MetricCard icon={Scale} tone="bg-amber-100 text-amber-700" title={t.records.weight} htmlFor="rec-weight">
            <Input id="rec-weight" type="number" inputMode="decimal" step="0.1" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="65.0" unit="kg" />
          </MetricCard>

          <MetricCard icon={Droplet} tone="bg-sky-100 text-sky-700" title={t.records.bloodSugar} htmlFor="rec-sugar" hint={t.records.sugarRange}>
            <Input id="rec-sugar" type="number" inputMode="decimal" step="0.1" value={bloodSugar} onChange={(e) => setBloodSugar(e.target.value)} placeholder="5.6" unit="mmol/L" className="pr-24" />
          </MetricCard>

          <MetricCard icon={HeartPulse} tone="bg-rose-100 text-rose-700" title={t.records.bloodPressure} hint={t.records.bpRange}>
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <label htmlFor="rec-sys" className="sr-only">{t.records.systolic}</label>
                <Input id="rec-sys" type="number" inputMode="numeric" value={bpSys} onChange={(e) => setBpSys(e.target.value)} placeholder="120" unit={t.records.systolic} className="pr-16" />
              </div>
              <span className="text-lg text-warm-400" aria-hidden>/</span>
              <div className="flex-1">
                <label htmlFor="rec-dia" className="sr-only">{t.records.diastolic}</label>
                <Input id="rec-dia" type="number" inputMode="numeric" value={bpDia} onChange={(e) => setBpDia(e.target.value)} placeholder="80" unit={t.records.diastolic} className="pr-16" />
              </div>
            </div>
          </MetricCard>

          <div className="pt-2">
            <Button
              type="submit"
              loading={saving}
              disabled={!hasAnyValue}
              icon={status === "saved" ? <CircleCheck className="h-[18px] w-[18px]" aria-hidden /> : undefined}
            >
              {saving ? t.common.saving : status === "saved" ? t.records.saved : t.records.save}
            </Button>
            <p
              role={status === "error" ? "alert" : undefined}
              className={cn("mt-2 text-center text-xs", status === "error" ? "font-medium text-red-600" : "text-warm-500")}
            >
              {status === "error" ? t.records.saveFailed : !hasAnyValue ? t.records.enterOne : " "}
            </p>
          </div>
        </form>

        {/* Recent */}
        <section className="mt-6" aria-labelledby="recent-title">
          <h2 id="recent-title" className="mb-3 text-base font-bold tracking-tight text-warm-900">
            {t.records.recent}
          </h2>

          {loadingRecords && (
            <div className="space-y-2" aria-hidden>
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse rounded-2xl bg-white p-4">
                  <div className="mb-2 h-3.5 w-24 rounded-full bg-warm-100" />
                  <div className="h-3 w-44 rounded-full bg-warm-100" />
                </div>
              ))}
            </div>
          )}

          {!loadingRecords && records.length === 0 && (
            <div className="rounded-3xl border border-dashed border-warm-300 bg-warm-50 p-5 text-center">
              <p className="text-sm text-warm-500">{t.records.empty}</p>
            </div>
          )}

          {!loadingRecords && records.length > 0 && (
            <ul className="space-y-2">
              {records.map((record) => {
                const anomaly = getAnomalyHint(record, t);
                const values = [
                  record.weightKg != null && { label: t.records.weight, value: `${record.weightKg} kg` },
                  record.bloodSugarMmol != null && { label: t.records.bloodSugar, value: `${record.bloodSugarMmol} mmol/L` },
                  record.bloodPressureSys != null &&
                    record.bloodPressureDia != null && {
                      label: t.records.bloodPressure,
                      value: `${record.bloodPressureSys}/${record.bloodPressureDia}`,
                    },
                ].filter(Boolean) as Array<{ label: string; value: string }>;

                return (
                  <li key={record.id} className="rounded-2xl border border-warm-200/70 bg-white p-4 shadow-card">
                    <p className="text-xs font-semibold text-warm-500">{formatRecordDate(record.recordDate)}</p>
                    {values.length > 0 ? (
                      <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
                        {values.map(({ label, value }) => (
                          <div key={label}>
                            <dt className="text-[11px] text-warm-500">{label}</dt>
                            <dd className="text-[15px] font-semibold tabular-nums text-warm-900">{value}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : (
                      <p className="mt-1 text-sm text-warm-500">{t.records.noData}</p>
                    )}
                    {anomaly && (
                      <p className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">
                        <TriangleExclamationPoint className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                        {anomaly}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="mt-6 flex items-center gap-2.5 rounded-2xl border border-primary-100 bg-primary-50 px-4 py-3">
          <Sparkles className="h-4 w-4 shrink-0 text-primary-700" aria-hidden />
          <p className="text-xs text-primary-900">{t.records.footer}</p>
        </div>
      </PageContainer>
    </>
  );
}
