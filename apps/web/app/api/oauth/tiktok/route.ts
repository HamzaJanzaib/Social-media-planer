import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getTikTokOAuthUrl } from "@socialos/integrations";

export async function GET(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  const clientKey = process.env.TIKTOK_CLIENT_KEY;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  if (!clientKey) {
    return NextResponse.json(
      { error: "TIKTOK_CLIENT_KEY not configured" },
      { status: 400 }
    );
  }

  const { searchParams } = new URL(request.url);
  const organizationId = searchParams.get("organizationId");
  if (!organizationId) {
    return NextResponse.json({ error: "organizationId required" }, { status: 400 });
  }

  const state = Buffer.from(
    JSON.stringify({ organizationId, userId })
  ).toString("base64url");

  const redirectUri = `${appUrl}/api/oauth/tiktok/callback`;
  const url = getTikTokOAuthUrl(clientKey, redirectUri, state);

  return NextResponse.redirect(url);
}
