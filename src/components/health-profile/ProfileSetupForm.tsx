"use client";

import { useEffect, useState } from "react";
import { CircleExclamationPoint } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { Button } from "@/components/ui/Button";
import { ChipToggle } from "@/components/ui/Chip";
import { Field, FieldGroup, Input, Textarea } from "@/components/ui/Field";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { TagInput } from "@/components/ui/TagInput";
import {
  ACTIVITY_LEVELS,
  CHRONIC_DISEASES,
  COMMON_ALLERGENS,
  HEALTH_GOALS,
  MEDICAL_RESTRICTIONS,
  RANGES,
} from "@/lib/profile-options";
import type { UserProfileData } from "@/lib/user-profile";
import { cn, toNumberOrNull } from "@/lib/utils";

const STEPS = ["basic", "health", "goals"] as const;
type Step = (typeof STEPS)[number];

interface ProfileSetupFormProps {
  /** "onboarding": first-time setup (no bottom nav). "edit": inside the app. */
  mode?: "onboarding" | "edit";
  /** Pre-fill without fetching (edit mode passes the profile it already has) */
  initialProfile?: UserProfileData | null;
  returnPath?: string;
  onSaved?: () => void;
  onCancel?: () => void;
}

type Errors = Partial<Record<"age" | "gender" | "heightCm" | "weightKg" | "targetWeightKg" | "bloodSugarMmol" | "bloodPressureSys" | "bloodPressureDia", string>>;

