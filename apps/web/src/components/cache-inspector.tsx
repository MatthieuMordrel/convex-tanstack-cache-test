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
 * @description Displays real-time TanStack Query cache state for all Convex queries.
 * Uses cache.subscribe() to react to changes (immune to React Compiler memoization)
 * plus a 1s interval for live timestamp updates.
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
    <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-3 text-xs text-zinc-200">
      <h3 className="mb-2 text-sm font-semibold text-white">
        Cache Inspector — Convex Queries ({entries.length})
      </h3>

      {entries.length === 0 && (
        <p className="text-zinc-500">No Convex queries in cache.</p>
      )}

      <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
        {entries.map((entry) => {
          const ageMs = entry.dataUpdatedAt
            ? now - entry.dataUpdatedAt
            : null;

          return (
            <div
              key={entry.queryHash}
              className="rounded border border-zinc-700/80 bg-zinc-800/80 p-2"
            >
              <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-mono text-[11px] text-blue-400">
                  {entry.functionName}
                </span>
                {entry.args !== null && entry.args !== undefined && (
                  <span className="max-w-full truncate font-mono text-[11px] text-zinc-500">
                    {JSON.stringify(entry.args)}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[11px]">
                <Row label="Status" value={entry.status} color={statusColor(entry.status)} />
                <Row label="Fetch" value={entry.fetchStatus} color={fetchStatusColor(entry.fetchStatus)} />
                <Row label="Obs" value={String(entry.observerCount)} color={entry.observerCount > 0 ? "text-green-400" : "text-yellow-400"} />
                <Row label="Data" value={entry.hasData ? "yes" : "no"} color={entry.hasData ? "text-green-400" : "text-red-400"} />
                <Row label="Data Age" value={ageMs !== null ? formatMs(ageMs) : "—"} />
                <Row label="Stale" value={entry.isStale ? "yes" : "no"} color={entry.isStale ? "text-yellow-400" : "text-green-400"} />
                <Row label="staleTime" value={formatMs(entry.staleTime)} />
                <Row label="gcTime" value={formatMs(entry.gcTime)} />
              </div>

              {entry.hasData && (
                <details className="mt-1.5">
                  <summary className="cursor-pointer text-[11px] text-zinc-500 hover:text-zinc-300">
                    Show data
                  </summary>
                  <pre className="mt-1 max-h-28 overflow-auto rounded bg-zinc-950 p-2 font-mono text-[11px] text-zinc-400">
                    {JSON.stringify(entry.data, null, 2)}
                  </pre>
                </details>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Row({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <>
      <span className="text-zinc-500">{label}</span>
      <span className={`truncate ${color ?? "text-zinc-300"}`}>{value}</span>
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
