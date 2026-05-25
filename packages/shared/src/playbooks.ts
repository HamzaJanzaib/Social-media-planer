export type IndustryPlaybook = {
  industry: string;
  label: string;
  contentPillars: string[];
  suggestedCadence: string;
  hashtagSets: string[][];
  replyTemplates: { name: string; body: string }[];
};

export const INDUSTRY_PLAYBOOKS: IndustryPlaybook[] = [
  {
    industry: "dental",
    label: "Dental practice",
    contentPillars: ["Patient education", "Before/after", "Team culture", "Promotions"],
    suggestedCadence: "3 posts/week + daily stories",
    hashtagSets: [
      ["#DentalCare", "#HealthySmile", "#Dentist"],
      ["#OralHealth", "#SmileMakeover"],
    ],
    replyTemplates: [
      { name: "Appointment", body: "Thanks for reaching out! Book here: {link}" },
      { name: "Hours", body: "We're open Mon–Fri 9am–5pm. Happy to help!" },
    ],
  },
  {
    industry: "real_estate",
    label: "Real estate",
    contentPillars: ["Listings", "Market updates", "Neighborhood guides", "Client wins"],
    suggestedCadence: "5 posts/week",
    hashtagSets: [["#RealEstate", "#NewListing"], ["#HomeForSale", "#OpenHouse"]],
    replyTemplates: [
      { name: "Showing", body: "I'd love to schedule a showing — what's your availability?" },
    ],
  },
  {
    industry: "saas",
    label: "SaaS / B2B",
    contentPillars: ["Product tips", "Customer stories", "Thought leadership", "Release notes"],
    suggestedCadence: "4 LinkedIn + 2 X posts/week",
    hashtagSets: [["#SaaS", "#B2B"], ["#Productivity", "#Startup"]],
    replyTemplates: [
      { name: "Demo", body: "Happy to show you a quick demo — grab a slot: {link}" },
    ],
  },
  {
    industry: "ecommerce",
    label: "E-commerce",
    contentPillars: ["Product highlights", "UGC", "Offers", "Behind the brand"],
    suggestedCadence: "Daily feed + 3 stories/week",
    hashtagSets: [["#ShopSmall", "#NewArrival"], ["#Sale", "#FreeShipping"]],
    replyTemplates: [
      { name: "Shipping", body: "We ship within 2 business days. Tracking sent by email!" },
    ],
  },
];

export function getPlaybookForIndustry(industry: string): IndustryPlaybook | undefined {
  return INDUSTRY_PLAYBOOKS.find((p) => p.industry === industry);
}
