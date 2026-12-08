import { describe, expect, it } from "vitest";
import {
  DISCOVERY_PROMPT,
  EVENTS,
  filterEvents,
  formatDateRange,
  getDeadlineInfo,
} from "@/data/events";

describe("EO events dataset and filters", () => {
  it("includes all 28 upcoming events with valid coordinates", () => {
    expect(EVENTS.length).toBe(28);
    for (const ev of EVENTS) {
      expect(ev.lat).toBeGreaterThanOrEqual(-90);
      expect(ev.lat).toBeLessThanOrEqual(90);
      expect(ev.lng).toBeGreaterThanOrEqual(-180);
      expect(ev.lng).toBeLessThanOrEqual(180);
    }
  });

  it("filters by event type, region, topic, and search query", () => {
    const europeMethane = filterEvents(EVENTS, {
      type: "conference",
      region: "europe",
      topic: "methane",
      query: "Geneva",
    });
    expect(europeMethane.length).toBe(2);
    expect(europeMethane.every((e) => e.city === "Geneva")).toBe(true);
  });

  it("classifies open, closed, and unannounced deadlines accurately", () => {
    const egu = EVENTS.find((e) => e.id === "egu-2027")!;
    const agu = EVENTS.find((e) => e.id === "agu-2026")!;
    const ams = EVENTS.find((e) => e.id === "ams-2027")!;
    expect(getDeadlineInfo(egu, "2026-12-04").status).toBe("open");
    expect(getDeadlineInfo(agu, "2026-12-04").status).toBe("closed");
    expect(getDeadlineInfo(ams, "2026-12-04").status).toBe("tba");
  });

  it("formats single-day, same-month, and cross-month ranges", () => {
    expect(formatDateRange("2026-12-12", "2026-12-12")).toBe("12 Dec 2026");
    expect(formatDateRange("2027-04-04", "2027-04-09")).toBe("4–9 Apr 2027");
    expect(formatDateRange("2026-11-30", "2026-12-04")).toBe("30 Nov – 4 Dec 2026");
  });

  it("preserves the verbatim discovery prompt from scripts/discover.py", () => {
    expect(DISCOVERY_PROMPT).toContain("WMO (World Meteorological Organization)");
    expect(DISCOVERY_PROMPT).toContain("ESA PhiLab / Phi-Lab");
  });
});