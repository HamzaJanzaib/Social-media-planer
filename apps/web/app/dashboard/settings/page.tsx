"use client";

import { useState } from "react";
import { useOrg } from "@/components/org/org-context";
import { useMutation, useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import type { Doc } from "convex/_generated/dataModel";

export default function SettingsPage() {
  const { activeOrgId, activeOrg } = useOrg();
  const org = useQuery(
    api.organizations.get,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );

  const rules = useQuery(
    api.automation.listRules,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );

  const templates = useQuery(
    api.automation.listTemplates,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );

  const createRule = useMutation(api.automation.createRule);
  const toggleRule = useMutation(api.automation.toggleRule);
  const createTemplate = useMutation(api.automation.createTemplate);

  const [ruleName, setRuleName] = useState("");
  const [keywords, setKeywords] = useState("price, pricing");
  const [autoReply, setAutoReply] = useState(
    "Hi {{handle}}! Thanks for reaching out — we'll get back to you shortly."
  );
  const [templateName, setTemplateName] = useState("");
  const [templateBody, setTemplateBody] = useState("");

  async function handleCreateRule(e: React.FormEvent) {
    e.preventDefault();
    if (!activeOrgId || !ruleName.trim()) return;
    await createRule({
      organizationId: activeOrgId,
      name: ruleName.trim(),
      keywords: keywords.split(",").map((k) => k.trim()).filter(Boolean),
      tag: "auto-tagged",
      autoReplyBody: autoReply,
      createCrmContact: true,
    });
    setRuleName("");
  }

  async function handleCreateTemplate(e: React.FormEvent) {
    e.preventDefault();
    if (!activeOrgId || !templateName.trim() || !templateBody.trim()) return;
    await createTemplate({
      organizationId: activeOrgId,
      name: templateName.trim(),
      body: templateBody.trim(),
    });
    setTemplateName("");
    setTemplateBody("");
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-zinc-900">Settings</h1>
      <p className="mt-1 text-sm text-zinc-500">Workspace, automation, and integrations</p>

      <div className="mt-8 max-w-2xl space-y-6">
        <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-zinc-900">Workspace</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-zinc-500">Name</dt>
              <dd className="font-medium">{org?.name ?? activeOrg?.name}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-500">Industry</dt>
              <dd className="capitalize">{org?.industry ?? "business"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-500">AI credits used</dt>
              <dd>{org?.usage.aiCreditsUsed ?? 0}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-500">Inbox SLA</dt>
              <dd>{org?.settings.inboxSlaMinutes ?? 60} minutes</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-zinc-900">Automation rules</h2>
          <p className="mt-1 text-sm text-zinc-500">
            Auto-tag, create CRM contacts, and reply when keywords match inbound messages.
          </p>
          <ul className="mt-4 space-y-2">
            {rules?.map((r: Doc<"automationRules">) => (
              <li
                key={r._id}
                className="flex items-center justify-between rounded-lg border border-zinc-100 px-3 py-2 text-sm"
              >
                <span>{r.name}</span>
                <button
                  onClick={() => toggleRule({ ruleId: r._id, isActive: !r.isActive })}
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    r.isActive
                      ? "bg-green-100 text-green-800"
                      : "bg-zinc-100 text-zinc-600"
                  }`}
                >
                  {r.isActive ? "Active" : "Off"}
                </button>
              </li>
            ))}
          </ul>
          <form onSubmit={handleCreateRule} className="mt-4 space-y-3 border-t border-zinc-100 pt-4">
            <input
              value={ruleName}
              onChange={(e) => setRuleName(e.target.value)}
              placeholder="Rule name"
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
            />
            <input
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="Keywords (comma-separated)"
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
            />
            <textarea
              value={autoReply}
              onChange={(e) => setAutoReply(e.target.value)}
              rows={2}
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
            >
              Add rule
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-zinc-900">Reply templates</h2>
          <ul className="mt-3 space-y-1 text-sm text-zinc-600">
            {templates?.map((t: Doc<"replyTemplates">) => (
              <li key={t._id}>
                <strong>{t.name}:</strong> {t.body.slice(0, 60)}…
              </li>
            ))}
          </ul>
          <form onSubmit={handleCreateTemplate} className="mt-4 flex flex-col gap-2">
            <input
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="Template name"
              className="rounded-lg border border-zinc-200 px-3 py-2 text-sm"
            />
            <textarea
              value={templateBody}
              onChange={(e) => setTemplateBody(e.target.value)}
              placeholder="Hi {{handle}}, …"
              rows={2}
              className="rounded-lg border border-zinc-200 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="self-start rounded-lg border border-zinc-200 px-4 py-2 text-sm hover:bg-zinc-50"
            >
              Add template
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-zinc-900">Billing & enterprise</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href="/dashboard/settings/billing"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
            >
              Billing & plans
            </a>
            <a
              href="/dashboard/settings/white-label"
              className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium hover:bg-zinc-50"
            >
              White-label
            </a>
            <a
              href="/dashboard/settings/compliance"
              className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium hover:bg-zinc-50"
            >
              HIPAA & Slack
            </a>
            <a
              href="/dashboard/settings/audit"
              className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium hover:bg-zinc-50"
            >
              Audit log
            </a>
            <a
              href="/dashboard/settings/sso"
              className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium hover:bg-zinc-50"
            >
              SSO / SAML
            </a>
            <a
              href="/dashboard/settings/team"
              className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium hover:bg-zinc-50"
            >
              Team
            </a>
          </div>
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-zinc-900">Integrations & API</h2>
          <p className="mt-2 text-sm text-zinc-600">
            Connect social accounts, manage API keys, and configure webhooks.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href="/dashboard/settings/integrations"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
            >
              Social accounts
            </a>
            <a
              href="/dashboard/settings/developer"
              className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium hover:bg-zinc-50"
            >
              Developer API
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
