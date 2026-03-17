import { createClient } from "@/lib/supabase-server";
import { notFound } from "next/navigation";
import CampusFeedClient from "./CampusFeedClient";
import type { Campus } from "@/types";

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
  return <CampusFeedClient campus={campus} />;
}
