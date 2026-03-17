import { createClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import type { ReactionType } from "@/types";

const VALID_TYPES: ReactionType[] = ["upvote", "laugh", "relatable", "heart"];

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  let body: { type?: string; session_token?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { type, session_token } = body;

  if (!type || !VALID_TYPES.includes(type as ReactionType)) {
    return NextResponse.json({ error: "Invalid reaction type" }, { status: 400 });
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

  // Toggle: if exists delete, else insert
  const { data: existing } = await supabase
    .from("reactions")
    .select("id")
    .eq("secret_id", id)
    .eq("session_id", session.id)
    .eq("type", type)
    .single();

  if (existing) {
    await supabase.from("reactions").delete().eq("id", existing.id);
    return NextResponse.json({ toggled: false });
  }

  const { error } = await supabase.from("reactions").insert({
    secret_id: id,
    session_id: session.id,
    type,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ toggled: true }, { status: 201 });
}
