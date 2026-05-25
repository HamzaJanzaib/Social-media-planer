import { getPlan } from "@socialos/shared";

export function getOrgPlan(planId?: string) {
  return getPlan(planId);
}

export function assertScheduledPostLimit(
  planId: string | undefined,
  currentCount: number
) {
  const plan = getPlan(planId);
  if (currentCount >= plan.limits.scheduledPostsPerMonth) {
    throw new Error(
      `Plan limit reached: ${plan.limits.scheduledPostsPerMonth} scheduled posts/month. Upgrade to continue.`
    );
  }
}

export function assertAiCreditLimit(
  planId: string | undefined,
  currentCredits: number,
  charge: number
) {
  const plan = getPlan(planId);
  if (currentCredits + charge > plan.limits.aiCreditsPerMonth) {
    throw new Error(
      `AI credit limit reached (${plan.limits.aiCreditsPerMonth}/month). Upgrade your plan.`
    );
  }
}
