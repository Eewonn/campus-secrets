"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { Campus } from "@/types";
import { Search, X, MapPin, Info, PenLine } from "lucide-react";
import Link from "next/link";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

export default function MapHomeClient({ campuses }: { campuses: Campus[] }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = query.trim()
    ? campuses.filter(
        (c) =>
          c.name.toLowerCase().includes(query.toLowerCase()) ||
          c.city.toLowerCase().includes(query.toLowerCase()) ||
          c.region.toLowerCase().includes(query.toLowerCase())
      )
    : campuses;

  return (
    <div className="relative w-full h-full">
      {/* Map */}
      <div className="absolute inset-0">
        <MapView campuses={campuses} />
      </div>

      {/* Top-left: info */}
      <div className="absolute top-4 left-4 z-[1000]">
        <button
          title="About"
          className="w-9 h-9 rounded-full bg-black/40 backdrop-blur border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:bg-black/60 transition-all"
        >
          <Info className="w-4 h-4" />
        </button>
      </div>

      {/* Top-right: search */}
      <div className="absolute top-4 right-4 z-[1000] flex flex-col items-end gap-2">
        {!searchOpen ? (
          <button
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-black/40 backdrop-blur border border-white/10 text-white/80 hover:text-white hover:bg-black/60 transition-all text-sm font-medium"
          >
            <Search className="w-3.5 h-3.5" />
            Search campus
          </button>
        ) : (
          <div className="w-72">
            <div className="flex items-center gap-2 bg-[#1e2633]/90 backdrop-blur border border-white/10 rounded-full px-3 py-2 shadow-xl">
              <Search className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <input
                autoFocus
                type="text"
                placeholder="Search campus or city…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1 bg-transparent text-sm text-white placeholder:text-white/40 outline-none"
              />
              <button
                onClick={() => { setSearchOpen(false); setQuery(""); }}
                className="text-white/40 hover:text-white/80"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Results dropdown */}
            <div className="mt-2 bg-[#1e2633]/95 backdrop-blur border border-white/10 rounded-2xl shadow-2xl overflow-hidden max-h-72 overflow-y-auto">
              {filtered.length === 0 ? (
                <p className="text-xs text-white/30 text-center py-6">No campuses found</p>
              ) : (
                filtered.map((c) => (
                  <Link
                    key={c.id}
                    href={`/campus/${c.slug}`}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors border-b border-white/5 last:border-0"
                  >
                    <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white/90 truncate">{c.name}</p>
                      <p className="text-[11px] text-white/40">{c.city} · {c.region}</p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom center CTA */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-[1000] flex flex-col items-center gap-3">
        <p className="text-white/40 text-xs font-medium tracking-wide">
          {campuses.length} campuses · tap a dot to explore
        </p>
        <button
          onClick={() => setSearchOpen(true)}
          className="flex items-center gap-2.5 px-6 py-3 rounded-full font-semibold text-sm text-[#0d1117] bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.4)] hover:shadow-[0_0_28px_rgba(34,211,238,0.6)] transition-all"
        >
          <PenLine className="w-4 h-4" />
          Post a Secret
        </button>
      </div>
    </div>
  );
}
