import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "@/lib/auth";

export async function middleware(request: NextRequest) {
  const token = request.cookies.get("dineos_auth_token")?.value;

  // Protect /dashboard and /api (except auth routes)
  if (
    request.nextUrl.pathname.startsWith("/dashboard") ||
    (request.nextUrl.pathname.startsWith("/api") &&
      !request.nextUrl.pathname.startsWith("/api/auth"))
  ) {
    if (!token) {
      if (request.nextUrl.pathname.startsWith("/api")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      return NextResponse.redirect(new URL("/auth/login", request.url));
    }

    const payload = await verifyToken(token);
    if (!payload) {
      const response = NextResponse.redirect(new URL("/auth/login", request.url));
      response.cookies.delete("dineos_auth_token");
      return response;
    }
  }

  // Redirect logged-in users away from /auth pages
  if (request.nextUrl.pathname.startsWith("/auth/login") && token) {
    const payload = await verifyToken(token);
    if (payload) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/:path*", "/auth/login"],
};
