import { useCreateTypesafetyProfile } from "@/hooks/use-create-typesafety-profile";
import { useCreateHelperProfile } from "@/hooks/use-create-helper-profile";
import { useHelperProfileSummaries } from "@/hooks/use-helper-profile-summaries";
import { useInspectHelperProfileDocument } from "@/hooks/use-inspect-helper-profile-document";
import { useImportExternalProfile } from "@/hooks/use-import-external-profile";
import { usePatchHelperProfile } from "@/hooks/use-patch-helper-profile";
import { usePatchProfileSettings } from "@/hooks/use-patch-profile-settings";
import { useTypesafetyProfilePreview } from "@/hooks/use-typesafety-profile-preview";
import { useTypesafetyProfiles } from "@/hooks/use-typesafety-profiles";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import type { FunctionArgs } from "convex/server";
import { api } from "@repo/convex";

type ProfileRole = "admin" | "member" | "guest";
type ProfilePreviewArgs = FunctionArgs<typeof api.typesafetyLab.getProfilePreview>;
type ProfileId = ProfilePreviewArgs["profileId"];

/**
 * Route with a hands-on playground for Convex validators and TypeScript.
 */
export const Route = createFileRoute("/typesafety")({
  validateSearch: (search: Record<string, unknown>) => ({
    role: parseRole(search.role),
  }),
  component: TypesafetyLabPage,
});

/**
 * Stateful playground page that lets you exercise query/mutation/action paths.
 */
