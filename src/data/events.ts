export type EventType = "conference" | "hackathon" | "training";
export type EventRegion = "europe" | "world";

export interface EOEvent {
  id: string;
  name: string;
  type: EventType;
  start: string;
  end: string;
  city: string;
  country: string;
  region: EventRegion;
  topics: string[];
  url: string;
  deadline?: string;
  lat?: number;
  lng?: number;
}

export interface TopicMeta {
  key: string;
  label: string;
  description: string;
  inScraperPrompt: boolean;
}

export const REPO_URL = "https://github.com/emmajschoenmakers/eo-conferences-webscraper";
export const LIVE_SITE_URL = "https://emmajschoenmakers.github.io/eo-conferences-webscraper/";
export const REFERENCE_TODAY = "2026-12-04";

export const TOPIC_META: TopicMeta[] = [
  { key: "eo", label: "Earth Observation", description: "Satellite remote sensing, missions, retrieval algorithms, and EO open science.", inScraperPrompt: true },
  { key: "methane", label: "Methane", description: "CH4 detection, plumes, facility-scale quantification, and mitigation.", inScraperPrompt: true },
  { key: "ghg", label: "Greenhouse gases", description: "CO2, CH4, N2O fluxes, carbon cycle monitoring, and atmospheric inversions.", inScraperPrompt: true },
  { key: "emissions", label: "Emissions", description: "Anthropogenic and natural emissions monitoring, inventories, and aerosols.", inScraperPrompt: true },
  { key: "ai", label: "ML / AI", description: "Machine learning, deep learning, representation learning, and data assimilation for Earth systems.", inScraperPrompt: true },
  { key: "FM", label: "Foundation Models", description: "Geospatial and weather foundation models and agentic AI workflows.", inScraperPrompt: false },
  { key: "environmental science", label: "Environmental Science", description: "Broader land-atmosphere and environmental earth system science.", inScraperPrompt: false },
];

export const TOPIC_LABELS: Record<string, string> = Object.fromEntries(
  TOPIC_META.map((t) => [t.key, t.label]),
);

export const EVENT_TYPE_META: Record<EventType, { label: string; plural: string; badgeClass: string; markerColor: string }> = {
  conference: { label: "Conference", plural: "Conferences", badgeClass: "badge-conference", markerColor: "#6d28d9" },
  hackathon: { label: "Hackathon", plural: "Hackathons", badgeClass: "badge-hackathon", markerColor: "#db2777" },
  training: { label: "Training course", plural: "Training courses", badgeClass: "badge-training", markerColor: "#2563eb" },
};

export const MONITORED_ORGS = [
  { name: "WMO", full: "World Meteorological Organization (including IG3IS)" },
  { name: "ICOS", full: "Integrated Carbon Observation System" },
  { name: "ESA", full: "Living Planet Symposium, Phi-Week, EO Open Science & ESA Academy" },
  { name: "ECMWF", full: "European Centre for Medium-Range Weather Forecasts" },
  { name: "EUMETSAT", full: "European Organisation for the Exploitation of Meteorological Satellites" },
  { name: "ESA Phi-Lab", full: "ESA PhiLab / Phi-Lab workshops and EO + AI challenges" },
];

export const DISCOVERY_PROMPT = `Today is {today}. Use web search to find conferences, symposia, workshops, summer schools
and hackathons starting between {today} and {horizon} on: Earth observation and remote sensing,
methane, greenhouse gases, emissions (including aerosol and greenhouse gases) monitoring, and machine learning / deep learning / AI applied to
these. Prioritise Europe, but include (only) major events worldwide.

Search these organisations' event pages specifically, one at a time:
WMO (World Meteorological Organization), ICOS (Integrated Carbon Observation System),
ESA (for example the Living Planet Symposium, Phi-Week, EO Open Science, ESA training courses),
ECMWF, EUMETSAT, and ESA PhiLab / Phi-Lab. Also search generally for EO and climate hackathons.

Set "type" to "hackathon" for hackathons, challenges and datathons, otherwise "conference".
For every event look for the abstract submission deadline (registration or application deadline for
hackathons) and include it if published, otherwise null.

Already listed (do not repeat): {known}

Only include events whose official page you actually found, with confirmed dates. Do not guess.
Reply with ONLY a JSON array (no prose, no code fences). Each item:
{"name": str, "type": "conference" or "hackathon", "start": "YYYY-MM-DD", "end": "YYYY-MM-DD",
"city": str, "country": str, "region": "europe" or "world",
"topics": subset of ["eo","methane","ghg","emissions","ai"],
"url": official page, "deadline": "YYYY-MM-DD" or null}`;

