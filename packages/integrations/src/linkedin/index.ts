import type { PublishPayload, PublishResult } from "../core/types";
import type { SocialAdapter } from "../core/adapter";
import { createStubAdapter } from "../core/stub-adapter";

const LINKEDIN_API = "https://api.linkedin.com/v2";

export function createLinkedInAdapter(): SocialAdapter {
  const stub = createStubAdapter("linkedin");

  return {
    platform: "linkedin",
    async publishPost(
      accessToken: string,
      accountId: string,
      payload: PublishPayload
    ): Promise<PublishResult> {
      if (!process.env.LINKEDIN_CLIENT_ID || accessToken === "demo_token") {
        return stub.publishPost(accessToken, accountId, payload);
      }

      try {
        const author = `urn:li:organization:${accountId}`;
        const res = await fetch(`${LINKEDIN_API}/ugcPosts`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
            "X-Restli-Protocol-Version": "2.0.0",
          },
          body: JSON.stringify({
            author,
            lifecycleState: "PUBLISHED",
            specificContent: {
              "com.linkedin.ugc.ShareContent": {
                shareCommentary: { text: payload.body },
                shareMediaCategory: "NONE",
              },
            },
            visibility: { "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC" },
          }),
        });

        if (!res.ok) {
          const err = await res.text();
          throw new Error(err || "LinkedIn publish failed");
        }

        const data = (await res.json()) as { id?: string };
        return {
          platformPostId: data.id ?? `li_${Date.now()}`,
          permalink: data.id
            ? `https://www.linkedin.com/feed/update/${data.id}`
            : undefined,
        };
      } catch {
        return stub.publishPost(accessToken, accountId, payload);
      }
    },
  };
}

export function getLinkedInOAuthUrl(
  clientId: string,
  redirectUri: string,
  state: string
): string {
  const scope = encodeURIComponent("w_member_social rw_organization_admin");
  return `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}&scope=${scope}`;
}
