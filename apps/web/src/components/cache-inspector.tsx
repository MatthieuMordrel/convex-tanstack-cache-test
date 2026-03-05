"use no memo";

import { type Query, useQueryClient } from "@tanstack/react-query";
import { useEffect, useReducer } from "react";

interface CacheEntry {
  queryHash: string;
  functionName: string;
  args: unknown;
  status: string;
  fetchStatus: string;
  observerCount: number;
  hasData: boolean;
  dataUpdatedAt: number;
  isStale: boolean;
  staleTime: number;
  gcTime: number;
  data: unknown;
}

/** Snapshot a TanStack Query cache entry into a plain object. */
function snapshotQuery(query: Query): CacheEntry {
  const key = query.queryKey;
  const state = query.state;
  const options = query.options as { staleTime?: number; gcTime?: number };
  return {
    queryHash: query.queryHash,
    functionName:
      Array.isArray(key) && key.length > 1 ? String(key[1]) : query.queryHash,
    args: Array.isArray(key) && key.length > 2 ? key[2] : null,
    status: state.status,
    fetchStatus: state.fetchStatus,
    observerCount: query.getObserversCount(),
    hasData: state.data !== undefined,
    dataUpdatedAt: state.dataUpdatedAt,
    isStale: query.isStale(),
    staleTime: options.staleTime ?? 0,
    gcTime: options.gcTime ?? 300_000,
    data: state.data,
  };
}

/**
 * Formats query args into a short inline string (truncated).
 * @param args - Query arguments
 * @param maxLen - Max length before truncation
 */
function formatArgs(args: unknown, maxLen = 32): string {
  if (args === null || args === undefined) return "";
  const s = JSON.stringify(args);
  return s.length <= maxLen ? s : s.slice(0, maxLen - 2) + "…";
}

/**
 * @description Displays real-time TanStack Query cache state for all Convex queries.
 * Uses cache.subscribe() to react to changes (immune to React Compiler memoization)
 * plus a 1s interval for live timestamp updates.
 * Compact layout: one line per query, expand for details.
 */
export function CacheInspector() {
  const queryClient = useQueryClient();
  const [, forceUpdate] = useReducer((x: number) => x + 1, 0);

  // Re-render on any cache event (deferred to avoid setState-during-render)
  useEffect(() => {
    const cache = queryClient.getQueryCache();
    let pending: ReturnType<typeof setTimeout> | null = null;
    const unsubscribe = cache.subscribe(() => {
      if (pending) return;
      pending = setTimeout(() => {
        pending = null;
        forceUpdate();
      }, 50);
    });
    return () => {
      unsubscribe();
      if (pending) clearTimeout(pending);
    };
  }, [queryClient]);

  // Also tick every 1s to keep data age / timestamps live
  useEffect(() => {
    const interval = setInterval(forceUpdate, 1000);
    return () => clearInterval(interval);
  }, []);

  const entries = queryClient
    .getQueryCache()
    .getAll()
    .filter((q) => {
      const key = q.queryKey;
      return Array.isArray(key) && key[0] === "convexQuery";
    })
    .map(snapshotQuery);

  const now = Date.now();

  return (
    <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-2.5 text-xs text-zinc-200">
      <h3 className="mb-1.5 text-xs font-semibold text-white">
        Cache ({entries.length})
      </h3>

      {entries.length === 0 && (
        <p className="text-zinc-500">No Convex queries in cache.</p>
      )}

      <div className="max-h-80 space-y-1 overflow-y-auto pr-1">
        {entries.map((entry) => {
          const ageMs = entry.dataUpdatedAt
            ? now - entry.dataUpdatedAt
            : null;
          const argsStr = formatArgs(entry.args);
          const ageStr = ageMs !== null ? formatMs(ageMs) : "—";

          return (
            <details key={entry.queryHash} className="group">
              <summary className="cursor-pointer list-none rounded border border-zinc-700/60 bg-zinc-800/60 px-2 py-1 hover:border-zinc-600/60 [&::-webkit-details-marker]:hidden">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px]">
                  <span className="font-mono font-medium text-blue-400">
                    {entry.functionName}
                  </span>
                  {argsStr && (
                    <span className="truncate font-mono text-zinc-500">
                      {argsStr}
                    </span>
                  )}
                  <span className="text-zinc-600">·</span>
                  <Label label="status">
                    <Span color={statusColor(entry.status)}>
                      {entry.status}
                    </Span>
                  </Label>
                  <Label label="fetch">
                    <Span color={fetchStatusColor(entry.fetchStatus)}>
                      {entry.fetchStatus}
                    </Span>
                  </Label>
                  <Label label="obs">
                    <span
                      className={
                        entry.observerCount > 0
                          ? "text-green-400"
                          : "text-yellow-400"
                      }
                    >
                      {entry.observerCount}
                    </span>
                  </Label>
                  <Label label="data">
                    <span
                      className={
                        entry.hasData ? "text-green-400" : "text-red-400"
                      }
                    >
                      {entry.hasData ? "✓" : "✗"}
                    </span>
                  </Label>
                  <Label label="age">
                    <span className="text-zinc-400">{ageStr}</span>
                  </Label>
                  <Label label="stale">
                    <span
                      className={
                        entry.isStale
                          ? "text-yellow-400"
                          : "text-green-400"
                      }
                    >
                      {entry.isStale ? "yes" : "no"}
                    </span>
                  </Label>
                </div>
              </summary>
              <div className="mt-1 rounded border border-zinc-700/60 bg-zinc-800/40 px-2 py-1.5 text-[10px]">
                <div className="grid grid-cols-2 gap-x-3 gap-y-0.5">
                  <Row label="staleTime" value={formatMs(entry.staleTime)} />
                  <Row label="gcTime" value={formatMs(entry.gcTime)} />
                </div>
                {entry.hasData && (
                  <details className="mt-1.5">
                    <summary className="cursor-pointer text-zinc-500 hover:text-zinc-300">
                      Show data
                    </summary>
                    <pre className="mt-1 max-h-24 overflow-auto rounded bg-zinc-950 p-1.5 font-mono text-zinc-400">
                      {JSON.stringify(entry.data, null, 2)}
                    </pre>
                  </details>
                )}
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}

function Label({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <span className="flex items-center gap-1">
      <span className="text-zinc-500">{label}:</span>
      {children}
    </span>
  );
}

function Span({
  children,
  color,
}: {
  children: React.ReactNode;
  color: string;
}) {
  return <span className={color}>{children}</span>;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <>
      <span className="text-zinc-500">{label}</span>
      <span className="text-zinc-300">{value}</span>
    </>
  );
}

function statusColor(status: string) {
  if (status === "success") return "text-green-400";
  if (status === "error") return "text-red-400";
  if (status === "pending") return "text-yellow-400";
  return "text-zinc-300";
}

function fetchStatusColor(status: string) {
  if (status === "fetching") return "text-blue-400";
  if (status === "idle") return "text-zinc-500";
  if (status === "paused") return "text-yellow-400";
  return "text-zinc-300";
}

function formatMs(ms: number): string {
  if (ms === Infinity) return "Infinity";
  if (ms < 1000) return `${Math.round(ms)}ms`;
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)}s`;
  return `${(ms / 60_000).toFixed(1)}min`;
}
