import { useConvexMutation } from "@convex-dev/react-query";
import { useMutation } from "@tanstack/react-query";
import { api } from "@repo/convex";

/**
 * Patch profile via helper-based partial validator mutation.
 */
export function usePatchHelperProfile() {
  return useMutation({
    mutationFn: useConvexMutation(api.typesafetyLabHelpers.patchProfileWithHelpers),
  });
}
