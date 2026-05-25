import { inngest } from "../client";

export const publishPost = inngest.createFunction(
  {
    id: "publish-post",
    retries: 3,
    concurrency: [
      { limit: 5, key: "event.data.organizationId" },
      { limit: 2, key: "event.data.socialAccountId" },
    ],
  },
  { event: "post/publish" },
  async ({ event, step }) => {
    const { postId, organizationId } = event.data as {
      postId: string;
      organizationId: string;
    };

    await step.run("publish-via-convex", async () => {
      const siteUrl = process.env.CONVEX_SITE_URL;
      const secret = process.env.PUBLISH_CALLBACK_SECRET;
      if (!siteUrl || !secret) {
        console.warn("CONVEX_SITE_URL or PUBLISH_CALLBACK_SECRET not set");
        return { skipped: true };
      }

      const res = await fetch(`${siteUrl}/publish/execute`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-publish-secret": secret,
        },
        body: JSON.stringify({ postId }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Publish failed: ${res.status} ${text}`);
      }

      return { ok: true, postId, organizationId };
    });

    return { published: true, postId };
  }
);
