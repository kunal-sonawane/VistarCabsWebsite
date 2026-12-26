import { NextRequest, NextResponse } from "next/server";

type RouteResolution = {
  item: { action: "rewrite" | "redirect"; path: string } | null;
};

function apiOrigin() {
  const configured =
    process.env.NEXT_PUBLIC_API_URL ||
    (process.env.NODE_ENV === "production"
      ? "https://api.vistarcabs.com"
      : "http://localhost:5000");
  return configured.trim().replace(/\/+$/, "").replace(/\/api$/i, "");
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (
    pathname === "/" ||
    pathname === "/vistar-console" ||
    pathname.startsWith("/vistar-console/")
  ) {
    return NextResponse.next();
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1200);
  try {
    const response = await fetch(
      apiOrigin() +
        "/api/public/seo/resolve-route?path=" +
        encodeURIComponent(pathname),
      { cache: "no-store", signal: controller.signal },
    );
    if (!response.ok) return NextResponse.next();
    const body = (await response.json()) as RouteResolution;
    const resolution = body?.item;
    if (
      !resolution ||
      !resolution.path.startsWith("/") ||
      resolution.path.startsWith("//")
    ) {
      return NextResponse.next();
    }
    if (resolution.action === "redirect") {
      return NextResponse.redirect(new URL(resolution.path, request.url), 308);
    }
    const destination = request.nextUrl.clone();
    destination.pathname = resolution.path;
    return NextResponse.rewrite(destination);
  } catch {
    return NextResponse.next();
  } finally {
    clearTimeout(timeout);
  }
}

export const config = {
  matcher: ["/((?!api/|_next/|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)"],
};
