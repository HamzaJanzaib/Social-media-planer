import Link from "next/link";
import { SignedIn, SignedOut, SignInButton, SignUpButton } from "@clerk/nextjs";
import { ArrowRight, Calendar, Inbox, Sparkles, BarChart3 } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
            SO
          </div>
          <span className="text-xl font-semibold tracking-tight">SocialOS</span>
        </div>
        <nav className="flex items-center gap-3">
          <SignedOut>
            <SignInButton mode="modal">
              <button className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100">
                Sign in
              </button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
                Get started
              </button>
            </SignUpButton>
          </SignedOut>
          <SignedIn>
            <Link
              href="/dashboard"
              className="flex items-center gap-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Open dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          </SignedIn>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-24 pt-16 text-center">
        <p className="mb-4 inline-block rounded-full bg-indigo-100 px-4 py-1 text-sm font-medium text-indigo-700">
          AI Social Media Operating System
        </p>
        <h1 className="mx-auto max-w-3xl text-5xl font-bold tracking-tight text-zinc-900 sm:text-6xl">
          Your complete AI social media manager
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-zinc-600">
          Plan campaigns, generate content, schedule across platforms, manage
          inbox, and measure results — built for businesses, creators, and
          agencies.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <SignedOut>
            <SignUpButton mode="modal">
              <button className="rounded-xl bg-indigo-600 px-8 py-3 text-base font-semibold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700">
                Start free trial
              </button>
            </SignUpButton>
          </SignedOut>
          <SignedIn>
            <Link
              href="/onboarding"
              className="rounded-xl bg-indigo-600 px-8 py-3 text-base font-semibold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700"
            >
              Create workspace
            </Link>
          </SignedIn>
        </div>

        <div className="mt-24 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Calendar,
              title: "Content calendar",
              desc: "Drag-drop scheduling with approval workflows",
            },
            {
              icon: Sparkles,
              title: "AI studio",
              desc: "Captions, images, and strategy agents",
            },
            {
              icon: Inbox,
              title: "Unified inbox",
              desc: "Comments and DMs in one place",
            },
            {
              icon: BarChart3,
              title: "Analytics",
              desc: "Per-post metrics and AI insights",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-zinc-200 bg-white p-6 text-left shadow-sm"
            >
              <Icon className="mb-3 h-8 w-8 text-indigo-600" />
              <h3 className="font-semibold text-zinc-900">{title}</h3>
              <p className="mt-1 text-sm text-zinc-600">{desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
