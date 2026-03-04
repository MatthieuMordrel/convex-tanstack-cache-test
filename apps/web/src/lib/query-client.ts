import { ConvexQueryClient } from "@convex-dev/react-query";
import { QueryClient } from "@tanstack/react-query";
import { convex } from "./convex";

const convexQueryClient = new ConvexQueryClient(convex);

/**
 * @description QueryClient configured with the Convex adapter.
 *
 * gcTime is intentionally set SHORT (15 seconds) so you can quickly observe
 * the full lifecycle without waiting minutes. In production you'd use
 * something like 5 * 60 * 1000 (5 minutes).
 *
 * Key behavior to test:
 * - Navigate to a channel → "added" + "observerAdded" events
 * - Navigate to empty page → "observerRemoved" fires
 * - Wait 15s → "removed" fires → subscription dropped + data evicted
 * - Navigate back → "added" fires again → loading state → new subscription
 *
 * Change gcTime below to test different durations.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryKeyHashFn: convexQueryClient.hashFn(),
      queryFn: convexQueryClient.queryFn(),
      // SHORT gcTime for easy testing — controls BOTH subscription lifetime
      // AND cache retention (this is the coupling the issue describes)
      gcTime: 15_000, // 15 seconds
    },
  },
});

convexQueryClient.connect(queryClient);
