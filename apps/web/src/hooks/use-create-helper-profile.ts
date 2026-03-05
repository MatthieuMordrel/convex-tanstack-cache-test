import { useConvexMutation } from "@convex-dev/react-query";
import { useMutation } from "@tanstack/react-query";
import { api } from "@repo/convex";

/**
 * Create profile via the convex-helpers-based mutation.
 */
export function useCreateHelperProfile() {
  return useMutation({
    mutationFn: useConvexMutation(api.typesafetyLabHelpers.createProfileWithHelpers),
  });
}
