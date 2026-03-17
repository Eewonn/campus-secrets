"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Secret, ReactionType } from "@/types";
import { Flag, ThumbsUp, Smile, Heart, Laugh } from "lucide-react";
import ReportDialog from "./ReportDialog";

const REACTIONS: { type: ReactionType; icon: React.ReactNode; label: string }[] = [
  { type: "upvote",    icon: <ThumbsUp className="w-3 h-3" />,  label: "Upvote" },
  { type: "relatable", icon: <Smile className="w-3 h-3" />,     label: "Relatable" },
  { type: "heart",     icon: <Heart className="w-3 h-3" />,     label: "Heart" },
  { type: "laugh",     icon: <Laugh className="w-3 h-3" />,     label: "Haha" },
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
      <div className="bg-[#18181d] rounded-2xl px-4 pt-3.5 pb-3 border border-white/6">
        {/* Meta row */}
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[10px] font-bold tracking-widest text-white/25 uppercase">
            Anonymous
          </span>
          <span className="text-[10px] text-white/20">{timeAgo}</span>
        </div>

        {/* Content */}
        <p className="text-sm leading-relaxed text-white/85 whitespace-pre-wrap break-words">
          {secret.content}
        </p>

        {/* Reactions row */}
        <div className="flex items-center justify-between mt-3.5">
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
                    "flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium transition-all",
                    active
                      ? "bg-[#FF2D55]/15 text-[#FF2D55] border border-[#FF2D55]/25"
                      : "bg-white/5 text-white/35 hover:bg-white/8 hover:text-white/55 border border-transparent"
                  )}
                >
                  {icon}
                  {count > 0 && <span className="tabular-nums">{count}</span>}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setReporting(true)}
            aria-label="Report"
            className="text-white/15 hover:text-[#FF2D55] transition-colors ml-2"
          >
            <Flag className="w-3.5 h-3.5" />
          </button>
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
