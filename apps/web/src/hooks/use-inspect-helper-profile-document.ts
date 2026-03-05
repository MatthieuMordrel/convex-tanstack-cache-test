import { useConvexAction } from "@convex-dev/react-query";
import { useMutation } from "@tanstack/react-query";
import { api } from "@repo/convex";

/**
 * Call helper-based action that validates full profile documents.
 */
export function useInspectHelperProfileDocument() {
  return useMutation({
    mutationFn: useConvexAction(
      api.typesafetyLabHelpers.inspectProfileDocumentWithHelpers,
    ),
  });
}
