import { auth } from "@clerk/nextjs/server";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { exchangeXCode } from "@socialos/integrations";

const PKCE_COOKIE = "x_pkce_verifier";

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

  const cookieStore = await cookies();
  const codeVerifier = cookieStore.get(PKCE_COOKIE)?.value;
  cookieStore.delete(PKCE_COOKIE);

  if (!codeVerifier) {
    return NextResponse.redirect(
      new URL("/dashboard/settings/integrations?error=pkce_expired", request.url)
    );
  }

  const clientId = process.env.X_CLIENT_ID!;
  const clientSecret = process.env.X_CLIENT_SECRET!;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const redirectUri = `${appUrl}/api/oauth/x/callback`;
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
    const { accessToken, refreshToken, expiresIn } = await exchangeXCode(
      clientId,
      clientSecret,
      redirectUri,
      code,
      codeVerifier
    );

    if (convexSite && oauthSecret) {
      await fetch(`${convexSite}/oauth/connect`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-oauth-secret": oauthSecret,
        },
        body: JSON.stringify({
          organizationId: state.organizationId,
          platform: "x",
          externalAccountId: `x_${Date.now()}`,
          displayName: "X Account",
          accessToken,
          refreshToken,
          tokenExpiresAt: expiresIn
            ? Date.now() + expiresIn * 1000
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
    new URL("/dashboard/settings/integrations?connected=x", request.url)
  );
}
