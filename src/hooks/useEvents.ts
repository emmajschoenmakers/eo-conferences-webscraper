import { useEffect, useState } from "react";
import { EVENTS, type EOEvent } from "@/data/events";
import { fetchLiveEvents, type DataSource } from "@/data/liveEvents";

export interface EventsState {
  events: EOEvent[];
  source: DataSource;
  loading: boolean;
  error?: string;
}

/**
 * The bundled list renders first (so the page is never empty), then the live
 * list from the GitHub repository replaces it once it arrives.
 */
export function useEvents(): EventsState {
  const [state, setState] = useState<EventsState>({
    events: EVENTS,
    source: "bundled",
    loading: true,
  });

  useEffect(() => {
    let cancelled = false;
    fetchLiveEvents().then((result) => {
      if (cancelled) return;
      setState(
        result.error
          ? {
              events: result.events,
              source: result.source,
              loading: false,
              error: result.error,
            }
          : { events: result.events, source: result.source, loading: false },
      );
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
