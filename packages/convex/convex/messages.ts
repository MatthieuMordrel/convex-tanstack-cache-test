import { v } from 'convex/values'
import { mutation, query } from './_generated/server'

/** List all messages for a given channel, ordered by creation time. */
export const list = query({
  args: { channel: v.string() },
  handler: async (ctx, { channel }) => {
    return ctx.db
      .query('messages')
      .withIndex('by_channel', q => q.eq('channel', channel))
      .order('desc')
      .take(50)
  }
})

/** Send a new message to a channel. */
export const send = mutation({
  args: {
    channel: v.string(),
    text: v.string(),
    author: v.string()
  },
  handler: async (ctx, { channel, text, author }) => {
    await ctx.db.insert('messages', {
      channel,
      text,
      author,
      createdAt: Date.now()
    })
  }
})

/** Clear all messages in a channel. */
export const clear = mutation({
  args: { channel: v.string() },
  handler: async (ctx, { channel }) => {
    const messages = await ctx.db
      .query('messages')
      .withIndex('by_channel', q => q.eq('channel', channel))
      .collect()
    await Promise.all(messages.map(msg => ctx.db.delete(msg._id)))
  }
})
