# `context()`

`context()` gives you unified access to the current HTTP request, URL, parameters, cookies, headers, shared SSR states, and response builders—working seamlessly on both the **server (`IS_SSR === true`)** and the **browser client (`IS_SSR === false`)**.

```ts
import { context } from "xanix";
```

---

## How It Works on Server vs. Client

| Environment | Source |
| --- | --- |
| **SSR / Server** (`IS_SSR === true`) | Reads the active `xanout` `Context` from `AsyncLocalStorage` (`__XANIX_ROUTER__.context()`), safe under concurrent requests. Calling `context()` outside an active request throws an error. |
| **Browser Client** (`IS_SSR === false`) | Reconstructs a `xanout` `Context` from `window.__XANIX_DATA__` and `document.cookie`, populated with `ctx.title`, `ctx.route`, `ctx.app`, `ctx.props`, `ctx.cookies`, and `ctx.states`. |

---

## Properties

| Property | Type | Description |
| --- | --- | --- |
| `ctx.request` | `Request` | Web-standard `Request` object (`GET` request reconstructed from `window.__XANIX_DATA__.path` on client). |
| `ctx.method` | `string` | Uppercase HTTP method (`"GET"`, `"POST"`, etc.). |
| `ctx.url` | `URL` | Parsed `URL` instance for the current request. |
| `ctx.query` | `URLSearchParams` | Shortcut for `ctx.url.searchParams`. |
| `ctx.pathname` | `string` | Current request pathname (relative to `basePath` when mounted). |
| `ctx.basePath` | `string` | Matched mount base path (e.g. `""` or `"/admin"`). |
| `ctx.params` | `Map<string, string>` | Dynamic route parameters (e.g. `ctx.params.get("id")` for `/users/:id`). |
| `ctx.headers` | `HeaderJar` | Request headers (`.get()`) and queued outgoing response headers (`.set()`, `.append()`, `.delete()`). |
| `ctx.cookies` | `Cookies` | Request cookie reader/writer (`get`, `has`, `all`, `set`, `delete`). |
| `ctx.states` | `Map<string, unknown>` | Request-scoped state map shared from SSR down to the client. |
| `ctx.title` | `string \| undefined` | *(Client)* Document title from `window.__XANIX_DATA__`. |
| `ctx.route` | `string \| undefined` | *(Client)* Matched route pattern (e.g. `"/blog/:slug"`). |
| `ctx.app` | `string \| undefined` | *(Client)* Active app group name (e.g. `"admin"`, `"default"`). |
| `ctx.props` | `Record<string, any>` | *(Client)* Serialized server `props.ts` data. |

---

## Server Methods

### `ctx.body<T>()`

Parses the incoming request body based on `Content-Type`. **Can only be consumed once** (a second call throws `TypeError`):
- `application/json` / `*+json` → parsed JSON (`undefined` if empty)
- `application/x-www-form-urlencoded` → plain object (repeated keys become string arrays)
- `multipart/form-data` → `FormData`
- `text/*`, `*xml`, `*javascript`, or missing `Content-Type` → `string`
- Anything else → `ArrayBuffer`
- No body (`req.body === null`) → `undefined`

```ts
// app/api/posts/route.ts
import { context } from "xanix";

export async function POST() {
  const ctx = context();
  const data = await ctx.body<{ title: string; published?: boolean }>();
  return ctx.success(data, 201);
}
```

### `ctx.send(body?, init?)`

Smart response builder where `body` determines the default `Content-Type` and status (`init` can be a status number or `ResponseInit`):
- `Response` → returned (merging `init` headers/status if provided)
- `null` / `undefined` → empty body, status `204`
- `Error` → JSON `{ success: false, error: err.message }`, status `500`
- `string` → `text/html` if it starts with `<`, otherwise `text/plain`
- `number` / `boolean` / plain objects / arrays → JSON (`application/json; charset=utf-8`)
- `ReadableStream`, `AsyncIterable`, `Blob`, `ArrayBuffer`, typed arrays, `FormData`, `URLSearchParams` → streamed/sent directly

### `ctx.redirect(url, status = 302)`

Returns a redirect `Response` (valid statuses: `301`, `302`, `303`, `307`, `308`; any other status throws `RangeError`).

### `ctx.success(data?, init?)` & `ctx.error(message?, init?)`

- `ctx.success(data, 200)` → `{ "success": true, "data": ... }` (`data` omitted when `undefined`)
- `ctx.error("Not found", 404)` → `{ "success": false, "error": "Not found" }` (default status `500`)

---

## Examples Across Layers

### In `props.ts`

```ts
import { context } from "xanix";

export async function props() {
  const ctx = context();
  return {
    slug: ctx.params.get("slug"),
    preview: ctx.query.get("preview") === "1",
  };
}
```

### In `middleware.ts`

```ts
import { context } from "xanix";

export default function middleware() {
  const ctx = context();
  if (!ctx.headers.get("authorization")) {
    return ctx.error("Unauthorized", 401);
  }
  ctx.states.set("requestId", crypto.randomUUID());
}
```
