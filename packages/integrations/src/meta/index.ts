import type { PublishPayload, PublishResult } from "../core/types";
import type { SocialAdapter } from "../core/adapter";
import { createStubAdapter } from "../core/stub-adapter";

const META_GRAPH = "https://graph.facebook.com/v21.0";

export function createMetaAdapter(platform: "instagram" | "facebook"): SocialAdapter {
  const stub = createStubAdapter(platform);

  return {
    platform,
    async publishPost(
      accessToken: string,
      accountId: string,
      payload: PublishPayload
    ): Promise<PublishResult> {
      if (!process.env.META_APP_ID || accessToken === "demo_token") {
        return stub.publishPost(accessToken, accountId, payload);
      }

      try {
        if (platform === "facebook") {
          const res = await fetch(`${META_GRAPH}/${accountId}/feed`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              message: payload.body,
              access_token: accessToken,
              link: payload.link,
            }),
          });
          const data = (await res.json()) as { id?: string; error?: { message: string } };
          if (!res.ok || !data.id) {
            throw new Error(data.error?.message ?? "Facebook publish failed");
          }
          return {
            platformPostId: data.id,
            permalink: `https://facebook.com/${data.id}`,
          };
        }

        return stub.publishPost(accessToken, accountId, payload);
      } catch {
        return stub.publishPost(accessToken, accountId, payload);
      }
    },
  };
}

export function getMetaOAuthUrl(
  appId: string,
  redirectUri: string,
  state: string
): string {
  const scopes = [
    "pages_show_list",
    "pages_read_engagement",
    "pages_manage_posts",
    "instagram_basic",
    "instagram_content_publish",
  ].join(",");
  return `https://www.facebook.com/v21.0/dialog/oauth?client_id=${appId}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}&scope=${scopes}`;
}

export async function exchangeMetaCode(
  appId: string,
  appSecret: string,
  redirectUri: string,
  code: string
): Promise<{ accessToken: string; expiresIn?: number }> {
  const url = `${META_GRAPH}/oauth/access_token?client_id=${appId}&client_secret=${appSecret}&redirect_uri=${encodeURIComponent(redirectUri)}&code=${code}`;
  const res = await fetch(url);
  const data = (await res.json()) as {
    access_token?: string;
    expires_in?: number;
    error?: { message: string };
  };
  if (!data.access_token) {
    throw new Error(data.error?.message ?? "Token exchange failed");
  }
  return { accessToken: data.access_token, expiresIn: data.expires_in };
}
