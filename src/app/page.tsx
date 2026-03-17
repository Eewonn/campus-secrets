import { createClient } from "@/lib/supabase-server";
import MapHomeClient from "./MapHomeClient";

export const revalidate = 60;

async function getCampuses() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("campuses")
    .select("id, name, slug, latitude, longitude, city, region, status")
    .eq("status", "active")
    .order("name");
  return data ?? [];
}

export default async function HomePage() {
  const campuses = await getCampuses();

  return (
    <main className="w-full h-dvh flex flex-col overflow-hidden">
      <MapHomeClient campuses={campuses} />
    </main>
  );
}
