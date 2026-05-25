import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { exchangeMetaCode } from "@socialos/integrations";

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

  const appId = process.env.META_APP_ID!;
  const appSecret = process.env.META_APP_SECRET!;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const redirectUri = `${appUrl}/api/oauth/meta/callback`;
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
    const { accessToken, expiresIn } = await exchangeMetaCode(
      appId,
      appSecret,
      redirectUri,
      code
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
          platform: "facebook",
          externalAccountId: `meta_${Date.now()}`,
          displayName: "Meta Connected Page",
          accessToken,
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
    new URL("/dashboard/settings/integrations?connected=meta", request.url)
  );
}
