import { useConvexMutation } from "@convex-dev/react-query";
import { useMutation } from "@tanstack/react-query";
import { api } from "@repo/convex";

/** Mutation hook to send a message to a channel. */
export function useSendMessage() {
  return useMutation({
    mutationFn: useConvexMutation(api.messages.send),
  });
}
