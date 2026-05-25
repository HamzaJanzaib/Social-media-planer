import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const stateRaw = searchParams.get("state");
  const error = searchParams.get("error");

  if (error) {
    return NextResponse.redirect(
      new URL(`/dashboard/settings/integrations?error=${error}`, request.url)
    );
  }

  if (!code || !stateRaw) {
    return NextResponse.redirect(
      new URL("/dashboard/settings/integrations?error=missing_code", request.url)
    );
  }

  const clientId = process.env.LINKEDIN_CLIENT_ID!;
  const clientSecret = process.env.LINKEDIN_CLIENT_SECRET!;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const redirectUri = `${appUrl}/api/oauth/linkedin/callback`;
  const convexSite = process.env.CONVEX_SITE_URL;
  const oauthSecret = process.env.OAUTH_CALLBACK_SECRET;

  let state: { organizationId: string; userId: string };
  try {
    state = JSON.parse(Buffer.from(stateRaw, "base64url").toString());
  } catch {
    return NextResponse.redirect(
      new URL("/dashboard/settings/integrations?error=invalid_state", request.url)
    );
  }

  if (state.userId !== userId) {
    return NextResponse.redirect(
      new URL("/dashboard/settings/integrations?error=user_mismatch", request.url)
    );
  }

  try {
    const tokenRes = await fetch(
      "https://www.linkedin.com/oauth/v2/accessToken",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
        }),
      }
    );

    const tokens = (await tokenRes.json()) as {
      access_token?: string;
      expires_in?: number;
      error_description?: string;
    };

    if (!tokens.access_token) {
      throw new Error(tokens.error_description ?? "Token exchange failed");
    }

    if (convexSite && oauthSecret) {
      await fetch(`${convexSite}/oauth/connect`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-oauth-secret": oauthSecret,
        },
        body: JSON.stringify({
          organizationId: state.organizationId,
          platform: "linkedin",
          externalAccountId: `li_${Date.now()}`,
          displayName: "LinkedIn Company Page",
          accessToken: tokens.access_token,
          tokenExpiresAt: tokens.expires_in
            ? Date.now() + tokens.expires_in * 1000
            : undefined,
          connectedByClerkId: userId,
        }),
      });
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : "oauth_failed";
    return NextResponse.redirect(
      new URL(
        `/dashboard/settings/integrations?error=${encodeURIComponent(msg)}`,
        request.url
      )
    );
  }

  return NextResponse.redirect(
    new URL("/dashboard/settings/integrations?connected=linkedin", request.url)
  );
}
