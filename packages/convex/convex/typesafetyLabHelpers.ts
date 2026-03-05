import { omit, pick } from "convex-helpers";
import { doc, partial } from "convex-helpers/validators";
import { v } from "convex/values";
import { action, mutation, query } from "./_generated/server";
import schema, { vv } from "./schema";

/**
 * Profile fields without system fields, derived from `vv.doc("profiles")`.
 * This keeps insert arguments in sync with schema while avoiding duplication.
 */
const profileInsertFields = omit(vv.doc("profiles").fields, [
  "_id",
  "_creationTime",
]);

/**
 * Summary fields for lightweight read responses.
 */
const profileSummaryFields = pick(vv.doc("profiles").fields, [
  "_id",
  "_creationTime",
  "name",
  "role",
  "settings",
]);

/**
 * Partial patch validator built from schema fields.
 */
const profilePatchFields = partial(
  pick(schema.tables.profiles.validator.fields, ["bio", "settings"]),
);

/**
 * Create profile using helper-derived insert validators.
 */
export const createProfileWithHelpers = mutation({
  args: profileInsertFields,
  returns: vv.id("profiles"),
  handler: async (ctx, args) => {
    return ctx.db.insert("profiles", args);
  },
});

/**
 * List compact profile summaries.
 */
export const listProfileSummariesWithHelpers = query({
  args: {},
  returns: v.array(v.object(profileSummaryFields)),
  handler: async (ctx) => {
    const profiles = await ctx.db.query("profiles").order("desc").take(20);
    return profiles.map((profile) => ({
      _id: profile._id,
      _creationTime: profile._creationTime,
      name: profile.name,
      role: profile.role,
      settings: profile.settings,
    }));
  },
});

/**
 * Patch profile using helper-generated partial fields and return full doc shape.
 */
export const patchProfileWithHelpers = mutation({
  args: {
    profileId: vv.id("profiles"),
    patch: v.object(profilePatchFields),
  },
  returns: doc(schema, "profiles"),
  handler: async (ctx, args) => {
    await ctx.db.patch(args.profileId, args.patch);
    const updated = await ctx.db.get(args.profileId);
    if (!updated) {
      throw new Error("Profile not found after patch.");
    }
    return updated;
  },
});

/**
 * Action that validates a full document payload via `doc(schema, table)`.
 * This is useful for strict import/sync scenarios.
 */
export const inspectProfileDocumentWithHelpers = action({
  args: {
    profile: doc(schema, "profiles"),
  },
  returns: v.object({
    profileId: vv.id("profiles"),
    isPrivileged: v.boolean(),
    normalizedName: v.string(),
  }),
  handler: async (_ctx, args) => {
    return {
      profileId: args.profile._id,
      isPrivileged: args.profile.role === "admin",
      normalizedName: args.profile.name.trim().toUpperCase(),
    };
  },
});
