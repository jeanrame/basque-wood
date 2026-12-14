"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { localeFromPath } from "@/lib/i18n";

export function LocaleLang() {
  const { locale } = localeFromPath(usePathname());

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return null;
}
