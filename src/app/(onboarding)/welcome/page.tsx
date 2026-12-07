"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import {
  ChartLine,
  Droplet,
  HeartPulse,
  Moon,
  Salad,
  Scale,
  ShieldCheck,
  Sparkles,
  Sun,
  Sunrise,
  ThumbsUp,
  type LucideIcon,
} from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { Wordmark } from "@/components/shared/Logo";
import { LanguageToggle } from "@/components/shared/LanguageSwitcher";
import { Button, buttonClasses } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface Illustration {
  icon: LucideIcon;
  plate: string;
  glow: string;
  orbit: Array<{ icon: LucideIcon; className: string; position: string }>;
}

// Each slide's hero is a "plate" with the feature icon and three small
// satellites — built from shapes + icons rather than emoji.
const ILLUSTRATIONS: Illustration[] = [
  {
    icon: Salad,
    plate: "text-primary-700",
    glow: "bg-primary-100",
    orbit: [
      { icon: Sunrise, className: "bg-amber-100 text-amber-700", position: "left-2 top-6" },
      { icon: Sun, className: "bg-primary-100 text-primary-700", position: "right-0 top-16" },
      { icon: Moon, className: "bg-indigo-100 text-indigo-700", position: "bottom-4 left-10" },
    ],
  },
  {
    icon: Sparkles,
    plate: "text-primary-700",
    glow: "bg-amber-100",
    orbit: [
      { icon: ShieldCheck, className: "bg-primary-100 text-primary-700", position: "left-0 top-14" },
      { icon: ThumbsUp, className: "bg-rose-100 text-rose-700", position: "right-3 top-4" },
      { icon: Salad, className: "bg-amber-100 text-amber-700", position: "bottom-3 right-8" },
    ],
  },
  {
    icon: ChartLine,
    plate: "text-primary-700",
    glow: "bg-indigo-100",
    orbit: [
      { icon: Scale, className: "bg-amber-100 text-amber-700", position: "left-3 top-5" },
      { icon: Droplet, className: "bg-sky-100 text-sky-700", position: "right-0 top-20" },
      { icon: HeartPulse, className: "bg-rose-100 text-rose-700", position: "bottom-3 left-8" },
    ],
  },
];

function Hero({ illustration }: { illustration: Illustration }) {
  const Icon = illustration.icon;
  return (
    <div className="relative mx-auto h-56 w-56" aria-hidden>
      <div className={cn("absolute inset-6 rounded-full blur-2xl", illustration.glow)} />
      <div className="absolute inset-8 rounded-full border border-warm-200 bg-white shadow-float" />
      <div className="absolute inset-14 rounded-full bg-warm-50" />
      <div className={cn("absolute inset-0 flex items-center justify-center", illustration.plate)}>
        <Icon className="h-16 w-16" strokeWidth={1.6} />
      </div>
      {illustration.orbit.map(({ icon: OrbitIcon, className, position }, i) => (
        <span
          key={i}
          className={cn(
            "absolute flex h-11 w-11 items-center justify-center rounded-2xl shadow-card ring-4 ring-white",
            className,
            position
          )}
        >
          <OrbitIcon className="h-5 w-5" strokeWidth={2.2} />
        </span>
      ))}
    </div>
  );
}

export default function WelcomePage() {
  const { t, fmt } = useI18n();
  const slides = t.welcome.slides;
  const [current, setCurrent] = useState(0);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const goTo = useCallback((index: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
  }, []);

  function onScroll() {
    const el = scrollerRef.current;
    if (!el || el.clientWidth === 0) return;
    setCurrent(Math.min(slides.length - 1, Math.round(el.scrollLeft / el.clientWidth)));
  }

  const isLast = current === slides.length - 1;

  return (
    <div className="flex min-h-dvh flex-col pb-[max(32px,env(safe-area-inset-bottom))] pt-[max(20px,env(safe-area-inset-top))]">
      <div className="flex items-center justify-between px-6">
        <Wordmark name={t.common.appName} />
        <LanguageToggle />
      </div>

      {/* Swipeable slides (scroll-snap); the dots and button drive the same scroller */}
      <div
        ref={scrollerRef}
        onScroll={onScroll}
        className="scrollbar-hide flex flex-1 snap-x snap-mandatory overflow-x-auto"
        aria-roledescription="carousel"
      >
        {slides.map((slide, i) => (
          <section
            key={i}
            aria-roledescription="slide"
            aria-label={fmt(t.welcome.slideLabel, { n: i + 1, total: slides.length })}
            aria-hidden={i !== current}
            className="flex w-full shrink-0 snap-center flex-col items-center justify-center px-8 text-center"
          >
            <Hero illustration={ILLUSTRATIONS[i] ?? ILLUSTRATIONS[0]} />
            <h2 className="mt-10 text-[26px] font-bold leading-tight tracking-tight text-warm-900 text-balance">
              {slide.title}
            </h2>
            <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-warm-600 text-balance">{slide.description}</p>
          </section>
        ))}
      </div>

      <div className="px-6">
        <div className="mb-8 flex justify-center gap-1">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={fmt(t.welcome.slideLabel, { n: i + 1, total: slides.length })}
              aria-current={i === current ? "step" : undefined}
              className="flex h-6 cursor-pointer items-center px-1"
            >
              <span
                className={cn(
                  "block h-2 rounded-full transition-all duration-300",
                  i === current ? "w-6 bg-primary-600" : "w-2 bg-warm-300"
                )}
              />
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {isLast ? (
            <Link href="/register" className={buttonClasses()}>
              {t.welcome.start}
            </Link>
          ) : (
            <Button onClick={() => goTo(current + 1)}>{t.welcome.next}</Button>
          )}
          <p className="text-center text-sm text-warm-600">
            {t.welcome.haveAccount}{" "}
            <Link href="/login" className="font-semibold text-primary-700 underline-offset-4 hover:underline">
              {t.welcome.login}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
