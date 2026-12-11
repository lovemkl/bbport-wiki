import type { Metadata } from "next";
import { routing } from "@/i18n/routing";
export function legalMetadata(path: string, locale: string): Metadata {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://bbport.wiki";
  const localized = (language: string): string => { return language === routing.defaultLocale ? path : `/${language}${path}`; };
  return { alternates: {
    canonical: base + localized(locale),
    languages: { ...Object.fromEntries(routing.locales.map((language) => [language, base + localized(language)])), "x-default": base + localized(routing.defaultLocale) },
  } };
}
