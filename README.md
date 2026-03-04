# Convex × TanStack Query: Subscription vs Cache Lifetime Test

Test harness to demonstrate the coupling between WebSocket subscription lifetime and cache retention in the `@convex-dev/react-query` adapter.

## The Issue

The adapter ties **subscription lifetime** to **cache retention** via a single `gcTime` parameter:

- When `gcTime` expires → subscription drops AND data is evicted simultaneously
- There's no way to get a **stale-while-revalidate** pattern (keep stale data, drop subscription)

## Setup

```bash
bun install
cd packages/convex && bunx convex dev   # first-time: sets up Convex deployment
# In another terminal:
bun run dev
```

## How to Test

1. Open the app at `http://localhost:3000`
2. Navigate to **#general** → sends "added" + "observerAdded" events
3. Send a few messages to populate data
4. Navigate to **Empty Page** → "observerRemoved" fires, subscription stays alive
5. Watch the **Cache Inspector** sidebar: data stays, observer count = 0
6. Wait 15 seconds (gcTime) → "removed" fires → data AND subscription both gone
7. Navigate back to **#general** → loading state, no stale data

## What You'll See

### Current behavior (gcTime = 15s)

```
0–15s after unmount: subscription alive, data in cache, instant remount
15s+:               BOTH subscription AND data gone → loading flash
```

### Proposed behavior (not yet implemented)

```
staleTime: 10s    → drop subscription 10s after unmount
gcTime: 5min      → keep stale data in cache for 5 minutes

0–10s:   subscription alive, data fresh, instant remount
10s–5m:  subscription dropped, stale data shown instantly, re-subscribe in background
5m+:     cache evicted, loading state on remount
```

## Diagnostic Tools

- **Cache Inspector** (right sidebar): Shows real-time state of all Convex query cache entries
- **Event Log** (right sidebar): Logs all TanStack Query cache events (added, removed, observerAdded, observerRemoved, updated)
- **React Query Devtools** (bottom panel): Standard TanStack Query devtools for deeper inspection

## Adjusting gcTime

Edit `apps/web/src/lib/query-client.ts` and change the `gcTime` value:

```ts
gcTime: 15_000,  // Change this to test different durations
```