export const EVENTS: EOEvent[] = [
  { id: "esa-earthcode-2026", name: "ESA EarthCODE Hackathon 2026", type: "hackathon", start: "2026-11-30", end: "2026-12-04", city: "Frascati", country: "Italy", region: "europe", topics: ["eo", "ai"], url: "https://eo4society.esa.int/event/earthcode-hackathon-2026/", deadline: "2026-10-16", lat: 41.8075, lng: 12.6812 },
  { id: "amerigeo-2026", name: "AmeriGEO Week 2026", type: "conference", start: "2026-11-30", end: "2026-12-04", city: "Guatemala City", country: "Guatemala", region: "world", topics: ["eo"], url: "https://www.geoaquawatch.org/amerigeo-week-2026-registration-is-now-open-nov-30-december-4-2026-guatemala-city/", lat: 14.6349, lng: -90.5069 },
  { id: "ingarss-2026", name: "InGARSS 2026 (IEEE India Geoscience and Remote Sensing Symposium)", type: "conference", start: "2026-12-01", end: "2026-12-04", city: "Hyderabad", country: "India", region: "world", topics: ["eo", "ai"], url: "https://ingarss2026.co.in/", deadline: "2026-06-30", lat: 17.385, lng: 78.4867 },
  { id: "agu-2026", name: "AGU Fall Meeting 2026", type: "conference", start: "2026-12-07", end: "2026-12-11", city: "San Francisco", country: "USA", region: "world", topics: ["eo", "ghg", "emissions", "ai"], url: "https://www.agu.org/annual-meeting", deadline: "2026-08-05", lat: 37.7749, lng: -122.4194 },
  { id: "neurips-ccai-2026", name: "NeurIPS 2026 Workshop: Tackling Climate Change with Machine Learning", type: "conference", start: "2026-12-11", end: "2026-12-12", city: "Sydney", country: "Australia", region: "world", topics: ["ai", "ghg"], url: "https://www.climatechange.ai/events/neurips2026", deadline: "2026-08-29", lat: -33.8688, lng: 151.2093 },
  { id: "reo-2-2026", name: "REO-2: 2nd Workshop on Advances in Representation Learning for Earth Observation (NeurIPS 2026)", type: "conference", start: "2026-12-12", end: "2026-12-12", city: "Paris", country: "France", region: "europe", topics: ["eo", "ai"], url: "https://reo-workshop.org/2026/", deadline: "2026-09-02", lat: 48.8566, lng: 2.3522 },
  { id: "ams-2027", name: "AMS 107th Annual Meeting", type: "conference", start: "2027-01-10", end: "2027-01-14", city: "Denver", country: "United States", region: "world", topics: ["ai", "eo", "ghg"], url: "https://annual.ametsoc.org/2027/", lat: 39.7392, lng: -104.9903 },
  { id: "esa-earsc-energy-2027", name: "Save the Date – ESA, EARSC & IOGP Workshop on Earth Observation for the Energy Sector", type: "conference", start: "2027-01-11", end: "2027-01-12", city: "Frascati", country: "Italy", region: "europe", topics: ["eo", "emissions"], url: "https://eo4society.esa.int/events/", lat: 41.8075, lng: 12.6812 },
  { id: "ecmwf-da-ml-2027", name: "ECMWF Training Course: Data Assimilation & Machine Learning", type: "training", start: "2027-01-11", end: "2027-01-15", city: "Reading", country: "United Kingdom", region: "europe", topics: ["ai"], url: "https://events.ecmwf.int/event/578/", deadline: "2026-09-27", lat: 51.4543, lng: -0.9781 },
  { id: "icos-winter-2027", name: "9th ICOS Winter School", type: "training", start: "2027-01-18", end: "2027-01-28", city: "Hyytiälä", country: "Finland", region: "europe", topics: ["ghg"], url: "https://www.icos-cp.eu/about/opportunities/summer-school", deadline: "2026-07-31", lat: 61.8474, lng: 24.2948 },
  { id: "eumetsat-nwp-saf-2027", name: "Training Course: EUMETSAT/ECMWF NWP-SAF Satellite Data Assimilation", type: "training", start: "2027-01-18", end: "2027-01-22", city: "Reading", country: "United Kingdom", region: "europe", topics: ["eo", "ai"], url: "https://events.ecmwf.int/event/577/", deadline: "2026-10-11", lat: 51.4543, lng: -0.9781 },
  { id: "ecmwf-products-2027", name: "ECMWF Training Course: Use and Interpretation of ECMWF Products", type: "training", start: "2027-01-25", end: "2027-01-28", city: "Reading", country: "United Kingdom", region: "europe", topics: ["ai"], url: "https://events.ecmwf.int/event/576/", deadline: "2026-09-27", lat: 51.4543, lng: -0.9781 },
  { id: "weathergenerator-2027", name: "WeatherGenerator Community Hackathon", type: "hackathon", start: "2027-01-26", end: "2027-01-28", city: "Jena", country: "Germany", region: "europe", topics: ["ai", "eo", "ghg"], url: "https://weathergenerator.eu/WeatherGenerator-Community-Hackathon/", deadline: "2026-11-01", lat: 50.9271, lng: 11.5892 },
  { id: "eo-africa-dakar-2027", name: "Formation EO AFRICA R&D Facility à Dakar", type: "training", start: "2027-02-01", end: "2027-02-05", city: "Dakar", country: "Senegal", region: "world", topics: ["eo"], url: "https://www.eoafrica-rd.org/space-academy/face-to-face-courses-rdf2/formation-en-presentiel-sur-le-suivi-a-haute-resolution-de-loccupation-du-sol-et-des-cultures-par-satellite/", deadline: "2026-12-14", lat: 14.7167, lng: -17.4677 },
  { id: "thermal-eo-2027", name: "International Workshop on High-Resolution Thermal EO", type: "conference", start: "2027-02-09", end: "2027-02-12", city: "Frascati", country: "Italy", region: "europe", topics: ["eo"], url: "https://thermal2027.esa.int/", deadline: "2026-11-10", lat: 41.8075, lng: 12.6812 },
  { id: "ileaps-2027", name: "7th iLEAPS Open Science Conference 2027", type: "conference", start: "2027-03-01", end: "2027-03-05", city: "Hiroshima", country: "Japan", region: "world", topics: ["methane", "emissions", "environmental science", "ghg", "eo"], url: "https://biz.knt.co.jp/ileaps2027/", deadline: "2026-12-23", lat: 34.3853, lng: 132.4553 },
  { id: "esa-xr-hackathon-2027", name: "ESA XR Hackathon 2027", type: "hackathon", start: "2027-03-01", end: "2027-04-30", city: "Noordwijk", country: "Netherlands", region: "europe", topics: ["eo", "ai"], url: "https://xr.esa.int/hackathon/", deadline: "2027-02-25", lat: 52.2397, lng: 4.4426 },
  { id: "methane-europe-2027", name: "Methane Mitigation Europe Summit 2027", type: "conference", start: "2027-03-16", end: "2027-03-18", city: "Amsterdam", country: "Netherlands", region: "europe", topics: ["methane", "emissions"], url: "https://www.industrialdecarbonizationnetwork.com/events-methane-mitigation-europe", lat: 52.3676, lng: 4.9041 },
  { id: "nwo-nac-2027", name: "NWO NAC", type: "conference", start: "2027-03-18", end: "2027-03-19", city: "Leiden", country: "the Netherlands", region: "europe", topics: ["environmental science", "emissions"], url: "https://nwonac.nl/", deadline: "2026-12-04", lat: 52.1601, lng: 4.497 },
  { id: "egu-2027", name: "EGU General Assembly 2027", type: "conference", start: "2027-04-04", end: "2027-04-09", city: "Vienna", country: "Austria", region: "europe", topics: ["eo", "methane", "ghg", "emissions", "ai"], url: "https://www.egu27.eu/", deadline: "2027-01-12", lat: 48.2082, lng: 16.3738 },
  { id: "biomass-2027", name: "BIOMASS Science and Validation Workshop 2027", type: "conference", start: "2027-04-12", end: "2027-04-16", city: "Edinburgh", country: "United Kingdom", region: "europe", topics: ["eo", "ghg"], url: "https://biomass-science-validation2027.esa.int/", deadline: "2026-12-31", lat: 55.9533, lng: -3.1883 },
  { id: "wmo-methane-2027", name: "WMO Global Methane Forum 2027", type: "conference", start: "2027-04-27", end: "2027-04-29", city: "Geneva", country: "Switzerland", region: "europe", topics: ["emissions", "methane", "ghg"], url: "https://ig3is.wmo.int/events/wmo-ig3is-expert-and-user-consultation-facility-scale-methane-and-global-methane-forum-joint-event", lat: 46.2044, lng: 6.1432 },
  { id: "wmo-ig3is-2027", name: "WMO-IG3IS Expert and User Consultation on Facility-Scale Methane and the Global Methane Forum 2027", type: "conference", start: "2027-04-29", end: "2027-04-30", city: "Geneva", country: "Switzerland", region: "europe", topics: ["emissions", "methane", "ghg"], url: "https://ig3is.wmo.int/events/wmo-ig3is-expert-and-user-consultation-facility-scale-methane-and-global-methane-forum-joint-event", deadline: "2027-01-15", lat: 46.2044, lng: 6.1432 },
  { id: "methane-world-2027", name: "Methane Mitigation: Technology & Innovation World Summit 2027", type: "conference", start: "2027-06-08", end: "2027-06-10", city: "Texas", country: "United States", region: "world", topics: ["methane", "emissions"], url: "https://www.industrialdecarbonizationnetwork.com/events-methane-tech-and-innovation", lat: 29.7604, lng: -95.3698 },
  { id: "igarss-2027", name: "IGARSS 2027 (IEEE Geoscience and Remote Sensing Symposium)", type: "conference", start: "2027-07-11", end: "2027-07-16", city: "Reykjavík", country: "Iceland", region: "europe", topics: ["eo", "ai"], url: "https://2027.ieeeigarss.org/", deadline: "2027-01-11", lat: 64.1466, lng: -21.9426 },
  { id: "eumetsat-2027", name: "EUMETSAT Meteorological Satellite Conference 2027", type: "conference", start: "2027-09-20", end: "2027-09-24", city: "Lisbon", country: "Portugal", region: "europe", topics: ["eo"], url: "https://www.eumetsat.int/eumetsat-meteorological-satellite-conference-2027", deadline: "2027-01-31", lat: 38.7223, lng: -9.1393 },
  { id: "cem-2027", name: "CEM 2027 – International Conference and Exhibition on Emissions Monitoring and Air Quality", type: "conference", start: "2027-09-21", end: "2027-09-23", city: "Dublin", country: "Ireland", region: "europe", topics: ["emissions", "methane"], url: "https://www.ilmexhibitions.com/cem/", lat: 53.3498, lng: -6.2603 },
  { id: "immc-2027", name: "IMMC 2027 – 6th Industrial Methane Measurement Conference", type: "conference", start: "2027-09-21", end: "2027-09-23", city: "Dublin", country: "Ireland", region: "europe", topics: ["methane", "emissions", "ai"], url: "https://www.ilmexhibitions.com/methane/", lat: 53.3498, lng: -6.2603 },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parseParts(iso: string): [number, number, number] {
  const parts = iso.split("-").map(Number);
  return [parts[0] ?? 2026, parts[1] ?? 1, parts[2] ?? 1];
}

export function formatShortDate(iso: string): string {
  const [y, m, d] = parseParts(iso);
  return `${d} ${MONTHS[m - 1] ?? ""} ${y}`;
}

export function formatDateRange(start: string, end: string): string {
  const [sy, sm, sd] = parseParts(start);
  const [ey, em, ed] = parseParts(end);
  if (start === end) return `${sd} ${MONTHS[sm - 1] ?? ""} ${sy}`;
  if (sy === ey && sm === em) return `${sd}–${ed} ${MONTHS[sm - 1] ?? ""} ${sy}`;
  if (sy === ey) return `${sd} ${MONTHS[sm - 1] ?? ""} – ${ed} ${MONTHS[em - 1] ?? ""} ${sy}`;
  return `${sd} ${MONTHS[sm - 1] ?? ""} ${sy} – ${ed} ${MONTHS[em - 1] ?? ""} ${ey}`;
}

/** The real date today, as YYYY-MM-DD in UTC. */
export function currentIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getDeadlineInfo(event: EOEvent, today = currentIso()) {
  const label = event.type === "conference" ? "Abstract deadline" : "Registration deadline";
  if (!event.deadline) {
    return { label, status: "tba" as const, text: "Not announced yet" };
  }
  const closed = event.deadline < today;
  return {
    label,
    status: closed ? ("closed" as const) : ("open" as const),
    text: formatShortDate(event.deadline),
  };
}

export interface EventFilters {
  type: "all" | EventType;
  region: "all" | EventRegion;
  topic: string;
  query: string;
}

export function filterEvents(events: EOEvent[], filters: EventFilters): EOEvent[] {
  const q = filters.query.trim().toLowerCase();
  return events.filter((ev) => {
    if (filters.type !== "all" && ev.type !== filters.type) return false;
    if (filters.region !== "all" && ev.region !== filters.region) return false;
    if (filters.topic !== "all" && !ev.topics.includes(filters.topic)) return false;
    if (q) {
      const hay = `${ev.name} ${ev.city} ${ev.country} ${ev.topics.map((t) => TOPIC_LABELS[t] ?? t).join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}