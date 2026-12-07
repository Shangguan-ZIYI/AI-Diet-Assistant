import { cn } from "@/lib/utils";

/** Brand mark: a sprout growing out of a bowl. Same artwork as app/icon.svg. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="9" fill="#1E7D63" />
      <path d="M7 16.5h18a9 9 0 0 1-18 0Z" fill="#FFFFFF" />
      <path d="M16 15.5c0-4 2-6.6 5.6-7.1-.3 3.7-2.2 6.1-5.6 7.1Z" fill="#B8F2DC" />
      <path d="M16 15.5c0-2.9-1.6-4.8-4.5-5.1.2 2.8 1.7 4.7 4.5 5.1Z" fill="#85E4C3" />
    </svg>
  );
}

export function Wordmark({ name, className }: { name: string; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoMark className="h-9 w-9 shrink-0" />
      <span className="text-[15px] font-bold tracking-tight text-warm-900">{name}</span>
    </div>
  );
}
