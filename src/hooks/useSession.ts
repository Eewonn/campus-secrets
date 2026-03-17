"use client";

import { useEffect, useState } from "react";

const SESSION_KEY = "cs_session_token";

export function useSession() {
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(SESSION_KEY);
    initSession(stored);
  }, []);

  async function initSession(existing: string | null) {
    try {
      const res = await fetch("/api/v1/sessions/anonymous", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(existing ? { session_token: existing } : {}),
      });
      const data = await res.json();
      const t = data.session_token as string;
      localStorage.setItem(SESSION_KEY, t);
      setToken(t);
    } catch {
      // offline — use stored token if available
      if (existing) setToken(existing);
    } finally {
      setLoading(false);
    }
  }

  return { token, loading };
}
