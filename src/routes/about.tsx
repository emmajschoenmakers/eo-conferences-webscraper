import { createFileRoute } from "@tanstack/react-router";
import { Check, Copy, ExternalLink, GitPullRequest, CalendarClock, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { DISCOVERY_PROMPT, LIVE_SITE_URL, MONITORED_ORGS, REPO_URL, TOPIC_META } from "@/data/events";
import { DATA_URL } from "@/data/liveEvents";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About & Methodology — EO, Methane & Emissions Events" },
      { name: "description", content: "How upcoming Earth Observation, methane, and emissions events are discovered, tagged, and reviewed, including the exact LLM prompt." },
      { property: "og:title", content: "About & Methodology — EO, Methane & Emissions Events" },
      { property: "og:description", content: "Exact discovery prompt, topic tag definitions, and monitored scientific organisations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const [copied, setCopied] = useState(false);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(DISCOVERY_PROMPT);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fuchsia">
          Methodology &amp; Transparency
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          How this list is curated
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          A lightweight directory of upcoming conferences, hackathons, and training courses in Earth Observation,
          methane, greenhouse gases, emissions, and ML/AI for the Earth system. Maintained openly on GitHub with
          human review before anything is published.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            View repository on GitHub <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href={LIVE_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
          >
            GitHub Pages site <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </header>

      <section className="mt-12 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-5">
          <CalendarClock className="h-5 w-5 text-primary" />
          <h2 className="mt-3 text-lg font-semibold text-foreground">Monthly discovery</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            On the 1st of each month, <code className="font-mono text-xs text-primary">discover.py</code> queries
            Claude with web search across the next 18 months and appends candidate events to{" "}
            <code className="font-mono text-xs text-primary">data/conferences.yml</code>.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <GitPullRequest className="h-5 w-5 text-fuchsia" />
          <h2 className="mt-3 text-lg font-semibold text-foreground">Human PR review</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Candidate additions open as a GitHub pull request rather than deploying directly. Dates, URLs, and
            deadlines are checked manually before merging.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <ShieldCheck className="h-5 w-5 text-cobalt" />
          <h2 className="mt-3 text-lg font-semibold text-foreground">Automatic cleanup</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            On the 2nd of each month (and on every push), past events whose end date has passed are dropped
            automatically so the list stays current.
          </p>
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-semibold text-foreground">How the list reaches this site</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Every page reads{" "}
          <a
            href={DATA_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-xs text-primary underline underline-offset-4 hover:text-fuchsia"
          >
            data/conferences.yml
          </a>{" "}
          straight from the repository when it opens, so a merged pull request shows up on the next visit — no
          rebuild and no redeploy.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="text-base font-semibold text-foreground">Read on every visit</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              The file is fetched from GitHub as the page loads. A line under the event list states where the
              entries currently on screen came from and how many there are.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="text-base font-semibold text-foreground">Map coordinates</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              The data file stores a city and a country, not a position, so a lookup table maps each city to a
              latitude and longitude. A city that is not in the table yet still appears in the list and calendar,
              and is left off the map until{" "}
              <code className="font-mono text-xs text-primary">scripts/refresh-coordinates.py</code> is run.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="text-base font-semibold text-foreground">Fallback copy</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              If GitHub cannot be reached, the site shows the copy of the list bundled with it and says so plainly
              instead of failing.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-semibold text-foreground">Topic tags</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Every event in <code className="font-mono text-xs text-primary">conferences.yml</code> is tagged with one
          or more keys. Five core tags are assigned by the discovery prompt; additional tags can be added manually.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {TOPIC_META.map((topic) => (
            <div key={topic.key} className="flex flex-col justify-between rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-foreground">{topic.label}</span>
                <div className="flex items-center gap-2">
                  <code className="rounded-md bg-secondary px-2 py-0.5 font-mono text-xs text-secondary-foreground">
                    {topic.key}
                  </code>
                  {topic.inScraperPrompt ? (
                    <span className="badge-open-deadline rounded-full px-2 py-0.5 text-[11px] font-semibold">
                      Prompt tag
                    </span>
                  ) : (
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      Manual tag
                    </span>
                  )}
                </div>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{topic.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-semibold text-foreground">Organisations checked specifically</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          In addition to general EO and climate hackathon searches, the prompt checks these six event portals one at
          a time:
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MONITORED_ORGS.map((org) => (
            <div key={org.name} className="rounded-xl border border-border bg-card p-4">
              <div className="text-sm font-semibold text-primary">{org.name}</div>
              <div className="mt-1 text-sm text-muted-foreground">{org.full}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-foreground">Exact discovery prompt</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Verbatim from{" "}
              <a
                href={`${REPO_URL}/blob/main/scripts/discover.py`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs text-primary underline underline-offset-4 hover:text-fuchsia"
              >
                scripts/discover.py
              </a>
              . Placeholders <code className="font-mono text-xs">{"{today}"}</code>,{" "}
              <code className="font-mono text-xs">{"{horizon}"}</code> (+548 days), and{" "}
              <code className="font-mono text-xs">{"{known}"}</code> are filled at runtime.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyPrompt}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied prompt" : "Copy prompt"}
          </button>
        </div>
        <pre className="mt-4 whitespace-pre-wrap break-words rounded-2xl border border-border bg-card p-5 font-mono text-xs leading-relaxed text-foreground shadow-sm">
          {DISCOVERY_PROMPT}
        </pre>
      </section>
    </main>
  );
}