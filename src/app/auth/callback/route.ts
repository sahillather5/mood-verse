import { NextRequest, NextResponse } from "next/server";
import { createSupabaseClient } from "@/lib/supabase/client";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");
  const error_description = searchParams.get("error_description");

  // Handle error
  if (error) {
    console.error("OAuth error:", error, error_description);
    return NextResponse.redirect(
      new URL(`/auth/login?error=${encodeURIComponent(error_description || error)}`, request.url)
    );
  }

  // Handle success with code
  if (code) {
    try {
      const supabase = createSupabaseClient();

      // Exchange the code for a session
      const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

      if (exchangeError) {
        console.error("Session exchange error:", exchangeError);
        return NextResponse.redirect(
          new URL(
            `/auth/login?error=${encodeURIComponent(exchangeError.message)}`,
            request.url
          )
        );
      }

      // Redirect to dashboard on success
      return NextResponse.redirect(new URL("/dashboard", request.url));
    } catch (err) {
      console.error("OAuth callback error:", err);
      return NextResponse.redirect(
        new URL("/auth/login?error=Something went wrong", request.url)
      );
    }
  }

  return NextResponse.redirect(new URL("/auth/login", request.url));
}
