"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import { useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";

type OrgWithRole = {
  _id: Id<"organizations">;
  name: string;
  slug: string;
  role: string;
  industry?: string;
};

type OrgContextValue = {
  organizations: OrgWithRole[];
  activeOrg: OrgWithRole | null;
  activeOrgId: Id<"organizations"> | null;
  setActiveOrgId: (id: Id<"organizations">) => void;
  isLoading: boolean;
};

const OrgContext = createContext<OrgContextValue | null>(null);

const STORAGE_KEY = "socialos_active_org";

export function OrgProvider({ children }: { children: ReactNode }) {
  const orgs = useQuery(api.users.myOrganizations);
  const [activeOrgId, setActiveOrgIdState] =
    useState<Id<"organizations"> | null>(null);

  const organizations = useMemo(
    () => (orgs ?? []) as OrgWithRole[],
    [orgs]
  );

  useEffect(() => {
    if (!organizations.length) return;
    const cookieOrg = document.cookie
      .split("; ")
      .find((c) => c.startsWith("socialos_org_id="))
      ?.split("=")[1];
    const stored = localStorage.getItem(STORAGE_KEY);
    const fromCookie = cookieOrg
      ? organizations.find((o) => o._id === cookieOrg)
      : null;
    const match = stored
      ? organizations.find((o) => o._id === stored)
      : null;
    setActiveOrgIdState(fromCookie?._id ?? match?._id ?? organizations[0]._id);
  }, [organizations]);

  const setActiveOrgId = (id: Id<"organizations">) => {
    localStorage.setItem(STORAGE_KEY, id);
    setActiveOrgIdState(id);
  };

  const activeOrg =
    organizations.find((o) => o._id === activeOrgId) ?? null;

  return (
    <OrgContext.Provider
      value={{
        organizations,
        activeOrg,
        activeOrgId,
        setActiveOrgId,
        isLoading: orgs === undefined,
      }}
    >
      {children}
    </OrgContext.Provider>
  );
}

export function useOrg() {
  const ctx = useContext(OrgContext);
  if (!ctx) throw new Error("useOrg must be used within OrgProvider");
  return ctx;
}
