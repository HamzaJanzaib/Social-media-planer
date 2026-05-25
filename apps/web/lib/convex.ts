"use client";

import { ConvexReactClient } from "convex/react";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;

if (!convexUrl) {
  throw new Error(
    "NEXT_PUBLIC_CONVEX_URL is not set. Add it to apps/web/.env.local (run `npx convex dev` to get the URL)."
  );
}

export const convex = new ConvexReactClient(convexUrl);
