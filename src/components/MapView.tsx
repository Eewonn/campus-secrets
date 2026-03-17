"use client";

import {
  Map,
  MapMarker,
  MapMarkerClusterGroup,
  MapPopup,
  MapTileLayer,
  MapZoomControl,
} from "@/components/ui/map";
import type { Campus } from "@/types";
import Link from "next/link";

interface Props {
  campuses: Campus[];
}

function GlowDot() {
  return (
    <div className="campus-dot">
      <div className="campus-dot-ring" />
      <div className="campus-dot-core" />
    </div>
  );
}

function ClusterIcon(count: number) {
  return (
    <div className="campus-cluster-inner">
      {count}
    </div>
  );
}

export default function MapView({ campuses }: Props) {
  return (
    <Map
      center={[12.5, 122.5]}
      zoom={6}
      minZoom={4}
      maxZoom={18}
      className="w-full h-full rounded-none"
    >
      <MapTileLayer
        darkUrl="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        detectRetina
      />
      <MapZoomControl position="topright" />

      <MapMarkerClusterGroup
        icon={ClusterIcon}
        maxClusterRadius={50}
        disableClusteringAtZoom={10}
        animate={false}
      >
        {campuses.map((campus) => (
          <MapMarker
            key={campus.id}
            position={[campus.latitude, campus.longitude]}
            icon={<GlowDot />}
            iconAnchor={[5, 5]}
            popupAnchor={[0, -10]}
          >
            <MapPopup className="w-52 p-0 overflow-hidden">
              <div className="p-4">
                <p className="font-semibold text-sm leading-tight mb-0.5">
                  {campus.name}
                </p>
                <p className="text-xs text-muted-foreground mb-3">
                  {campus.city} · {campus.region}
                </p>
                <Link
                  href={`/campus/${campus.slug}`}
                  className="block text-center text-xs font-semibold py-2 px-3 rounded-md bg-[#FF2D55] text-white hover:bg-[#ff1a47] transition-colors"
                >
                  View Secrets →
                </Link>
              </div>
            </MapPopup>
          </MapMarker>
        ))}
      </MapMarkerClusterGroup>
    </Map>
  );
}