function TypesafetyLabPage() {
  const { role } = Route.useSearch() as { role: ProfileRole };
  const navigate = Route.useNavigate();
  const [name, setName] = useState("Ada Lovelace");
  const [bio, setBio] = useState("Loves predictable runtime contracts.");
  const [selectedProfileId, setSelectedProfileId] = useState<ProfileId | null>(null);

  const profilesQuery = useTypesafetyProfiles(role);
  const previewQuery = useTypesafetyProfilePreview(selectedProfileId);
  const createProfile = useCreateTypesafetyProfile();
  const patchProfileSettings = usePatchProfileSettings();
  const importExternalProfile = useImportExternalProfile();
  const helperSummaries = useHelperProfileSummaries();
  const createHelperProfile = useCreateHelperProfile();
  const patchHelperProfile = usePatchHelperProfile();
  const inspectHelperProfileDocument = useInspectHelperProfileDocument();

  /**
   * Keep role search params type-safe and shareable in the URL.
   */
  function setRole(nextRole: ProfileRole) {
    navigate({
      search: { role: nextRole },
    });
  }

  /**
   * Create a profile via the schema-derived validator fields.
   */
  function handleCreateProfile() {
    createProfile.mutate(
      {
        name,
        role,
        bio,
        settings: {
          theme: "dark",
          emailNotifications: true,
        },
      },
      {
        onSuccess: (profileId) => {
          setSelectedProfileId(profileId);
        },
      },
    );
  }

  /**
   * Import profile through an action to demonstrate boundary normalization.
   */
  function handleActionImport() {
    importExternalProfile.mutate({
      payload: {
        name: `${name} (external)`,
        role: "super-admin",
        bioText: bio,
        wantsEmails: false,
      },
    });
  }

  /**
   * Demonstrate a patch-like partial update with optional fields.
   */
  function handleToggleTheme() {
    if (!selectedProfileId || !previewQuery.data) {
      return;
    }
    patchProfileSettings.mutate({
      profileId: selectedProfileId,
      patch: {
        theme: previewQuery.data.theme === "dark" ? "light" : "dark",
      },
    });
  }

  /**
   * Create a profile via helper-derived validators (`omit(vv.doc(...).fields)`).
   */
  function handleHelperCreate() {
    createHelperProfile.mutate({
      name: `${name} (helpers)`,
      role,
      bio,
      settings: {
        theme: "light",
        emailNotifications: false,
      },
    });
  }

  /**
   * Patch the selected profile using helper-generated `partial(...)` validators.
   */
  function handleHelperPatch() {
    if (!selectedProfileId) {
      return;
    }
    patchHelperProfile.mutate({
      profileId: selectedProfileId,
      patch: {
        bio: `${bio} [patched by helpers]`,
      },
    });
  }

  /**
   * Validate a full profile document through `doc(schema, "profiles")`.
   */
  function handleHelperInspect() {
    if (!selectedProfileId || !helperSummaries.data) {
      return;
    }
    const profile = helperSummaries.data.find(
      (entry) => entry._id === selectedProfileId,
    );
    if (!profile) {
      return;
    }
    inspectHelperProfileDocument.mutate({
      profile: {
        ...profile,
        bio: "Validated as full document payload by helper doc().",
      },
    });
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-4">
        <h2 className="mb-1 text-lg font-semibold text-white">
          Convex Validators + TypeScript Lab
        </h2>
        <p className="text-sm text-zinc-400">
          Compare three patterns: schema-derived args, strict return contracts, and action boundary normalization.
        </p>
      </div>

      <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-4">
        <h3 className="mb-3 text-sm font-semibold text-zinc-200">1) Query + Mutation (shared schema validators)</h3>
        <div className="mb-3 flex flex-wrap gap-2">
          <RoleButton role={role} value="admin" onClick={setRole} />
          <RoleButton role={role} value="member" onClick={setRole} />
          <RoleButton role={role} value="guest" onClick={setRole} />
        </div>

        <div className="mb-3 grid grid-cols-1 gap-2 md:grid-cols-2">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="rounded border border-zinc-600 bg-zinc-800 px-3 py-2 text-sm text-white"
            placeholder="Profile name"
          />
          <input
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            className="rounded border border-zinc-600 bg-zinc-800 px-3 py-2 text-sm text-white"
            placeholder="Bio"
          />
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCreateProfile}
            className="rounded bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Create Profile (mutation)
          </button>
          <button
            type="button"
            onClick={handleActionImport}
            className="rounded bg-purple-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-purple-500"
          >
            Import External Payload (action)
          </button>
          <button
            type="button"
            onClick={handleToggleTheme}
            className="rounded bg-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-100 hover:bg-zinc-600"
          >
            Toggle Theme via Partial Patch
          </button>
        </div>

        <p className="mb-2 text-xs text-zinc-500">
          Current filter role: <span className="text-zinc-300">{role}</span>
        </p>

        <div className="space-y-2">
          {profilesQuery.data?.map((profile) => (
            <button
              key={profile._id}
              type="button"
              onClick={() => setSelectedProfileId(profile._id)}
              className="flex w-full items-center gap-2 rounded border border-zinc-700 bg-zinc-800 px-3 py-2 text-left text-sm text-zinc-200 hover:border-blue-500"
            >
              <span className="font-semibold">{profile.name}</span>
              <span className="rounded bg-zinc-700 px-2 py-0.5 text-xs">{profile.role}</span>
              <span className="text-xs text-zinc-400">{profile.settings.theme}</span>
            </button>
          ))}
          {profilesQuery.data?.length === 0 && (
            <p className="text-sm text-zinc-500">
              No profiles for this role yet. Create one above.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-4">
        <h3 className="mb-2 text-sm font-semibold text-zinc-200">2) Strict Return Contract Preview</h3>
        <p className="mb-3 text-xs text-zinc-500">
          This query uses a <code>returns</code> validator so the response shape is exact at runtime.
        </p>
        <pre className="overflow-x-auto rounded bg-zinc-800 p-3 text-xs text-zinc-300">
          {JSON.stringify(previewQuery.data ?? null, null, 2)}
        </pre>
      </div>

      <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-4">
        <h3 className="mb-2 text-sm font-semibold text-zinc-200">3) Action Boundary Normalization</h3>
        <p className="mb-3 text-xs text-zinc-500">
          The action accepts looser external input but returns a strict normalized contract.
        </p>
        <pre className="overflow-x-auto rounded bg-zinc-800 p-3 text-xs text-zinc-300">
          {JSON.stringify(importExternalProfile.data ?? null, null, 2)}
        </pre>
      </div>

      <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-4 text-xs text-zinc-400">
        <p className="mb-2 font-semibold text-zinc-200">4) Advanced Variant: convex-helpers</p>
        <div className="mb-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleHelperCreate}
            className="rounded bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600"
          >
            Helper Create (omit + typedV.doc)
          </button>
          <button
            type="button"
            onClick={handleHelperPatch}
            className="rounded bg-emerald-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            Helper Patch (partial)
          </button>
          <button
            type="button"
            onClick={handleHelperInspect}
            className="rounded bg-emerald-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            Helper Action Inspect (doc)
          </button>
        </div>
        <pre className="mb-3 overflow-x-auto rounded bg-zinc-800 p-3 text-xs text-zinc-300">
          {JSON.stringify(helperSummaries.data ?? null, null, 2)}
        </pre>
        <pre className="overflow-x-auto rounded bg-zinc-800 p-3 text-xs text-zinc-300">
          {JSON.stringify(inspectHelperProfileDocument.data ?? null, null, 2)}
        </pre>
      </div>

      <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-4">
        <h3 className="mb-2 text-sm font-semibold text-zinc-200">5) Decision Matrix (what to pick)</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs text-zinc-300">
            <thead>
              <tr className="border-b border-zinc-700 text-zinc-400">
                <th className="px-2 py-2 font-semibold">Scenario</th>
                <th className="px-2 py-2 font-semibold">Recommended pattern</th>
                <th className="px-2 py-2 font-semibold">Why</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-zinc-800">
                <td className="px-2 py-2">Simple query/mutation on trusted schema data</td>
                <td className="px-2 py-2">Native Convex args + inference</td>
                <td className="px-2 py-2">Lowest complexity, minimal boilerplate</td>
              </tr>
              <tr className="border-b border-zinc-800">
                <td className="px-2 py-2">Public/strict response contract</td>
                <td className="px-2 py-2">Add <code>returns</code> validator</td>
                <td className="px-2 py-2">Exact runtime shape, prevents accidental field leaks</td>
              </tr>
              <tr className="border-b border-zinc-800">
                <td className="px-2 py-2">Patch/update with partial fields</td>
                <td className="px-2 py-2">`partial(...)` (helpers) or explicit optional object</td>
                <td className="px-2 py-2">Safer than ad-hoc patch typing, scales with schema changes</td>
              </tr>
              <tr className="border-b border-zinc-800">
                <td className="px-2 py-2">Need full document validator including system fields</td>
                <td className="px-2 py-2"><code>doc(schema, "table")</code></td>
                <td className="px-2 py-2">Avoid manually repeating `_id` and `_creationTime`</td>
              </tr>
              <tr>
                <td className="px-2 py-2">Large codebase with many shared validators</td>
                <td className="px-2 py-2"><code>typedV</code> + <code>pick/omit</code> + shared field objects</td>
                <td className="px-2 py-2">Single source of truth and lower drift over time</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-4 text-xs text-zinc-400">
        <p className="mb-2 font-semibold text-zinc-200">Where to inspect in IDE</p>
        <p>
          Backend module: <code>packages/convex/convex/typesafetyLab.ts</code>
        </p>
        <p>
          Shared validators: <code>packages/convex/convex/schema.ts</code>
        </p>
        <p>
          Helper-based module: <code>packages/convex/convex/typesafetyLabHelpers.ts</code>
        </p>
      </div>
    </div>
  );
}

/**
 * Parse unknown search input into a strict role union.
 */
function parseRole(value: unknown): ProfileRole {
  if (value === "admin" || value === "member" || value === "guest") {
    return value;
  }
  return "member";
}

/**
 * Reusable role selector button.
 */
function RoleButton({
  role,
  value,
  onClick,
}: {
  role: ProfileRole;
  value: ProfileRole;
  onClick: (role: ProfileRole) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onClick(value)}
      className={`rounded px-3 py-1.5 text-xs font-semibold ${
        role === value
          ? "bg-blue-600 text-white"
          : "bg-zinc-700 text-zinc-200 hover:bg-zinc-600"
      }`}
    >
      {value}
    </button>
  );
}
