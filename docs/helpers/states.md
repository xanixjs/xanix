# `states()`

`states()` provides a request-scoped key-value store for passing data computed on the server (in `resolveApp`, `middleware.ts`, `props.ts`, `server()`, or SSR components) directly down to client components during hydration and SPA navigation.

```ts
import { states } from "xanix";
```

---

## API Reference

| Method | Signature | Behavior |
| --- | --- | --- |
| `set` | `(key: string, value: unknown) => void` | **Server-only (`IS_SSR === true`)**: Writes to `context().states`. On the client (`IS_SSR === false`), `states().set()` is a **no-op**. |
| `get` | `(key: string) => unknown` | Reads a state value from `context().states` on both SSR and client. |
| `all` | `() => Record<string, unknown>` | Returns a plain object copy of all hydrated states (`Object.fromEntries(ctx.states)`). |

---

## How Hydration Works

1. During SSR (or `x-xanix-fetch: true` SPA requests), anything written via `states().set(key, val)` or `ctx.states.set(key, val)` is serialized by `XanixDocument` into `window.__XANIX_DATA__.states`.
2. On the client, `context()` loads `window.__XANIX_DATA__.states` into the client `Context.states` `Map`.
3. Note that values in `states` must be **JSON-serializable** (objects, arrays, strings, numbers, booleans, `null`).
4. Both `session()` (`_session_<id>`) and `server()` (`uid("server_...")`) use `ctx.states` internally to hydrate authenticated users and initial server RPC results without extra network calls.

---

## Example: Passing Middleware Auth/Tenant Info to Pages

```ts
// app/middleware.ts
import { states } from "xanix";

export default function middleware() {
  // Runs on server only
  states().set("requestRegion", "ap-southeast-1");
}
```

```tsx
// app/page.tsx
import { states } from "xanix";

export default function HomePage() {
  const st = states();
  const region = st.get("requestRegion") as string;

  return <p>Served from region: {region}</p>;
}
```
