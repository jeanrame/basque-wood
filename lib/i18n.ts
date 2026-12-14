export const locales = ["es", "eu"] as const;

export type Locale = (typeof locales)[number];

export function localeFromPath(pathname: string) {
  if (pathname === "/eu" || pathname.startsWith("/eu/")) {
    const rest = pathname.slice(3);
    return { locale: "eu" as const, path: rest === "" ? "/" : rest };
  }
  return { locale: "es" as const, path: pathname || "/" };
}

export function withLocale(locale: Locale, path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (locale === "es") return normalized;
  return normalized === "/" ? "/eu" : `/eu${normalized}`;
}

export function localize(locale: Locale, spanish: string | null | undefined, basque: string | null | undefined) {
  if (locale === "eu" && basque?.trim()) return basque.trim();
  return spanish?.trim() ?? "";
}
