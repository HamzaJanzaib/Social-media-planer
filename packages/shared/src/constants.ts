export const INDUSTRIES = [
  { value: "business", label: "General business" },
  { value: "creator", label: "Creator / influencer" },
  { value: "agency", label: "Marketing agency" },
  { value: "ecommerce", label: "E-commerce" },
  { value: "realestate", label: "Real estate" },
  { value: "medical", label: "Medical / healthcare" },
  { value: "developer", label: "Developer / advocate" },
] as const;

export const PLATFORMS = [
  "instagram",
  "facebook",
  "linkedin",
  "x",
  "tiktok",
  "youtube",
  "pinterest",
] as const;

export const POST_STATUSES = [
  "idea",
  "draft",
  "in_review",
  "approved",
  "scheduled",
  "publishing",
  "published",
  "failed",
  "archived",
] as const;
