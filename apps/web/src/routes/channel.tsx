import { createFileRoute } from "@tanstack/react-router";
import { useMessages } from "@/hooks/use-messages";
import { useSendMessage } from "@/hooks/use-send-message";
import { useState } from "react";

export const Route = createFileRoute("/channel")({
  validateSearch: (search: Record<string, unknown>) => ({
    name: typeof search.name === "string" ? search.name : "general",
  }),
  component: ChannelPage,
});

/**
 * @description Test page that subscribes to messages in a channel.
 * Navigate away from this page → observer unmounts → watch cache inspector
 * to see when the subscription drops and data is evicted.
 */
function ChannelPage() {
  const { name } = Route.useSearch();
  const { data: messages, status, fetchStatus } = useMessages(name);
  const sendMessage = useSendMessage();
  const [text, setText] = useState("");

  const handleSend = () => {
    if (!text.trim()) return;
    sendMessage.mutate({ channel: name, text, author: "tester" });
    setText("");
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-4">
        <h2 className="mb-1 text-lg font-semibold text-white">
          #{name}
        </h2>
        <p className="mb-4 text-xs text-zinc-500">
          Status: <span className="text-zinc-300">{status}</span> | Fetch:{" "}
          <span className="text-zinc-300">{fetchStatus}</span> |{" "}
          {messages?.length ?? 0} messages
        </p>

        {/* Send message */}
        <div className="mb-4 flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder={`Send to #${name}...`}
            className="flex-1 rounded border border-zinc-600 bg-zinc-800 px-3 py-1.5 text-sm text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
          />
          <button
            onClick={handleSend}
            className="rounded bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-500"
          >
            Send
          </button>
        </div>

        {/* Messages list */}
        <div className="max-h-64 space-y-1 overflow-y-auto">
          {messages?.map((msg) => (
            <div
              key={msg._id}
              className="flex gap-2 rounded bg-zinc-800 px-3 py-2 text-sm"
            >
              <span className="font-medium text-blue-400">{msg.author}</span>
              <span className="text-zinc-300">{msg.text}</span>
              <span className="ml-auto text-xs text-zinc-600">
                {new Date(msg.createdAt).toLocaleTimeString()}
              </span>
            </div>
          ))}
          {messages?.length === 0 && (
            <p className="text-sm text-zinc-500">
              No messages yet. Send one above.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
