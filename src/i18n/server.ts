// Server-only helpers (Server Components, Route Handlers, generateMetadata).
// Do not import this from client components — use `useI18n()` instead.

import { cookies, headers } from "next/headers";
import { getDictionary, isLocale, LOCALE_COOKIE, matchAcceptLanguage, type Locale } from "./index";

/** Cookie first (explicit user choice), then the browser's Accept-Language. */
export async function getLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const fromCookie = cookieStore.get(LOCALE_COOKIE)?.value;
  if (isLocale(fromCookie)) return fromCookie;

  const headerStore = await headers();
  return matchAcceptLanguage(headerStore.get("accept-language"));
}

export async function getServerI18n() {
  const locale = await getLocale();
  return { locale, t: getDictionary(locale) };
}
