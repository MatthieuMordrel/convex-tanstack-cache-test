import { convexQuery } from '@convex-dev/react-query'
import { api } from '@repo/convex'
import { queryOptions } from '@tanstack/react-query'

/**
 * Query options for listing messages in a channel.
 * Uses the Convex adapter which sets staleTime: Infinity and ties
 * subscription lifetime to gcTime.
 */
export const messagesQueryOptions = (channel: string) =>
  queryOptions({
    ...convexQuery(api.messages.list, { channel })
  })

/**
 * Query options for getting a counter value.
 */
export const counterQueryOptions = (name: string) =>
  queryOptions({
    ...convexQuery(api.counters.get, { name })
  })

/**
 * Query options for listing profile examples by role in the typesafety lab.
 */
export const typesafetyProfilesQueryOptions = (
  role: "admin" | "member" | "guest"
) =>
  queryOptions({
    ...convexQuery(api.typesafetyLab.listProfilesByRole, { role }),
  });

/**
 * Query options for helper-based profile summary reads.
 */
export const helperProfileSummariesQueryOptions = () =>
  queryOptions({
    ...convexQuery(api.typesafetyLabHelpers.listProfileSummariesWithHelpers, {}),
  });