export function ProfileSetupForm({
  mode = "onboarding",
  initialProfile,
  returnPath = "/home",
  onSaved,
  onCancel,
}: ProfileSetupFormProps) {
  const { t, fmt } = useI18n();
  const [step, setStep] = useState<Step>("basic");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  // Basic info
  const [age, setAge] = useState("");
  const [gender, setGender] = useState<"male" | "female" | "">("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [targetWeight, setTargetWeight] = useState("");
  const [activityLevel, setActivityLevel] = useState<string>("");

  // Health info
  const [bloodSugar, setBloodSugar] = useState("");
  const [bloodPressureSys, setBloodPressureSys] = useState("");
  const [bloodPressureDia, setBloodPressureDia] = useState("");
  const [chronicDiseases, setChronicDiseases] = useState<string[]>([]);

  // Safety & goals
  const [allergies, setAllergies] = useState<string[]>([]);
  const [medicalRestrictions, setMedicalRestrictions] = useState<string[]>([]);
  const [forbiddenIngredients, setForbiddenIngredients] = useState<string[]>([]);
  const [doctorNotes, setDoctorNotes] = useState("");
  const [healthGoals, setHealthGoals] = useState<string[]>([]);

  // Pre-fill from the existing profile
  useEffect(() => {
    function fill(p: UserProfileData) {
      if (p.age) setAge(String(p.age));
      if (p.gender === "male" || p.gender === "female") setGender(p.gender);
      if (p.heightCm) setHeight(String(p.heightCm));
      if (p.weightKg) setWeight(String(p.weightKg));
      if (p.targetWeightKg) setTargetWeight(String(p.targetWeightKg));
      if (p.activityLevel) setActivityLevel(p.activityLevel);
      if (p.bloodSugarMmol) setBloodSugar(String(p.bloodSugarMmol));
      if (p.bloodPressureSys) setBloodPressureSys(String(p.bloodPressureSys));
      if (p.bloodPressureDia) setBloodPressureDia(String(p.bloodPressureDia));
      if (p.chronicDiseases?.length) setChronicDiseases(p.chronicDiseases);
      if (p.allergies?.length) setAllergies(p.allergies);
      if (p.medicalRestrictions?.length) setMedicalRestrictions(p.medicalRestrictions);
      if (p.doctorNotes) setDoctorNotes(p.doctorNotes);
      if (p.forbiddenIngredients?.length) setForbiddenIngredients(p.forbiddenIngredients);
      if (p.healthGoals?.length) setHealthGoals(p.healthGoals);
    }

    if (initialProfile) {
      fill(initialProfile);
      return;
    }
    fetch("/api/user-profile")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.data) fill(data.data);
      })
      .catch(() => {});
  }, [initialProfile]);

  const toggle = (arr: string[], setArr: (v: string[]) => void, val: string) =>
    setArr(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);

  function rangeError(value: string, range: { min: number; max: number }, required: boolean): string | undefined {
    if (!value.trim()) return required ? t.setup.errors.required : undefined;
    const n = Number(value);
    if (!Number.isFinite(n) || n < range.min || n > range.max) return fmt(t.setup.errors.range, range);
    return undefined;
  }

  /** `requireBasics` false = only check that whatever was typed is in range. */
  function validateStep(target: Step, requireBasics = true): boolean {
    const next: Errors = {};
    if (target === "basic") {
      next.age = rangeError(age, RANGES.age, requireBasics);
      next.gender = gender || !requireBasics ? undefined : t.setup.errors.required;
      next.heightCm = rangeError(height, RANGES.heightCm, requireBasics);
      next.weightKg = rangeError(weight, RANGES.weightKg, requireBasics);
      next.targetWeightKg = rangeError(targetWeight, RANGES.weightKg, false);
    }
    if (target === "health") {
      next.bloodSugarMmol = rangeError(bloodSugar, RANGES.bloodSugarMmol, false);
      next.bloodPressureSys = rangeError(bloodPressureSys, RANGES.bloodPressureSys, false);
      next.bloodPressureDia = rangeError(bloodPressureDia, RANGES.bloodPressureDia, false);
    }
    const clean = Object.fromEntries(Object.entries(next).filter(([, v]) => v)) as Errors;
    setErrors(clean);
    return Object.keys(clean).length === 0;
  }

  function goTo(target: Step) {
    setError("");
    setStep(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function next() {
    const index = STEPS.indexOf(step);
    if (!validateStep(step)) return;
    goTo(STEPS[index + 1]);
  }

  function back() {
    setErrors({});
    goTo(STEPS[Math.max(0, STEPS.indexOf(step) - 1)]);
  }

  /** The "basics" can be skipped during onboarding — the home page asks again. */
  function skipBasics() {
    setErrors({});
    goTo("health");
  }

  async function handleSubmit() {
    // Re-check ranges on the earlier steps (basics may have been skipped, so
    // they're not required here) so the API never rejects the save.
    if (!validateStep("basic", false)) return goTo("basic");
    if (!validateStep("health")) return goTo("health");

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/user-profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          age: toNumberOrNull(age, true),
          gender: gender || null,
          heightCm: toNumberOrNull(height),
          weightKg: toNumberOrNull(weight),
          targetWeightKg: toNumberOrNull(targetWeight),
          activityLevel: activityLevel || null,
          bloodSugarMmol: toNumberOrNull(bloodSugar),
          bloodPressureSys: toNumberOrNull(bloodPressureSys, true),
          bloodPressureDia: toNumberOrNull(bloodPressureDia, true),
          chronicDiseases,
          allergies,
          medicalRestrictions,
          doctorNotes: doctorNotes.trim() || null,
          forbiddenIngredients,
          healthGoals,
        }),
      });

      const data = await res.json().catch(() => null);
      if (!data?.success) {
        setError(data?.error?.message ?? t.setup.saveFailed);
        return;
      }

      // Mark onboarding as complete (the AI survey is optional)
      await fetch("/api/onboarding/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ steps: ["welcome", "privacy", "profile-setup"] }),
      }).catch(() => {});

      if (onSaved) onSaved();
      else window.location.href = returnPath; // hard navigation bypasses the router cache
    } catch {
      setError(t.api.network);
    } finally {
      setLoading(false);
    }
  }

  const stepIndex = STEPS.indexOf(step);
  const hasErrors = Object.keys(errors).length > 0;
  const isEdit = mode === "edit";

  return (
    <div className={cn("flex flex-col", isEdit ? "flex-1" : "min-h-dvh")}>
      {/* Header + progress */}
      <div className={cn("px-5 pb-2", isEdit ? "pt-4" : "pt-[max(28px,env(safe-area-inset-top))]")}>
        <p className="text-xs font-semibold uppercase tracking-wider text-primary-700">
          {fmt(t.setup.stepOf, { current: stepIndex + 1, total: STEPS.length })}
        </p>
        <div className="mt-2.5 flex gap-1.5" aria-hidden={!isEdit}>
          {STEPS.map((s, i) => {
            const bar = (
              <span className={cn("block h-1.5 rounded-full transition-colors duration-300", i <= stepIndex ? "bg-primary-600" : "bg-warm-200")} />
            );
            // In edit mode the bars double as tabs to jump between sections
            return isEdit ? (
              <button
                key={s}
                type="button"
                onClick={() => goTo(s)}
                aria-label={t.setup.steps[s].title}
                aria-current={s === step ? "step" : undefined}
                className="flex-1 cursor-pointer py-2"
              >
                {bar}
              </button>
            ) : (
              <span key={s} className="flex-1 py-2">
                {bar}
              </span>
            );
          })}
        </div>
        <h1 className="mt-3 text-[22px] font-bold tracking-tight text-warm-900">{t.setup.steps[step].title}</h1>
        <p className="mt-1 text-sm text-warm-600">{t.setup.steps[step].desc}</p>
      </div>

      <div key={step} className="flex-1 space-y-6 px-5 pb-6 pt-4 animate-fade-in">
        {step === "basic" && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Field htmlFor="ps-age" label={t.fields.age} error={errors.age}>
                <Input
                  id="ps-age"
                  type="number"
                  inputMode="numeric"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder={t.setup.agePlaceholder}
                  min={RANGES.age.min}
                  max={RANGES.age.max}
                  invalid={!!errors.age}
                />
              </Field>
              <FieldGroup id="ps-gender" legend={t.fields.gender} error={errors.gender}>
                <SegmentedControl
                  label={t.fields.gender}
                  size="lg"
                  value={gender}
                  onChange={(v) => setGender(v)}
                  invalid={!!errors.gender}
                  options={[
                    { value: "male" as const, label: t.options.gender.male },
                    { value: "female" as const, label: t.options.gender.female },
                  ]}
                />
              </FieldGroup>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field htmlFor="ps-height" label={t.fields.heightCm} error={errors.heightCm}>
                <Input id="ps-height" type="number" inputMode="decimal" value={height} onChange={(e) => setHeight(e.target.value)} placeholder="170" unit="cm" invalid={!!errors.heightCm} />
              </Field>
              <Field htmlFor="ps-weight" label={t.fields.weightKg} error={errors.weightKg}>
                <Input id="ps-weight" type="number" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="65" unit="kg" invalid={!!errors.weightKg} />
              </Field>
            </div>

            <Field htmlFor="ps-target" label={t.fields.targetWeightKg} optional error={errors.targetWeightKg}>
              <Input
                id="ps-target"
                type="number"
                inputMode="decimal"
                value={targetWeight}
                onChange={(e) => setTargetWeight(e.target.value)}
                placeholder={t.setup.targetWeightPlaceholder}
                unit="kg"
                invalid={!!errors.targetWeightKg}
              />
            </Field>

            <FieldGroup id="ps-activity" legend={t.fields.activityLevel}>
              <div role="radiogroup" aria-label={t.fields.activityLevel} className="grid grid-cols-2 gap-2">
                {ACTIVITY_LEVELS.map((value) => {
                  const selected = activityLevel === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setActivityLevel(value)}
                      className={cn(
                        "cursor-pointer rounded-2xl border p-3.5 text-left transition-colors",
                        selected ? "border-primary-500 bg-primary-50 ring-1 ring-primary-500" : "border-warm-200 bg-white hover:bg-warm-50"
                      )}
                    >
                      <span className={cn("block text-sm font-semibold", selected ? "text-primary-800" : "text-warm-900")}>
                        {t.options.activity[value]}
                      </span>
                      <span className="mt-0.5 block text-xs text-warm-500">{t.options.activityDesc[value]}</span>
                    </button>
                  );
                })}
              </div>
            </FieldGroup>
          </>
        )}

        {step === "health" && (
          <>
            <Field htmlFor="ps-sugar" label={t.fields.bloodSugarMmol} optional hint={t.setup.bloodSugarHint} error={errors.bloodSugarMmol}>
              <Input id="ps-sugar" type="number" inputMode="decimal" step="0.1" value={bloodSugar} onChange={(e) => setBloodSugar(e.target.value)} placeholder="5.6" unit="mmol/L" invalid={!!errors.bloodSugarMmol} className="pr-24" />
            </Field>

            <FieldGroup id="ps-bp" legend={t.fields.bloodPressure} optional error={errors.bloodPressureSys ?? errors.bloodPressureDia}>
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <label htmlFor="ps-bp-sys" className="sr-only">{t.setup.systolic}</label>
                  <Input id="ps-bp-sys" type="number" inputMode="numeric" value={bloodPressureSys} onChange={(e) => setBloodPressureSys(e.target.value)} placeholder="120" unit={t.setup.systolic} invalid={!!errors.bloodPressureSys} className="pr-20" />
                </div>
                <span className="text-lg text-warm-400" aria-hidden>/</span>
                <div className="flex-1">
                  <label htmlFor="ps-bp-dia" className="sr-only">{t.setup.diastolic}</label>
                  <Input id="ps-bp-dia" type="number" inputMode="numeric" value={bloodPressureDia} onChange={(e) => setBloodPressureDia(e.target.value)} placeholder="80" unit={t.setup.diastolic} invalid={!!errors.bloodPressureDia} className="pr-20" />
                </div>
              </div>
            </FieldGroup>

            <FieldGroup id="ps-chronic" legend={t.fields.chronicDiseases} hint={t.setup.multiSelect}>
              <div className="flex flex-wrap gap-2">
                {CHRONIC_DISEASES.map((value) => (
                  <ChipToggle
                    key={value}
                    label={t.options.chronic[value]}
                    selected={chronicDiseases.includes(value)}
                    onToggle={() => toggle(chronicDiseases, setChronicDiseases, value)}
                    tone="warning"
                  />
                ))}
              </div>
            </FieldGroup>
          </>
        )}

        {step === "goals" && (
          <>
            <FieldGroup id="ps-allergies" legend={t.fields.allergies} hint={t.setup.allergiesHint}>
              <div className="mb-3 flex flex-wrap gap-2">
                {COMMON_ALLERGENS.map((value) => (
                  <ChipToggle
                    key={value}
                    label={t.options.allergens[value]}
                    selected={allergies.includes(value)}
                    onToggle={() => toggle(allergies, setAllergies, value)}
                    tone="danger"
                  />
                ))}
              </div>
              <label htmlFor="ps-allergy-custom" className="sr-only">{t.setup.customAllergyPlaceholder}</label>
              <TagInput
                id="ps-allergy-custom"
                values={allergies}
                onChange={setAllergies}
                hiddenValues={COMMON_ALLERGENS}
                placeholder={t.setup.customAllergyPlaceholder}
                tone="danger"
              />
            </FieldGroup>

            <FieldGroup id="ps-restrictions" legend={t.fields.medicalRestrictions} hint={t.setup.restrictionsHint}>
              <div className="flex flex-wrap gap-2">
                {MEDICAL_RESTRICTIONS.map((value) => (
                  <ChipToggle
                    key={value}
                    label={t.options.restrictions[value]}
                    selected={medicalRestrictions.includes(value)}
                    onToggle={() => toggle(medicalRestrictions, setMedicalRestrictions, value)}
                    tone="warning"
                  />
                ))}
              </div>
            </FieldGroup>

            <Field htmlFor="ps-forbidden" label={t.fields.forbiddenIngredients} hint={t.setup.forbiddenHint}>
              <TagInput
                id="ps-forbidden"
                values={forbiddenIngredients}
                onChange={setForbiddenIngredients}
                placeholder={t.setup.forbiddenPlaceholder}
              />
            </Field>

            <Field htmlFor="ps-notes" label={t.fields.doctorNotes} optional>
              <Textarea
                id="ps-notes"
                value={doctorNotes}
                onChange={(e) => setDoctorNotes(e.target.value)}
                placeholder={t.setup.doctorNotesPlaceholder}
                maxLength={500}
              />
            </Field>

            <FieldGroup id="ps-goals" legend={t.fields.healthGoals} hint={t.setup.goalsHint}>
              <div className="flex flex-wrap gap-2">
                {HEALTH_GOALS.map((value) => (
                  <ChipToggle
                    key={value}
                    label={t.options.goals[value]}
                    selected={healthGoals.includes(value)}
                    onToggle={() => toggle(healthGoals, setHealthGoals, value)}
                  />
                ))}
              </div>
            </FieldGroup>
          </>
        )}
      </div>

      {/* Footer actions — sticky, and above the bottom nav when inside the app */}
      <div
        className={cn(
          "sticky z-10 space-y-2 border-t border-warm-100 bg-white/95 px-5 pt-3 backdrop-blur",
          isEdit ? "bottom-[calc(64px+env(safe-area-inset-bottom))] pb-3" : "bottom-0 pb-[max(20px,env(safe-area-inset-bottom))]"
        )}
      >
        {(error || hasErrors) && (
          <p role="alert" className="flex items-center gap-1.5 pb-1 text-sm font-medium text-red-600">
            <CircleExclamationPoint className="h-4 w-4 shrink-0" aria-hidden />
            {error || t.setup.errors.check}
          </p>
        )}

        {step === "goals" ? (
          <Button onClick={handleSubmit} loading={loading}>
            {loading ? t.common.saving : isEdit ? t.setup.saveChanges : t.setup.saveAndContinue}
          </Button>
        ) : (
          <Button onClick={next}>{t.common.next}</Button>
        )}

        {step === "basic" ? (
          isEdit ? (
            onCancel && (
              <Button variant="ghost" size="md" onClick={onCancel}>
                {t.common.cancel}
              </Button>
            )
          ) : (
            <Button variant="ghost" size="md" onClick={skipBasics}>
              {t.setup.skipForNow}
            </Button>
          )
        ) : (
          <Button variant="ghost" size="md" onClick={back}>
            {t.common.previous}
          </Button>
        )}
      </div>
      {/* Keeps the sticky footer clear of the fixed bottom nav at the end of the page */}
      {isEdit && <div aria-hidden className="h-[calc(64px+env(safe-area-inset-bottom))]" />}
    </div>
  );
}
