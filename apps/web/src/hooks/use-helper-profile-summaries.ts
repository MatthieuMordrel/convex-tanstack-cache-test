import { helperProfileSummariesQueryOptions } from "@/lib/convex-queries";
import { useQuery } from "@tanstack/react-query";

/**
 * Subscribe to helper-based profile summaries.
 */
export function useHelperProfileSummaries() {
  return useQuery(helperProfileSummariesQueryOptions());
}
