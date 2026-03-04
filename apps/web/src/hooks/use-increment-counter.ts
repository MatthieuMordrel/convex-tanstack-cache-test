import { useConvexMutation } from "@convex-dev/react-query";
import { useMutation } from "@tanstack/react-query";
import { api } from "@repo/convex";

/** Mutation hook to increment a named counter. */
export function useIncrementCounter() {
  return useMutation({
    mutationFn: useConvexMutation(api.counters.increment),
  });
}
