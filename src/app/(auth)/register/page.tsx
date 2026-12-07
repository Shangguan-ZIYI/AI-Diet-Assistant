"use client";

import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthHeader } from "@/components/auth/AuthHeader";
import { useI18n } from "@/i18n/I18nProvider";

export default function RegisterPage() {
  const { t } = useI18n();

  return (
    <div className="flex flex-1 flex-col justify-center px-6 pb-12 pt-4">
      <AuthHeader title={t.auth.registerHeading} subtitle={t.auth.registerSubtitle} />

      <div className="mx-auto w-full max-w-sm rounded-3xl border border-warm-200/70 bg-white p-6 shadow-card animate-slide-up [animation-delay:80ms]">
        <h2 className="mb-5 text-lg font-semibold text-warm-900">{t.auth.registerTitle}</h2>
        <AuthForm mode="register" />
        <p className="mt-4 text-center text-xs leading-relaxed text-warm-500">
          {t.auth.agreePrefix}
          <Link href="/privacy" className="font-medium text-warm-700 underline underline-offset-2">
            {t.auth.privacyPolicy}
          </Link>
        </p>
      </div>

      <p className="mt-6 text-center text-sm text-warm-600">
        {t.auth.haveAccount}{" "}
        <Link href="/login" className="font-semibold text-primary-700 underline-offset-4 hover:underline">
          {t.auth.loginNow}
        </Link>
      </p>
    </div>
  );
}
