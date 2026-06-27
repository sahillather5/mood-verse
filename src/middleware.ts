import { type NextRequest, NextResponse } from "next/server";
import { createSupabaseClient } from "@/lib/supabase/client";

// Public routes that don't require authentication
const publicRoutes = [
  "/",
  "/mood",
  "/experience",
  "/ai",
  "/capsule",
  "/open-when",
  "/auth/login",
  "/auth/signup",
  "/auth/callback",
];

// Protected routes that require authentication
const protectedRoutes = [
  "/dashboard",
];

function isPublicRoute(pathname: string): boolean {
  // Check exact matches and dynamic routes
  for (const route of publicRoutes) {
    if (pathname === route || pathname.startsWith(route + "/")) {
      return true;
    }
  }
  return false;
}

function isProtectedRoute(pathname: string): boolean {
  for (const route of protectedRoutes) {
    if (pathname === route || pathname.startsWith(route + "/")) {
      return true;
    }
  }
  return false;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip middleware for static files and API routes
  if (pathname.startsWith("/_next") || pathname.startsWith("/api") || pathname.match(/\.[^/]+$/)) {
    return NextResponse.next();
  }

  // Check if route is protected
  if (isProtectedRoute(pathname)) {
    try {
      // Note: In a real middleware scenario, you would check the session cookie
      // For now, we're letting the client-side useAuth hook handle the redirect
      // This middleware can be enhanced with Supabase session validation
      return NextResponse.next();
    } catch (err) {
      console.error("Auth middleware error:", err);
      return NextResponse.redirect(new URL("/auth/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
