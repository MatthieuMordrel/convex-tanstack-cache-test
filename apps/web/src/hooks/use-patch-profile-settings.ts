import { useConvexMutation } from "@convex-dev/react-query";
import { useMutation } from "@tanstack/react-query";
import { api } from "@repo/convex";

/**
 * Mutation hook for partial settings updates in the typesafety lab.
 */
export function usePatchProfileSettings() {
  return useMutation({
    mutationFn: useConvexMutation(api.typesafetyLab.patchProfileSettings),
  });
}
