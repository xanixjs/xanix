# 06 — Server & Runtime Integration (`xanix/server`)

Xanix does not lock you into a proprietary server. You own `server.ts` and mount `serve` from `"xanix/server"` into any Web-standard or Node-style HTTP server.

---

## `serve()` Signatures & Options

```ts
import { serve, type ServeOptions, type NotFoundInfo, type ResolveAppResult } from "xanix/server";

// Direct invocation:
serve(webRequest, options?);          // Bun, Deno, Cloudflare Workers -> Promise<Response | undefined>
serve(honoContext, options?);         // Hono -> Promise<Response | undefined>
serve(nodeReq, nodeRes, options?);    // Node http, Fastify (req.raw, reply) -> Promise<Response | undefined>

// Middleware factory:
const middleware = serve(options);    // Express app.use(serve(options)) or app.use(serve)
```

### `ServeOptions`

| Option | Type | Description |
| --- | --- | --- |
| `resolveApp` | `(ctx: Context) => string \| string[] \| null \| undefined \| Promise<...>` | Select active app group(s) per request in priority order. |
| `notFound` | `boolean` (default `true`) | Set `false` to disable Xanix's built-in 404 response and return `undefined` (or call Express `next()`). |
| `onNotFound` | `(info: NotFoundInfo) => Response \| void \| null \| Promise<...>` | Custom 404 handler receiving `{ request, pathname, renderLayout }`. Returning `void`/`null` continues downstream (`next()` in Express). |

---

## Request Execution Order Inside Xanix Router

1. **Static files (`applyStatics`)**:
   - `public/` served at `/`
   - `.xanix/static/*` served at `/.xanix/static/*`
   - `.xanix/assets/*` served at `/assets/*`
   - `node_modules/.xanix/*` served at `/__xmod/*` (`IS_DEV` only)
2. **Session decryption middleware (`applySession`)**:
   - Reads and decrypts registered `session()` cookies, populating `ctx.states`
3. **Internal endpoints**:
   - `POST /__xanix__/session/login`, `DELETE /__xanix__/session/logout`
   - `POST /__xanix__/cache/purge`, `/__xanix__/cache/invalidate`, `/__xanix__/cache/:id`
   - `POST /__xanix__/server/:id`
4. **App routing (`router.all("*")`)**:
   - Runs `resolveApp(ctx)` (if provided) → dispatches through cached `xanout` sub-routers (`base.dispatch(ctx)`)
   - Runs matching `middleware.ts` → `route.ts` / `page.*`
   - On unmatched paths: respects `notFound: false`, `onNotFound`, or renders the active app's root `/` layout with `notFound: true` (status `404`).

---

## Framework Examples

### 1. Express 5 (Node.js)

```ts
import express from "express";
import { serve } from "xanix/server";

const app = express();

app.get("/healthz", (_req, res) => res.json({ ok: true }));

app.use(
  serve({
    notFound: false,
    resolveApp: (ctx) => (ctx.headers.get("x-role") === "admin" ? "admin" : "user"),
  }),
);

app.use((req, res) => res.status(404).send(`Express 404: ${req.url}`));

app.listen(3000);
```

### 2. Hono (Bun, Node, Deno, Cloudflare Workers)

```ts
import { Hono } from "hono";
import { serve } from "xanix/server";

const app = new Hono();

app.get("/api/ping", (c) => c.json({ ok: true }));

app.use("*", async (c, next) => {
  const res = await serve(c, { notFound: false });
  if (res) return res;
  await next();
});

app.notFound((c) => c.text("Hono 404", 404));

Bun.serve({ port: 3000, fetch: app.fetch });
```

### 3. Fastify 5 (Node.js)

```ts
import Fastify from "fastify";
import { serve } from "xanix/server";

const fastify = Fastify();

fastify.get("/health", async () => ({ ok: true }));

fastify.all("/*", async (req, reply) => {
  const res = await serve(req.raw, reply, { notFound: false });
  if (!res) return reply.code(404).send("Fastify 404");
  return reply;
});

await fastify.listen({ port: 3000 });
```

### 4. Node.js Built-in `node:http`

```ts
import { createServer } from "node:http";
import { serve } from "xanix/server";

createServer((req, res) => {
  void serve(req, res, {
    async onNotFound({ pathname, renderLayout }) {
      if (pathname.startsWith("/api/")) {
        return Response.json({ error: "Not found" }, { status: 404 });
      }
      return renderLayout();
    },
  });
}).listen(3000);
```

### 5. Bun Native (`Bun.serve`)

```ts
import { serve } from "xanix/server";

Bun.serve({
  port: 3000,
  fetch: async (req) =>
    (await serve(req)) ?? new Response("Not Found", { status: 404 }),
});
```

### 6. Deno & Cloudflare Workers

```ts
// Deno
import { serve } from "xanix/server";
Deno.serve({ port: 3000 }, (req) => serve(req));

// Cloudflare Workers
import { serve } from "xanix/server";
export default {
  fetch: (request: Request) => serve(request),
};
```
