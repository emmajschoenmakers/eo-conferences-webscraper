import { createFileRoute, Link } from "@tanstack/react-router";
import { Calendar, Compass, ExternalLink, Info, MapPin, Search } from "lucide-react";
import { useMemo, useState } from "react";
import {
  EVENT_TYPE_META,
  TOPIC_LABELS,
  TOPIC_META,
  currentIso,
  filterEvents,
  formatDateRange,
  formatShortDate,
  getDeadlineInfo,
  type EventRegion,
  type EventType,
} from "@/data/events";
import { DataStatus } from "@/components/DataStatus";
import { useEvents } from "@/hooks/useEvents";

// The header image is optional: save one as src/assets/eo-hero.jpg (or .jpeg, .png,
// .webp, .avif) and it is picked up at build time. Without it the header keeps its
// colour gradient, so the site still builds.
const heroImages = import.meta.glob<string>("../assets/eo-hero.{jpg,jpeg,png,webp,avif}", {
  eager: true,
  query: "?url",
  import: "default",
});
const eoHero: string | undefined = Object.values(heroImages)[0];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Earth Observation, Methane & Emissions Events" },
      { name: "description", content: "Upcoming conferences, hackathons, and training courses on Earth Observation, greenhouse gases, methane, emissions, and ML/AI." },
      { property: "og:title", content: "Earth Observation, Methane & Emissions Events" },
      { property: "og:description", content: "Upcoming conferences, hackathons, and training courses on Earth Observation, greenhouse gases, methane, emissions, and ML/AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { events, source, loading } = useEvents();
  const [typeFilter, setTypeFilter] = useState<"all" | EventType>("all");
  const [regionFilter, setRegionFilter] = useState<"all" | EventRegion>("all");
  const [topicFilter, setTopicFilter] = useState("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(
    () => ({
      all: events.length,
      conference: events.filter((e) => e.type === "conference").length,
      hackathon: events.filter((e) => e.type === "hackathon").length,
      training: events.filter((e) => e.type === "training").length,
    }),
    [events],
  );

  const openDeadlines = useMemo(
    () =>
      events
        .filter((ev) => ev.deadline && ev.deadline >= currentIso())
        .sort((a, b) => (a.deadline ?? "").localeCompare(b.deadline ?? ""))
        .slice(0, 4),
    [events],
  );

  const filtered = useMemo(
    () => filterEvents(events, { type: typeFilter, region: regionFilter, topic: topicFilter, query }),
    [events, typeFilter, regionFilter, topicFilter, query],
  );

  return (
    <main>
      <section className="relative isolate overflow-hidden border-b border-border">
        {eoHero ? (
          <img
            src={eoHero}
            alt="False-color Earth Observation satellite view over Europe"
            className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
          />
        ) : (
          <div className="absolute inset-0 -z-20 bg-primary" aria-hidden="true" />
        )}
        <div className="hero-scrim absolute inset-0 -z-10" aria-hidden="true" />

        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <p className="inline-block rounded-full bg-chartreuse px-3 py-1 text-xs font-semibold tracking-wide text-chartreuse-foreground">
            Europe focus · Major events worldwide
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight text-hero-ink sm:text-6xl">
            Earth Observation, Methane &amp; Emissions Events
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-hero-muted sm:text-lg">
            Upcoming conferences, hackathons, and training courses on Earth Observation, greenhouse gases,
            methane, emissions, and ML / AI for the Earth system.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/calendar"
              className="inline-flex items-center gap-2 rounded-full bg-chartreuse px-5 py-2.5 text-sm font-semibold text-chartreuse-foreground transition-opacity hover:opacity-90"
            >
              <Calendar className="h-4 w-4" /> Open calendar
            </Link>
            <Link
              to="/map"
              className="inline-flex items-center gap-2 rounded-full bg-hero-surface px-5 py-2.5 text-sm font-medium text-hero-ink backdrop-blur-sm transition-colors hover:bg-primary"
            >
              <Compass className="h-4 w-4" /> Explore map
            </Link>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 rounded-full bg-hero-surface px-5 py-2.5 text-sm font-medium text-hero-ink backdrop-blur-sm transition-colors hover:bg-primary"
            >
              <Info className="h-4 w-4" /> Prompt &amp; tags
            </Link>
          </div>

          <dl className="mt-10 flex flex-wrap gap-6 text-hero-ink">
            <div>
              <dt className="text-xs uppercase tracking-wider text-hero-muted">Conferences</dt>
              <dd className="font-display text-2xl font-semibold">{counts.conference}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-hero-muted">Hackathons</dt>
              <dd className="font-display text-2xl font-semibold">{counts.hackathon}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-hero-muted">Training courses</dt>
              <dd className="font-display text-2xl font-semibold">{counts.training}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="border-b border-border bg-secondary/45">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-semibold text-foreground">Next open submission deadlines</h2>
            <Link to="/calendar" className="text-xs font-semibold text-primary underline underline-offset-4 hover:text-fuchsia">
              See all on calendar
            </Link>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {openDeadlines.map((ev) => (
              <a
                key={ev.id}
                href={ev.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="badge-open-deadline rounded-full px-2.5 py-0.5 text-xs font-semibold">
                    Due {formatShortDate(ev.deadline!)}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-muted-foreground transition-colors group-hover:text-primary" />
                </div>
                <div className="mt-2.5 line-clamp-2 text-sm font-semibold text-foreground group-hover:text-primary">
                  {ev.name}
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                  {formatDateRange(ev.start, ev.end)} · {ev.city}
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <DataStatus source={source} count={events.length} loading={loading} />
        <div className="mt-4 flex flex-wrap items-center gap-2 border-b border-border pb-4" role="tablist" aria-label="Event type">
          {(["all", "conference", "hackathon", "training"] as const).map((tab) => {
            const label = tab === "all" ? "All events" : EVENT_TYPE_META[tab].plural;
            const active = typeFilter === tab;
            return (
              <button
                key={tab}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setTypeFilter(tab)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                {label} <span className="opacity-75">({counts[tab]})</span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <div className="relative flex-1 basis-60">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search event, city, country, or topic"
              aria-label="Search events"
              className="w-full rounded-xl border border-input bg-card py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <select
            aria-label="Filter by region"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value as "all" | EventRegion)}
            className="rounded-xl border border-input bg-card px-3 py-2 text-sm text-foreground"
          >
            <option value="all">All regions</option>
            <option value="europe">Europe</option>
            <option value="world">Rest of world</option>
          </select>
          <select
            aria-label="Filter by topic"
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            className="rounded-xl border border-input bg-card px-3 py-2 text-sm text-foreground"
          >
            <option value="all">All topics</option>
            {TOPIC_META.map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
            No events match those filters.
          </div>
        ) : (
          <ul className="mt-6 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            {filtered.map((ev) => {
              const dl = getDeadlineInfo(ev);
              return (
                <li key={ev.id} className="grid gap-3 p-4 transition-colors hover:bg-secondary/30 sm:grid-cols-[11rem_1fr] sm:gap-5 sm:p-5">
                  <div className="flex flex-row items-center justify-between gap-2 sm:flex-col sm:items-start sm:justify-start">
                    <time dateTime={ev.start} className="text-sm font-semibold text-tangerine">
                      {formatDateRange(ev.start, ev.end)}
                    </time>
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${EVENT_TYPE_META[ev.type].badgeClass}`}>
                      {EVENT_TYPE_META[ev.type].label}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold leading-snug text-foreground">
                      <a
                        href={ev.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-baseline gap-1.5 underline decoration-primary/40 underline-offset-4 transition-colors hover:text-primary"
                      >
                        <span>{ev.name}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 translate-y-0.5 opacity-60" />
                      </a>
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-cobalt" />
                        {ev.city}, {ev.country}
                      </span>
                      <span>
                        {dl.label}:{" "}
                        {dl.status === "open" ? (
                          <span className="badge-open-deadline rounded-full px-2 py-0.5 text-xs font-semibold">
                            {dl.text}
                          </span>
                        ) : (
                          <span>
                            {dl.text}
                            {dl.status === "closed" ? " (closed)" : ""}
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {ev.topics.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTopicFilter(topicFilter === t ? "all" : t)}
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${
                            topicFilter === t
                              ? "bg-primary text-primary-foreground"
                              : "bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground"
                          }`}
                        >
                          {TOPIC_LABELS[t] ?? t}
                        </button>
                      ))}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
