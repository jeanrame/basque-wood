import { NextResponse, type NextRequest } from "next/server";

function withLocaleHeader(request: NextRequest, locale: "es" | "eu") {
  const headers = new Headers(request.headers);
  headers.set("x-bw-locale", locale);
  return headers;
}

function isAdminHost(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-host") || request.headers.get("host") || "";
  const host = forwarded.split(",")[0]?.trim().split(":")[0]?.toLowerCase() ?? "";
  return host === "admin.basquewood.eu" || host === "admin.basquewood.com";
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/eu/catalogo" || pathname.startsWith("/eu/catalogo/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3);
    return NextResponse.rewrite(url, { request: { headers: withLocaleHeader(request, "eu") } });
  }

  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/auth") ||
    pathname.startsWith("/catalogo") ||
    pathname === "/sitemap.xml" ||
    pathname === "/robots.txt"
  ) {
    return NextResponse.next();
  }

  if (isAdminHost(request)) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin";
    return NextResponse.redirect(url);
  }

  // Spanish lives at the unprefixed URL. /es is only the internal route.
  if (pathname === "/es" || pathname.startsWith("/es/")) {
    const url = request.nextUrl.clone();
    const rest = pathname.slice(3);
    url.pathname = rest === "" ? "/" : rest;
    return NextResponse.redirect(url);
  }

  const basque = pathname === "/eu" || pathname.startsWith("/eu/");
  const headers = withLocaleHeader(request, basque ? "eu" : "es");
  if (basque) return NextResponse.next({ request: { headers } });

  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? "/es" : `/es${pathname}`;
  return NextResponse.rewrite(url, { request: { headers } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon|apple-icon|images/|uploads/).*)"],
};
