"use client";

import Link from "next/link";
import {
  Activity,
  CircleCheck,
  ClipboardList,
  HeartPulse,
  MessageCircleHeart,
  Pencil,
  ShieldCheck,
  Stethoscope,
  Target,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { joinList, optionLabel } from "@/i18n";
import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Chip";
import { calculateBMI, getBmiCategory, BMI_BOUNDS, type BmiCategory } from "@/lib/nutrition";
import { fieldLabel, formatProfileValue } from "@/lib/profile-options";
import type { UserProfileData, ProfileCompleteness } from "@/lib/user-profile";
import { cn } from "@/lib/utils";

interface HealthProfileViewProps {
  profile: UserProfileData;
  completeness?: ProfileCompleteness;
  onEdit: () => void;
}

const BMI_STYLE: Record<BmiCategory, { text: string; chip: string }> = {
  underweight: { text: "text-sky-700", chip: "bg-sky-100 text-sky-800" },
  normal: { text: "text-green-700", chip: "bg-green-100 text-green-800" },
  overweight: { text: "text-amber-700", chip: "bg-amber-100 text-amber-900" },
  obese: { text: "text-red-700", chip: "bg-red-100 text-red-800" },
};

// BMI scale shown from 15 to 35
const SCALE_MIN = 15;
const SCALE_MAX = 35;
const pct = (v: number) => ((Math.min(Math.max(v, SCALE_MIN), SCALE_MAX) - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100;

function Section({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-warm-200/70 bg-white p-4 shadow-card">
      <h2 className="mb-3.5 flex items-center gap-2 text-sm font-semibold text-warm-900">
        <Icon className="h-4 w-4 text-primary-600" aria-hidden />
        {title}
      </h2>
      {children}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div className="min-w-0">
      <dt className="text-xs text-warm-500">{label}</dt>
      <dd className="mt-0.5 truncate text-[15px] font-semibold text-warm-900">{value}</dd>
    </div>
  );
}

export function HealthProfileView({ profile: p, completeness, onEdit }: HealthProfileViewProps) {
  const { t, fmt } = useI18n();
  const value = (field: string, v: unknown) => (v == null || v === "" ? null : formatProfileValue(t, field, v));

  const bmi = calculateBMI(p.heightCm, p.weightKg);
  const bmiCategory = bmi != null ? getBmiCategory(bmi) : null;
  const complete = (completeness?.percentage ?? 0) >= 100;

  const safetyGroups: Array<{ field: string; items: string[]; map?: Record<string, string>; tone: "danger" | "warning" }> = [
    { field: "allergies", items: p.allergies, map: t.options.allergens, tone: "danger" },
    { field: "forbiddenIngredients", items: p.forbiddenIngredients, tone: "danger" },
    { field: "medicalRestrictions", items: p.medicalRestrictions, map: t.options.restrictions, tone: "warning" },
    { field: "chronicDiseases", items: p.chronicDiseases, map: t.options.chronic, tone: "warning" },
  ];
  const hasSafety = safetyGroups.some((g) => g.items.length > 0);

  const prefs: Array<[string, unknown]> = [
    ["tastePref", p.tastePref],
    ["cuisinePref", p.cuisinePref],
    ["dietStyle", p.dietStyle],
    ["staplePreference", p.staplePreference],
    ["proteinPreference", p.proteinPreference],
    ["cookingMethodPref", p.cookingMethodPref],
    ["cookingAbility", p.cookingAbility],
    ["maxCookTimeMinutes", p.maxCookTimeMinutes],
    ["budgetPerMeal", p.budgetPerMeal],
    ["usualDiningPeople", p.usualDiningPeople > 1 ? p.usualDiningPeople : null],
  ];
  const filledPrefs = prefs.filter(([, v]) => (Array.isArray(v) ? v.length > 0 : v != null && v !== ""));

  return (
    <div className="space-y-3 px-4 pb-[calc(96px+env(safe-area-inset-bottom))] pt-4">
      {/* Completeness */}
      {completeness && (
        <section
          className={cn(
            "rounded-3xl border p-4",
            complete ? "border-green-200 bg-green-50" : "border-amber-200 bg-amber-50"
          )}
        >
          <div className="flex items-center justify-between">
            <span className={cn("flex items-center gap-1.5 text-sm font-semibold", complete ? "text-green-800" : "text-amber-900")}>
              {complete && <CircleCheck className="h-4 w-4" aria-hidden />}
              {complete ? t.profileView.complete : t.profileView.completeness}
            </span>
            <span className={cn("text-sm font-bold tabular-nums", complete ? "text-green-800" : "text-amber-900")}>
              {completeness.percentage}%
            </span>
          </div>
          <div
            className={cn("mt-2.5 h-2 overflow-hidden rounded-full", complete ? "bg-green-100" : "bg-amber-100")}
            role="progressbar"
            aria-valuenow={completeness.percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t.profileView.completeness}
          >
            <div
              className={cn("h-full rounded-full transition-all duration-700", complete ? "bg-green-500" : "bg-amber-500")}
              style={{ width: `${completeness.percentage}%` }}
            />
          </div>
          {completeness.missingCriticalFields.length > 0 && (
            <p className="mt-2.5 text-xs leading-relaxed text-amber-900">
              {fmt(t.profileView.missingCritical, {
                fields: joinList(t, completeness.missingCriticalFields.map((f) => fieldLabel(t, f))),
              })}
              <span className="block text-amber-800/80">{t.profileView.moreAccurate}</span>
            </p>
          )}
          {complete && <p className="mt-2 text-xs text-green-800">{t.profileView.aiUsesFull}</p>}
        </section>
      )}

      {/* BMI */}
      {bmi != null && bmiCategory && (
        <section className="rounded-3xl border border-primary-100 bg-gradient-to-br from-primary-50 via-white to-teal-50/60 p-5 shadow-card">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-medium text-warm-600">{t.profileView.bmi}</p>
              <p className={cn("mt-1 text-4xl font-bold tabular-nums tracking-tight", BMI_STYLE[bmiCategory].text)}>{bmi.toFixed(1)}</p>
            </div>
            <span className={cn("rounded-full px-3 py-1 text-sm font-semibold", BMI_STYLE[bmiCategory].chip)}>
              {t.profileView.bmiCategory[bmiCategory]}
            </span>
          </div>

          {/* Scale: underweight | normal | overweight | obese, with a marker */}
          <div className="relative mt-5" aria-hidden>
            <div className="flex h-2 overflow-hidden rounded-full">
              <span className="bg-sky-300" style={{ width: `${pct(BMI_BOUNDS.underweight)}%` }} />
              <span className="bg-green-400" style={{ width: `${pct(BMI_BOUNDS.overweight) - pct(BMI_BOUNDS.underweight)}%` }} />
              <span className="bg-amber-400" style={{ width: `${pct(BMI_BOUNDS.obese) - pct(BMI_BOUNDS.overweight)}%` }} />
              <span className="flex-1 bg-red-400" />
            </div>
            <span
              className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-warm-900 shadow"
              style={{ left: `${pct(bmi)}%` }}
            />
            {/* Tick labels sit under the actual category boundaries */}
            <div className="relative mt-2.5 h-3 text-[10px] tabular-nums text-warm-500">
              {[BMI_BOUNDS.underweight, BMI_BOUNDS.overweight, BMI_BOUNDS.obese].map((bound) => (
                <span key={bound} className="absolute -translate-x-1/2" style={{ left: `${pct(bound)}%` }}>
                  {bound}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-warm-600">
            {p.targetWeightKg && p.weightKg && p.targetWeightKg !== p.weightKg ? (
              <span className="flex items-center gap-1">
                <Target className="h-3.5 w-3.5 text-primary-600" aria-hidden />
                {fmt(t.profileView.toTarget, {
                  target: p.targetWeightKg,
                  diff: Math.abs(p.weightKg - p.targetWeightKg).toFixed(1),
                })}
              </span>
            ) : (
              <span />
            )}
            <span className="text-warm-500">{t.profileView.bmiStandard}</span>
          </div>
        </section>
      )}

      {/* Basics */}
      <Section icon={ClipboardList} title={t.profileView.sections.basic}>
        <dl className="grid grid-cols-3 gap-x-3 gap-y-4">
          <Stat label={t.fields.age} value={value("age", p.age)} />
          <Stat label={t.fields.gender} value={p.gender ? optionLabel(t.options.gender, p.gender) : null} />
          <Stat label={t.fields.heightCm} value={value("heightCm", p.heightCm)} />
          <Stat label={t.fields.weightKg} value={value("weightKg", p.weightKg)} />
          <Stat label={t.fields.targetWeightKg} value={value("targetWeightKg", p.targetWeightKg)} />
        </dl>
        {p.activityLevel && (
          <div className="mt-4 flex items-center gap-2 rounded-2xl bg-warm-50 px-3 py-2.5">
            <Activity className="h-4 w-4 shrink-0 text-primary-600" aria-hidden />
            <span className="text-xs text-warm-600">{t.fields.activityLevel}</span>
            <span className="ml-auto text-sm font-semibold text-warm-900">{optionLabel(t.options.activity, p.activityLevel)}</span>
          </div>
        )}
      </Section>

      {/* Health metrics */}
      {(p.bloodSugarMmol || (p.bloodPressureSys && p.bloodPressureDia)) && (
        <Section icon={HeartPulse} title={t.profileView.sections.metrics}>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-4">
            <Stat label={t.fields.bloodSugarMmol} value={value("bloodSugarMmol", p.bloodSugarMmol)} />
            <Stat
              label={t.fields.bloodPressure}
              value={p.bloodPressureSys && p.bloodPressureDia ? `${p.bloodPressureSys}/${p.bloodPressureDia} mmHg` : null}
            />
          </dl>
        </Section>
      )}

      {/* Food safety: allergies, never-eat, doctor's limits, conditions */}
      <Section icon={ShieldCheck} title={t.profileView.sections.safety}>
        {hasSafety ? (
          <div className="space-y-3.5">
            {safetyGroups
              .filter((g) => g.items.length > 0)
              .map((g) => (
                <div key={g.field}>
                  <p className="mb-1.5 text-xs text-warm-500">{fieldLabel(t, g.field)}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {g.items.map((item) => (
                      <Tag key={item} tone={g.tone}>
                        {g.map ? optionLabel(g.map, item) : item}
                      </Tag>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <p className="text-sm text-warm-500">{t.profileView.noRestrictions}</p>
        )}
      </Section>

      {/* Goals */}
      {p.healthGoals.length > 0 && (
        <Section icon={Target} title={t.profileView.sections.goals}>
          <div className="flex flex-wrap gap-1.5">
            {p.healthGoals.map((goal) => (
              <Tag key={goal} tone="primary">
                {optionLabel(t.options.goals, goal)}
              </Tag>
            ))}
          </div>
        </Section>
      )}

      {/* Food preferences (from the AI chat) */}
      <Section icon={Utensils} title={t.profileView.sections.prefs}>
        {filledPrefs.length > 0 ? (
          <dl className="grid grid-cols-2 gap-x-3 gap-y-4">
            {filledPrefs.map(([field, v]) => (
              <div key={field} className="min-w-0">
                <dt className="text-xs text-warm-500">{fieldLabel(t, field)}</dt>
                <dd className="mt-0.5 text-sm font-semibold leading-snug text-warm-900">{formatProfileValue(t, field, v)}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-warm-500">{t.profileView.prefsEmpty}</p>
            <Link
              href="/ai-survey"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary-50 px-3 py-2 text-sm font-semibold text-primary-700 hover:bg-primary-100"
            >
              <MessageCircleHeart className="h-4 w-4" aria-hidden />
              {t.profileView.prefsEmptyAction}
            </Link>
          </div>
        )}
      </Section>

      {p.doctorNotes && (
        <Section icon={Stethoscope} title={t.profileView.sections.doctorNotes}>
          <p className="whitespace-pre-line text-sm leading-relaxed text-warm-700">{p.doctorNotes}</p>
        </Section>
      )}

      <div className="pt-2">
        <Button variant="outline" onClick={onEdit} icon={<Pencil className="h-4 w-4" aria-hidden />}>
          {t.profileView.edit}
        </Button>
      </div>
    </div>
  );
}
