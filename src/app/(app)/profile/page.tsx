"use client";

import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import {
  Bell,
  ChartLine,
  ChevronRight,
  ClipboardList,
  Languages,
  LogOut,
  MessageCircleHeart,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { joinList } from "@/i18n";
import { TopBar } from "@/components/layout/TopBar";
import { PageContainer } from "@/components/layout/PageContainer";
import { LanguageSegmented } from "@/components/shared/LanguageSwitcher";
import { Button } from "@/components/ui/Button";
import { fieldLabel } from "@/lib/profile-options";
import type { ProfileCompleteness } from "@/lib/user-profile";
import { cn } from "@/lib/utils";

const MENU: Array<{ href: string; key: "healthProfile" | "survey" | "reminders" | "records" | "privacy"; icon: LucideIcon; tone: string }> = [
  { href: "/health-profile", key: "healthProfile", icon: ClipboardList, tone: "bg-primary-100 text-primary-700" },
  { href: "/ai-survey", key: "survey", icon: MessageCircleHeart, tone: "bg-rose-100 text-rose-700" },
  { href: "/reminders", key: "reminders", icon: Bell, tone: "bg-amber-100 text-amber-700" },
  { href: "/records", key: "records", icon: ChartLine, tone: "bg-sky-100 text-sky-700" },
  { href: "/privacy", key: "privacy", icon: ShieldCheck, tone: "bg-warm-200 text-warm-700" },
];

export default function ProfilePage() {
  const { data: session } = useSession();
  const { t, fmt } = useI18n();
  const [completeness, setCompleteness] = useState<ProfileCompleteness | null>(null);

  useEffect(() => {
    fetch("/api/user-profile")
      .then((r) => r.json())
      .then((d) => {
        if (d.completeness) setCompleteness(d.completeness);
      })
      .catch(() => {});
  }, []);

  const name = session?.user?.name ?? t.me.defaultName;
  const complete = (completeness?.percentage ?? 0) >= 100;

  return (
    <>
      <TopBar title={t.me.title} />
      <PageContainer className="space-y-5">
        {/* Account */}
        <section className="flex items-center gap-4 rounded-3xl border border-warm-200/70 bg-white p-4 shadow-card">
          <span
            aria-hidden
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-100 to-primary-200 text-2xl font-bold text-primary-800 ring-4 ring-primary-50"
          >
            {name.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold text-warm-900">{name}</h2>
            {session?.user?.email && <p className="truncate text-sm text-warm-500">{session.user.email}</p>}
          </div>
        </section>

        {/* Profile completeness */}
        {completeness && (
          <Link
            href="/health-profile"
            className={cn(
              "block rounded-3xl border p-4 transition-colors",
              complete ? "border-green-200 bg-green-50 hover:bg-green-100/70" : "border-amber-200 bg-amber-50 hover:bg-amber-100/70"
            )}
          >
            <div className="flex items-center justify-between">
              <span className={cn("text-sm font-semibold", complete ? "text-green-800" : "text-amber-900")}>
                {complete ? t.profileView.complete : t.profileView.completeness}
              </span>
              <span className={cn("flex items-center gap-0.5 text-sm font-bold tabular-nums", complete ? "text-green-800" : "text-amber-900")}>
                {completeness.percentage}%
                <ChevronRight className="h-4 w-4" aria-hidden />
              </span>
            </div>
            <div className={cn("mt-2.5 h-2 overflow-hidden rounded-full", complete ? "bg-green-100" : "bg-amber-100")} aria-hidden>
              <div
                className={cn("h-full rounded-full transition-all duration-700", complete ? "bg-green-500" : "bg-amber-500")}
                style={{ width: `${completeness.percentage}%` }}
              />
            </div>
            {completeness.missingCriticalFields.length > 0 ? (
              <p className="mt-2.5 text-xs text-amber-900">
                {fmt(t.home.missingFields, {
                  fields: joinList(t, completeness.missingCriticalFields.map((f) => fieldLabel(t, f))),
                })}
                <span className="text-amber-800/80"> · {t.profileView.moreAccurate}</span>
              </p>
            ) : (
              complete && <p className="mt-2 text-xs text-green-800">{t.profileView.aiUsesFull}</p>
            )}
          </Link>
        )}

        {/* Menu */}
        <nav aria-label={t.me.title}>
          <ul className="overflow-hidden rounded-3xl border border-warm-200/70 bg-white shadow-card">
            {MENU.map(({ href, key, icon: Icon, tone }, i) => (
              <li key={href} className={cn(i > 0 && "border-t border-warm-100")}>
                <Link href={href} className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-warm-50">
                  <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", tone)} aria-hidden>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold text-warm-900">{t.me.menu[key].label}</span>
                    {t.me.menu[key].desc && <span className="block truncate text-xs text-warm-500">{t.me.menu[key].desc}</span>}
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-warm-400" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Settings */}
        <section aria-labelledby="settings-title">
          <h2 id="settings-title" className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-warm-500">
            {t.me.settings}
          </h2>
          <div className="rounded-3xl border border-warm-200/70 bg-white p-4 shadow-card">
            <div className="mb-3 flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700" aria-hidden>
                <Languages className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[15px] font-semibold text-warm-900">{t.language.label}</p>
                <p className="text-xs text-warm-500">{t.language.description}</p>
              </div>
            </div>
            <LanguageSegmented />
          </div>
        </section>

        <Button variant="danger" onClick={() => signOut({ callbackUrl: "/login" })} icon={<LogOut className="h-4 w-4" aria-hidden />}>
          {t.me.logout}
        </Button>
      </PageContainer>
    </>
  );
}
