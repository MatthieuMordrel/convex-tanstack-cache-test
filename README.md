# Convex × TanStack Query: Subscription vs Cache Lifetime Test

Minimal reproduction app demonstrating how `@convex-dev/react-query` couples WebSocket subscription lifetime with TanStack Query cache retention via a single `gcTime` parameter — making the stale-while-revalidate pattern impossible.

Related issue: [Decouple subscription lifetime from cache retention (stale-while-revalidate)](https://github.com/get-convex/convex-helpers/issues/XXX)

## The Problem

The Convex adapter uses TanStack Query's `"removed"` cache event to call `unsubscribe()`. This means `gcTime` controls **both**:

1. How long the Convex WebSocket subscription stays alive after unmount
2. How long cached data is retained

There's no way to drop the subscription early (save bandwidth) while keeping stale data in cache (avoid loading flash on remount).

## Setup

```bash
bun install
cd packages/convex && bunx convex dev   # first-time: sets up Convex deployment
# In another terminal:
bun run dev
```

Open `http://localhost:3000`.

## How to Reproduce

`gcTime` is set to **15 seconds** for quick feedback.

1. Navigate to **#general** — observe `ADDED` + `OBS +` events in the Event Log
2. Send a few messages so there's data in the cache
3. Navigate to **Empty Page** — `OBS −` fires (observers: 0), but data stays in cache
4. Watch the **Cache Inspector**: status = success, observers = 0, data age ticking up
5. **Wait 15 seconds** — `REMOVED` fires: subscription dropped AND data evicted simultaneously
6. Navigate back to **#general** — full loading state, no stale data shown, new subscription opened

Step 5→6 is the problem: with standard TanStack Query + REST, you'd see stale data instantly while refetching in the background. With the Convex adapter, you get a loading flash instead.

## What Decoupling Would Look Like

```ts
// Proposed (not yet supported):
convexQuery(api.messages.list, { channel: "general" }, {
  staleTime: 10_000,   // drop subscription 10s after unmount
  gcTime: 5 * 60_000,  // keep stale data in cache for 5 minutes
})

// 0–10s:   subscription alive, data fresh, instant remount
// 10s–5m:  subscription dropped, stale data shown instantly on remount,
//          new subscription opened in background
// 5m+:     cache evicted, loading state on remount
```

## Diagnostic Tools

The app includes a right sidebar with two panels:

### Event Log
Real-time log of TanStack Query cache events with color-coded badges and hover tooltips:
- **ADDED** (green) — cache entry created + Convex WebSocket subscription opened
- **REMOVED** (red) — cache evicted + subscription dropped (gcTime expired)
- **OBS +** (cyan) — a `useQuery()` hook mounted
- **OBS −** (yellow) — a `useQuery()` hook unmounted
- **UPDATED** (purple) — Convex pushed new data via WebSocket
- **OBS RESULT** (gray) — observer received updated result (noise, safe to ignore)

### Cache Inspector
Live view of all Convex query cache entries showing: status, fetch status, observer count, data age, staleness, staleTime, gcTime, and expandable raw data.

### React Query Devtools
Standard TanStack Query devtools available at the bottom of the page for deeper inspection.

## Adjusting gcTime

Edit `apps/web/src/lib/query-client.ts`:

```ts
gcTime: 15_000,  // Change this to test different durations
```

## Project Structure

```
apps/web/src/
├── components/
│   ├── cache-inspector.tsx    # Live cache state panel
│   ├── event-log.tsx          # Cache event logger
│   └── nav-bar.tsx            # Navigation between test pages
├── hooks/
│   ├── use-messages.ts        # useQuery wrapper for messages
│   ├── use-counter.ts         # useQuery wrapper for counter
│   ├── use-send-message.ts    # Mutation: send message
│   └── use-increment-counter.ts
├── lib/
│   ├── convex-queries.ts      # queryOptions using convexQuery()
│   ├── query-client.ts        # QueryClient with short gcTime
│   └── convex.ts              # ConvexReactClient
└── routes/
    ├── channel.tsx             # Messages page (subscribes to messages)
    ├── counter.tsx             # Counter page (subscribes to counter)
    ├── empty.tsx               # Empty page (no queries — for testing unmount)
    └── index.tsx               # Home page with test instructions

packages/convex/convex/
├── schema.ts                   # messages + counters tables
├── messages.ts                 # list, send, clear
└── counters.ts                 # get, increment, reset
```

## Tech Stack

- Convex (real-time backend)
- TanStack Query v5 + `@convex-dev/react-query` v0.1.0
- TanStack Router (file-based routing)
- React 19
- Tailwind CSS v4
- Bun
