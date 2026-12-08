import { describe, expect, it } from "vitest";
import { parseConferencesYaml, readConferencesYaml, slugify, toEvents } from "@/data/liveEvents";

const SAMPLE = `- name: Test Conference 2027
  start: 2027-03-01
  end: 2027-03-04
  city: Geneva
  country: Switzerland
  region: europe
  topics:
  - eo
  - methane
  url: https://example.org/test
  deadline: '2027-01-15'
  type: conference
- name: Hackathon Without Deadline
  start: 2027-05-01
  end: 2027-05-02
  city: Dublin
  country: Ireland
  region: world
  topics:
  - ai
  url: https://example.org/hack
  type: hackathon
- name: Entry Missing Dates
  city: Nowhere
  country: Elsewhere
`;

describe("parseConferencesYaml", () => {
  const events = parseConferencesYaml(SAMPLE);

  it("keeps only entries with a name and both dates", () => {
    expect(events).toHaveLength(2);
    expect(events.map((e) => e.name)).toEqual([
      "Test Conference 2027",
      "Hackathon Without Deadline",
    ]);
  });

  it("carries over fields and looks up map coordinates", () => {
    expect(events[0]).toMatchObject({
      id: "test-conference-2027",
      type: "conference",
      region: "europe",
      topics: ["eo", "methane"],
      deadline: "2027-01-15",
      lat: 46.2018,
      lng: 6.1466,
    });
  });

  it("keeps a hackathon and leaves an absent deadline undefined", () => {
    expect(events[1]?.type).toBe("hackathon");
    expect(events[1]?.deadline).toBeUndefined();
  });

  it("leaves coordinates unset for a city it does not know", () => {
    const only = parseConferencesYaml(
      `- name: Somewhere New\n  start: 2027-01-01\n  end: 2027-01-02\n  city: Atlantis\n  country: Nowhere\n`,
    );
    expect(only[0]?.lat).toBeUndefined();
    expect(only[0]?.lng).toBeUndefined();
  });

  it("reads a quoted name that contains a colon and a topics list", () => {
    const events = parseConferencesYaml(
      `- name: 'ECMWF Training Course: Data Assimilation & Machine Learning'
  start: 2027-01-11
  end: 2027-01-15
  city: Reading
  country: United Kingdom
  region: europe
  topics:
  - ai
  - eo
  url: https://events.ecmwf.int/event/578/
  type: training
`,
    );
    expect(events[0]?.name).toBe("ECMWF Training Course: Data Assimilation & Machine Learning");
    expect(events[0]?.topics).toEqual(["ai", "eo"]);
    expect(events[0]?.type).toBe("training");
    expect(events[0]?.lat).toBeTypeOf("number");
  });

  it("drops events that have already finished", () => {
    const upcoming = toEvents(readConferencesYaml(SAMPLE), "2027-04-01");
    expect(upcoming.map((e) => e.name)).toEqual(["Hackathon Without Deadline"]);
  });

  it("returns nothing for a file that is not a list", () => {
    expect(parseConferencesYaml("just a string")).toEqual([]);
  });
});

describe("slugify", () => {
  it("makes a stable id out of an event name", () => {
    expect(slugify("EGU General Assembly 2027")).toBe("egu-general-assembly-2027");
  });
});
