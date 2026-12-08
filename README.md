# Earth observation, methane & emissions conferences

A GitHub Pages site listing upcoming conferences, hackathons and training courses on Earth observation, methane, greenhouse gases, emissions and ML/AI. Europe first, plus major events worldwide.

The site includes a filterable event list, monthly calendar, interactive OpenStreetMap map, and an About page with the exact discovery prompt and topic definitions.

## How it works

- `data/conferences.yml` is the source of truth. Edit it to add or fix events.
- The website reads that file directly from this repository when someone opens a page. Finished events are hidden automatically.
- `.github/workflows/discover.yml` runs on the 1st of each month, asks Claude with web search for new events and opens a pull request. Review and merge it; nothing goes live unchecked.
- `.github/workflows/pages.yml` builds the four pages and deploys them to GitHub Pages after every push to `main`, including a merged pull request. It also runs on the 2nd of each month and can be started manually.
- `scripts/refresh-coordinates.py` updates the city coordinates used by the map. A new city appears in the list and calendar immediately; run this script to add it to the map.
- The site keeps a bundled fallback copy of the event list in case GitHub cannot be reached.

## Setup

1. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
2. For automatic discovery, open **Settings → Secrets and variables → Actions** and add `ANTHROPIC_API_KEY`.
3. In **Settings → Actions → General**, enable **Allow GitHub Actions to create and approve pull requests**.
4. Merge a pull request into `main`, or run **Build and deploy site** from the Actions tab.

Without the API key, the site still works and you can add events by hand.

## Entry format

```yaml
- name: Event name
  start: 2027-04-04
  end: 2027-04-09
  city: Vienna
  country: Austria
  region: europe        # europe | world
  topics: [eo, methane, ghg, emissions, ai]
  url: https://example.org
  type: training       # optional: conference (default) | hackathon | training
  deadline: 2026-12-01  # optional
  note: Optional short note
```

## Header image

The Events page shows a header image if one is saved as `src/assets/eo-hero.jpg` (`.jpeg`, `.png`, `.webp` and `.avif` also work). Without it the header shows a plain colour gradient. Commit the image to the repository so GitHub Pages includes it.

## Local development

Install [Bun](https://bun.sh/), then run:

```sh
bun install
bun run dev
```

Run the tests with `bun run test`.

To create the same static files that GitHub Pages publishes:

```sh
GITHUB_PAGES=true bun run build:pages
```

The result is written to `dist/client`, with `index.html` files for the Events, Calendar, Map and About pages. The build uses `/eo-conferences-webscraper/` as its URL prefix so assets and navigation work at the repository's GitHub Pages address.

## Credits

Built by E. Schoenmakers with Claude backend and Lovable frontend. 
