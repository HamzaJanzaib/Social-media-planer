import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getMetaOAuthUrl } from "@socialos/integrations";

export async function GET(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  const appId = process.env.META_APP_ID;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  if (!appId) {
    return NextResponse.json(
      { error: "META_APP_ID not configured. Use demo connect in Settings." },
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

  const redirectUri = `${appUrl}/api/oauth/meta/callback`;
  const url = getMetaOAuthUrl(appId, redirectUri, state);

  return NextResponse.redirect(url);
}
