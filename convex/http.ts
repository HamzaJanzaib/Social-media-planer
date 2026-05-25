import { httpRouter } from "convex/server";
import { httpAction, type ActionCtx } from "./_generated/server";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { checkApiRateLimit } from "./lib/rateLimit";

const http = httpRouter();

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function authenticateApiKey(ctx: ActionCtx, request: Request) {
  const auth = request.headers.get("Authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  const rawKey = auth.slice(7).trim();
  const verified = await ctx.runQuery(internal.apiKeys.verify, { rawKey });
  if (!verified) return null;

  const rate = await checkApiRateLimit(ctx, `api:${verified.apiKeyId}`);
  if (!rate.allowed) {
    return { rateLimited: true as const, retryAfterMs: rate.retryAfterMs };
  }

  await ctx.runMutation(internal.apiKeys.touchLastUsed, {
    apiKeyId: verified.apiKeyId,
  });
  return verified;
}

http.route({
  path: "/health",
  method: "GET",
  handler: httpAction(async () => {
    return json({ status: "ok", service: "socialos", version: "v1" });
  }),
});

http.route({
  path: "/resolve-domain",
  method: "GET",
  handler: httpAction(async (ctx, request) => {
    const host = new URL(request.url).searchParams.get("host");
    if (!host) return json({ error: "host required" }, 400);

    const org = await ctx.runQuery(internal.organizations.resolveByDomainInternal, {
      domain: host,
    });

    if (!org) return json({ found: false }, 404);

    return json({
      found: true,
      organizationId: org._id,
      name: org.name,
      whiteLabel: org.whiteLabel,
    });
  }),
});

http.route({
  path: "/api/v1/posts",
  method: "GET",
  handler: httpAction(async (ctx, request) => {
    const auth = await authenticateApiKey(ctx, request);
    if (!auth) return json({ error: "Unauthorized" }, 401);
    if ("rateLimited" in auth) {
      return json(
        { error: "Rate limit exceeded", retryAfterMs: auth.retryAfterMs },
        429
      );
    }
    if (!auth.scopes.includes("posts:read")) {
      return json({ error: "Missing scope posts:read" }, 403);
    }

    const url = new URL(request.url);
    const statusParam = url.searchParams.get("status");
    const limit = parseInt(url.searchParams.get("limit") ?? "50", 10);

    const posts = await ctx.runQuery(internal.posts.listForApi, {
      organizationId: auth.organizationId,
      status: statusParam
        ? (statusParam as
            | "draft"
            | "scheduled"
            | "published"
            | "approved"
            | "in_review")
        : undefined,
      limit,
    });

    return json({ data: posts });
  }),
});

http.route({
  path: "/api/v1/posts",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const auth = await authenticateApiKey(ctx, request);
    if (!auth) return json({ error: "Unauthorized" }, 401);
    if ("rateLimited" in auth) {
      return json(
        { error: "Rate limit exceeded", retryAfterMs: auth.retryAfterMs },
        429
      );
    }
    if (!auth.scopes.includes("posts:write")) {
      return json({ error: "Missing scope posts:write" }, 403);
    }

    const body = (await request.json()) as { content?: { body?: string } };
    const text = body.content?.body;
    if (!text) return json({ error: "content.body required" }, 400);

    const member = await ctx.runQuery(internal.organizations.firstMember, {
      organizationId: auth.organizationId,
    });
    if (!member) return json({ error: "No organization members" }, 400);

    const postId = await ctx.runMutation(internal.posts.createDraftForApi, {
      organizationId: auth.organizationId,
      body: text,
      createdByUserId: member.userId,
    });

    return json({ id: postId, status: "draft" }, 201);
  }),
});

http.route({
  path: "/publish/execute",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const secret = request.headers.get("x-publish-secret");
    if (secret !== process.env.PUBLISH_CALLBACK_SECRET) {
      return json({ error: "Unauthorized" }, 401);
    }
    const body = (await request.json()) as { postId: string };
    if (!body.postId) return json({ error: "postId required" }, 400);

    await ctx.runAction(internal.publish.run, {
      postId: body.postId as Id<"posts">,
    });

    return json({ ok: true });
  }),
});

http.route({
  path: "/billing/webhook",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const secret = request.headers.get("x-billing-secret");
    if (secret !== process.env.BILLING_CALLBACK_SECRET) {
      return json({ error: "Unauthorized" }, 401);
    }

    const event = (await request.json()) as {
      type: string;
      data: { object: Record<string, unknown> };
    };

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      const orgId = (session.metadata as Record<string, string>)?.organizationId;
      const customerId = session.customer as string;
      const planId = (session.metadata as Record<string, string>)?.planId ?? "pro";

      if (orgId && customerId) {
        await ctx.runMutation(internal.billing.setStripeCustomer, {
          organizationId: orgId as Id<"organizations">,
          stripeCustomerId: customerId,
        });
        await ctx.runMutation(internal.billing.syncSubscription, {
          organizationId: orgId as Id<"organizations">,
          stripeSubscriptionId:
            (session.subscription as string) ?? `sub_${Date.now()}`,
          stripePriceId:
            (session.metadata as Record<string, string>)?.priceId ?? "",
          status: "active",
          currentPeriodEnd: Date.now() + 30 * 24 * 60 * 60 * 1000,
          cancelAtPeriodEnd: false,
          planId,
        });
      }
    }

    if (event.type === "customer.subscription.updated") {
      const sub = event.data.object;
      const customerId = sub.customer as string;
      const org = await ctx.runQuery(internal.billing.getOrgByStripeCustomer, {
        stripeCustomerId: customerId,
      });
      if (org) {
        await ctx.runMutation(internal.billing.syncSubscription, {
          organizationId: org._id,
          stripeSubscriptionId: sub.id as string,
          stripePriceId:
            (sub.items as { data: { price: { id: string } }[] })?.data?.[0]
              ?.price?.id ?? "",
          status: sub.status as string,
          currentPeriodEnd: ((sub.current_period_end as number) ?? 0) * 1000,
          cancelAtPeriodEnd: (sub.cancel_at_period_end as boolean) ?? false,
          planId:
            (sub.metadata as Record<string, string>)?.planId ??
            org.planId ??
            "pro",
        });
      }
    }

    return json({ received: true });
  }),
});

http.route({
  path: "/oauth/google-connect",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const secret = request.headers.get("x-oauth-secret");
    if (secret !== process.env.OAUTH_CALLBACK_SECRET) {
      return json({ error: "Unauthorized" }, 401);
    }

    const body = (await request.json()) as {
      organizationId: string;
      accessToken: string;
      refreshToken?: string;
      connectedByClerkId: string;
    };

    await ctx.runMutation(internal.integrations.connectGoogleInternal, {
      organizationId: body.organizationId as Id<"organizations">,
      accessToken: body.accessToken,
      refreshToken: body.refreshToken,
      connectedByClerkId: body.connectedByClerkId,
    });

    return json({ ok: true });
  }),
});

http.route({
  path: "/oauth/connect",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const secret = request.headers.get("x-oauth-secret");
    if (secret !== process.env.OAUTH_CALLBACK_SECRET) {
      return json({ error: "Unauthorized" }, 401);
    }

    const body = await request.json();
    const accountId = await ctx.runMutation(
      internal.socialAccounts.connectInternal,
      body
    );

    return json({ accountId });
  }),
});

export default http;
