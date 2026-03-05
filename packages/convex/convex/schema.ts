import { defineSchema, defineTable } from "convex/server";
import { typedV } from "convex-helpers/validators";
import { v } from "convex/values";

/**
 * Shared validator for profile roles.
 * Reused by schema + function args to avoid duplication.
 */
export const profileRoleValidator = v.union(
  v.literal("admin"),
  v.literal("member"),
  v.literal("guest"),
);

/**
 * Shared validator for profile settings.
 */
export const profileSettingsValidator = v.object({
  theme: v.union(v.literal("light"), v.literal("dark")),
  emailNotifications: v.boolean(),
});

/**
 * Shared profile field validators.
 * This object is the single source of truth for profile inserts/patches.
 */
export const profileFields = {
  name: v.string(),
  role: profileRoleValidator,
  bio: v.optional(v.string()),
  settings: profileSettingsValidator,
};

const schema = defineSchema({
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

  /**
   * Profiles table used for typesafety and validator demos.
   */
  profiles: defineTable(profileFields).index("by_role", ["role"]),
});

/**
 * Typed validator helpers based on the current schema.
 * Useful when you want table-name-safe id/doc validators.
 */
export const vv = typedV(schema);

export default schema;
