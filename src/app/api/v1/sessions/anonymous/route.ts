import { createClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { randomBytes, createHash } from "crypto";

export async function POST(req: NextRequest) {
  let body: { session_token?: string; device_fingerprint?: string } = {};
  try {
    body = await req.json();
  } catch {
    // no body is fine
  }

  const supabase = await createClient();

  // Refresh existing session if token provided
  if (body.session_token) {
    const tokenHash = Buffer.from(body.session_token).toString("base64");
    const { data: existing } = await supabase
      .from("anonymous_sessions")
      .select("id, session_token_hash")
      .eq("session_token_hash", tokenHash)
      .single();

    if (existing) {
      await supabase
        .from("anonymous_sessions")
        .update({ last_seen_at: new Date().toISOString() })
        .eq("id", existing.id);

      return NextResponse.json({ session_token: body.session_token, refreshed: true });
    }
  }

  // Create new session
  const token = randomBytes(32).toString("hex");
  const tokenHash = Buffer.from(token).toString("base64");

  const fingerprintHash = body.device_fingerprint
    ? createHash("sha256").update(body.device_fingerprint).digest("hex")
    : null;

  const { error } = await supabase.from("anonymous_sessions").insert({
    session_token_hash: tokenHash,
    device_fingerprint_hash: fingerprintHash,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ session_token: token }, { status: 201 });
}
