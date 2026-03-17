"use client";

import { use, useState } from "react";
import { useSession } from "@/hooks/useSession";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Send } from "lucide-react";
import { cn } from "@/lib/utils";

const MAX_CHARS = 280;

const SAFETY_NUDGE_PATTERNS = [
  /\b(suicide|kill myself|end my life)\b/i,
  /\b(self.harm|cutting myself)\b/i,
];

export default function NewSecretPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { token, loading: sessionLoading } = useSession();
  const router = useRouter();

  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showNudge, setShowNudge] = useState(false);

  const remaining = MAX_CHARS - content.length;
  const isOverLimit = remaining < 0;

  function handleChange(val: string) {
    setContent(val);
    setShowNudge(SAFETY_NUDGE_PATTERNS.some((p) => p.test(val)));
  }

  async function submit() {
    if (!token || isOverLimit || !content.trim()) return;
    setSubmitting(true);
    setError(null);

    const res = await fetch(`/api/v1/campuses/${slug}/secrets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: content.trim(), session_token: token }),
    });

    if (res.ok) {
      router.push(`/campus/${slug}`);
    } else {
      const data = await res.json();
      setError(data.error ?? "Failed to post. Try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-dvh bg-zinc-50 dark:bg-zinc-950 flex flex-col">
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-zinc-900/80 backdrop-blur border-b border-zinc-100 dark:border-zinc-800">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href={`/campus/${slug}`}
            className="text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-bold text-sm text-zinc-800 dark:text-zinc-100">
            New Secret
          </h1>
        </div>
      </header>

      <div className="flex-1 max-w-2xl mx-auto w-full px-4 py-6 flex flex-col gap-4">
        {/* Guidelines reminder */}
        <div className="text-xs text-zinc-400 bg-zinc-100 dark:bg-zinc-800 rounded-xl px-4 py-3 leading-relaxed">
          Be kind and anonymous. No personal info, harassment, or explicit content.{" "}
          <Link href="/policy" className="text-indigo-500 underline">
            Community guidelines
          </Link>
        </div>

        {/* Safety nudge */}
        {showNudge && (
          <div className="bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 rounded-xl px-4 py-3 text-xs text-amber-700 dark:text-amber-300">
            If you are struggling, please reach out to{" "}
            <strong>In Touch Philippines: 0917-800-HOPE (4673)</strong>. You are not alone.
          </div>
        )}

        {/* Composer */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 shadow-sm border border-zinc-100 dark:border-zinc-800 flex flex-col gap-3">
          <textarea
            autoFocus
            placeholder="What's your secret? (max 280 characters)"
            value={content}
            onChange={(e) => handleChange(e.target.value)}
            rows={6}
            className="w-full resize-none bg-transparent text-sm text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none leading-relaxed"
          />

          <div className="flex items-center justify-between">
            <span
              className={cn(
                "text-xs font-mono",
                remaining <= 20
                  ? isOverLimit
                    ? "text-red-500"
                    : "text-amber-500"
                  : "text-zinc-400"
              )}
            >
              {remaining}
            </span>

            <button
              onClick={submit}
              disabled={
                submitting ||
                sessionLoading ||
                isOverLimit ||
                !content.trim()
              }
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold px-4 py-2 rounded-full transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              {submitting ? "Posting…" : "Post anonymously"}
            </button>
          </div>
        </div>

        {error && (
          <p className="text-xs text-red-500 text-center">{error}</p>
        )}
      </div>
    </div>
  );
}
