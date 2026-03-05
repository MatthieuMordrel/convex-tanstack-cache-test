import { typesafetyProfilesQueryOptions } from "@/lib/convex-queries";
import { useQuery } from "@tanstack/react-query";

/**
 * Subscribe to profiles for a specific role in the typesafety lab.
 */
export function useTypesafetyProfiles(role: "admin" | "member" | "guest") {
  return useQuery(typesafetyProfilesQueryOptions(role));
}
