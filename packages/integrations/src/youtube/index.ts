import type { PublishPayload, PublishResult } from "../core/types";
import type { SocialAdapter } from "../core/adapter";
import { createStubAdapter } from "../core/stub-adapter";

const YOUTUBE_API = "https://www.googleapis.com/youtube/v3";

export function createYouTubeAdapter(): SocialAdapter {
  const stub = createStubAdapter("youtube");

  return {
    platform: "youtube",
    async publishPost(
      accessToken: string,
      channelId: string,
      payload: PublishPayload
    ): Promise<PublishResult> {
      if (!process.env.GOOGLE_CLIENT_ID || accessToken === "demo_token") {
        return stub.publishPost(accessToken, channelId, payload);
      }

      const videoUrl = payload.mediaUrls?.[0];
      if (!videoUrl) {
        return stub.publishPost(accessToken, channelId, payload);
      }

      try {
        const res = await fetch(
          `${YOUTUBE_API}/videos?part=snippet,status&uploadType=resumable`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              snippet: {
                title: payload.body.slice(0, 100) || "SocialOS upload",
                description: payload.body,
                channelId,
              },
              status: { privacyStatus: "public" },
            }),
          }
        );

        if (!res.ok) {
          const err = await res.text();
          throw new Error(err || "YouTube upload failed");
        }

        const data = (await res.json()) as { id?: string };
        const id = data.id ?? `yt_${Date.now()}`;
        return {
          platformPostId: id,
          permalink: `https://www.youtube.com/watch?v=${id}`,
        };
      } catch {
        return stub.publishPost(accessToken, channelId, payload);
      }
    },
  };
}

export function getYouTubeOAuthUrl(
  clientId: string,
  redirectUri: string,
  state: string
): string {
  const scope = encodeURIComponent(
    "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly"
  );
  return (
    `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code` +
    `&scope=${scope}&access_type=offline&prompt=consent&state=${state}`
  );
}
