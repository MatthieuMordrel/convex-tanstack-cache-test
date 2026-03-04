import { createFileRoute } from "@tanstack/react-router";
import { useCounter } from "@/hooks/use-counter";
import { useIncrementCounter } from "@/hooks/use-increment-counter";

export const Route = createFileRoute("/counter")({
  component: CounterPage,
});

/**
 * @description Test page that subscribes to a counter query.
 * This is a lightweight subscription — useful for testing how quickly
 * the cache/subscription lifecycle fires.
 */
function CounterPage() {
  const { data: counter, status, fetchStatus } = useCounter("test");
  const increment = useIncrementCounter();

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-4">
        <h2 className="mb-1 text-lg font-semibold text-white">Counter</h2>
        <p className="mb-4 text-xs text-zinc-500">
          Status: <span className="text-zinc-300">{status}</span> | Fetch:{" "}
          <span className="text-zinc-300">{fetchStatus}</span>
        </p>

        <div className="flex items-center gap-4">
          <span className="text-5xl font-bold text-white">
            {counter?.value ?? 0}
          </span>
          <button
            onClick={() => increment.mutate({ name: "test" })}
            className="rounded bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-500"
          >
            +1
          </button>
        </div>
      </div>
    </div>
  );
}
