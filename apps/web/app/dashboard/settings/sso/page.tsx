"use client";

import Link from "next/link";

export default function SsoSettingsPage() {
  return (
    <div className="p-8 max-w-2xl">
      <Link href="/dashboard/settings" className="text-sm text-indigo-600 hover:underline">
        ← Settings
      </Link>
      <h1 className="mt-4 text-2xl font-bold">SSO / SAML</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Enterprise single sign-on is configured through Clerk.
      </p>

      <div className="mt-8 space-y-6 rounded-xl border border-zinc-200 bg-white p-6 text-sm">
        <section>
          <h2 className="font-semibold">Clerk Enterprise SAML</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-zinc-600">
            <li>Upgrade your Clerk application to Enterprise.</li>
            <li>
              In Clerk Dashboard → <strong>SSO connections</strong>, add your IdP
              (Okta, Azure AD, Google Workspace, etc.).
            </li>
            <li>
              Map SAML attributes: <code className="text-xs bg-zinc-100 px-1">email</code>,{" "}
              <code className="text-xs bg-zinc-100 px-1">firstName</code>,{" "}
              <code className="text-xs bg-zinc-100 px-1">lastName</code>.
            </li>
            <li>
              Enable <strong>Organizations</strong> so users land in the correct
              SocialOS workspace after SSO.
            </li>
            <li>
              Restrict sign-in to SSO-only in Clerk → User &amp; authentication →
              Restrictions (optional).
            </li>
          </ol>
        </section>

        <section>
          <h2 className="font-semibold">JIT provisioning</h2>
          <p className="mt-2 text-zinc-600">
            New SSO users are created in Convex on first dashboard visit via the
            existing Clerk webhook / <code className="text-xs bg-zinc-100 px-1">users.sync</code>{" "}
            flow. Assign roles in Settings → Team after first login.
          </p>
        </section>

        <section>
          <h2 className="font-semibold">Custom domain + SSO</h2>
          <p className="mt-2 text-zinc-600">
            Pair SSO with a branded portal using{" "}
            <Link href="/dashboard/settings/white-label" className="text-indigo-600 hover:underline">
              White-label
            </Link>{" "}
            custom domains. Point your CNAME to your Vercel deployment, then enter
            the domain in White-label settings.
          </p>
        </section>
      </div>
    </div>
  );
}
