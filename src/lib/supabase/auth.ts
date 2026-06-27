import { createSupabaseClient } from "./client";

// To enable Google OAuth:
// 1. Go to Supabase Dashboard > https://supabase.com/dashboard
// 2. Select your project > Authentication > Providers
// 3. Enable Google
// 4. Add your Google OAuth credentials (Client ID and Client Secret)
// 5. Set the redirect URL to: [YOUR_DOMAIN]/auth/callback
// 6. Save and test

export interface AuthUser {
  id: string;
  email: string;
  username?: string;
  user_metadata?: {
    username?: string;
    full_name?: string;
  };
}

export async function signInWithEmail(email: string, password: string) {
  try {
    const supabase = createSupabaseClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw new Error(error.message);
    }

    return {
      user: data.user as AuthUser,
      session: data.session,
    };
  } catch (err) {
    console.error("Email sign in error:", err);
    throw err;
  }
}

export async function signUpWithEmail(
  email: string,
  password: string,
  username: string
) {
  try {
    const supabase = createSupabaseClient();

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
        },
      },
    });

    if (error) {
      throw new Error(error.message);
    }

    return {
      user: data.user as AuthUser,
      session: data.session,
    };
  } catch (err) {
    console.error("Email sign up error:", err);
    throw err;
  }
}

export async function signInWithGoogle() {
  try {
    const supabase = createSupabaseClient();

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${typeof window !== "undefined" ? window.location.origin : ""}/auth/callback`,
      },
    });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  } catch (err) {
    console.error("Google sign in error:", err);
    throw err;
  }
}

export async function signOut() {
  try {
    const supabase = createSupabaseClient();

    const { error } = await supabase.auth.signOut();

    if (error) {
      throw new Error(error.message);
    }
  } catch (err) {
    console.error("Sign out error:", err);
    throw err;
  }
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const supabase = createSupabaseClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return null;
    }

    return {
      id: user.id,
      email: user.email || "",
      username: user.user_metadata?.username,
      user_metadata: user.user_metadata,
    };
  } catch (err) {
    console.error("Get current user error:", err);
    return null;
  }
}

export async function onAuthStateChange(
  callback: (user: AuthUser | null) => void
) {
  try {
    const supabase = createSupabaseClient();

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        callback({
          id: session.user.id,
          email: session.user.email || "",
          username: session.user.user_metadata?.username,
          user_metadata: session.user.user_metadata,
        });
      } else {
        callback(null);
      }
    });

    return data?.subscription;
  } catch (err) {
    console.error("Auth state change error:", err);
    return undefined;
  }
}
