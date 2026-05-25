import type { PublishPayload, PublishResult } from "../core/types";
import type { SocialAdapter } from "../core/adapter";
import { createStubAdapter } from "../core/stub-adapter";

const X_API = "https://api.twitter.com/2";

export function createXAdapter(): SocialAdapter {
  const stub = createStubAdapter("x");

  return {
    platform: "x",
    async publishPost(
      accessToken: string,
      _accountId: string,
      payload: PublishPayload
    ): Promise<PublishResult> {
      if (!process.env.X_CLIENT_ID || accessToken === "demo_token") {
        return stub.publishPost(accessToken, _accountId, payload);
      }

      try {
        const res = await fetch(`${X_API}/tweets`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ text: payload.body }),
        });

        const data = (await res.json()) as {
          data?: { id: string };
          detail?: string;
        };

        if (!res.ok) {
          throw new Error(data.detail ?? "X publish failed");
        }

        const id = data.data?.id ?? `x_${Date.now()}`;
        return {
          platformPostId: id,
          permalink: `https://x.com/i/web/status/${id}`,
        };
      } catch {
        return stub.publishPost(accessToken, _accountId, payload);
      }
    },
  };
}

export function getXOAuthUrl(
  clientId: string,
  redirectUri: string,
  state: string,
  codeChallenge: string
): string {
  const scope = encodeURIComponent("tweet.read tweet.write users.read offline.access");
  return `https://twitter.com/i/oauth2/authorize?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scope}&state=${state}&code_challenge=${codeChallenge}&code_challenge_method=S256`;
}

export async function exchangeXCode(
  clientId: string,
  clientSecret: string,
  redirectUri: string,
  code: string,
  codeVerifier: string
): Promise<{ accessToken: string; refreshToken?: string; expiresIn?: number }> {
  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const res = await fetch("https://api.twitter.com/2/oauth2/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${credentials}`,
    },
    body: new URLSearchParams({
      code,
      grant_type: "authorization_code",
      redirect_uri: redirectUri,
      code_verifier: codeVerifier,
    }),
  });

  const data = (await res.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    error_description?: string;
  };

  if (!data.access_token) {
    throw new Error(data.error_description ?? "X token exchange failed");
  }

  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresIn: data.expires_in,
  };
}
