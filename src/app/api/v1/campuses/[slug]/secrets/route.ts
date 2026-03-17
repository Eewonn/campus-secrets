import { createClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

const RATE_LIMIT_PER_HOUR = 5;
const CONTENT_BLOCKED_PATTERNS = [
  /\b(kill\s+yourself|kys)\b/i,
  /<script[\s\S]*?>/i,
];

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  let body: { content?: string; session_token?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { content, session_token } = body;

  if (!content || typeof content !== "string") {
    return NextResponse.json({ error: "Content is required" }, { status: 400 });
  }
  if (content.length > 280) {
    return NextResponse.json({ error: "Content too long" }, { status: 400 });
  }
  if (!session_token) {
    return NextResponse.json({ error: "Session token required" }, { status: 401 });
  }

  // Pre-submit content check
  for (const pattern of CONTENT_BLOCKED_PATTERNS) {
    if (pattern.test(content)) {
      return NextResponse.json(
        { error: "Content violates community guidelines" },
        { status: 422 }
      );
    }
  }

  const supabase = await createClient();

  // Resolve campus
  const { data: campus } = await supabase
    .from("campuses")
    .select("id")
    .eq("slug", slug)
    .eq("status", "active")
    .single();

  if (!campus) {
    return NextResponse.json({ error: "Campus not found" }, { status: 404 });
  }

  // Resolve session
  const tokenHash = Buffer.from(session_token).toString("base64");
  const { data: session } = await supabase
    .from("anonymous_sessions")
    .select("id, risk_score")
    .eq("session_token_hash", tokenHash)
    .single();

  if (!session) {
    return NextResponse.json({ error: "Invalid session" }, { status: 401 });
  }

  // Rate limiting: max RATE_LIMIT_PER_HOUR posts per session per hour
  const since = new Date(Date.now() - 3600000).toISOString();
  const { count } = await supabase
    .from("secrets")
    .select("id", { count: "exact", head: true })
    .eq("session_id", session.id)
    .gte("created_at", since);

  if ((count ?? 0) >= RATE_LIMIT_PER_HOUR) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const { data: secret, error } = await supabase
    .from("secrets")
    .insert({
      campus_id: campus.id,
      session_id: session.id,
      content: content.trim(),
    })
    .select("id, content, created_at, status")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Update session last_seen
  await supabase
    .from("anonymous_sessions")
    .update({ last_seen_at: new Date().toISOString() })
    .eq("id", session.id);

  return NextResponse.json({ secret }, { status: 201 });
}
