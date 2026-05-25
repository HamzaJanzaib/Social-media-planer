export const PLANS = {
  starter: {
    id: "starter",
    name: "Starter",
    priceMonthly: 29,
    stripePriceEnv: "STRIPE_PRICE_STARTER",
    limits: {
      seats: 2,
      socialAccounts: 5,
      scheduledPostsPerMonth: 150,
      aiCreditsPerMonth: 500,
    },
    features: ["calendar", "inbox", "ai_studio"],
  },
  pro: {
    id: "pro",
    name: "Pro",
    priceMonthly: 79,
    stripePriceEnv: "STRIPE_PRICE_PRO",
    limits: {
      seats: 10,
      socialAccounts: 25,
      scheduledPostsPerMonth: 1500,
      aiCreditsPerMonth: 5000,
    },
    features: ["calendar", "inbox", "ai_studio", "automation", "api", "analytics"],
  },
  agency: {
    id: "agency",
    name: "Agency",
    priceMonthly: 199,
    stripePriceEnv: "STRIPE_PRICE_AGENCY",
    limits: {
      seats: 25,
      socialAccounts: 100,
      scheduledPostsPerMonth: 10000,
      aiCreditsPerMonth: 25000,
    },
    features: ["all", "agency", "white_label"],
  },
} as const;

export type PlanId = keyof typeof PLANS;

export function getPlan(planId?: string) {
  const id = (planId ?? "starter") as PlanId;
  return PLANS[id] ?? PLANS.starter;
}
