"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, LoaderCircle, PartyPopper, RotateCcw, SendHorizontal, Sparkles, X } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { useAiChat } from "@/hooks/useAiChat";
import { RichText } from "@/components/shared/RichText";
import { Button } from "@/components/ui/Button";
import { fieldLabel, formatProfileValue } from "@/lib/profile-options";
import { stripSurveyMarkers, type SurveyResult } from "@/lib/survey-prompts";
import type { UserProfileData } from "@/lib/user-profile";
import { cn } from "@/lib/utils";

type Diff = Record<string, { old: unknown; new: unknown; accepted: boolean }>;

function AssistantAvatar({ size = "md" }: { size?: "sm" | "md" }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-sm",
        size === "sm" ? "h-7 w-7" : "h-10 w-10"
      )}
    >
      <Sparkles className={size === "sm" ? "h-3.5 w-3.5" : "h-5 w-5"} />
    </span>
  );
}

function markOnboardingComplete() {
  // keepalive: the request survives the navigation that follows it
  return fetch("/api/onboarding/complete", { method: "POST", keepalive: true }).catch(() => {});
}

export default function AiSurveyPage() {
  const router = useRouter();
  const { t, fmt } = useI18n();
  const [isUpdate, setIsUpdate] = useState(false);
  const [existingProfile, setExistingProfile] = useState<UserProfileData | null>(null);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const { messages, isStreaming, quickReplies, extractedResult, sendMessage, startSurvey, retry } = useAiChat(existingProfile);
  const [input, setInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [diffFields, setDiffFields] = useState<Diff>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const started = useRef(false);

  // Existing preferences → "update" mode (shows a diff before saving)
  useEffect(() => {
    fetch("/api/user-profile")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.data) {
          setExistingProfile(data.data);
          if (data.data.tastePref?.length > 0) setIsUpdate(true);
        }
      })
      .catch(() => {})
      .finally(() => setProfileLoaded(true));
  }, []);

  // Start once the profile is loaded, so the context-aware prompt is used
  useEffect(() => {
    if (profileLoaded && !started.current) {
      started.current = true;
      startSurvey();
    }
  }, [profileLoaded, startSurvey]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, quickReplies]);

  // Survey finished
  useEffect(() => {
    if (!extractedResult || saving) return;
    if (isUpdate && existingProfile) {
      const diff = computeDiff(existingProfile, extractedResult);
      if (Object.keys(diff).length === 0) {
        saveAndRedirect(extractedResult, {});
      } else {
        setDiffFields(diff);
        setShowConfirm(true);
      }
    } else {
      saveAndRedirect(extractedResult, null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [extractedResult]);

  async function saveAndRedirect(result: SurveyResult, acceptedChanges: Diff | null) {
    setSaving(true);
    try {
      let profileData: Record<string, unknown>;
      if (acceptedChanges === null) {
        profileData = { ...result };
        delete profileData.notes;
      } else {
        profileData = {};
        for (const [field, { new: newVal, accepted }] of Object.entries(acceptedChanges)) {
          if (accepted) profileData[field] = newVal;
        }
      }

      if (Object.keys(profileData).length > 0) {
        await fetch("/api/user-profile", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(profileData),
        });
      }

      await markOnboardingComplete();

      // Conversation log (not used for meal generation)
      fetch("/api/survey-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          messages: messages.map((m) => ({ role: m.role, content: m.content })),
          extractedResult: result,
          suggestedUpdates: acceptedChanges
            ? Object.fromEntries(Object.entries(acceptedChanges).map(([k, v]) => [k, v.new]))
            : null,
          appliedFields: acceptedChanges
            ? Object.entries(acceptedChanges).filter(([, v]) => v.accepted).map(([k]) => k)
            : Object.keys(profileData),
          status: "applied",
        }),
      }).catch((e) => console.error("[survey] session save error:", e));
    } catch (err) {
      console.error("[survey] Save error:", err);
      await markOnboardingComplete();
    } finally {
      // Hard navigation so the home page refetches; short pause to show the success card
      setTimeout(() => {
        window.location.href = "/home";
      }, 1500);
    }
  }

  function close() {
    markOnboardingComplete();
    if (window.history.length > 1) router.back();
    else router.replace("/home");
  }

  function handleSend(text = input) {
    const value = text.trim();
    if (!value || isStreaming) return;
    setInput("");
    sendMessage(value);
    inputRef.current?.focus();
  }

  // ── Diff confirmation ──
  if (showConfirm) {
    const acceptedCount = Object.values(diffFields).filter((v) => v.accepted).length;
    return (
      <div className="flex h-dvh flex-col">
        <header className="flex items-center gap-3 border-b border-warm-100 bg-white px-4 pb-3 pt-[max(12px,env(safe-area-inset-top))]">
          <AssistantAvatar />
          <div>
            <h1 className="text-[15px] font-semibold text-warm-900">{t.survey.confirmTitle}</h1>
            <p className="text-xs text-warm-500">{t.survey.confirmSubtitle}</p>
          </div>
        </header>

        <ul className="flex-1 space-y-3 overflow-y-auto bg-background px-4 py-4">
          {Object.entries(diffFields).map(([field, { old: oldVal, new: newVal, accepted }]) => (
            <li
              key={field}
              className={cn(
                "rounded-3xl border p-4 transition-colors",
                accepted ? "border-primary-200 bg-white shadow-card" : "border-warm-200 bg-warm-50"
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-warm-900">{fieldLabel(t, field)}</span>
                <button
                  type="button"
                  aria-pressed={accepted}
                  onClick={() =>
                    setDiffFields((prev) => ({ ...prev, [field]: { ...prev[field], accepted: !prev[field].accepted } }))
                  }
                  className={cn(
                    "inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border px-3.5 text-xs font-semibold transition-colors",
                    accepted ? "border-primary-600 bg-primary-600 text-white" : "border-warm-300 bg-white text-warm-600"
                  )}
                >
                  {accepted && <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />}
                  {accepted ? t.survey.accepted : t.survey.skipped}
                </button>
              </div>
              <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-start gap-2 text-xs">
                <div className="min-w-0">
                  <p className="text-warm-500">{t.survey.current}</p>
                  <p className="mt-1 break-words text-warm-700">{formatProfileValue(t, field, oldVal)}</p>
                </div>
                <ArrowRight className="mt-5 h-4 w-4 text-warm-400" aria-hidden />
                <div className="min-w-0">
                  <p className="text-primary-700">{t.survey.suggested}</p>
                  <p className="mt-1 break-words font-semibold text-primary-900">{formatProfileValue(t, field, newVal)}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="space-y-2 border-t border-warm-100 bg-white px-4 pb-[max(20px,env(safe-area-inset-bottom))] pt-3">
          <Button onClick={() => extractedResult && saveAndRedirect(extractedResult, diffFields)} loading={saving}>
            {saving ? t.common.saving : fmt(t.survey.apply, { n: acceptedCount })}
          </Button>
          <Button
            variant="ghost"
            size="md"
            disabled={saving}
            onClick={() => {
              window.location.href = "/home";
            }}
          >
            {t.survey.discard}
          </Button>
        </div>
      </div>
    );
  }

  // ── Chat ──
  const visible = messages.filter((m) => !m.hidden);

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex items-center gap-3 border-b border-warm-100 bg-white px-2 pb-2 pt-[max(8px,env(safe-area-inset-top))]">
        <button
          type="button"
          onClick={close}
          aria-label={t.common.close}
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-warm-700 transition-colors hover:bg-warm-100"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
        <AssistantAvatar />
        <div className="min-w-0">
          <h1 className="text-[15px] font-semibold text-warm-900">{t.survey.name}</h1>
          <p className="truncate text-xs text-warm-500">{t.survey.role}</p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto bg-background px-4 py-4" aria-live="polite">
        <p className="mb-4 text-center text-[11px] font-medium text-warm-500">{t.survey.intro}</p>
        <div className="space-y-3">
          {visible.map((msg, i) => {
            const isUser = msg.role === "user";
            const text = isUser ? msg.content : stripSurveyMarkers(msg.content);
            // The completion message is only machine-readable JSON — the card below replaces it
            if (!isUser && !text && !msg.isStreaming) return null;
            return (
              <div key={i} className={cn("flex items-end gap-2", isUser ? "justify-end" : "justify-start")}>
                {!isUser && <AssistantAvatar size="sm" />}
                <div
                  className={cn(
                    "max-w-[80%] whitespace-pre-line rounded-3xl px-4 py-2.5 text-[15px] leading-relaxed animate-fade-in",
                    isUser && "rounded-br-lg bg-primary-600 text-white",
                    !isUser && !msg.isError && "rounded-bl-lg border border-warm-200/70 bg-white text-warm-900 shadow-card",
                    msg.isError && "rounded-bl-lg border border-red-200 bg-red-50 text-red-800"
                  )}
                >
                  {text && <RichText text={text} />}
                  {msg.isStreaming && !text && (
                    <span className="inline-flex gap-1 py-1.5" aria-label={t.common.loading}>
                      {[0, 1, 2].map((j) => (
                        <span
                          key={j}
                          className="inline-block h-1.5 w-1.5 rounded-full bg-warm-400 animate-pulse-dot"
                          style={{ animationDelay: `${j * 0.2}s` }}
                        />
                      ))}
                    </span>
                  )}
                  {msg.isError && i === visible.length - 1 && (
                    <button
                      type="button"
                      onClick={retry}
                      className="mt-2 flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-red-700 underline-offset-2 hover:underline"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                      {t.common.retry}
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {extractedResult && !showConfirm && (
            <div className="flex justify-center pt-2">
              <div className="w-full max-w-xs rounded-3xl border border-primary-200 bg-primary-50 px-5 py-4 text-center animate-pop" role="status">
                <PartyPopper className="mx-auto h-8 w-8 text-primary-600" aria-hidden />
                <p className="mt-2 text-sm font-semibold text-primary-900">
                  {isUpdate ? t.survey.comparing : t.survey.done}
                </p>
                <p className="mt-1 flex items-center justify-center gap-1.5 text-xs text-primary-800/80">
                  <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden />
                  {saving ? t.survey.saving : t.survey.redirecting}
                </p>
              </div>
            </div>
          )}
        </div>
        <div ref={messagesEndRef} />
      </div>

      {!extractedResult && (
        <div className="border-t border-warm-100 bg-white pb-[max(12px,env(safe-area-inset-bottom))] pt-2.5">
          {quickReplies.length > 0 && !isStreaming && (
            <div
              role="group"
              aria-label={t.survey.quickReplies}
              className="scrollbar-hide mb-2.5 flex gap-2 overflow-x-auto px-4"
            >
              {quickReplies.map((reply) => (
                <button
                  key={reply}
                  type="button"
                  onClick={() => handleSend(reply)}
                  className="h-9 shrink-0 cursor-pointer rounded-full border border-primary-200 bg-primary-50 px-3.5 text-sm font-medium text-primary-800 transition-colors hover:bg-primary-100"
                >
                  {reply}
                </button>
              ))}
            </div>
          )}
          <form
            className="flex items-center gap-2 px-4"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            <label htmlFor="survey-input" className="sr-only">
              {t.survey.placeholder}
            </label>
            <input
              id="survey-input"
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                // While an IME is composing (Chinese pinyin), Enter picks a candidate — don't send.
                // keyCode 229 covers Safari, which ends composition before this keydown.
                if (e.key === "Enter" && (e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault();
              }}
              placeholder={t.survey.placeholder}
              disabled={isStreaming}
              enterKeyHint="send"
              autoComplete="off"
              className="h-11 flex-1 rounded-full border border-warm-200 bg-warm-50 px-4 text-[15px] outline-none transition-colors placeholder:text-warm-400 focus:border-primary-500 focus:bg-white focus:ring-4 focus:ring-primary-100 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isStreaming || !input.trim()}
              aria-label={t.survey.send}
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary-600 text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:bg-warm-200 disabled:text-warm-400"
            >
              <SendHorizontal className="h-[18px] w-[18px]" aria-hidden />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

// ─── Helpers ────────────────────────────────────────────────────────────────

const DIFF_FIELDS = [
  "age", "gender", "heightCm", "weightKg", "targetWeightKg", "activityLevel",
  "chronicDiseases", "bloodSugarMmol", "bloodPressureSys", "bloodPressureDia",
  "allergies", "medicalRestrictions", "forbiddenIngredients", "avoidIngredients",
  "tastePref", "cuisinePref", "dietStyle", "staplePreference", "proteinPreference",
  "budgetPerMeal", "cookingAbility", "maxCookTimeMinutes", "cookingMethodPref", "usualDiningPeople",
  "healthGoals", "doctorNotes",
];

function computeDiff(existing: UserProfileData, survey: SurveyResult): Diff {
  const diff: Diff = {};
  for (const field of DIFF_FIELDS) {
    const oldVal = (existing as unknown as Record<string, unknown>)[field];
    const newVal = (survey as Record<string, unknown>)[field];
    if (newVal === undefined || newVal === null) continue;
    if (JSON.stringify(oldVal ?? null) !== JSON.stringify(newVal)) {
      diff[field] = { old: oldVal, new: newVal, accepted: true };
    }
  }
  return diff;
}
