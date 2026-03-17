import { createClient } from "@/lib/supabase-server";
import { notFound } from "next/navigation";
import CampusFeedClient from "./CampusFeedClient";
import type { Campus } from "@/types";
import Link from "next/link";
import { ArrowLeft, PenLine } from "lucide-react";

async function getCampus(slug: string): Promise<Campus | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("campuses")
    .select("*")
    .eq("slug", slug)
    .eq("status", "active")
    .single();
  return data;
}

export default async function CampusPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const campus = await getCampus(slug);

  if (!campus) notFound();

  return (
    <div className="min-h-dvh bg-zinc-50 dark:bg-zinc-950 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white/80 dark:bg-zinc-900/80 backdrop-blur border-b border-zinc-100 dark:border-zinc-800">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="font-bold text-sm leading-tight text-zinc-800 dark:text-zinc-100 line-clamp-1">
                {campus.name}
              </h1>
              <p className="text-xs text-zinc-400">{campus.city} · {campus.region}</p>
            </div>
          </div>
          <Link
            href={`/campus/${slug}/new`}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-3 py-2 rounded-full transition-colors"
          >
            <PenLine className="w-3.5 h-3.5" />
            Post Secret
          </Link>
        </div>
      </header>

      {/* Feed */}
      <div className="flex-1 max-w-2xl mx-auto w-full px-4 py-4">
        <CampusFeedClient slug={slug} />
      </div>
    </div>
  );
}
