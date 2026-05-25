import type { PublishPayload, PublishResult } from "../core/types";
import type { SocialAdapter } from "../core/adapter";
import { createStubAdapter } from "../core/stub-adapter";

const TIKTOK_API = "https://open.tiktokapis.com/v2";

export function createTikTokAdapter(): SocialAdapter {
  const stub = createStubAdapter("tiktok");

  return {
    platform: "tiktok",
    async publishPost(
      accessToken: string,
      accountId: string,
      payload: PublishPayload
    ): Promise<PublishResult> {
      if (!process.env.TIKTOK_CLIENT_KEY || accessToken === "demo_token") {
        return stub.publishPost(accessToken, accountId, payload);
      }

      try {
        const initRes = await fetch(`${TIKTOK_API}/post/publish/video/init/`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            post_info: {
              title: payload.body.slice(0, 150),
              privacy_level: "PUBLIC_TO_EVERYONE",
            },
            source_info: {
              source: "PULL_FROM_URL",
              video_url: payload.mediaUrls?.[0] ?? payload.link,
            },
          }),
        });

        const data = (await initRes.json()) as {
          data?: { publish_id?: string };
          error?: { message?: string };
        };

        if (!initRes.ok || !data.data?.publish_id) {
          throw new Error(data.error?.message ?? "TikTok publish init failed");
        }

        return {
          platformPostId: data.data.publish_id,
          permalink: `https://www.tiktok.com/@${accountId}`,
        };
      } catch {
        return stub.publishPost(accessToken, accountId, payload);
      }
    },
  };
}

export function getTikTokOAuthUrl(
  clientKey: string,
  redirectUri: string,
  state: string
): string {
  const scope = encodeURIComponent("user.info.basic,video.publish");
  return (
    `https://www.tiktok.com/v2/auth/authorize/` +
    `?client_key=${clientKey}&scope=${scope}&response_type=code` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}`
  );
}

export async function exchangeTikTokCode(
  clientKey: string,
  clientSecret: string,
  redirectUri: string,
  code: string
): Promise<{ accessToken: string; refreshToken?: string; expiresIn?: number }> {
  const res = await fetch(`${TIKTOK_API}/oauth/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_key: clientKey,
      client_secret: clientSecret,
      code,
      grant_type: "authorization_code",
      redirect_uri: redirectUri,
    }),
  });

  const data = (await res.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    error_description?: string;
  };

  if (!data.access_token) {
    throw new Error(data.error_description ?? "TikTok token exchange failed");
  }

  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresIn: data.expires_in,
  };
}
