import { convexQuery } from "@convex-dev/react-query";
import { useQuery } from "@tanstack/react-query";
import { queryOptions } from "@tanstack/react-query";
import { api } from "@repo/convex";
import type { FunctionArgs } from "convex/server";

type ProfilePreviewArgs = FunctionArgs<typeof api.typesafetyLab.getProfilePreview>;
type ProfileId = ProfilePreviewArgs["profileId"];

/**
 * Query a strict profile preview contract for a selected profile.
 */
export function useTypesafetyProfilePreview(profileId: ProfileId | null) {
  return useQuery(
    queryOptions({
      ...convexQuery(
        api.typesafetyLab.getProfilePreview,
        profileId ? { profileId } : "skip",
      ),
    }),
  );
}
