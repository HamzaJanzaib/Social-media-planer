import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/approve(.*)",
  "/api/webhooks(.*)",
  "/api/stripe/webhook",
  "/api/inngest",
]);

function primaryAppHost(): string {
  try {
    return new URL(
      process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
    ).hostname;
  } catch {
    return "localhost";
  }
}

export default clerkMiddleware(async (auth, req) => {
  const hostHeader = req.headers.get("host") ?? "";
  const host = hostHeader.split(":")[0];
  const appHost = primaryAppHost();

  const isCustomHost =
    host &&
    host !== appHost &&
    host !== "localhost" &&
    !host.endsWith(".localhost");

  if (isCustomHost && process.env.CONVEX_SITE_URL) {
    try {
      const res = await fetch(
        `${process.env.CONVEX_SITE_URL}/resolve-domain?host=${encodeURIComponent(host)}`
      );
      if (res.ok) {
        const data = (await res.json()) as {
          found?: boolean;
          organizationId?: string;
        };
        if (data.found && data.organizationId) {
          const response = NextResponse.next();
          response.cookies.set("socialos_org_id", data.organizationId, {
            path: "/",
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
          });
          response.headers.set("x-socialos-org-id", data.organizationId);
          if (!isPublicRoute(req)) {
            await auth.protect();
          }
          return response;
        }
      }
    } catch {
      // continue with default auth
    }
  }

  if (!isPublicRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
