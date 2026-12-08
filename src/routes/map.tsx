import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { ExternalLink, Globe, MapPin } from "lucide-react";
import { lazy, Suspense, useMemo, useState } from "react";
import {
  EVENT_TYPE_META,
  TOPIC_META,
  filterEvents,
  formatDateRange,
  type EventRegion,
  type EventType,
} from "@/data/events";
import { DataStatus } from "@/components/DataStatus";
import { useEvents } from "@/hooks/useEvents";

const EventsMap = lazy(() => import("@/components/EventsMap"));

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Map — EO, Methane & Emissions Events" },
      { name: "description", content: "Interactive geographic map of upcoming Earth Observation, methane, and emissions conferences, hackathons, and training courses." },
      { property: "og:title", content: "Map — EO, Methane & Emissions Events" },
      { property: "og:description", content: "Explore upcoming Earth Observation conferences, hackathons, and training courses by location." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MapPage,
});

function MapPage() {
  const { events, source, loading } = useEvents();
  const [typeFilter, setTypeFilter] = useState<"all" | EventType>("all");
  const [regionFilter, setRegionFilter] = useState<"all" | EventRegion>("all");
  const [topicFilter, setTopicFilter] = useState("all");
  const [focusView, setFocusView] = useState<"europe" | "world">("europe");
  const [selectedCity, setSelectedCity] = useState<string | null>(null);

  const filtered = useMemo(
    () => filterEvents(events, { type: typeFilter, region: regionFilter, topic: topicFilter, query: "" }),
    [events, typeFilter, regionFilter, topicFilter],
  );

  const cityEvents = useMemo(() => {
    if (!selectedCity) return filtered;
    return filtered.filter((ev) => `${ev.city}, ${ev.country}` === selectedCity);
  }, [filtered, selectedCity]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fuchsia">Locations</p>
          <h1 className="mt-1 text-4xl font-semibold tracking-tight text-foreground">Event Map</h1>
          <div className="mt-3">
            <DataStatus source={source} count={filtered.length} loading={loading} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFocusView("europe")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              focusView === "europe"
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-card text-foreground hover:bg-secondary"
            }`}
          >
            <MapPin className="h-3.5 w-3.5" /> Focus Europe
          </button>
          <button
            type="button"
            onClick={() => setFocusView("world")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              focusView === "world"
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-card text-foreground hover:bg-secondary"
            }`}
          >
            <Globe className="h-3.5 w-3.5" /> World view
          </button>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <select
          aria-label="Filter by event type"
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value as "all" | EventType);
            setSelectedCity(null);
          }}
          className="rounded-xl border border-input bg-card px-3 py-2 text-sm text-foreground"
        >
          <option value="all">All event types</option>
          <option value="conference">Conferences</option>
          <option value="hackathon">Hackathons</option>
          <option value="training">Training courses</option>
        </select>
        <select
          aria-label="Filter by region"
          value={regionFilter}
          onChange={(e) => {
            setRegionFilter(e.target.value as "all" | EventRegion);
            setSelectedCity(null);
          }}
          className="rounded-xl border border-input bg-card px-3 py-2 text-sm text-foreground"
        >
          <option value="all">All regions</option>
          <option value="europe">Europe</option>
          <option value="world">Rest of world</option>
        </select>
        <select
          aria-label="Filter by topic"
          value={topicFilter}
          onChange={(e) => {
            setTopicFilter(e.target.value);
            setSelectedCity(null);
          }}
          className="rounded-xl border border-input bg-card px-3 py-2 text-sm text-foreground"
        >
          <option value="all">All topics</option>
          {TOPIC_META.map((t) => (
            <option key={t.key} value={t.key}>
              {t.label}
            </option>
          ))}
        </select>
        <div className="ml-auto flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-primary" /> Conference
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-fuchsia" /> Hackathon
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-cobalt" /> Training
          </span>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <ClientOnly
          fallback={
            <div className="flex h-[520px] items-center justify-center rounded-2xl border border-border bg-card text-sm text-muted-foreground">
              Loading map…
            </div>
          }
        >
          <Suspense
            fallback={
              <div className="flex h-[520px] items-center justify-center rounded-2xl border border-border bg-card text-sm text-muted-foreground">
                Loading map…
              </div>
            }
          >
            <EventsMap
              events={filtered}
              selectedCity={selectedCity}
              onSelectCity={setSelectedCity}
              focusView={focusView}
            />
          </Suspense>
        </ClientOnly>

        <aside className="flex max-h-[520px] flex-col rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-base font-semibold text-foreground">
              {selectedCity ? selectedCity : `Showing ${filtered.length} events`}
            </h2>
            {selectedCity && (
              <button
                type="button"
                onClick={() => setSelectedCity(null)}
                className="text-xs font-medium text-primary underline underline-offset-4 hover:text-fuchsia"
              >
                Show all
              </button>
            )}
          </div>
          <ul className="mt-3 flex-1 space-y-2.5 overflow-y-auto pr-1">
            {cityEvents.map((ev) => (
              <li key={ev.id} className="rounded-xl border border-border/70 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-tangerine">{formatDateRange(ev.start, ev.end)}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${EVENT_TYPE_META[ev.type].badgeClass}`}>
                    {EVENT_TYPE_META[ev.type].label}
                  </span>
                </div>
                <a
                  href={ev.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-start gap-1 text-sm font-medium text-foreground underline decoration-primary/40 underline-offset-2 hover:text-primary"
                >
                  <span>{ev.name}</span>
                  <ExternalLink className="mt-0.5 h-3 w-3 shrink-0" />
                </a>
                <div className="mt-1 text-xs text-muted-foreground">
                  {ev.city}, {ev.country}
                </div>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </main>
  );
}