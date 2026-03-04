# Agents

## App Structure

### Stack

- Generally: Typescript
- Frontend: React, Tailwind CSS, shadcn/ui (Base UI), TanStack Router, TanStack Query, Zustand, Lucide React
- UI Components: Always use the official shadcn/ui Base UI components from the shadcn registry (`ui.shadcn.com/r/styles/base-nova/`). Do not use the third-party `@basecn` registry or Radix UI primitives directly. When adding a new UI primitive, fetch it from the official shadcn Base UI registry and replace `IconPlaceholder` refs with actual lucide-react icons.
- Database: Convex
- Backend: Convex

Always use Convex with TanStack Query via `@convex-dev/react-query` as the default data fetching approach. This enables client-side caching so that remounting components shows stale data instantly instead of waiting for a WebSocket reconnection — eliminating loading spinners on navigation. Use `convexQuery()` with `useQuery` for reads and `useConvexMutation()` with `useMutation` for writes. See `apps/web/src/examples/tanstack-query-example.ts` for patterns. For external (non-Convex) APIs, use standard TanStack Query with explicit `staleTime` and `retry` per-query.

## Rules

### General

- Try to DRY the code as much as possible by creating or reusing utils and smaller components
- Follow the single responsibility principle and provide functions with their own file grouped logically in folders.
- Always provide detailed JSDOC for types, functions, components, etc.
- Be generous with comments and documentation.
- Always run `bun run typecheck` and `bun run lint` after refactoring to ensure type safety and code quality.

### Typescript

- Never cast to 'any'
- Do not add extra defensive check or try/catch blocks unless absolutely necessary
- When defining interfaces, put JSDoc comments above the interface definition using @property tags, instead of above each individual property
- Always run `bun run typecheck` after coding.
- Fix type errors in the best effort way, don't use any @ts-ignore or @ts-expect-error comments, avoid "any" types.
- Favor using type-safe solutions with type safe SDK, libraries and tools.
- Fetch types from @types if needed if the library doesn't provide types by default.

### React

- Follow React best practices.
- Separate big components into smaller ones to avoid rerendering of the whole component when only a part of it changes
- Avoid rendering multiple components in a single file
- Always create custom hooks when using Tanstack Query, Zustand, useEffect, etc. and give them a descriptive name
- Avoid inline styles and use tailwind classes instead
- No need to bother with SSR hydration error as we don't use SSR in this project. Optimize for SPA using tanstack router.
- Avoid memoization as we are using the React Compiler to automatically optimize the code (no need for useMemo or useCallback).

### TanStack Router & Data Fetching

#### Component Structure

- **main** – Renders the overall UI and layout.
- **stateful** – Uses React Query/Zustand via custom hooks to fetch data and passes results to the UI layer.
- **ui** – Receives props from the stateful component and renders presentational elements.

**Best Practices:**

- **Fetch at the lowest level:** Place data fetching in the stateful component, then pass data down to the UI component. This minimizes unnecessary rerenders when only a subset of the UI updates.
- **Component isolation:** Avoid having multiple major components per file for maintainability and to optimize rendering.

#### URL State Management with TanStack Router

- Manage shareable or persistent state (such as tabs, filters, pagination, selected items) with TanStack Router’s URL search params.
- Use `validateSearch` for parsing and validation.
- Access and update with `useNavigate` and `Route.useSearch()`.
- Keep ephemeral/local UI state (e.g., open popovers, input search terms) in local component state.

### Linting

Always run `bun run lint` after refactoring to ensure code quality.
When linting for a specific linting rule, refer to the documentation in `documentation/linting/` for more information.
