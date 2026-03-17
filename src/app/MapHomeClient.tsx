"use client";

import dynamic from "next/dynamic";
import { useState, useRef, useEffect } from "react";
import type { Campus } from "@/types";
import { Search, X, Plus, Send, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useSession } from "@/hooks/useSession";
import { cn } from "@/lib/utils";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

const MAX_CHARS = 280;
const SAFETY_NUDGE_PATTERNS = [
  /\b(suicide|kill myself|end my life)\b/i,
  /\b(self.harm|cutting myself)\b/i,
];

export default function MapHomeClient({ campuses }: { campuses: Campus[] }) {
  // Search
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Compose modal
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeCampus, setComposeCampus] = useState<Campus | null>(null);
  const [campusSearch, setCampusSearch] = useState("");
  const [campusDropdownOpen, setCampusDropdownOpen] = useState(false);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);
  const [showNudge, setShowNudge] = useState(false);

  const { token, loading: sessionLoading } = useSession();

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  // Close modal on Escape
  useEffect(() => {
    if (!composeOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCompose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [composeOpen]);

  function openCompose() {
    setComposeOpen(true);
    setContent("");
    setPostError(null);
    setShowNudge(false);
    setComposeCampus(null);
    setCampusSearch("");
  }

  function closeCompose() {
    setComposeOpen(false);
    setContent("");
    setPostError(null);
    setShowNudge(false);
    setCampusDropdownOpen(false);
  }

  function handleContentChange(val: string) {
    setContent(val);
    setShowNudge(SAFETY_NUDGE_PATTERNS.some((p) => p.test(val)));
  }

  async function submit() {
    if (!token || !composeCampus || !content.trim() || remaining < 0) return;
    setSubmitting(true);
    setPostError(null);
    try {
      const res = await fetch(`/api/v1/campuses/${composeCampus.slug}/secrets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: content.trim(), session_token: token }),
      });
      if (res.ok) {
        closeCompose();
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

  const filteredSearch = query.trim()
    ? campuses.filter(
        (c) =>
          c.name.toLowerCase().includes(query.toLowerCase()) ||
          c.city.toLowerCase().includes(query.toLowerCase()) ||
          c.region.toLowerCase().includes(query.toLowerCase())
      )
    : campuses;

  const filteredCampuses = campusSearch.trim()
    ? campuses.filter(
        (c) =>
          c.name.toLowerCase().includes(campusSearch.toLowerCase()) ||
          c.city.toLowerCase().includes(campusSearch.toLowerCase())
      )
    : campuses;

  return (
    <div className="relative w-full h-full">
      {/* Map fills everything */}
      <div className="absolute inset-0">
        <MapView campuses={campuses} />
      </div>

      {/* Title */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none">
        <p className="text-white/70 text-xs font-semibold tracking-[0.2em] uppercase whitespace-nowrap">
          Campus Secrets
        </p>
      </div>

      {/* Top center search bar */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 z-[1000] w-full max-w-xs px-4">
        {searchOpen ? (
          <div className="bg-[#18181d]/95 backdrop-blur-md border border-white/8 rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center gap-2.5 px-4 py-3">
              <Search className="w-4 h-4 text-white/35 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Find your campus..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1 bg-transparent text-sm text-white placeholder:text-white/30 outline-none"
              />
              <button
                onClick={() => { setSearchOpen(false); setQuery(""); }}
                className="w-6 h-6 flex items-center justify-center rounded-full bg-white/8 hover:bg-white/14 text-white/35 hover:text-white/65 transition-all shrink-0"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            {query.trim() && (
              <div className="border-t border-white/6 max-h-56 overflow-y-auto [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:transparent [&::-webkit-scrollbar-thumb]:bg-white/10 [&::-webkit-scrollbar-thumb]:rounded-full">
                {filteredSearch.length === 0 ? (
                  <p className="text-xs text-white/25 text-center py-5">No campuses found</p>
                ) : (
                  filteredSearch.map((c) => (
                    <Link
                      key={c.id}
                      href={`/campus/${c.slug}`}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors border-b border-white/5 last:border-0"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-[#FF2D55] shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-white/85 truncate">{c.name}</p>
                        <p className="text-[10px] text-white/30 truncate">{c.city} · {c.region}</p>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={() => setSearchOpen(true)}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#18181d]/95 backdrop-blur-md border border-white/8 text-white/35 hover:text-white/55 hover:bg-[#1e1e24]/95 transition-all text-sm shadow-xl"
          >
            <Search className="w-4 h-4 shrink-0" />
            <span>Find your campus...</span>
          </button>
        )}
      </div>

      {/* Bottom center hint */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none">
        <p className="text-white/20 text-[10px] tracking-[0.15em] uppercase whitespace-nowrap">
          drag to explore the map · click a pin to view campus
        </p>
      </div>

      {/* FAB — bottom right */}
      <button
        onClick={openCompose}
        className="absolute bottom-6 right-6 z-[1000] flex items-center justify-center w-14 h-14 rounded-full bg-[#FF2D55] hover:bg-[#ff1a47] shadow-[0_4px_24px_rgba(255,45,85,0.45)] hover:shadow-[0_4px_32px_rgba(255,45,85,0.65)] transition-all active:scale-95"
      >
        <Plus className="w-6 h-6 text-white" strokeWidth={2.5} />
      </button>

      {/* Compose modal */}
      {composeOpen && (
        <div
          className="absolute inset-0 z-[2000] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) closeCompose(); }}
        >
          <div className="w-full max-w-md bg-[#18181d] rounded-2xl border border-white/8 shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/6">
              <div className="flex items-center gap-2.5">
                <span className="text-sm font-semibold text-white">New Secret</span>
              </div>
              <button
                onClick={closeCompose}
                className="w-7 h-7 flex items-center justify-center rounded-full bg-white/8 hover:bg-white/14 text-white/50 hover:text-white/80 transition-all"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Campus picker */}
            <div className="px-5 pt-4 relative">
              <button
                onClick={() => setCampusDropdownOpen((v) => !v)}
                className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/8 border border-white/8 transition-all text-sm"
              >
                <span className={composeCampus ? "text-white font-medium" : "text-white/35"}>
                  {composeCampus ? composeCampus.name : "Select a campus…"}
                </span>
                <ChevronDown className={cn("w-4 h-4 text-white/35 transition-transform shrink-0", campusDropdownOpen && "rotate-180")} />
              </button>

              {campusDropdownOpen && (
                <div className="absolute left-5 right-5 top-full mt-1 bg-[#18181d] border border-white/8 rounded-xl shadow-2xl z-10 overflow-hidden">
                  <div className="p-2 border-b border-white/6">
                    <input
                      autoFocus
                      type="text"
                      placeholder="Search campus…"
                      value={campusSearch}
                      onChange={(e) => setCampusSearch(e.target.value)}
                      className="w-full bg-white/5 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-white/30 outline-none"
                    />
                  </div>
                  <div className="max-h-44 overflow-y-auto [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:transparent [&::-webkit-scrollbar-thumb]:bg-white/10 [&::-webkit-scrollbar-thumb]:rounded-full">
                    {filteredCampuses.length === 0 ? (
                      <p className="text-xs text-white/25 text-center py-4">No results</p>
                    ) : (
                      filteredCampuses.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => {
                            setComposeCampus(c);
                            setCampusDropdownOpen(false);
                            setCampusSearch("");
                          }}
                          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 hover:bg-white/5 transition-colors text-left border-b border-white/4 last:border-0"
                        >
                          <div className="w-1.5 h-1.5 rounded-full bg-[#FF2D55] shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium text-white/85 truncate">{c.name}</p>
                            <p className="text-[10px] text-white/30 truncate">{c.city}</p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Textarea */}
            <div className="px-5 pt-3 pb-2">
              <textarea
                autoFocus={!!composeCampus}
                placeholder={
                  composeCampus
                    ? `What's the tea at ${composeCampus.name}?`
                    : "Select a campus first…"
                }
                value={content}
                onChange={(e) => handleContentChange(e.target.value)}
                disabled={!composeCampus}
                rows={5}
                className="w-full resize-none bg-transparent text-sm text-white/90 placeholder:text-white/25 focus:outline-none leading-relaxed disabled:opacity-40"
              />
            </div>

            {/* Safety nudge */}
            {showNudge && (
              <div className="mx-5 mb-3 px-3.5 py-2.5 rounded-xl bg-amber-900/30 border border-amber-700/50 text-[11px] text-amber-300 leading-relaxed">
                If you are struggling, please reach out to{" "}
                <strong>In Touch Philippines: 0917-800-HOPE (4673)</strong>. You are not alone.
              </div>
            )}

            {/* Error */}
            {postError && (
              <p className="mx-5 mb-3 text-xs text-red-400 text-center">{postError}</p>
            )}

            {/* Footer toolbar */}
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
                  disabled={submitting || sessionLoading || isOverLimit || !content.trim() || !composeCampus}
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
