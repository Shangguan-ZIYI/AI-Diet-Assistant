import { LogoMark } from "@/components/shared/Logo";

export function AuthHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-7 flex flex-col items-center gap-4 text-center animate-slide-up">
      <LogoMark className="h-16 w-16 drop-shadow-[0_10px_20px_rgba(30,125,99,0.25)]" />
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-warm-900 text-balance">{title}</h1>
        <p className="mt-1.5 text-sm text-warm-600">{subtitle}</p>
      </div>
    </div>
  );
}
