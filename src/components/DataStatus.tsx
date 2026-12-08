import { CircleCheck, CircleDashed, TriangleAlert } from "lucide-react";
import { DATA_URL, type DataSource } from "@/data/liveEvents";

interface DataStatusProps {
  source: DataSource;
  count: number;
  loading: boolean;
}

/** Says plainly where the list currently on screen came from. */
export function DataStatus({ source, count, loading }: DataStatusProps) {
  const Icon = loading ? CircleDashed : source === "live" ? CircleCheck : TriangleAlert;
  const text = loading
    ? "Reading the conference list from GitHub…"
    : source === "live"
      ? `Live from the eo-conferences-webscraper repository · ${count} events listed`
      : `Showing the copy bundled with the site · ${count} events listed`;

  return (
    <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
      <Icon className="h-3.5 w-3.5 shrink-0 text-cobalt" aria-hidden="true" />
      <span>{text}</span>
      <a
        href={DATA_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-primary underline underline-offset-4 hover:text-fuchsia"
      >
        data/conferences.yml
      </a>
    </p>
  );
}
