"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  format,
  getDictionary,
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  toLanguageTag,
  type Dictionary,
  type Locale,
} from "./index";

interface I18nContextValue {
  locale: Locale;
  /** The active dictionary — access strings directly: `t.home.planTitle` */
  t: Dictionary;
  /** Fill {placeholders}: `fmt(t.common.minutes, { n: 20 })` */
  fmt: typeof format;
  /** BCP-47 tag for Intl APIs, e.g. toLocaleDateString(languageTag) */
  languageTag: string;
  setLocale: (locale: Locale) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  // If the server renders with a different locale (cookie changed in another tab),
  // follow it. Adjusting state during render avoids a flash of the old language.
  const [serverLocale, setServerLocale] = useState(initialLocale);
  if (initialLocale !== serverLocale) {
    setServerLocale(initialLocale);
    setLocaleState(initialLocale);
  }

  const setLocale = useCallback(
    (next: Locale) => {
      document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax`;
      document.documentElement.lang = toLanguageTag(next);
      setLocaleState(next);
      // Client components switch instantly; refresh re-renders server output (e.g. <title>).
      router.refresh();
    },
    [router]
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      t: getDictionary(locale),
      fmt: format,
      languageTag: toLanguageTag(locale),
      setLocale,
    }),
    [locale, setLocale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}
