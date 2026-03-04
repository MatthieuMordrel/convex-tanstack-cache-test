import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-6">
        <h1 className="mb-2 text-2xl font-bold text-white">
          Convex × TanStack Query: Subscription vs Cache Lifetime
        </h1>
        <p className="mb-4 text-sm text-zinc-400">
          Test harness for verifying the coupling between WebSocket subscription
          lifetime and cache retention described in the issue.
        </p>

        <div className="space-y-4">
          <Section title="How to test">
            <ol className="list-inside list-decimal space-y-2 text-sm text-zinc-300">
              <li>
                Navigate to <Code>#general</Code> or <Code>#random</Code> — a
                Convex subscription starts, cache entry appears
              </li>
              <li>
                Send a few messages to populate data
              </li>
              <li>
                Navigate to <Code>Empty Page</Code> — observer unmounts,
                subscription stays alive
              </li>
              <li>
                Watch the Cache Inspector: data stays, observer count = 0
              </li>
              <li>
                Wait 15 seconds (gcTime) — "removed" event fires, data AND
                subscription both gone
              </li>
              <li>
                Navigate back to <Code>#general</Code> — loading state, new
                subscription, no stale data shown
              </li>
            </ol>
          </Section>

          <Section title="What the issue proposes (not yet implemented)">
            <p className="text-sm text-zinc-300">
              Decouple the two lifetimes so you could configure:
            </p>
            <pre className="mt-2 rounded bg-zinc-800 p-3 font-mono text-xs text-zinc-300">
{`staleTime: 10_000   // drop subscription 10s after unmount
gcTime:  5 * 60_000 // keep stale data in cache for 5 minutes

// Result:
// 0–10s:  subscription alive, data fresh, instant remount
// 10s–5m: subscription dropped, stale data shown instantly,
//         re-subscribe in background
// 5m+:    cache evicted, loading state on remount`}
            </pre>
          </Section>

          <Section title="Current behavior (gcTime = 15s)">
            <pre className="rounded bg-zinc-800 p-3 font-mono text-xs text-zinc-300">
{`gcTime: 15_000  // controls BOTH subscription and cache

// 0–15s: subscription alive, data in cache, instant remount
// 15s+:  BOTH subscription AND data gone → loading flash`}
            </pre>
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-zinc-200">{title}</h3>
      {children}
    </div>
  );
}

function Code({ children }: { children: React.ReactNode }) {
  return (
    <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-xs text-blue-400">
      {children}
    </code>
  );
}
