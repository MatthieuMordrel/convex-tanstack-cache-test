import type { Infer } from "convex/values";
import { v } from "convex/values";
import type { MutationCtx } from "./_generated/server";
import { action, mutation, query } from "./_generated/server";
import schema, { profileFields } from "./schema";

/**
 * Full profile validator derived from schema-exported fields.
 * This keeps runtime validation and TypeScript inference in sync.
 */
const profileValidator = v.object(profileFields);

/**
 * Runtime validator for a partial profile settings patch.
 */
const profileSettingsPatchValidator = v.object({
  theme: v.optional(profileFields.settings.fields.theme),
  emailNotifications: v.optional(v.boolean()),
});

/**
 * Runtime validator that represents an external payload.
 * External payloads are where runtime validation pays off most.
 */
const externalProfilePayloadValidator = v.object({
  name: v.string(),
  role: v.optional(v.string()),
  bioText: v.optional(v.string()),
  wantsEmails: v.optional(v.boolean()),
});

/**
 * Strict return validator used for response contracts.
 * It intentionally omits internal/sensitive fields.
 */
const profilePreviewReturnValidator = v.object({
  profileId: v.id("profiles"),
  displayName: v.string(),
  role: profileFields.role,
  theme: profileFields.settings.fields.theme,
  hasBio: v.boolean(),
});

/**
 * Type inferred directly from runtime validator.
 */
type ProfileInput = Infer<typeof profileValidator>;

/**
 * Type inferred from the external payload validator.
 */
type ExternalProfilePayload = Infer<typeof externalProfilePayloadValidator>;

/**
 * Normalized shape used before inserting into the database.
 */
type NormalizedProfileInput = ProfileInput;

/**
 * Create a profile with full argument validation and inferred argument types.
 * This is the baseline "simple + safe" pattern for most mutations.
 */
export const createProfile = mutation({
  args: profileFields,
  returns: v.id("profiles"),
  handler: async (ctx, args) => {
    return insertProfile(ctx, args);
  },
});

/**
 * List profiles by role.
 * No return validator here on purpose: this keeps code concise when returning
 * trusted internal shapes directly from Convex.
 */
export const listProfilesByRole = query({
  args: {
    role: schema.tables.profiles.validator.fields.role,
  },
  handler: async (ctx, args) => {
    return ctx.db
      .query("profiles")
      .withIndex("by_role", (q) => q.eq("role", args.role))
      .order("desc")
      .collect();
  },
});

/**
 * Patch profile settings using an explicit partial validator.
 * This is useful for patch-style mutations where callers send subsets.
 */
export const patchProfileSettings = mutation({
  args: {
    profileId: v.id("profiles"),
    patch: profileSettingsPatchValidator,
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const current = await ctx.db.get(args.profileId);
    if (!current) {
      throw new Error("Profile not found.");
    }
    await ctx.db.patch(args.profileId, {
      settings: {
        theme: args.patch.theme ?? current.settings.theme,
        emailNotifications:
          args.patch.emailNotifications ?? current.settings.emailNotifications,
      },
    });
    return null;
  },
});

/**
 * Return a strict preview contract.
 * This is where return validators shine: exact shape and no accidental leaks.
 */
export const getProfilePreview = query({
  args: {
    profileId: v.id("profiles"),
  },
  returns: profilePreviewReturnValidator,
  handler: async (ctx, args) => {
    const profile = await ctx.db.get(args.profileId);
    if (!profile) {
      throw new Error("Profile not found.");
    }
    return {
      profileId: profile._id,
      displayName: profile.name,
      role: profile.role,
      theme: profile.settings.theme,
      hasBio: Boolean(profile.bio?.trim()),
    };
  },
});

/**
 * Action example that normalizes untrusted/external payloads.
 * It validates input and transforms it to your source-of-truth model.
 */
export const importExternalProfile = action({
  args: {
    payload: externalProfilePayloadValidator,
  },
  returns: v.object({
    normalizedProfile: profileValidator,
    recommendation: v.string(),
  }),
  handler: async (_ctx, args) => {
    const normalizedProfile = normalizeExternalPayload(args.payload);
    return {
      normalizedProfile,
      recommendation:
        "Validated and normalized at the action boundary. Persist via mutation if desired.",
    };
  },
});

/**
 * Insert helper to share logic and keep mutations lean.
 */
async function insertProfile(
  ctx: MutationCtx,
  profile: ProfileInput,
) {
  return ctx.db.insert("profiles", profile);
}

/**
 * Normalize untrusted external payloads into canonical schema fields.
 */
function normalizeExternalPayload(
  payload: ExternalProfilePayload,
): NormalizedProfileInput {
  return {
    name: payload.name.trim(),
    role: normalizeRole(payload.role),
    bio: payload.bioText?.trim() || undefined,
    settings: {
      theme: "dark",
      emailNotifications: payload.wantsEmails ?? true,
    },
  };
}

/**
 * Convert free-form external role values to a strict schema union.
 */
function normalizeRole(
  role: ExternalProfilePayload["role"],
): ProfileInput["role"] {
  if (role === "admin" || role === "member" || role === "guest") {
    return role;
  }
  return "member";
}
