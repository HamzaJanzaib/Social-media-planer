import type { PublishPayload, PublishResult } from "./types";
import type { SocialAdapter } from "./adapter";

/** Stub adapter for local dev until OAuth is wired. */
export function createStubAdapter(platform: string): SocialAdapter {
  return {
    platform,
    async publishPost(
      _accessToken: string,
      accountId: string,
      payload: PublishPayload
    ): Promise<PublishResult> {
      console.log(`[stub:${platform}] publish to ${accountId}`, payload.body.slice(0, 80));
      return {
        platformPostId: `stub_${platform}_${Date.now()}`,
        permalink: `https://example.com/${platform}/stub`,
      };
    },
  };
}
