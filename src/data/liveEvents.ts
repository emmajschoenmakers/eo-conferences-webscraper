import { lookupCoords } from "./coordinates";
import { currentIso, EVENTS, type EOEvent, type EventRegion, type EventType } from "./events";

/**
 * The conference list lives in the scraper's GitHub repository. When a monthly
 * pull request is merged there, the site picks it up here on the next page load.
 */
export const DATA_URL =
  "https://raw.githubusercontent.com/emmajschoenmakers/eo-conferences-webscraper/main/data/conferences.yml";

export interface RawConference {
  name?: string;
  start?: string;
  end?: string;
  city?: string;
  country?: string;
  region?: string;
  topics?: string[];
  url?: string;
  deadline?: string | null;
  type?: string;
}

export type DataSource = "live" | "bundled";

export interface LiveEventsResult {
  events: EOEvent[];
  source: DataSource;
  error?: string;
}

const KEY_VALUE = /^([A-Za-z_][\w-]*):\s*(.*)$/;

function unquote(value: string): string {
  const v = value.trim();
  if (
    (v.startsWith('"') && v.endsWith('"') && v.length > 1) ||
    (v.startsWith("'") && v.endsWith("'") && v.length > 1)
  ) {
    return v.slice(1, -1);
  }
  return v;
}

/**
 * Read the subset of YAML that `scripts/discover.py` writes: a list of mappings
 * with scalar values, plus a `topics` list of plain strings. Keys the site does
 * not use are ignored; an entry without a name or both dates is skipped.
 */
export function readConferencesYaml(text: string): RawConference[] {
  const entries: RawConference[] = [];
  let current: Record<string, string | string[]> | null = null;
  let openList: string | null = null;

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/\s+$/, "");
    if (!line.trim() || line.trim().startsWith("#")) continue;

    if (line.startsWith("- ")) {
      current = {};
      entries.push(current as RawConference);
      openList = null;
      const match = KEY_VALUE.exec(line.slice(2));
      if (match?.[1] && match[2] !== undefined) {
        current[match[1]] = unquote(match[2]);
      }
      continue;
    }

    const trimmed = line.trimStart();

    if (trimmed.startsWith("- ") && openList && current) {
      const list = current[openList];
      if (Array.isArray(list)) list.push(unquote(trimmed.slice(2)));
      continue;
    }

    const match = KEY_VALUE.exec(trimmed);
    if (!match?.[1] || !current) continue;

    const key = match[1];
    const value = match[2] ?? "";
    if (value === "") {
      current[key] = [];
      openList = key;
    } else {
      current[key] = unquote(value);
      openList = null;
    }
  }

  return entries;
}

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Turn the repository's entries into the event shape the pages use. */
export function toEvents(entries: RawConference[], today = currentIso()): EOEvent[] {
  const events: EOEvent[] = [];
  for (const item of entries) {
    if (!item || typeof item !== "object") continue;
    if (!item.name || !item.start || !item.end) continue;
    // The repository keeps finished events until the monthly cleanup drops them;
    // the site shows only what is still ahead.
    if (item.end < today) continue;

    const coords = lookupCoords(item.city ?? "", item.country ?? "");
    const type: EventType =
      item.type === "hackathon" || item.type === "training" ? item.type : "conference";
    const region: EventRegion = item.region === "europe" ? "europe" : "world";

    const event: EOEvent = {
      id: slugify(item.name),
      name: item.name,
      type,
      start: item.start,
      end: item.end,
      city: item.city ?? "",
      country: item.country ?? "",
      region,
      topics: Array.isArray(item.topics) ? item.topics : [],
      url: item.url ?? "",
    };
    if (item.deadline) event.deadline = String(item.deadline);
    if (coords) {
      event.lat = coords.lat;
      event.lng = coords.lng;
    }
    events.push(event);
  }
  return events;
}

/** Parse the file and map it in one step. */
export function parseConferencesYaml(text: string): EOEvent[] {
  return toEvents(readConferencesYaml(text));
}

/**
 * Read the live list from GitHub, falling back to the copy bundled with the site
 * so the pages still work offline or if the repository is unreachable.
 */
export async function fetchLiveEvents(timeoutMs = 8000): Promise<LiveEventsResult> {
  try {
    const res = await fetch(DATA_URL, {
      signal: AbortSignal.timeout(timeoutMs),
      headers: { Accept: "text/plain" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    const events = parseConferencesYaml(text);
    if (events.length === 0) throw new Error("no usable entries in the file");
    return { events, source: "live" };
  } catch (error) {
    return {
      events: EVENTS,
      source: "bundled",
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
