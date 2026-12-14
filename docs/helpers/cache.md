# `cache()`

`cache()` wraps expensive server functions (database queries, external API calls, heavy computations) with TTL, tag-based invalidation, full-store purge, and pluggable storage backends (`memory`, `filesystem`, `redis`, or custom `CacheStore`)—callable seamlessly from both SSR and browser clients.

```ts
import { cache } from "xanix";
```

---

## Signature & Options

```ts
function cache<T extends Handler>(
  handler: T,
  options?: number | CacheOptions,
): Cached<T>;
```

- Passing a number shorthand (`cache(fn, 60_000)`) sets `{ ttl: 60_000 }`.
- During bundling, Rolldown's `callbackReplacer` injects a deterministic compile-time ID so client bundles strip `handler` and proxy calls to `POST /__xanix__/cache/:id`.

### `CacheOptions`

| Option | Type | Description |
| --- | --- | --- |
| `ttl` | `number` | Time-to-live in **milliseconds** (`0` disables caching unless overridden per call). |
| `tags` | `string[] \| ((args: Record<string, any>) => string[])` | Static tags or dynamic tag builder from call `args`. |
| `storage` | `{ name: "memory" \| "filesystem" \| "redis"; options?: ... }` | Optional storage config (usually configured globally in `xanix.config.ts`). |

### Per-Call Overrides

Every wrapped function accepts optional per-call keys alongside your arguments:

```ts
await getProducts({ category: "shoes", ttl: 10_000, cacheKey: "shoes:v2" });
```

---

## How `cache()` Executes

1. **On SSR (`IS_SSR === true`)**:
   - Computes effective TTL (`args.__cache?.ttl ?? options.ttl ?? config.cache.ttl`).
   - If `ttl === 0` or `config.cache.cache === false`, executes `handler(args)` directly without storing.
   - Hashes key (`uuid(rawKey)` where `rawKey` is `${id}:${JSON.stringify(restArgs)}` or custom override).
   - Checks `store.get(cacheKey)` → returns cached value on hit, or computes `handler(args)` and writes `store.set(cacheKey, value, ttl, tags)` on miss.
2. **On Client (`IS_SSR === false`)**:
   - Sends `POST /__xanix__/cache/:id` (same-origin verified) with `{ args }` and returns `result.value`.

---

## Invalidation & Purge

```ts
import { cache } from "xanix";

// Invalidate all entries tagged with any of these strings (SSR or client)
await cache.invalidate(["products", "cat:shoes"]);

// Clear the entire cache store (SSR or client)
await cache.purge();
```

- **On SSR**: Calls `store.invalidate(tags)` / `store.clear()` directly.
- **On Client**: Sends `POST /__xanix__/cache/invalidate` or `POST /__xanix__/cache/purge` (same-origin protected).

> **Security Tip:** Add auth middleware in front of `/__xanix__/cache/purge` and `/__xanix__/cache/invalidate` if untrusted visitors should not be able to clear server caches from the browser.

---

## Storage Backends (`xanix.config.ts`)

### 1. Memory Store (Default)

```ts
cache: {
  ttl: 30_000,
  storage: { name: "memory", options: { limit: 100 } },
}
```
- In-process LRU `Map` (evicts least-recently-used key when `size >= limit`; default `limit: 100`).

### 2. Filesystem Store

```ts
cache: {
  ttl: 30_000,
  storage: { name: "filesystem", options: { dir: ".xanix/.cache" } },
}
```
- Persists entries as `<key>.json` + `meta.json` with atomic `.tmp` + `renameSync` writes and LRU ordering.

### 3. Redis Store (`ioredis`)

```ts
cache: {
  ttl: 30_000,
  storage: {
    name: "redis",
    options: { url: process.env.REDIS_URL, prefix: "xanix:" }, // or pass an existing `client`
  },
}
```
- Lazy-loads `ioredis` only when `"redis"` is selected; uses `PX` millisecond expiry and `SCAN` (`COUNT 200`) for `clear()` and `invalidate()`.

### 4. Custom `CacheStore`

Implement `get`, `set`, `delete`, `clear`, and `invalidate` for custom stores (SQLite, Cloudflare KV, Memcached, etc.).

---

## Page `props.ts` Caching

Export `cache` from any `props.ts` to cache SSR and SPA navigation props per request key:

```ts
// app/products/props.ts
export const cache = {
  revalidate: 300, // seconds (or `ttl: 300_000` in ms)
  tags: ["products"],
};

export async function props() {
  return { items: await loadProducts() };
}
```

Xanix hashes the HTTP method, sorted URL, allowlisted headers (`accept-language`, `authorization`, `content-type`, `cookie`, `range`), non-GET body, and **app group prefix (`${appName}:...`)** so cached props never leak across multi-app boundaries.
