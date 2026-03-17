"use client";

import { useEffect, useState, useCallback } from "react";
import type { Campus, Secret, FeedSort } from "@/types";
import SecretCard from "@/components/SecretCard";
import { useSession } from "@/hooks/useSession";
import { cn } from "@/lib/utils";
import { ArrowLeft, Plus, Send, X } from "lucide-react";
import Link from "next/link";

const MAX_CHARS = 280;
const SAFETY_NUDGE_PATTERNS = [
  /\b(suicide|kill myself|end my life)\b/i,
  /\b(self.harm|cutting myself)\b/i,
];

const SORT_TABS: { value: FeedSort; label: string }[] = [
  { value: "latest", label: "Latest" },
  { value: "top24h", label: "Today" },
  { value: "top7d",  label: "This week" },
];

export default function CampusFeedClient({ campus }: { campus: Campus }) {
  const { token } = useSession();
  const [sort, setSort] = useState<FeedSort>("latest");
  const [secrets, setSecrets] = useState<Secret[]>([]);
  const [cursor, setCursor] = useState<string | undefined>();
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  // Compose modal
  const [composeOpen, setComposeOpen] = useState(false);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);
  const [showNudge, setShowNudge] = useState(false);

  const fetchFeed = useCallback(async (s: FeedSort, cur?: string) => {
    const params = new URLSearchParams({ sort: s });
    if (cur) params.set("cursor", cur);
    const res = await fetch(`/api/v1/campuses/${campus.slug}/feed?${params}`);
    return res.json();
  }, [campus.slug]);

  useEffect(() => {
    setLoading(true);
    setSecrets([]);
    setCursor(undefined);
    fetchFeed(sort).then((data) => {
      setSecrets(data.secrets ?? []);
      setCursor(data.next_cursor);
      setHasMore(data.has_more ?? false);
      setLoading(false);
    });
  }, [sort, fetchFeed]);

  useEffect(() => {
    if (!composeOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") closeCompose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [composeOpen]);

  async function loadMore() {
    if (!cursor || loadingMore) return;
    setLoadingMore(true);
    const data = await fetchFeed(sort, cursor);
    setSecrets((prev) => [...prev, ...(data.secrets ?? [])]);
    setCursor(data.next_cursor);
    setHasMore(data.has_more ?? false);
    setLoadingMore(false);
  }

  function openCompose() {
    setComposeOpen(true);
    setContent("");
    setPostError(null);
    setShowNudge(false);
  }

  function closeCompose() {
    setComposeOpen(false);
    setContent("");
    setPostError(null);
    setShowNudge(false);
  }

  function handleContentChange(val: string) {
    setContent(val);
    setShowNudge(SAFETY_NUDGE_PATTERNS.some((p) => p.test(val)));
  }

  async function submit() {
    if (!token || !content.trim() || remaining < 0) return;
    setSubmitting(true);
    setPostError(null);
    try {
      const res = await fetch(`/api/v1/campuses/${campus.slug}/secrets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: content.trim(), session_token: token }),
      });
      if (res.ok) {
        closeCompose();
        // Refresh feed
        setLoading(true);
        setSecrets([]);
        fetchFeed(sort).then((data) => {
          setSecrets(data.secrets ?? []);
          setCursor(data.next_cursor);
          setHasMore(data.has_more ?? false);
          setLoading(false);
        });
      } else {
        const data = await res.json();
        setPostError(data.error ?? "Failed to post. Try again.");
      }
    } catch {
      setPostError("Network error. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const remaining = MAX_CHARS - content.length;
  const isOverLimit = remaining < 0;

  const activeCount = campus.secret_count ?? secrets.length;

  return (
    <div className="relative min-h-dvh bg-[#0a0a0f] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-[#0a0a0f]/90 backdrop-blur-md border-b border-white/5">
        <div className="max-w-2xl mx-auto px-4 py-3.5 flex items-start gap-3">
          <Link href="/" className="text-white/35 hover:text-white/70 transition-colors mt-0.5 shrink-0">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-bold text-base text-white leading-tight">{campus.name}</h1>
              {activeCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[#FF2D55]/15 border border-[#FF2D55]/30 text-[10px] font-bold text-[#FF2D55] tracking-wide uppercase whitespace-nowrap">
                  {activeCount} active secrets
                </span>
              )}
            </div>
            <p className="text-xs text-white/35 mt-0.5">{campus.city} · {campus.region}</p>
          </div>
        </div>
      </header>

      {/* Sort tabs */}
      <div className="max-w-2xl mx-auto w-full px-4 pt-4 pb-1">
        <div className="flex gap-0">
          {SORT_TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setSort(tab.value)}
              className={cn(
                "px-4 py-1.5 text-xs font-medium transition-colors border-b-2",
                sort === tab.value
                  ? "border-[#FF2D55] text-white"
                  : "border-transparent text-white/35 hover:text-white/60"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="border-b border-white/6 mt-0" />
      </div>

      {/* Feed */}
      <div className="flex-1 max-w-2xl mx-auto w-full px-4 py-4 pb-24">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-24 rounded-2xl bg-white/4 animate-pulse" />
            ))}
          </div>
        ) : secrets.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-white/20 text-sm">No secrets yet.</p>
            <p className="text-white/12 text-xs mt-1">Be the first to post!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {secrets.map((s) => (
              <SecretCard key={s.id} secret={s} sessionToken={token} />
            ))}
          </div>
        )}

        {hasMore && (
          <button
            onClick={loadMore}
            disabled={loadingMore}
            className="w-full py-3 mt-3 text-xs text-white/30 hover:text-white/55 font-medium transition-colors disabled:opacity-40"
          >
            {loadingMore ? "Loading…" : "Load more"}
          </button>
        )}
      </div>

      {/* FAB */}
      <button
        onClick={openCompose}
        className="fixed bottom-6 right-6 z-30 flex items-center justify-center w-14 h-14 rounded-full bg-[#FF2D55] hover:bg-[#ff1a47] shadow-[0_4px_24px_rgba(255,45,85,0.45)] hover:shadow-[0_4px_32px_rgba(255,45,85,0.65)] transition-all active:scale-95"
      >
        <Plus className="w-6 h-6 text-white" strokeWidth={2.5} />
      </button>

      {/* Compose modal */}
      {composeOpen && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.65)", backdropFilter: "blur(4px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) closeCompose(); }}
        >
          <div className="w-full max-w-md bg-[#18181d] rounded-2xl border border-white/8 shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/6">
              <div className="flex items-center gap-2.5">
                <span className="text-lg leading-none">🔥</span>
                <span className="text-sm font-semibold text-white">New Secret</span>
              </div>
              <button
                onClick={closeCompose}
                className="w-7 h-7 flex items-center justify-center rounded-full bg-white/8 hover:bg-white/14 text-white/50 hover:text-white/80 transition-all"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Campus label */}
            <div className="px-5 pt-3">
              <span className="text-[10px] text-white/30 uppercase tracking-widest font-semibold">
                {campus.name}
              </span>
            </div>

            {/* Textarea */}
            <div className="px-5 pt-2 pb-2">
              <textarea
                autoFocus
                placeholder={`What's the tea at ${campus.name}?`}
                value={content}
                onChange={(e) => handleContentChange(e.target.value)}
                rows={5}
                className="w-full resize-none bg-transparent text-sm text-white/90 placeholder:text-white/20 focus:outline-none leading-relaxed"
              />
            </div>

            {/* Safety nudge */}
            {showNudge && (
              <div className="mx-5 mb-3 px-3.5 py-2.5 rounded-xl bg-amber-900/30 border border-amber-700/50 text-[11px] text-amber-300 leading-relaxed">
                If you are struggling, please reach out to{" "}
                <strong>In Touch Philippines: 0917-800-HOPE (4673)</strong>. You are not alone.
              </div>
            )}

            {postError && (
              <p className="mx-5 mb-3 text-xs text-red-400 text-center">{postError}</p>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-t border-white/6">
              <div className="flex items-center gap-1.5">
                <div className="w-3.5 h-3.5 rounded-full bg-[#FF2D55] shrink-0" />
                <span className="text-[11px] text-white/45 font-medium">Anonymously</span>
              </div>
              <div className="flex items-center gap-3">
                <span className={cn(
                  "text-[11px] font-mono tabular-nums",
                  remaining <= 20
                    ? isOverLimit ? "text-red-400" : "text-amber-400"
                    : "text-white/30"
                )}>
                  {remaining}
                </span>
                <button
                  onClick={submit}
                  disabled={submitting || isOverLimit || !content.trim()}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF2D55] hover:bg-[#ff1a47] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold transition-all active:scale-95"
                >
                  <Send className="w-3.5 h-3.5" />
                  {submitting ? "Posting…" : "Post Secret"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
