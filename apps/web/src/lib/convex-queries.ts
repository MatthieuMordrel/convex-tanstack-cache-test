import { convexQuery } from "@convex-dev/react-query";
import { queryOptions } from "@tanstack/react-query";
import { api } from "@repo/convex";

/**
 * Query options for listing messages in a channel.
 * Uses the Convex adapter which sets staleTime: Infinity and ties
 * subscription lifetime to gcTime.
 */
export const messagesQueryOptions = (channel: string) =>
  queryOptions({
    ...convexQuery(api.messages.list, { channel }),
  });

/**
 * Query options for getting a counter value.
 */
export const counterQueryOptions = (name: string) =>
  queryOptions({
    ...convexQuery(api.counters.get, { name }),
  });
