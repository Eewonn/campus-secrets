"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Secret, ReactionType } from "@/types";
import { Flag, ThumbsUp, Smile, Heart, Laugh } from "lucide-react";
import ReportDialog from "./ReportDialog";

const REACTIONS: { type: ReactionType; icon: React.ReactNode; label: string }[] = [
  { type: "upvote",    icon: <ThumbsUp className="w-3.5 h-3.5" />, label: "Relevo" },
  { type: "relatable", icon: <Smile className="w-3.5 h-3.5" />,    label: "Relatable" },
  { type: "heart",     icon: <Heart className="w-3.5 h-3.5" />,    label: "Heart" },
  { type: "laugh",     icon: <Laugh className="w-3.5 h-3.5" />,    label: "Haha" },
];

interface Props {
  secret: Secret;
  sessionToken: string | null;
}

export default function SecretCard({ secret, sessionToken }: Props) {
  const [counts, setCounts] = useState<Record<string, number>>(
    secret.reaction_counts ?? {}
  );
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const [reporting, setReporting] = useState(false);

  const timeAgo = formatTimeAgo(secret.created_at);

  async function react(type: ReactionType) {
    if (!sessionToken) return;

    const res = await fetch(`/api/v1/secrets/${secret.id}/reactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, session_token: sessionToken }),
    });

    if (res.ok) {
      const { toggled: added } = await res.json();
      setToggled((prev) => ({ ...prev, [type]: added }));
      setCounts((prev) => ({
        ...prev,
        [type]: (prev[type] ?? 0) + (added ? 1 : -1),
      }));
    }
  }

  return (
    <>
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 shadow-sm border border-zinc-100 dark:border-zinc-800">
        <p className="text-sm leading-relaxed text-zinc-800 dark:text-zinc-100 whitespace-pre-wrap break-words">
          {secret.content}
        </p>

        <div className="flex items-center justify-between mt-3">
          <div className="flex gap-1.5 flex-wrap">
            {REACTIONS.map(({ type, icon, label }) => {
              const count = counts[type] ?? 0;
              const active = toggled[type] ?? false;
              return (
                <button
                  key={type}
                  onClick={() => react(type)}
                  aria-label={label}
                  className={cn(
                    "flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors",
                    active
                      ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300"
                      : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400"
                  )}
                >
                  {icon}
                  {count > 0 && <span>{count}</span>}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-zinc-400">{timeAgo}</span>
            <button
              onClick={() => setReporting(true)}
              aria-label="Report"
              className="text-zinc-300 hover:text-red-400 transition-colors"
            >
              <Flag className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {reporting && (
        <ReportDialog
          secretId={secret.id}
          sessionToken={sessionToken}
          onClose={() => setReporting(false)}
        />
      )}
    </>
  );
}

function formatTimeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
