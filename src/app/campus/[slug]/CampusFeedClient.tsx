"use client";

import { useEffect, useState, useCallback } from "react";
import type { Secret, FeedSort } from "@/types";
import SecretCard from "@/components/SecretCard";
import { useSession } from "@/hooks/useSession";
import { cn } from "@/lib/utils";

const SORT_TABS: { value: FeedSort; label: string }[] = [
  { value: "latest",  label: "Latest" },
  { value: "top24h",  label: "Today" },
  { value: "top7d",   label: "This week" },
];

export default function CampusFeedClient({ slug }: { slug: string }) {
  const { token } = useSession();
  const [sort, setSort] = useState<FeedSort>("latest");
  const [secrets, setSecrets] = useState<Secret[]>([]);
  const [cursor, setCursor] = useState<string | undefined>();
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchFeed = useCallback(async (s: FeedSort, cur?: string) => {
    const params = new URLSearchParams({ sort: s });
    if (cur) params.set("cursor", cur);
    const res = await fetch(`/api/v1/campuses/${slug}/feed?${params}`);
    return res.json();
  }, [slug]);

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

  async function loadMore() {
    if (!cursor || loadingMore) return;
    setLoadingMore(true);
    const data = await fetchFeed(sort, cursor);
    setSecrets((prev) => [...prev, ...(data.secrets ?? [])]);
    setCursor(data.next_cursor);
    setHasMore(data.has_more ?? false);
    setLoadingMore(false);
  }

  return (
    <div className="space-y-4">
      {/* Sort tabs */}
      <div className="flex gap-1 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl w-fit">
        {SORT_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setSort(tab.value)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
              sort === tab.value
                ? "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-sm"
                : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Secrets */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-zinc-100 dark:bg-zinc-800 animate-pulse"
            />
          ))}
        </div>
      ) : secrets.length === 0 ? (
        <div className="text-center py-20 text-zinc-400 text-sm">
          No secrets yet. Be the first to post!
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
          className="w-full py-2.5 text-sm text-indigo-600 dark:text-indigo-400 font-medium hover:underline disabled:opacity-50"
        >
          {loadingMore ? "Loading…" : "Load more"}
        </button>
      )}
    </div>
  );
}
