import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";

interface LogEntry {
  time: number;
  event: string;
  functionName: string;
  args: string;
  detail?: string;
}

/**
 * @description Logs TanStack Query cache events in real-time.
 * Shows the exact lifecycle the Convex adapter hooks into.
 * Some less-common TanStack internal events can also appear; long event names
 * are truncated in the badge and fully explained via hover tooltip.
 */
export function EventLog() {
  const queryClient = useQueryClient();
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cache = queryClient.getQueryCache();
    const unsubscribe = cache.subscribe((event) => {
      // Only log Convex queries
      const key = event.query.queryKey;
      if (!Array.isArray(key) || key[0] !== "convexQuery") return;

      const functionName = key.length > 1 ? String(key[1]) : "unknown";
      const args = key.length > 2 ? JSON.stringify(key[2]) : "";

      const entry: LogEntry = {
        time: Date.now(),
        event: event.type,
        functionName,
        args,
      };

      // Add observer count for observer events
      if (
        event.type === "observerAdded" ||
        event.type === "observerRemoved"
      ) {
        entry.detail = `observers: ${event.query.getObserversCount()}`;
      }

      if (event.type === "updated") {
        entry.detail = `action: ${(event as { action?: { type?: string } }).action?.type ?? "unknown"}`;
      }

      // Defer to avoid setState-during-render when the Convex adapter
      // fires cache events synchronously during another component's render
      setTimeout(() => {
        setEntries((prev) => [...prev.slice(-99), entry]);
      }, 0);
    });

    return unsubscribe;
  }, [queryClient]);

  /**
   * Keep the internal log list pinned to latest events without scrolling
   * the entire page viewport.
   */
  useEffect(() => {
    const listElement = listRef.current;
    if (!listElement) return;
    listElement.scrollTo({
      top: listElement.scrollHeight,
      behavior: "smooth",
    });
  }, [entries.length]);

  return (
    <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-3 text-xs text-zinc-200">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">
          Event Log ({entries.length})
        </h3>
        <button
          onClick={() => setEntries([])}
          className="rounded bg-zinc-700 px-1.5 py-0.5 text-[11px] hover:bg-zinc-600"
        >
          Clear
        </button>
      </div>

      {/* Legend */}
      <div className="mb-2 grid grid-cols-2 gap-x-3 gap-y-1 rounded bg-zinc-800/50 p-2 text-[11px]">
        <LegendItem color="bg-green-400" label="ADDED" desc="Cache entry created + Convex WebSocket subscription opened" />
        <LegendItem color="bg-red-400" label="REMOVED" desc="Cache evicted + subscription dropped (gcTime expired)" />
        <LegendItem color="bg-cyan-400" label="OBS +" desc="A useQuery() hook mounted (component rendered)" />
        <LegendItem color="bg-yellow-400" label="OBS −" desc="A useQuery() hook unmounted (component left the tree)" />
        <LegendItem color="bg-purple-400" label="UPDATED" desc="Cache data changed (Convex pushed new data via WebSocket)" />
        <LegendItem color="bg-zinc-400" label="OBS RESULT" desc="Observer received updated query result from cache" />
      </div>
      <p className="mb-2 text-[11px] text-zinc-500">
        Some internal TanStack events are not listed above. Long event labels are truncated with <code>...</code>; hover a row for details.
      </p>

      <div
        ref={listRef}
        className="max-h-112 overflow-auto font-mono text-xs [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        {entries.length === 0 && (
          <p className="text-zinc-500">
            No events yet. Navigate between pages to see cache lifecycle events.
          </p>
        )}
        {entries.map((entry, i) => (
          <div
            key={`${entry.time}-${entry.event}-${entry.functionName}-${entry.args}`}
            className={`relative flex items-start gap-2 border-l-2 py-1.5 pl-2 ${eventBorderColor(entry.event)} ${i < entries.length - 1 ? "border-b border-b-zinc-800/50" : ""}`}
          >
            <span className="shrink-0 tabular-nums text-[11px] text-zinc-500">
              {new Date(entry.time).toLocaleTimeString("en-US", {
                hour12: false,
              })}
            </span>
            <div className="group relative shrink-0">
              <span
                className={`inline-flex min-w-24 items-center gap-1 rounded px-1 py-0.5 text-[11px] font-semibold ${eventBadgeClass(entry.event)}`}
              >
                <span className={`inline-block h-1.5 w-1.5 rounded-full ${eventDotColor(entry.event)}`} />
                <span className="max-w-24 truncate">{eventLabel(entry.event)}</span>
              </span>

              {/* Tooltip on badge hover only */}
              <div className="pointer-events-none absolute left-0 top-full z-10 mt-1 hidden w-72 rounded border border-zinc-600 bg-zinc-800 px-3 py-2 text-xs font-normal text-zinc-300 shadow-lg group-hover:block">
                {eventDescription(entry.event)}
              </div>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="break-all text-blue-300">{entry.functionName}</span>
              {entry.args && (
                <span className="break-all text-[11px] text-zinc-400">
                  args: {entry.args}
                </span>
              )}
              {entry.detail && (
                <span className="text-[11px] text-zinc-500">{entry.detail}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LegendItem({ color, label, desc }: { color: string; label: string; desc: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className={`mt-1 inline-block h-2 w-2 shrink-0 rounded-full ${color}`} />
      <span>
        <span className="font-semibold text-zinc-300">{label}</span>{" "}
        <span className="text-zinc-500">— {desc}</span>
      </span>
    </div>
  );
}

/** Human-readable label for each event type. */
function eventLabel(event: string) {
  switch (event) {
    case "added":
      return "ADDED";
    case "removed":
      return "REMOVED";
    case "observerAdded":
      return "OBS +";
    case "observerRemoved":
      return "OBS −";
    case "updated":
      return "UPDATED";
    case "observerResultsUpdated":
      return "OBS RESULT";
    case "observerOptionsUpdated":
      return "OBS OPT UPDATED";
    default:
      return event.toUpperCase();
  }
}

/** Detailed description shown in hover tooltip. */
function eventDescription(event: string) {
  switch (event) {
    case "added":
      return "A new query was added to the cache. The Convex adapter hooks into this to create a WebSocket subscription via watchQuery(). This is when the server starts pushing real-time updates.";
    case "removed":
      return "The cache entry was garbage collected (gcTime expired with 0 observers). The Convex adapter calls unsubscribe() here — the WebSocket subscription is dropped. This is the event that proves subscription and cache lifetime are coupled.";
    case "observerAdded":
      return "A useQuery() hook mounted and is now observing this cache entry. The component will re-render when data changes. Multiple components can observe the same query.";
    case "observerRemoved":
      return "A useQuery() hook unmounted. When observer count reaches 0, the gcTime countdown begins. The subscription stays alive until gcTime expires — this is the window where you get instant remounts.";
    case "updated":
      return "The cache data was updated. For Convex queries, this means the server pushed new data through the WebSocket subscription (e.g. someone sent a message, incremented a counter).";
    case "observerResultsUpdated":
      return "An observer received the latest query result from the cache. This fires after the cache is updated and the observer's component is about to re-render with the new data. Mostly noise — safe to ignore.";
    case "observerOptionsUpdated":
      return "Observer options changed (for example, query options updated after a re-render). Usually informational and not directly related to Convex subscription lifecycle.";
    default:
      return `Internal TanStack Query event: ${event}`;
  }
}

/** Background + text classes for the event badge. */
function eventBadgeClass(event: string) {
  switch (event) {
    case "added":
      return "bg-green-950 text-green-400";
    case "removed":
      return "bg-red-950 text-red-400";
    case "observerAdded":
      return "bg-cyan-950 text-cyan-400";
    case "observerRemoved":
      return "bg-yellow-950 text-yellow-400";
    case "updated":
      return "bg-purple-950 text-purple-400";
    case "observerResultsUpdated":
      return "bg-zinc-800 text-zinc-400";
    case "observerOptionsUpdated":
      return "bg-zinc-800 text-zinc-400";
    default:
      return "bg-zinc-800 text-zinc-400";
  }
}

/** Dot color for the inline status indicator. */
function eventDotColor(event: string) {
  switch (event) {
    case "added":
      return "bg-green-400";
    case "removed":
      return "bg-red-400";
    case "observerAdded":
      return "bg-cyan-400";
    case "observerRemoved":
      return "bg-yellow-400";
    case "updated":
      return "bg-purple-400";
    case "observerResultsUpdated":
      return "bg-zinc-400";
    case "observerOptionsUpdated":
      return "bg-zinc-400";
    default:
      return "bg-zinc-400";
  }
}

/** Left border color per event type. */
function eventBorderColor(event: string) {
  switch (event) {
    case "added":
      return "border-l-green-500";
    case "removed":
      return "border-l-red-500";
    case "observerAdded":
      return "border-l-cyan-500";
    case "observerRemoved":
      return "border-l-yellow-500";
    case "updated":
      return "border-l-purple-500";
    case "observerResultsUpdated":
      return "border-l-zinc-600";
    case "observerOptionsUpdated":
      return "border-l-zinc-600";
    default:
      return "border-l-zinc-600";
  }
}
