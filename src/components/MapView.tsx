"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Campus } from "@/types";

interface Props {
  campuses: Campus[];
}

export default function MapView({ campuses }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [12.5, 122.5],
      zoom: 6,
      minZoom: 4,
      maxZoom: 18,
      zoomControl: false,
    });

    mapRef.current = map;

    // CartoDB Dark Matter — matches the Bulong aesthetic
    L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
        subdomains: "abcd",
        maxZoom: 20,
      }
    ).addTo(map);

    L.control.zoom({ position: "bottomright" }).addTo(map);

    const glowIcon = L.divIcon({
      className: "campus-marker",
      html: `<div class="campus-dot">
               <div class="campus-dot-ring"></div>
               <div class="campus-dot-core"></div>
             </div>`,
      iconSize: [14, 14],
      iconAnchor: [7, 7],
      popupAnchor: [0, -10],
    });

    campuses.forEach((campus) => {
      const marker = L.marker([campus.latitude, campus.longitude], {
        icon: glowIcon,
        title: campus.name,
      });

      marker.bindPopup(
        `<div style="font-family:system-ui,sans-serif;padding:2px 0;min-width:180px">
          <p style="margin:0 0 3px;font-weight:700;font-size:13px;color:#e6edf3;line-height:1.3">${campus.name}</p>
          <p style="margin:0 0 10px;font-size:11px;color:#8b949e">${campus.city} · ${campus.region}</p>
          <a href="/campus/${campus.slug}"
            style="display:block;text-align:center;background:#22d3ee;color:#0d1117;padding:7px 0;border-radius:8px;font-size:12px;font-weight:700;text-decoration:none;letter-spacing:0.01em">
            View Secrets →
          </a>
        </div>`,
        { maxWidth: 240, closeButton: false }
      );

      marker.addTo(map);
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [campuses]);

  return <div ref={containerRef} style={{ width: "100%", height: "100%" }} />;
}
