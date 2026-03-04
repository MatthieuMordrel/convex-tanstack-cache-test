import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  /**
   * Simple messages table for testing subscription behavior.
   * Each message belongs to a channel so we can test independent subscriptions.
   */
  messages: defineTable({
    channel: v.string(),
    text: v.string(),
    author: v.string(),
    createdAt: v.number(),
  }).index("by_channel", ["channel"]),

  /**
   * A simple counter table to test lightweight subscriptions.
   */
  counters: defineTable({
    name: v.string(),
    value: v.number(),
  }).index("by_name", ["name"]),
});
