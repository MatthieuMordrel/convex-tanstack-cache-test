import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/empty")({
  component: EmptyPage,
});

/**
 * @description An intentionally empty page with no Convex queries.
 * Navigate here to unmount all query observers, then watch the cache
 * inspector and event log to observe:
 * - "observerRemoved" fires immediately
 * - Data stays in cache until gcTime expires
 * - "removed" fires when gcTime expires (subscription drops)
 */
function EmptyPage() {
  return (
    <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-4">
      <h2 className="mb-2 text-lg font-semibold text-white">Empty Page</h2>
      <p className="text-sm text-zinc-400">
        No Convex queries are mounted on this page.
      </p>
      <p className="mt-2 text-sm text-zinc-400">
        Watch the <span className="text-blue-400">Cache Inspector</span> and{" "}
        <span className="text-purple-400">Event Log</span> below to see what
        happens to the subscriptions and cached data after you navigate here
        from a page with active queries.
      </p>
      <div className="mt-4 space-y-2 rounded bg-zinc-800 p-3 text-xs text-zinc-500">
        <p>Expected behavior with current adapter:</p>
        <ol className="list-inside list-decimal space-y-1">
          <li>
            <span className="text-yellow-400">observerRemoved</span> fires
            immediately (observer count → 0)
          </li>
          <li>
            Data stays in cache with status "success" (still has data, 0
            observers)
          </li>
          <li>
            Convex WebSocket subscription stays alive during gcTime window
          </li>
          <li>
            After gcTime expires →{" "}
            <span className="text-red-400">removed</span> event → subscription
            dropped + data evicted
          </li>
        </ol>
        <p className="mt-2 text-zinc-400">
          This is the coupled behavior the issue describes — subscription and
          cache lifetime are the same.
        </p>
      </div>
    </div>
  );
}
