export const CRM_PIPELINES: Record<
  string,
  { label: string; stages: { id: string; label: string }[] }
> = {
  business: {
    label: "Default",
    stages: [
      { id: "lead", label: "Lead" },
      { id: "qualified", label: "Qualified" },
      { id: "customer", label: "Customer" },
      { id: "advocate", label: "Advocate" },
    ],
  },
  ecommerce: {
    label: "E-commerce",
    stages: [
      { id: "lead", label: "Lead" },
      { id: "qualified", label: "Qualified" },
      { id: "cart", label: "Cart" },
      { id: "customer", label: "Customer" },
      { id: "advocate", label: "Advocate" },
    ],
  },
  realestate: {
    label: "Real estate",
    stages: [
      { id: "inquiry", label: "Inquiry" },
      { id: "showing", label: "Showing" },
      { id: "offer", label: "Offer" },
      { id: "closed", label: "Closed" },
    ],
  },
  medical: {
    label: "Medical",
    stages: [
      { id: "inquiry", label: "Inquiry" },
      { id: "consult", label: "Consult booked" },
      { id: "patient", label: "Patient" },
    ],
  },
};

export function getPipelineForIndustry(industry?: string) {
  return CRM_PIPELINES[industry ?? "business"] ?? CRM_PIPELINES.business;
}
