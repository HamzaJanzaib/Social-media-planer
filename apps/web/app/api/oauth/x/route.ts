import { auth } from "@clerk/nextjs/server";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getXOAuthUrl } from "@socialos/integrations";
import { generatePkcePair } from "@/lib/pkce";

const PKCE_COOKIE = "x_pkce_verifier";

export async function GET(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  const clientId = process.env.X_CLIENT_ID;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  if (!clientId) {
    return NextResponse.json(
      { error: "X_CLIENT_ID not configured. Use demo connect." },
      { status: 400 }
    );
  }

  const { searchParams } = new URL(request.url);
  const organizationId = searchParams.get("organizationId");
  if (!organizationId) {
    return NextResponse.json({ error: "organizationId required" }, { status: 400 });
  }

  const { verifier, challenge } = generatePkcePair();
  const state = Buffer.from(
    JSON.stringify({ organizationId, userId })
  ).toString("base64url");

  const cookieStore = await cookies();
  cookieStore.set(PKCE_COOKIE, verifier, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });

  const redirectUri = `${appUrl}/api/oauth/x/callback`;
  const url = getXOAuthUrl(clientId, redirectUri, state, challenge);

  return NextResponse.redirect(url);
}
