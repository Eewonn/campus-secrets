import { createClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import type { ReportReason } from "@/types";

const VALID_REASONS: ReportReason[] = [
  "spam",
  "harassment",
  "explicit",
  "self_harm",
  "other",
];

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  let body: { reason?: string; details?: string; session_token?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { reason, details, session_token } = body;

  if (!reason || !VALID_REASONS.includes(reason as ReportReason)) {
    return NextResponse.json({ error: "Invalid report reason" }, { status: 400 });
  }
  if (!session_token) {
    return NextResponse.json({ error: "Session token required" }, { status: 401 });
  }

  const supabase = await createClient();

  const tokenHash = Buffer.from(session_token).toString("base64");
  const { data: session } = await supabase
    .from("anonymous_sessions")
    .select("id")
    .eq("session_token_hash", tokenHash)
    .single();

  if (!session) {
    return NextResponse.json({ error: "Invalid session" }, { status: 401 });
  }

  const { error } = await supabase.from("reports").insert({
    secret_id: id,
    reporter_session_id: session.id,
    reason,
    details: details?.slice(0, 500),
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ reported: true }, { status: 201 });
}
