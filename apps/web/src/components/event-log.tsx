import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";

interface LogEntry {
  time: number;
  event: string;
  queryKey: string;
  detail?: string;
}

/**
 * @description Logs TanStack Query cache events (added, removed, updated, observerAdded,
 * observerRemoved) in real-time. This shows the exact lifecycle the Convex adapter hooks into.
 *
 * Key events to watch:
 * - "added" = new cache entry + Convex subscription created
 * - "removed" = cache entry evicted + Convex subscription dropped
 * - "observerAdded" = a component mounted and subscribed
 * - "observerRemoved" = a component unmounted
 */
export function EventLog() {
  const queryClient = useQueryClient();
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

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
        queryKey: `${functionName}${args ? ` ${args}` : ""}`,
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

      setEntries((prev) => [...prev.slice(-99), entry]);
    });

    return unsubscribe;
  }, [queryClient]);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [entries.length]);

  return (
    <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-4 text-sm text-zinc-200">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-base font-semibold text-white">
          Event Log ({entries.length})
        </h3>
        <button
          onClick={() => setEntries([])}
          className="rounded bg-zinc-700 px-2 py-1 text-xs hover:bg-zinc-600"
        >
          Clear
        </button>
      </div>

      <div className="max-h-64 overflow-y-auto font-mono text-xs">
        {entries.length === 0 && (
          <p className="text-zinc-500">No events yet. Navigate between pages to see cache lifecycle events.</p>
        )}
        {entries.map((entry, i) => (
          <div key={i} className="flex gap-2 border-b border-zinc-800 py-1">
            <span className="shrink-0 text-zinc-600">
              {new Date(entry.time).toLocaleTimeString("en-US", { hour12: false })}
            </span>
            <span className={eventColor(entry.event)}>{entry.event}</span>
            <span className="text-blue-400">{entry.queryKey}</span>
            {entry.detail && (
              <span className="text-zinc-500">{entry.detail}</span>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

function eventColor(event: string) {
  switch (event) {
    case "added":
      return "text-green-400";
    case "removed":
      return "text-red-400";
    case "observerAdded":
      return "text-cyan-400";
    case "observerRemoved":
      return "text-yellow-400";
    case "updated":
      return "text-purple-400";
    default:
      return "text-zinc-400";
  }
}
