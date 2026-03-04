import { useQuery } from "@tanstack/react-query";
import { counterQueryOptions } from "@/lib/convex-queries";

/** Subscribe to a named counter via the Convex adapter. */
export function useCounter(name: string) {
  return useQuery(counterQueryOptions(name));
}
