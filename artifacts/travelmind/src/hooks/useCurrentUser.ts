import { useCallback, useEffect, useMemo } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { createAvatarUrl } from "@/lib/communityPlaceholders";
import { setCommunityAuthReturnPath } from "@/lib/communityAuthRedirect";
import { SEEDED_PROFILES, setCommunityApiActor } from "@/services/communityApi";
import type { Profile } from "@/types/community";

/**
 * Flip this single constant to test logged-out vs. mock logged-in behavior
 * when no real AuthContext session is active:
 * - true  -> returns the seeded mock user (Maya Lin, @maya_lin)
 * - false -> treats the visitor as logged out (write actions redirect to /auth)
 */
export const MOCK_LOGGED_IN_FALLBACK = true;

function slugifyUsername(name: string, email: string): string {
  const base = (name || email.split("@")[0] || "traveler")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return base || "traveler";
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return (parts[0]?.slice(0, 2) || "TM").toUpperCase();
}

export interface UseCurrentUserResult {
  currentUser: Profile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  /**
   * Ensures a user is signed in before a writing action.
   * If logged out, records the return URL in memory and navigates to /auth.
   * Returns true if the caller may proceed, false if redirected.
   */
  requireAuth: (returnTo?: string) => boolean;
}

export function useCurrentUser(): UseCurrentUserResult {
  const { user: authUser, authLoading } = useAuth();
  const [location, setLocation] = useLocation();

  const currentUser = useMemo<Profile | null>(() => {
    if (authUser) {
      return {
        id: authUser.id,
        username: slugifyUsername(authUser.name, authUser.email),
        displayName: authUser.name,
        avatarUrl: createAvatarUrl(getInitials(authUser.name), "#1F4F5B", "#4C9DB0"),
        bio: "TravelMind explorer.",
      };
    }
    if (MOCK_LOGGED_IN_FALLBACK) {
      return SEEDED_PROFILES[0];
    }
    return null;
  }, [authUser]);

  // Keep the in-memory mock data layer synchronized with the active user
  useEffect(() => {
    setCommunityApiActor(currentUser);
  }, [currentUser]);

  // Also sync synchronously during render so initial reads on first mount match
  setCommunityApiActor(currentUser);

  const requireAuth = useCallback(
    (returnTo?: string): boolean => {
      if (currentUser) return true;
      const currentFullPath =
        typeof window !== "undefined"
          ? `${window.location.pathname}${window.location.search}`
          : location;
      const target = returnTo ?? currentFullPath;
      setCommunityAuthReturnPath(target);
      setLocation("/auth");
      window.scrollTo({ top: 0 });
      return false;
    },
    [currentUser, location, setLocation],
  );

  return {
    currentUser,
    isAuthenticated: Boolean(currentUser),
    isLoading: authLoading && !MOCK_LOGGED_IN_FALLBACK,
    requireAuth,
  };
}
