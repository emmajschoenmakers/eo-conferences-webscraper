import { createFileRoute } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, ExternalLink, MapPin } from "lucide-react";
import { useMemo, useState } from "react";
import {
  EVENT_TYPE_META,
  TOPIC_LABELS,
  currentIso,
  formatDateRange,
  formatShortDate,
  getDeadlineInfo,
  type EOEvent,
} from "@/data/events";
import { useEvents } from "@/hooks/useEvents";

export const Route = createFileRoute("/calendar")({
  head: () => ({
    meta: [
      { title: "Calendar — EO, Methane & Emissions Events" },
      { name: "description", content: "Monthly calendar of upcoming Earth Observation, methane, and emissions conferences, hackathons, training courses, and submission deadlines." },
      { property: "og:title", content: "Calendar — EO, Methane & Emissions Events" },
      { property: "og:description", content: "Monthly schedule of upcoming Earth Observation conferences, hackathons, training courses, and deadlines." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CalendarPage,
});

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function toIso(year: number, monthIndex: number, day: number) {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

function CalendarPage() {
  const [today] = useState(currentIso);
  const [viewYear, setViewYear] = useState(Number(today.slice(0, 4)));
  const [viewMonth, setViewMonth] = useState(Number(today.slice(5, 7)) - 1);
  const { events } = useEvents();
  const [showDeadlines, setShowDeadlines] = useState(true);
  const [pickedEvent, setPickedEvent] = useState<EOEvent | null>(null);
  // Keep the sidebar pointing at the same event after the live list arrives.
  const selectedEvent = pickedEvent
    ? (events.find((ev) => ev.id === pickedEvent.id) ?? null)
    : (events[3] ?? null);

  const activeMonths = useMemo(() => {
    const seen = new Map<string, { year: number; month: number; count: number }>();
    for (const ev of events) {
      const [y, m] = ev.start.split("-").map(Number);
      if (!y || !m) continue;
      const key = `${y}-${m - 1}`;
      const cur = seen.get(key);
      if (cur) cur.count += 1;
      else seen.set(key, { year: y, month: m - 1, count: 1 });
    }
    return Array.from(seen.values());
  }, [events]);

  const monthCells = useMemo(() => {
    const firstDay = new Date(Date.UTC(viewYear, viewMonth, 1));
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    const leadingBlanks = (firstDay.getUTCDay() + 6) % 7; // Monday = 0
    const cells: Array<{ day: number | null; iso: string | null }> = [];
    for (let i = 0; i < leadingBlanks; i++) cells.push({ day: null, iso: null });
    for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d, iso: toIso(viewYear, viewMonth, d) });
    return cells;
  }, [viewYear, viewMonth]);

  const monthPrefix = `${viewYear}-${pad2(viewMonth + 1)}`;
  const monthEvents = useMemo(
    () => events.filter((ev) => ev.start.slice(0, 7) <= monthPrefix && ev.end.slice(0, 7) >= monthPrefix),
    [events, monthPrefix],
  );
  const monthDeadlines = useMemo(
    () => events.filter((ev) => ev.deadline && ev.deadline.slice(0, 7) === monthPrefix),
    [events, monthPrefix],
  );

  const shiftMonth = (delta: number) => {
    const next = new Date(Date.UTC(viewYear, viewMonth + delta, 1));
    setViewYear(next.getUTCFullYear());
    setViewMonth(next.getUTCMonth());
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fuchsia">Schedule</p>
          <h1 className="mt-1 text-4xl font-semibold tracking-tight text-foreground">Event Calendar</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground">
            <input
              type="checkbox"
              checked={showDeadlines}
              onChange={(e) => setShowDeadlines(e.target.checked)}
              className="accent-primary"
            />
            Show submission deadlines
          </label>
          <div className="inline-flex items-center rounded-full border border-border bg-card p-1">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[9.5rem] text-center text-sm font-semibold text-foreground">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {activeMonths.map((m) => {
          const active = m.year === viewYear && m.month === viewMonth;
          return (
            <button
              key={`${m.year}-${m.month}`}
              type="button"
              onClick={() => {
                setViewYear(m.year);
                setViewMonth(m.month);
              }}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              {MONTH_NAMES[m.month]?.slice(0, 3)} {m.year} ({m.count})
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_320px]">
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="grid grid-cols-7 border-b border-border bg-secondary/50 text-center text-xs font-semibold text-muted-foreground">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-2.5">
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {monthCells.map((cell, idx) => {
              const dayEvents = cell.iso
                ? monthEvents.filter((ev) => ev.start <= cell.iso! && ev.end >= cell.iso!)
                : [];
              const dayDeadlines =
                cell.iso && showDeadlines ? monthDeadlines.filter((ev) => ev.deadline === cell.iso) : [];

              return (
                <div
                  key={cell.iso ?? `blank-${idx}`}
                  className={`min-h-[84px] border-b border-r border-border p-1.5 sm:min-h-[104px] sm:p-2 ${
                    cell.day ? "bg-card" : "bg-muted/40"
                  }`}
                >
                  {cell.day && (
                    <div className="text-xs font-semibold text-muted-foreground">{cell.day}</div>
                  )}
                  <div className="mt-1 space-y-1">
                    {dayEvents.slice(0, 3).map((ev) => (
                      <button
                        key={`${cell.iso}-${ev.id}`}
                        type="button"
                        onClick={() => setPickedEvent(ev)}
                        className={`block w-full truncate rounded-md px-1.5 py-0.5 text-left text-[11px] font-medium transition-opacity hover:opacity-85 ${EVENT_TYPE_META[ev.type].badgeClass}`}
                        title={ev.name}
                      >
                        {ev.name}
                      </button>
                    ))}
                    {dayEvents.length > 3 && (
                      <div className="px-1 text-[10px] font-medium text-muted-foreground">
                        +{dayEvents.length - 3} more
                      </div>
                    )}
                    {dayDeadlines.map((ev) => (
                      <button
                        key={`dl-${cell.iso}-${ev.id}`}
                        type="button"
                        onClick={() => setPickedEvent(ev)}
                        className="badge-open-deadline block w-full truncate rounded-md px-1.5 py-0.5 text-left text-[10px] font-semibold"
                        title={`Deadline: ${ev.name}`}
                      >
                        DL: {ev.name}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <aside className="space-y-4">
          {selectedEvent && (
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${EVENT_TYPE_META[selectedEvent.type].badgeClass}`}>
                {EVENT_TYPE_META[selectedEvent.type].label}
              </span>
              <h2 className="mt-3 text-xl font-semibold leading-snug text-foreground">{selectedEvent.name}</h2>
              <p className="mt-2 text-sm font-semibold text-tangerine">
                {formatDateRange(selectedEvent.start, selectedEvent.end)}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                {selectedEvent.city}, {selectedEvent.country}
              </p>
              {(() => {
                const dl = getDeadlineInfo(selectedEvent);
                return (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {dl.label}:{" "}
                    <span className={dl.status === "open" ? "font-semibold text-foreground" : ""}>
                      {dl.text}
                      {dl.status === "closed" ? " (closed)" : ""}
                    </span>
                  </p>
                );
              })()}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {selectedEvent.topics.map((t) => (
                  <span key={t} className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                    {TOPIC_LABELS[t] ?? t}
                  </span>
                ))}
              </div>
              <a
                href={selectedEvent.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                Official event page <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}

          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="text-base font-semibold text-foreground">
              In {MONTH_NAMES[viewMonth]} ({monthEvents.length})
            </h3>
            {monthEvents.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">No events scheduled this month.</p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {monthEvents.map((ev) => (
                  <li key={ev.id}>
                    <button
                      type="button"
                      onClick={() => setPickedEvent(ev)}
                      className="w-full rounded-xl border border-border/70 p-2.5 text-left transition-colors hover:bg-secondary/60"
                    >
                      <div className="text-xs font-semibold text-tangerine">{formatDateRange(ev.start, ev.end)}</div>
                      <div className="mt-0.5 text-sm font-medium text-foreground">{ev.name}</div>
                      <div className="text-xs text-muted-foreground">{ev.city}, {ev.country}</div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {showDeadlines && monthDeadlines.length > 0 && (
              <div className="mt-4 border-t border-border pt-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Deadlines this month
                </h4>
                <ul className="mt-2 space-y-1.5">
                  {monthDeadlines.map((ev) => (
                    <li key={`m-dl-${ev.id}`} className="text-xs text-foreground">
                      <span className="font-semibold text-primary">{formatShortDate(ev.deadline!)}</span> — {ev.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}