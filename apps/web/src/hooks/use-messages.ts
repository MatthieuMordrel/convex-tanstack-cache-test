import { messagesQueryOptions } from '@/lib/convex-queries'
import { useQuery } from '@tanstack/react-query'

/** Subscribe to messages in a channel via the Convex adapter. */
export function useMessages(channel: string) {
  return useQuery(messagesQueryOptions(channel))
}
