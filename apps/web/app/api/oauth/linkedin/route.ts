import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getLinkedInOAuthUrl } from "@socialos/integrations";

export async function GET(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  const clientId = process.env.LINKEDIN_CLIENT_ID;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  if (!clientId) {
    return NextResponse.json(
      { error: "LINKEDIN_CLIENT_ID not configured. Use demo connect." },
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

  const redirectUri = `${appUrl}/api/oauth/linkedin/callback`;
  const url = getLinkedInOAuthUrl(clientId, redirectUri, state);

  return NextResponse.redirect(url);
}
