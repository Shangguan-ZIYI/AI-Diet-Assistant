"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { ProfileSetupForm } from "@/components/health-profile/ProfileSetupForm";
import { HealthProfileView } from "@/components/health-profile/HealthProfileView";
import { TopBar } from "@/components/layout/TopBar";
import { PageLoader } from "@/components/shared/LoadingSpinner";
import type { UserProfileData, ProfileCompleteness } from "@/lib/user-profile";

export default function HealthProfilePage() {
  const { t } = useI18n();
  const [mode, setMode] = useState<"loading" | "view" | "edit">("loading");
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [completeness, setCompleteness] = useState<ProfileCompleteness | undefined>();

  const fetchProfile = useCallback(() => {
    fetch("/api/user-profile")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.data) {
          setProfile(data.data);
          setCompleteness(data.completeness);
          setMode("view");
        } else {
          setMode("edit");
        }
      })
      .catch(() => setMode("edit"));
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const editButton =
    mode === "view" ? (
      <button
        type="button"
        onClick={() => setMode("edit")}
        aria-label={t.profileView.edit}
        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-warm-700 transition-colors hover:bg-warm-100"
      >
        <Pencil className="h-5 w-5" aria-hidden />
      </button>
    ) : undefined;

  return (
    <>
      <TopBar title={t.profileView.title} showBack rightAction={editButton} />
      {mode === "loading" && <PageLoader />}
      {mode === "edit" && (
        <ProfileSetupForm
          mode="edit"
          initialProfile={profile}
          onSaved={fetchProfile}
          onCancel={profile ? () => setMode("view") : undefined}
        />
      )}
      {mode === "view" && profile && (
        <HealthProfileView profile={profile} completeness={completeness} onEdit={() => setMode("edit")} />
      )}
    </>
  );
}
