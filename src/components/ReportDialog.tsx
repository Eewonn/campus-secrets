"use client";

import { useState } from "react";
import type { ReportReason } from "@/types";
import { X } from "lucide-react";

const REASONS: { value: ReportReason; label: string }[] = [
  { value: "spam",       label: "Spam" },
  { value: "harassment", label: "Harassment" },
  { value: "explicit",   label: "Explicit content" },
  { value: "self_harm",  label: "Self-harm / suicide" },
  { value: "other",      label: "Other" },
];

interface Props {
  secretId: string;
  sessionToken: string | null;
  onClose: () => void;
}

export default function ReportDialog({ secretId, sessionToken, onClose }: Props) {
  const [reason, setReason] = useState<ReportReason | "">("");
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!reason || !sessionToken) return;
    setLoading(true);
    await fetch(`/api/v1/secrets/${secretId}/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason, details, session_token: sessionToken }),
    });
    setSubmitted(true);
    setLoading(false);
    setTimeout(onClose, 1500);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-sm p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-zinc-800 dark:text-zinc-100">Report secret</h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <p className="text-sm text-green-600 text-center py-4">Report submitted. Thank you.</p>
        ) : (
          <>
            <div className="space-y-2 mb-4">
              {REASONS.map((r) => (
                <label
                  key={r.value}
                  className="flex items-center gap-3 cursor-pointer group"
                >
                  <input
                    type="radio"
                    name="reason"
                    value={r.value}
                    checked={reason === r.value}
                    onChange={() => setReason(r.value)}
                    className="accent-indigo-600"
                  />
                  <span className="text-sm text-zinc-700 dark:text-zinc-300">{r.label}</span>
                </label>
              ))}
            </div>

            <textarea
              placeholder="Optional details (max 500 chars)"
              maxLength={500}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={2}
              className="w-full text-sm border border-zinc-200 dark:border-zinc-700 rounded-lg p-2.5 resize-none bg-transparent text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-4"
            />

            <button
              disabled={!reason || loading}
              onClick={submit}
              className="w-full bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white font-medium py-2.5 rounded-xl text-sm transition-colors"
            >
              {loading ? "Submitting…" : "Submit report"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
