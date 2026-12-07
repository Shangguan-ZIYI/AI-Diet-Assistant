import { LanguageToggle } from "@/components/shared/LanguageSwitcher";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-gradient-to-b from-primary-50 via-background to-background">
      {/* soft decorative glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary-200/40 blur-3xl"
      />
      <div aria-hidden className="pointer-events-none absolute -left-20 top-40 h-56 w-56 rounded-full bg-amber-100/50 blur-3xl" />
      <div className="relative z-10 flex justify-end px-4 pt-[max(16px,env(safe-area-inset-top))]">
        <LanguageToggle />
      </div>
      <div className="relative z-10 flex flex-1 flex-col">{children}</div>
    </div>
  );
}
