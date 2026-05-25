"use client";

import { useState } from "react";
import { useAction, useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import type { Doc } from "convex/_generated/dataModel";
import { useOrg } from "@/components/org/org-context";
import { PLATFORMS } from "@socialos/shared";
import { Sparkles, Loader2, Video, ImageIcon } from "lucide-react";

type Mode = "caption" | "video" | "image";

export default function AiStudioPage() {
  const { activeOrgId } = useOrg();
  const [mode, setMode] = useState<Mode>("caption");
  const [topic, setTopic] = useState("");
  const [platform, setPlatform] = useState("instagram");
  const [tone, setTone] = useState("engaging");
  const [duration, setDuration] = useState(30);
  const [captionResult, setCaptionResult] = useState<{
    caption: string;
    hashtags: string[];
  } | null>(null);
  const [videoResult, setVideoResult] = useState<{
    hook: string;
    script: string;
    scenes: string[];
    cta: string;
  } | null>(null);
  const [imageResult, setImageResult] = useState<{
    altText: string;
    caption: string;
    hashtags: string[];
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const generateCaption = useAction(api.ai.generateCaption);
  const generateVideo = useAction(api.ai.generateVideoBrief);
  const generateImage = useAction(api.ai.generateImageCaption);
  const runs = useQuery(
    api.ai.listRuns,
    activeOrgId ? { organizationId: activeOrgId } : "skip"
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activeOrgId || !topic.trim()) return;
    setLoading(true);
    try {
      if (mode === "caption") {
        const out = await generateCaption({
          organizationId: activeOrgId,
          topic: topic.trim(),
          platform,
          tone,
        });
        setCaptionResult(out);
        setVideoResult(null);
      } else if (mode === "video") {
        const out = await generateVideo({
          organizationId: activeOrgId,
          topic: topic.trim(),
          platform,
          durationSeconds: duration,
        });
        setVideoResult(out);
        setCaptionResult(null);
        setImageResult(null);
      } else {
        const out = await generateImage({
          organizationId: activeOrgId,
          imageDescription: topic.trim(),
          platform,
        });
        setImageResult(out);
        setCaptionResult(null);
        setVideoResult(null);
      }
    } finally {
      setLoading(false);
    }
  }

  if (!activeOrgId) {
    return <div className="p-8 text-zinc-500">No workspace selected.</div>;
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-zinc-900">AI Studio</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Captions and short-form video scripts. Set OPENAI_API_KEY in Convex for GPT-4o-mini.
      </p>

      <div className="mt-6 flex gap-2">
        <button
          type="button"
          onClick={() => setMode("caption")}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            mode === "caption"
              ? "bg-indigo-600 text-white"
              : "border border-zinc-200 text-zinc-600"
          }`}
        >
          Caption
        </button>
        <button
          type="button"
          onClick={() => setMode("video")}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            mode === "video"
              ? "bg-indigo-600 text-white"
              : "border border-zinc-200 text-zinc-600"
          }`}
        >
          Video script
        </button>
        <button
          type="button"
          onClick={() => setMode("image")}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            mode === "image"
              ? "bg-indigo-600 text-white"
              : "border border-zinc-200 text-zinc-600"
          }`}
        >
          Image copy
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-6 max-w-xl space-y-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm"
      >
        <div>
          <label className="mb-1 block text-sm font-medium">Topic / brief</label>
          <textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            rows={3}
            placeholder={
              mode === "caption"
                ? "Summer sale — 30% off all products this weekend"
                : "3 tips for first-time home buyers"
            }
            className="w-full rounded-lg border border-zinc-200 p-3 text-sm"
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Platform</label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
            >
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          {mode === "image" ? (
            <div className="col-span-2 text-sm text-zinc-500">
              Describe the image for alt text + caption.
            </div>
          ) : mode === "caption" ? (
            <div>
              <label className="mb-1 block text-sm font-medium">Tone</label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
              >
                {["engaging", "professional", "playful", "urgent"].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="mb-1 block text-sm font-medium">Duration (sec)</label>
              <input
                type="number"
                min={15}
                max={90}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
              />
            </div>
          )}
        </div>
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : mode === "caption" ? (
            <Sparkles className="h-4 w-4" />
          ) : mode === "video" ? (
            <Video className="h-4 w-4" />
          ) : (
            <ImageIcon className="h-4 w-4" />
          )}
          {mode === "caption"
            ? "Generate caption"
            : mode === "video"
              ? "Generate video brief"
              : "Generate image copy"}
        </button>
      </form>

      {captionResult && (
        <div className="mt-6 max-w-xl rounded-xl border border-indigo-100 bg-indigo-50/50 p-6">
          <h3 className="font-semibold text-indigo-900">Generated caption</h3>
          <p className="mt-3 whitespace-pre-wrap text-sm text-zinc-800">
            {captionResult.caption}
          </p>
          <p className="mt-3 text-sm text-indigo-700">
            {captionResult.hashtags.join(" ")}
          </p>
        </div>
      )}

      {imageResult && (
        <div className="mt-6 max-w-xl rounded-xl border border-emerald-100 bg-emerald-50/50 p-6 space-y-3">
          <h3 className="font-semibold text-emerald-900">Image copy</h3>
          <div>
            <p className="text-xs font-medium text-emerald-700 uppercase">Alt text</p>
            <p className="mt-1 text-sm">{imageResult.altText}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-emerald-700 uppercase">Caption</p>
            <p className="mt-1 text-sm">{imageResult.caption}</p>
          </div>
          <p className="text-sm text-emerald-700">{imageResult.hashtags.join(" ")}</p>
        </div>
      )}

      {videoResult && (
        <div className="mt-6 max-w-xl rounded-xl border border-violet-100 bg-violet-50/50 p-6 space-y-4">
          <h3 className="font-semibold text-violet-900">Video brief</h3>
          <div>
            <p className="text-xs font-medium text-violet-700 uppercase">Hook</p>
            <p className="mt-1 text-sm">{videoResult.hook}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-violet-700 uppercase">Script</p>
            <p className="mt-1 whitespace-pre-wrap text-sm">{videoResult.script}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-violet-700 uppercase">Scenes</p>
            <ol className="mt-1 list-decimal pl-5 text-sm space-y-1">
              {videoResult.scenes.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
          </div>
          <div>
            <p className="text-xs font-medium text-violet-700 uppercase">CTA</p>
            <p className="mt-1 text-sm">{videoResult.cta}</p>
          </div>
        </div>
      )}

      {runs && runs.length > 0 && (
        <div className="mt-10">
          <h2 className="font-semibold text-zinc-900">Recent AI runs</h2>
          <ul className="mt-3 space-y-2">
            {runs.slice(0, 5).map((run: Doc<"aiRuns">) => (
              <li
                key={run._id}
                className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm"
              >
                <span className="font-medium">{run.agentType}</span>
                <span className="ml-2 text-zinc-400">· {run.model}</span>
                <span className="ml-2 text-zinc-400">
                  · {run.creditsCharged} credits
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
