"use client";

import { useEffect } from "react";
import { useConvexSession } from "@/hooks/use-convex-session";

/** Ensures Convex user row exists after Clerk + Convex auth are both ready. */
export function UserSync() {
  const { authReady, ensureReady } = useConvexSession();

  useEffect(() => {
    if (authReady) {
      void ensureReady().catch(() => {
        // UserSync is best-effort; pages with mutations show clearer errors.
      });
    }
  }, [authReady, ensureReady]);

  return null;
}
