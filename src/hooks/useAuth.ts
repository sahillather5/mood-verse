"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";
import { onAuthStateChange, getCurrentUser, signOut as supabaseSignOut } from "@/lib/supabase/auth";

export function useAuth() {
  const { user, isAuthenticated, isLoading, setUser, setLoading, logout } = useAuthStore();

  useEffect(() => {
    let mounted = true;

    async function setupAuth() {
      try {
        setLoading(true);

        // Get current user
        const currentUser = await getCurrentUser();

        if (mounted) {
          if (currentUser) {
            setUser(currentUser);
          } else {
            logout();
          }
        }

        // Listen to auth state changes
        const subscription = await onAuthStateChange((authUser) => {
          if (mounted) {
            setUser(authUser);
          }
        });

        return () => {
          subscription?.unsubscribe();
        };
      } catch (err) {
        console.error("Auth setup error:", err);
        if (mounted) {
          logout();
        }
      }
    }

    const unsubscribe = setupAuth();

    return () => {
      mounted = false;
      unsubscribe?.then((unsub) => unsub?.());
    };
  }, [setUser, setLoading, logout]);

  const handleSignOut = async () => {
    try {
      await supabaseSignOut();
      logout();
    } catch (err) {
      console.error("Sign out error:", err);
    }
  };

  return {
    user,
    isAuthenticated,
    isLoading,
    signOut: handleSignOut,
  };
}
