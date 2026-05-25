"use client";

import { useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import { useOrg } from "./org-context";
import { useEffect } from "react";

export function WhiteLabelProvider({ children }: { children: React.ReactNode }) {
  const { activeOrgId } = useOrg();
  const org = useQuery(
    api.organizations.get,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );

  useEffect(() => {
    const root = document.documentElement;
    if (org?.whiteLabel?.primaryColor) {
      root.style.setProperty("--primary", org.whiteLabel.primaryColor);
    } else {
      root.style.setProperty("--primary", "#6366f1");
    }
    return () => {
      root.style.setProperty("--primary", "#6366f1");
    };
  }, [org?.whiteLabel?.primaryColor]);

  const logoUrl = org?.whiteLabel?.logoUrl;

  return (
    <>
      {logoUrl ? <link rel="icon" href={logoUrl} /> : null}
      {children}
    </>
  );
}
