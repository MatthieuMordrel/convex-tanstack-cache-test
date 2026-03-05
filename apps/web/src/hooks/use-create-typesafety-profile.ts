import { useConvexMutation } from "@convex-dev/react-query";
import { useMutation } from "@tanstack/react-query";
import { api } from "@repo/convex";

/**
 * Mutation hook for creating profile records in the typesafety lab.
 */
export function useCreateTypesafetyProfile() {
  return useMutation({
    mutationFn: useConvexMutation(api.typesafetyLab.createProfile),
  });
}
