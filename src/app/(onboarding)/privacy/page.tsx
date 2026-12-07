"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Info, LockKeyhole, Sparkles, Stethoscope, type LucideIcon } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { TopBar } from "@/components/layout/TopBar";
import { RichText } from "@/components/shared/RichText";
import { Button, buttonClasses } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const SECTION_ICONS: Array<{ icon: LucideIcon; tone: string }> = [
  { icon: Info, tone: "bg-primary-100 text-primary-700" },
  { icon: LockKeyhole, tone: "bg-sky-100 text-sky-700" },
  { icon: Stethoscope, tone: "bg-rose-100 text-rose-700" },
  { icon: Sparkles, tone: "bg-amber-100 text-amber-700" },
];

export default function PrivacyPage() {
  const { t } = useI18n();
  const { status } = useSession();
  const router = useRouter();
  const signedIn = status === "authenticated";

  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar showBack backHref={signedIn ? "/profile" : "/welcome"} transparent />

      <div className="flex-1 px-6 pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-warm-900">{t.privacy.title}</h1>
        <p className="mt-1.5 text-sm text-warm-600">{t.privacy.subtitle}</p>

        <ol className="mt-6 space-y-3">
          {t.privacy.sections.map((section, i) => {
            const { icon: Icon, tone } = SECTION_ICONS[i] ?? SECTION_ICONS[0];
            return (
              <li
                key={section.title}
                className={cn(
                  "rounded-2xl border p-4 animate-slide-up",
                  i === 0 ? "border-primary-100 bg-primary-50/60" : "border-warm-200 bg-warm-50/60"
                )}
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="flex items-center gap-3">
                  <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", tone)} aria-hidden>
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <h2 className="text-[15px] font-semibold text-warm-900">{section.title}</h2>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-warm-700">
                  <RichText text={section.body} />
                </p>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="sticky bottom-0 space-y-2 border-t border-warm-100 bg-white/95 px-6 pb-[max(20px,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        {signedIn ? (
          <Button variant="outline" onClick={() => router.back()}>
            {t.common.back}
          </Button>
        ) : (
          <>
            <Link href="/register" className={buttonClasses()}>
              {t.privacy.agree}
            </Link>
            <Link href="/welcome" className={buttonClasses({ variant: "ghost", size: "md" })}>
              {t.common.back}
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
