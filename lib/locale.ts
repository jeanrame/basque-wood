import "server-only";
import { headers } from "next/headers";
import type { Locale } from "@/lib/i18n";

export async function getLocale(): Promise<Locale> {
  const header = await headers();
  return header.get("x-bw-locale") === "eu" ? "eu" : "es";
}
