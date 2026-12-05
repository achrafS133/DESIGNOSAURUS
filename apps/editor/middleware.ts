import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "./lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  try {
    return await updateSession(request);
  } catch {
    const { pathname } = request.nextUrl;
    if (pathname === "/login" || pathname === "/signup" || pathname.startsWith("/auth/") || pathname === "/api/billing/webhook") {
      return NextResponse.next();
    }
    const redirect = request.nextUrl.clone();
    redirect.pathname = "/login";
    return NextResponse.redirect(redirect);
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"]
};