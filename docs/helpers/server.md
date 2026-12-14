# `server()`

`server()` defines server-only RPC functions (database queries, secret API calls, filesystem operations) that execute directly on the server during SSR, hydrate automatically into `window.__XANIX_DATA__.states`, and run over `POST /__xanix__/server/:id` on subsequent client calls.

```ts
import { server } from "xanix";
```

---

## Signature & Returned Handle

```ts
const fn = server(async (args?: Record<string, any>) => {
  // Runs ONLY on the server; stripped from client bundles
  return result;
});
```

Every `server()` function returns a `handle` with:

| Property / Method | Type | Description |
| --- | --- | --- |
| `fn(args?, cacheOpt?)` | `Promise<any>` | Invokes the server function. Pass optional `CacheOptions` (`{ ttl, tags }`) as the second argument to cache results via `cache()`. |
| `fn.id` | `string` | Deterministic compile-time handler ID injected by Rolldown's `callbackReplacer`. |
| `fn.getDataId(args?)` | `(args?: any) => string` | Returns the `ctx.states` hydration key (`uid("server_" + id + "_" + JSON.stringify(args))`). |
| `fn.revalidate()` | `() => Promise<void>` | Calls `cache.invalidate([fn.id])` to invalidate all cached outputs for this function. |

---

## Execution Flow (SSR → Hydration → Client RPC)

1. **On SSR (`IS_SSR === true`)**:
   - Executes `handler(args)` on the server.
   - Automatically writes the returned value into `ctx.states.set(dataId, data)` so it travels to the browser in `window.__XANIX_DATA__.states`.
2. **First Call on Client (`IS_SSR === false`)**:
   - If `ctx.states.has(dataId)` is true and hasn't been consumed yet, returns the hydrated SSR value immediately with **zero extra network request** and marks it consumed.
3. **Subsequent Calls on Client**:
   - Sends `POST /__xanix__/server/:id` (same-origin verified) with `{ args }` and returns `result.value`.

---

## Example: Server RPC with SSR Hydration & Caching

```tsx
// app/dashboard/page.tsx
import { server, context } from "xanix";

const getMetrics = server(async (args?: { period?: string }) => {
  const period = args?.period ?? "7d";
  // Safe: stripped from client bundles
  const stats = await db.analytics.summary(period);
  return { period, totalUsers: stats.users };
});

const useServerData = (fn: any, args?: Record<string, any>) => {
  if (IS_SSR) return fn(args);
  return context().states.get(fn.getDataId(args));
};

export default function DashboardPage() {
  const initial = useServerData(getMetrics, { period: "7d" });

  return (
    <div>
      <p>Users (7d): {initial?.totalUsers}</p>
      <button
        onClick={async () => {
          const fresh = await getMetrics({ period: "30d" }, { ttl: 60_000 });
          console.log("30d metrics:", fresh);
        }}
      >
        Load 30d (Cached 60s)
      </button>
      <button onClick={() => getMetrics.revalidate()}>
        Revalidate Metrics
      </button>
    </div>
  );
}
```
