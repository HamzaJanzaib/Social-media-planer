/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as agency from "../agency.js";
import type * as ai from "../ai.js";
import type * as analytics from "../analytics.js";
import type * as apiKeys from "../apiKeys.js";
import type * as approvals from "../approvals.js";
import type * as audit from "../audit.js";
import type * as automation from "../automation.js";
import type * as billing from "../billing.js";
import type * as campaigns from "../campaigns.js";
import type * as crm from "../crm.js";
import type * as crons from "../crons.js";
import type * as http from "../http.js";
import type * as hubspot from "../hubspot.js";
import type * as inbox from "../inbox.js";
import type * as integrations from "../integrations.js";
import type * as lib_apiAuth from "../lib/apiAuth.js";
import type * as lib_audit from "../lib/audit.js";
import type * as lib_auth from "../lib/auth.js";
import type * as lib_automation from "../lib/automation.js";
import type * as lib_crypto from "../lib/crypto.js";
import type * as lib_dates from "../lib/dates.js";
import type * as lib_encrypt from "../lib/encrypt.js";
import type * as lib_plans from "../lib/plans.js";
import type * as lib_rateLimit from "../lib/rateLimit.js";
import type * as lib_rbac from "../lib/rbac.js";
import type * as lib_slug from "../lib/slug.js";
import type * as media from "../media.js";
import type * as members from "../members.js";
import type * as metrics from "../metrics.js";
import type * as notifications from "../notifications.js";
import type * as organizations from "../organizations.js";
import type * as playbooks from "../playbooks.js";
import type * as posts from "../posts.js";
import type * as publish from "../publish.js";
import type * as rateLimit from "../rateLimit.js";
import type * as reports from "../reports.js";
import type * as seed from "../seed.js";
import type * as socialAccounts from "../socialAccounts.js";
import type * as templates from "../templates.js";
import type * as tokens from "../tokens.js";
import type * as users from "../users.js";
import type * as webhooks from "../webhooks.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  agency: typeof agency;
  ai: typeof ai;
  analytics: typeof analytics;
  apiKeys: typeof apiKeys;
  approvals: typeof approvals;
  audit: typeof audit;
  automation: typeof automation;
  billing: typeof billing;
  campaigns: typeof campaigns;
  crm: typeof crm;
  crons: typeof crons;
  http: typeof http;
  hubspot: typeof hubspot;
  inbox: typeof inbox;
  integrations: typeof integrations;
  "lib/apiAuth": typeof lib_apiAuth;
  "lib/audit": typeof lib_audit;
  "lib/auth": typeof lib_auth;
  "lib/automation": typeof lib_automation;
  "lib/crypto": typeof lib_crypto;
  "lib/dates": typeof lib_dates;
  "lib/encrypt": typeof lib_encrypt;
  "lib/plans": typeof lib_plans;
  "lib/rateLimit": typeof lib_rateLimit;
  "lib/rbac": typeof lib_rbac;
  "lib/slug": typeof lib_slug;
  media: typeof media;
  members: typeof members;
  metrics: typeof metrics;
  notifications: typeof notifications;
  organizations: typeof organizations;
  playbooks: typeof playbooks;
  posts: typeof posts;
  publish: typeof publish;
  rateLimit: typeof rateLimit;
  reports: typeof reports;
  seed: typeof seed;
  socialAccounts: typeof socialAccounts;
  templates: typeof templates;
  tokens: typeof tokens;
  users: typeof users;
  webhooks: typeof webhooks;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
