import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

/** Get a counter by name. Returns null if it doesn't exist. */
export const get = query({
  args: { name: v.string() },
  handler: async (ctx, { name }) => {
    return ctx.db
      .query("counters")
      .withIndex("by_name", (q) => q.eq("name", name))
      .first();
  },
});

/** Increment a counter by 1. Creates it if it doesn't exist. */
export const increment = mutation({
  args: { name: v.string() },
  handler: async (ctx, { name }) => {
    const existing = await ctx.db
      .query("counters")
      .withIndex("by_name", (q) => q.eq("name", name))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, { value: existing.value + 1 });
    } else {
      await ctx.db.insert("counters", { name, value: 1 });
    }
  },
});

/** Reset a counter to 0. */
export const reset = mutation({
  args: { name: v.string() },
  handler: async (ctx, { name }) => {
    const existing = await ctx.db
      .query("counters")
      .withIndex("by_name", (q) => q.eq("name", name))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, { value: 0 });
    }
  },
});
