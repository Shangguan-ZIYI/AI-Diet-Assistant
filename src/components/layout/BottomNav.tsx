"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartColumn, ClipboardList, House, UserRound, type LucideIcon } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  key: "home" | "profile" | "records" | "me";
  icon: LucideIcon;
  /** Other routes that belong to this tab */
  matches: string[];
}

const NAV_ITEMS: NavItem[] = [
  { href: "/home", key: "home", icon: House, matches: ["/home", "/meal"] },
  { href: "/health-profile", key: "profile", icon: ClipboardList, matches: ["/health-profile"] },
  { href: "/records", key: "records", icon: ChartColumn, matches: ["/records"] },
  { href: "/profile", key: "me", icon: UserRound, matches: ["/profile", "/reminders"] },
];

function isActive(pathname: string, item: NavItem) {
  return item.matches.some((m) => pathname === m || pathname.startsWith(`${m}/`));
}

export function BottomNav() {
  const pathname = usePathname();
  const { t } = useI18n();

  return (
    <nav
      aria-label={t.nav.label}
      className="fixed inset-x-0 bottom-0 z-nav mx-auto w-full max-w-mobile border-t border-warm-200/70 bg-white/95 shadow-nav backdrop-blur-md"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="grid grid-cols-4">
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors",
                  active ? "text-primary-700" : "text-warm-500 hover:text-warm-800"
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-200",
                    active && "bg-primary-50"
                  )}
                >
                  <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.4 : 1.9} aria-hidden />
                </span>
                {t.nav[item.key]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
