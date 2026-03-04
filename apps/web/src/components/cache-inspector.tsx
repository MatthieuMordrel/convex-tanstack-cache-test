import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

/**
 * @description Displays real-time TanStack Query cache state for all Convex queries.
 * Shows query key, status, fetch status, data age, observer count, staleTime, gcTime,
 * and whether data exists. Updates every 500ms.
 *
 * Use this alongside React Query Devtools to confirm subscription/cache behavior.
 */
export function CacheInspector() {
  const queryClient = useQueryClient();
  const [, setTick] = useState(0);

  // Force re-render every 500ms to show live timestamps
  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), 500);
    return () => clearInterval(interval);
  }, []);

  const queryCache = queryClient.getQueryCache();
  const queries = queryCache.getAll().filter((q) => {
    const key = q.queryKey;
    return Array.isArray(key) && key[0] === "convexQuery";
  });

  return (
    <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-4 text-sm text-zinc-200">
      <h3 className="mb-3 text-base font-semibold text-white">
        Cache Inspector — Convex Queries ({queries.length})
      </h3>

      {queries.length === 0 && (
        <p className="text-zinc-500">No Convex queries in cache.</p>
      )}

      <div className="space-y-3">
        {queries.map((query) => {
          const state = query.state;
          const observerCount = query.getObserversCount();
          const dataUpdatedAt = state.dataUpdatedAt;
          const ageMs = dataUpdatedAt ? Date.now() - dataUpdatedAt : null;
          const hasData = state.data !== undefined;
          const queryKey = query.queryKey;
          const options = query.options;

          // Extract readable name from query key
          const functionName =
            Array.isArray(queryKey) && queryKey.length > 1
              ? String(queryKey[1])
              : query.queryHash;
          const args =
            Array.isArray(queryKey) && queryKey.length > 2
              ? queryKey[2]
              : null;

          return (
            <div
              key={query.queryHash}
              className="rounded border border-zinc-700 bg-zinc-800 p-3"
            >
              <div className="mb-2 flex items-center gap-2">
                <span className="font-mono text-xs text-blue-400">
                  {functionName}
                </span>
                {args && (
                  <span className="font-mono text-xs text-zinc-500">
                    {JSON.stringify(args)}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                <Row label="Status" value={state.status} color={statusColor(state.status)} />
                <Row label="Fetch Status" value={state.fetchStatus} color={fetchStatusColor(state.fetchStatus)} />
                <Row label="Observers" value={String(observerCount)} color={observerCount > 0 ? "text-green-400" : "text-yellow-400"} />
                <Row label="Has Data" value={hasData ? "yes" : "no"} color={hasData ? "text-green-400" : "text-red-400"} />
                <Row label="Data Age" value={ageMs !== null ? formatMs(ageMs) : "—"} />
                <Row label="Is Stale" value={query.isStale() ? "yes" : "no"} color={query.isStale() ? "text-yellow-400" : "text-green-400"} />
                <Row label="staleTime" value={formatMs((options as { staleTime?: number }).staleTime ?? 0)} />
                <Row label="gcTime" value={formatMs((options as { gcTime?: number }).gcTime ?? 300_000)} />
              </div>

              {hasData && (
                <details className="mt-2">
                  <summary className="cursor-pointer text-xs text-zinc-500 hover:text-zinc-300">
                    Show data
                  </summary>
                  <pre className="mt-1 max-h-32 overflow-auto rounded bg-zinc-950 p-2 font-mono text-xs text-zinc-400">
                    {JSON.stringify(state.data, null, 2)}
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
      <span className={color ?? "text-zinc-300"}>{value}</span>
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
