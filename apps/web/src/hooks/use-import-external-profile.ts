import { useConvexAction } from "@convex-dev/react-query";
import { useMutation } from "@tanstack/react-query";
import { api } from "@repo/convex";

/**
 * Mutation hook that calls the action boundary demo.
 * This demonstrates validating and normalizing untrusted payloads.
 */
export function useImportExternalProfile() {
  return useMutation({
    mutationFn: useConvexAction(api.typesafetyLab.importExternalProfile),
  });
}
