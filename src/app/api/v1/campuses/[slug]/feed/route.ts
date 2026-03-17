import { createClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import type { FeedSort } from "@/types";

const PAGE_SIZE = 20;

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const { searchParams } = new URL(req.url);
  const sort = (searchParams.get("sort") ?? "latest") as FeedSort;
  const cursor = searchParams.get("cursor");

  const supabase = await createClient();

  // Resolve campus
  const { data: campus, error: campusErr } = await supabase
    .from("campuses")
    .select("id")
    .eq("slug", slug)
    .eq("status", "active")
    .single();

  if (campusErr || !campus) {
    return NextResponse.json({ error: "Campus not found" }, { status: 404 });
  }

  let query = supabase
    .from("secrets")
    .select(
      `id, content, status, created_at, hot_score,
       reactions(type)`
    )
    .eq("campus_id", campus.id)
    .eq("status", "visible")
    .limit(PAGE_SIZE + 1);

  if (sort === "latest") {
    query = query.order("created_at", { ascending: false });
    if (cursor) query = query.lt("created_at", cursor);
  } else if (sort === "top24h") {
    query = query
      .gte("created_at", new Date(Date.now() - 86400000).toISOString())
      .order("hot_score", { ascending: false });
    if (cursor) query = query.lt("hot_score", parseFloat(cursor));
  } else {
    // top7d
    query = query
      .gte("created_at", new Date(Date.now() - 7 * 86400000).toISOString())
      .order("hot_score", { ascending: false });
    if (cursor) query = query.lt("hot_score", parseFloat(cursor));
  }

  const { data: secrets, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const has_more = secrets.length > PAGE_SIZE;
  const page = secrets.slice(0, PAGE_SIZE);

  // Aggregate reaction counts
  const enriched = page.map((s) => {
    const counts: Record<string, number> = {};
    for (const r of (s.reactions as { type: string }[]) ?? []) {
      counts[r.type] = (counts[r.type] ?? 0) + 1;
    }
    const { reactions: _, ...rest } = s;
    return { ...rest, reaction_counts: counts };
  });

  let next_cursor: string | undefined;
  if (has_more) {
    const last = page[page.length - 1];
    next_cursor =
      sort === "latest" ? last.created_at : String(last.hot_score);
  }

  return NextResponse.json({ secrets: enriched, next_cursor, has_more });
}
