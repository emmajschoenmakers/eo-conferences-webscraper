import { useEffect, useRef } from "react";
import L from "leaflet";
import {
  EVENT_TYPE_META,
  TOPIC_LABELS,
  formatDateRange,
  getDeadlineInfo,
  type EOEvent,
} from "@/data/events";

interface CityCluster {
  key: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
  events: EOEvent[];
}

interface EventsMapProps {
  events: EOEvent[];
  selectedCity: string | null;
  onSelectCity: (cityKey: string) => void;
  focusView: "europe" | "world";
}

function groupByCity(events: EOEvent[]): CityCluster[] {
  const map = new Map<string, CityCluster>();
  for (const ev of events) {
    if (ev.lat == null || ev.lng == null) continue;
    const key = `${ev.city}, ${ev.country}`;
    const existing = map.get(key);
    if (existing) {
      existing.events.push(ev);
    } else {
      map.set(key, { key, city: ev.city, country: ev.country, lat: ev.lat, lng: ev.lng, events: [ev] });
    }
  }
  return Array.from(map.values());
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export default function EventsMap({ events, selectedCity, onSelectCity, focusView }: EventsMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [48.5, 9.0],
      zoom: 4,
      minZoom: 2,
      scrollWheelZoom: true,
    });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (focusView === "europe") {
      map.flyTo([49.5, 8.5], 4, { duration: 0.7 });
    } else {
      map.flyTo([24, 12], 2, { duration: 0.7 });
    }
  }, [focusView]);

  useEffect(() => {
    const layer = layerRef.current;
    const map = mapRef.current;
    if (!layer || !map) return;
    layer.clearLayers();

    const clusters = groupByCity(events);
    for (const cluster of clusters) {
      const primaryType = cluster.events[0]?.type ?? "conference";
      const color = EVENT_TYPE_META[primaryType].markerColor;
      const isSelected = selectedCity === cluster.key;
      const count = cluster.events.length;
      const size = count > 1 ? 30 : 22;

      const icon = L.divIcon({
        className: "",
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${color};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:${count > 1 ? 12 : 10}px;border:3px solid ${isSelected ? "#d9f99d" : "#ffffff"};box-shadow:0 3px 10px rgba(30,20,60,0.35);cursor:pointer;">${count > 1 ? count : ""}</div>`,
      });

      const rowsHtml = cluster.events
        .map((ev) => {
          const dl = getDeadlineInfo(ev);
          const topics = ev.topics.map((t) => escapeHtml(TOPIC_LABELS[t] ?? t)).join(" · ");
          return `<div style="padding:6px 0;border-top:1px solid #ece8f5;">
            <div style="font-size:11px;font-weight:700;color:#c2410c;">${escapeHtml(formatDateRange(ev.start, ev.end))} · ${escapeHtml(EVENT_TYPE_META[ev.type].label)}</div>
            <a href="${escapeHtml(ev.url)}" target="_blank" rel="noopener noreferrer" style="font-weight:600;color:#1e1b4b;text-decoration:underline;">${escapeHtml(ev.name)}</a>
            <div style="font-size:11px;color:#5b5575;margin-top:2px;">${escapeHtml(dl.label)}: ${escapeHtml(dl.text)}${dl.status === "closed" ? " (closed)" : ""}</div>
            <div style="font-size:11px;color:#6d28d9;margin-top:2px;">${topics}</div>
          </div>`;
        })
        .join("");

      const popupHtml = `<div style="min-width:220px;max-width:290px;">
        <div style="font-weight:700;font-size:14px;color:#1e1b4b;margin-bottom:4px;">${escapeHtml(cluster.city)}, ${escapeHtml(cluster.country)}</div>
        ${rowsHtml}
      </div>`;

      const marker = L.marker([cluster.lat, cluster.lng], { icon })
        .bindPopup(popupHtml, { maxWidth: 310 })
        .addTo(layer);

      marker.on("click", () => onSelectCity(cluster.key));
    }
  }, [events, selectedCity, onSelectCity]);

  return <div ref={containerRef} className="h-[520px] w-full rounded-2xl border border-border bg-card shadow-sm" />;
}