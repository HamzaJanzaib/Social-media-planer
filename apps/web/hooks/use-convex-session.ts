"use client";

import { useConvexAuth, useMutation } from "convex/react";
import { useCallback } from "react";
import { api } from "convex/_generated/api";

const AUTH_SETUP_HINT =
  "Convex auth is not ready. In Clerk, create a JWT template named \"convex\" and set CLERK_JWT_ISSUER_DOMAIN in the Convex dashboard.";

export function useConvexSession() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const ensureUser = useMutation(api.users.ensure);

  const ensureReady = useCallback(async () => {
    if (isLoading) {
      throw new Error("Authentication is still loading. Please try again.");
    }
    if (!isAuthenticated) {
      throw new Error(AUTH_SETUP_HINT);
    }
    await ensureUser();
  }, [ensureUser, isAuthenticated, isLoading]);

  return {
    isLoading,
    isAuthenticated,
    authReady: isAuthenticated && !isLoading,
    ensureReady,
    authSetupHint: AUTH_SETUP_HINT,
  };
}
