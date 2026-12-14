<div align="center">

# Xanix

**A server-agnostic, adapter-driven full-stack TypeScript framework built for developer freedom.**  
Bring **any UI adapter** (React, Preact, Solid, MDX, Vue, Svelte, HTML, EJS, Pug, Handlebars) and mount your app on **any server or runtime** (Express, Hono, Node `http`, Bun, Deno, Cloudflare Workers) — with file-based routing, SSR + SPA hydration, universal `server()` / `cache()` / `session()` primitives, per-route PostCSS, and Rolldown bundling.

[Documentation](./docs/README.md) · [Examples](./examples/README.md) · [Online Docs](https://xanix.devnax.com) · [API Reference](https://xanix.devnax.com/docs/api-reference/) · [npm](https://www.npmjs.com/package/xanix) · [GitHub](https://github.com/devnax/xanix) · [AI Skill (`SKILL.md`)](https://xanix.devnax.com/SKILL.md)

</div>

---

## Table of Contents

- [Runnable Examples & Guides](#runnable-examples--guides)
- [Developer Freedom: Why Choose Xanix?](#developer-freedom-why-choose-xanix)
- [Xanix vs. Next.js](#xanix-vs-nextjs)
- [Requirements & Installation](#requirements--installation)
  - [Scaffold a New Project (`npx xanix create`)](#scaffold-a-new-project-npx-xanix-create)
  - [Manual Installation](#manual-installation)
- [UI & Template Adapters (10 Built-in)](#ui--template-adapters-10-built-in)
  - [Adapter Matrix & Layout Conventions](#adapter-matrix--layout-conventions)
  - [Mixing Adapters & Multi-App Roots](#mixing-adapters--multi-app-roots)
  - [Writing a Custom Adapter](#writing-a-custom-adapter)
- [Server & Runtime Integration (`xanix/server`)](#server--runtime-integration-xanixserver)
  - [Conditional & Multi-App Routing (`resolveApp`)](#conditional--multi-app-routing-resolveapp)
  - [Customizing 404 / Not Found in `serve()`](#customizing-404--not-found-in-serve)
  - [Express (Node.js)](#express-nodejs)
  - [Hono (Node.js, Bun, Deno, Cloudflare Workers)](#hono-nodejs-bun-deno-cloudflare-workers)
  - [Node.js `http`](#nodejs-http)
  - [Bun (`Bun.serve`)](#bun-bunserve)
  - [Cloudflare Workers](#cloudflare-workers)
- [Configuration (`xanix.config.ts`) & Plugins](#configuration-xanixconfigts--plugins)
- [Project Structure](#project-structure)
- [File-Based Routing & Special Files](#file-based-routing--special-files)
  - [Route Patterns & Match Priority](#route-patterns--match-priority)
  - [Layouts (`layout.<ext>`) & 404 Fallback](#layouts-layoutext--404-fallback)
  - [Server Props & Page Cache (`props.ts`)](#server-props--page-cache-propsts)
  - [Section Config (`config.ts` & `appconfigs`)](#section-config-configts--appconfigs)
  - [Cascading Head Metadata (`metadata.ts`)](#cascading-head-metadata-metadatats)
  - [API Route Handlers (`route.ts`)](#api-route-handlers-routets)
  - [Directory Middleware (`middleware.ts`)](#directory-middleware-middlewarets)
- [Full-Stack Primitives (`"xanix"`)](#full-stack-primitives-xanix)
  - [Server Functions (`server()`)](#server-functions-server)
  - [Caching (`cache()`)](#caching-cache)
  - [Encrypted Sessions (`session()`)](#encrypted-sessions-session)
  - [Request Context (`context()`)](#request-context-context)
  - [Navigation & URL Helpers](#navigation--url-helpers)
    - [Navigation Functions](#navigation-functions)
    - [`pathname()`](#pathname)
    - [`searchParams()`](#searchparams)
    - [`cookies()` & `states()`](#cookies--states)
- [Bundler, Env, Per-Route CSS & Assets](#bundler-env-per-route-css--assets)
  - [`IS_SSR` & `IS_DEV`](#is_ssr--is_dev)
  - [Environment Variables (`.env` & `PUBLIC_*`)](#environment-variables-env--public_)
  - [Per-Route CSS & PostCSS (`style-manifest.json`)](#per-route-css--postcss-style-manifestjson)
  - [Static Asset Imports & `public/`](#static-asset-imports--public)
  - [`tsconfig.json` Path Aliases](#tsconfigjson-path-aliases)
  - [Dev Dependency Cache (`node_modules/.xanix`)](#dev-dependency-cache-node_modulesxanix)
- [Client Runtime & Window Lifecycle Events](#client-runtime--window-lifecycle-events)
- [CLI & Build Output](#cli--build-output)
- [Internal Endpoints & Security](#internal-endpoints--security)
- [Important Rules & Implementation Notes](#important-rules--implementation-notes)
- [Public Exports Summary](#public-exports-summary)
- [AI & LLM Documentation](#ai--llm-documentation)

---

## Runnable Examples & Guides

Explore the complete documentation in [`./docs`](./docs/README.md) (14 guides + 10 helper references) and runnable starter apps in [`./examples`](./examples/README.md):

| Example | Description | Runtime / Server | Port |
| --- | --- | --- | --- |
| [`basic`](./examples/basic) | Starter app with layouts, metadata, middleware, dynamic `[id]` params, and API routes | Node + Express | `3006` |
| [`multi-app`](./examples/multi-app) | Role-based conditional app roots (`admin`, `user`, `public`) sharing `/` via `resolveApp(ctx)` | Node + Express | `3005` |
| [`multi-tenant`](./examples/multi-tenant) | Subdomain/query tenant routing + merging multiple dirs under the same app `name` | Node + Express | `3007` |
| [`multi-adapter`](./examples/multi-adapter) | Mixing React (`page.tsx`), EJS (`page.ejs`), and Handlebars (`page.hbs`) in one app | Node + Express | `3008` |
| [`express`](./examples/express) | Express 5 middleware with `resolveApp(ctx)`, dynamic `/posts/:id`, and `notFound: false` fallthrough | Node + Express | `3009` |
| [`hono`](./examples/hono) | Hono app on Bun with `serve(c)` and `notFound: false` fallthrough | Bun + Hono | `3010` |
| [`node-http`](./examples/node-http) | Built-in `node:http` `createServer` with custom `onNotFound` (`renderLayout()`) | Node HTTP | `3011` |
| [`fastify`](./examples/fastify) | Fastify 5 integration using `serve(req.raw, reply)` and `notFound: false` | Node + Fastify | `3012` |

```bash
cd examples/express
npm install   # or bun install
npm run dev   # or bun run dev
```

---

## Developer Freedom: Why Choose Xanix?

Most full-stack frameworks lock you into **one UI library**, **one managed server runtime**, and **framework-specific magic directives**. Xanix takes the opposite approach — giving you batteries-included full-stack primitives while keeping **every architectural choice under your control**:

1. **Freedom of UI Library (`10` Built-in Adapters + Custom)**
   - Never forced into React. Pick **React**, **Preact**, **Solid**, **MDX**, **Vue 3**, **Svelte 5**, **EJS**, **Pug**, **Handlebars**, or zero-runtime **HTML** — or plug in your own `Adapter`.
   - Even better: **mix multiple adapters in one project**. For example, run `react()` for interactive dashboards alongside `mdx()` for docs or `html()` for static landing pages inside the same codebase.

2. **Freedom of Server & Runtime (`xanix/server`)**
   - You own `server.ts` from line one. Xanix compiles into a single universal `serve` handler that plugs into **Express**, **Hono**, **Node.js `http`**, **Bun.serve**, **Deno**, or **Cloudflare Workers**.
   - Keep your existing Express middleware, Socket.IO/WebSocket servers, cron workers, custom health checks, queues, or webhooks in the same process — simply mount custom endpoints before `serve`.

3. **Freedom from Compiler Directives (`"use client"` / `"use server"`)**
   - No file-level pragma juggling or wondering whether a component accidentally leaked a database driver into the browser.
   - Server/client boundaries are explicit and predictable: `props.ts`, `route.ts`, `middleware.ts`, `server()`, `cache()`, and `IS_SSR`.
   - Call `server()`, `cache()`, `session()`, `context()`, `cookies()`, `pathname()`, `searchParams()`, `navigate()`, and `appconfigs` with the **same API** on SSR and client — Rolldown statically strips server implementations from client bundles and hydrates SSR data in `window.__XANIX_DATA__`.

4. **Freedom of Infrastructure & Caching**
   - Switch cache backends cleanly in `xanix.config.ts` between `"memory"` (LRU), `"filesystem"` (atomic JSON), and `"redis"` (`ioredis`) — or pass a custom `CacheStore` implementation — with tag invalidation (`cache.invalidate(["tag"])`) and full-store purge (`cache.purge()`).
   - Bring your own encrypted auth without external SaaS lock-in: built-in `session()` provides AES-GCM-256 + HKDF-SHA-256 `httpOnly` cookie sessions out of the box.

5. **Freedom of App Organization & Tooling**
   - Mount multiple independent or named app roots via `apps[]` (with `name`, `basePath`, and `skipDir`) and switch active apps per request with `serve({ resolveApp })`, configure section-level settings with direct-child `config.ts`, use `tsconfig.json` `paths` aliases automatically, extend PostCSS via `postcss.config.*`, and hook into **Rolldown** directly through `plugins[]`.

Under the hood, Xanix uses **Rolldown** (bundling), **xanout** (routing, request context, static serving), **jiti** (config loading), **PostCSS** (stylesheets), **fast-glob** (route scanning), **chokidar** (file watching), and **ws** (dev HMR).

---

## Xanix vs. Next.js

| Dimension | Xanix | Next.js |
| --------- | ----- | ------- |
| **Supported UI Frameworks** | **10 built-in adapters** (React, Preact, Solid, MDX, Vue, Svelte, HTML, EJS, Pug, Handlebars) + custom `Adapter` interface | React only |
| **Mixing UI Engines** | Supported natively (`adapters: [react(), mdx(), html()]`) across shared or separate `apps[]` | Not built-in |
| **Server Ownership** | **Full control (`server.ts`)**: Express, Hono, Node `http`, `Bun.serve`, Deno, Cloudflare Workers alongside existing APIs/WebSockets | Managed Next.js server; custom Node servers disable serverless targets & automatic static optimization |
| **Runtime Portability** | Write standard `serve` once; deploy to Node, Bun, Deno, Docker, VPS, or Cloudflare Workers | Primarily Node.js / Edge Runtime; host platforms rely on framework adapters (OpenNext / Vercel) |
| **Server / Client Boundary** | Explicit `props.ts`, `route.ts`, `middleware.ts`, `server()`, `cache()`, and compile-time `IS_SSR` defines (no directives) | React Server Components with `"use client"` and `"use server"` pragmas |
| **RPC / Data Fetching Serialization** | `server()` functions auto-bundle into RPC endpoints + SSR-to-client `ctx.states` hydration automatically | Server Actions (`"use server"`) or explicit API route `fetch` calls |
| **Caching Backends** | Configurable in `xanix.config.ts`: `"memory"` LRU, `"filesystem"`, `"redis"`, or custom store + per-call `__cache` overrides & tag invalidation | Built-in Next Data/Full-Route Cache + `revalidateTag` / `revalidatePath` (multi-instance sharing requires custom cache handlers) |
| **Sessions & Auth** | **Built-in** AES-GCM-256 + HKDF-SHA-256 `session()` engine (`login`, `logout`, `data()`) | External library required (e.g., Auth.js / Lucia / custom cookies) |
| **Multi-App Roots** | Native `apps: [{ name, dir, basePath, skipDir }]` + runtime `resolveApp(ctx)` in a single build | Single `app/` or `pages/` tree per project (multi-zones require separate deployments) |
| **CSS Pipeline** | Automatic **per-route CSS** via PostCSS + `style-manifest.json` so unvisited route styles never load | Global CSS + CSS Modules + Tailwind via Next bundler |
| **Ecosystem & Maturity** | Focused, lightweight Rolldown-based architecture with full server/adapter flexibility | Large ecosystem, RSC/PPR, `<Image>` / `<Font>` optimizers, deep Vercel platform integration |

**When to choose Xanix**: You want Next.js-style file routing, SSR, layouts, metadata, and RPCs **without locking into React or surrendering your Express/Hono/Bun/Cloudflare server**, or you want multiple UI engines cleanly integrated in one project.  
**When Next.js shines**: You specifically want React Server Components, Partial Prerendering, built-in `<Image>`/`next/font` pipelines, and the massive third-party React/Next ecosystem.

---

## Requirements & Installation

- **Runtime**: Node.js `>=20.0.0`, Bun, Deno, or Cloudflare Workers
- **Module System**: ESM-only (`"type": "module"` in `package.json`)
- **Adapter Dependencies** (installed automatically by `npx xanix create`):
  - `xanix/react` → `react`, `react-dom`
  - `xanix/preact` → `preact`, `preact-render-to-string`
  - `xanix/solid` → `solid-js`, `babel-preset-solid`, `@babel/core` (`^7.26.0`), `@babel/preset-typescript` (`^7.26.0`)
  - `xanix/mdx` → `@mdx-js/mdx`, `react`, `react-dom` (or `preact`, `preact-render-to-string`)
  - `xanix/vue` → `vue`
  - `xanix/svelte` → `svelte`
  - `xanix/ejs` → `ejs`
  - `xanix/pug` → `pug`
  - `xanix/handlebars` → `handlebars`
  - `xanix/html` → *Zero extra runtime dependencies*
- **Optional Cache Store**: `ioredis` when using `cache.storage.name: "redis"`

### Scaffold a New Project (`npx xanix create`)

Interactive setup prompts for project directory (supports `.` for an empty current directory), TypeScript/JavaScript, any of the 10 UI adapters, server framework (`express`, `hono`, `node-http`, `bun`, `cloudflare`), and runtime (`node`, `bun`, `deno`, `cloudflare`):

```bash
npx xanix create
```

Or pass flags directly for fast/non-interactive scaffolding:

```bash
npx xanix create my-app --adapter solid --language typescript --server hono --runtime bun --no-install
```

Supported flags: `-a, --adapter <adapter>`, `-l, --language <language>`, `-s, --server <server>`, `-r, --runtime <runtime>`, `--no-install`.

### Manual Installation

```bash
npm install xanix
# Install your chosen adapter peer dependencies (example: React or Solid):
npm install react react-dom
```

Set `"type": "module"` and scripts in `package.json`:

```json
{
  "type": "module",
  "scripts": {
    "dev": "xanix dev",
    "build": "xanix build",
    "start": "xanix start"
  }
}
```

---

## UI & Template Adapters (10 Built-in)

Xanix treats UI rendering as a pluggable adapter layer. Pages and layouts are matched by file extension against the `adapters` array in `xanix.config.ts`.

### Adapter Matrix & Layout Conventions

| Package Import | Default Extensions | Rendering & Features | Layout Children / `notFound` Convention |
| -------------- | ------------------ | -------------------- | --------------------------------------- |
| `xanix/react` | `.jsx`, `.tsx` | Streaming SSR (`renderToPipeableStream`, 10s timeout), `createRoot` hydration/SPA, `DocumentProvider`, React Fast Refresh in `dev`. | `({ children, notFound }) => ...` |
| `xanix/preact` | `.jsx`, `.tsx` (configurable) | Preact JSX transform (`jsxImportSource: "preact"`), SSR via `preact-render-to-string`, client `render`, SPA updates. | `({ children, notFound }) => ...` |
| `xanix/solid` | `.jsx`, `.tsx` (configurable) | Solid JSX compilation (`babel-preset-solid`), SSR via `solid-js/web` `renderToString`, client `render`, fine-grained reactivity. | `(props) => props.notFound ? ... : <main>{props.children}</main>` |
| `xanix/mdx` | `.mdx` (configurable) | Compiles `.mdx` pages/layouts via `@mdx-js/mdx` using React (`"react"`) or Preact (`"preact"`) runtime. | `<main>{props.children}</main>` |
| `xanix/vue` | `.vue` | Vue 3 SFC compilation (`vue/compiler-sfc`), SSR (`createSSRApp` + `renderToString` + scoped CSS), client `createApp` + reactive prop refresh. | `<slot />` + `notFound` prop |
| `xanix/svelte` | `.svelte` | Svelte 5 compilation (`svelte/compiler`), SSR (`svelte/server` `render` + CSS), client `mount`/`unmount`. | `let { Child, childProps = {}, notFound = false } = $props()` |
| `xanix/html` | `.html` | Raw HTML modules rendered directly inside `metadata.ts` documents with zero client framework runtime. | `<main><slot></slot></main>` |
| `xanix/ejs` | `.ejs` | Precompiled/compiled EJS templates with SSR and browser runtime support. | `<%- children %>` + `notFound` local |
| `xanix/pug` | `.pug` | Precompiled standalone Pug templates (`inlineRuntimeFunctions: true`). | `!= children` + `if notFound` |
| `xanix/handlebars` | `.hbs`, `.handlebars` | Precompiled Handlebars templates (`handlebars/runtime.js`). | `{{{children}}}` + `{{#if notFound}}` |

### Mixing Adapters & Multi-App Roots

Because adapters resolve by file extension, you can combine multiple adapters in a single project:

```ts
// xanix.config.ts
import react from "xanix/react";
import mdx from "xanix/mdx";
import html from "xanix/html";
import type { XanixConfig } from "xanix";

export default {
  adapters: [react(), mdx(), html()],
  apps: [
    { dir: "apps" },
    { dir: "apps/docs", basePath: "/docs" },
  ],
} satisfies XanixConfig;
```

Configurable adapter options:
- `preact({ extensions: ["tsx", "jsx"] })` — customize matched file extensions.
- `solid({ extensions: ["tsx", "jsx"] })` — customize matched file extensions.
- `mdx({ extensions: ["mdx"], framework: "react" | "preact" })` — customize extensions or render MDX through Preact instead of React.

> Layouts wrap pages **with the matching extension** (`layout.tsx` wraps `.tsx` pages, `layout.vue` wraps `.vue` pages, `layout.hbs` wraps `.hbs` pages).

### Writing a Custom Adapter

Implement the `Adapter` interface to support any templating language or UI framework:

```ts
import type { Adapter } from "xanix";

export default function customAdapter(): Adapter {
  return {
    name: "custom",
    filter: (ext) => ext === "md",
    transform: async (code) => {
      const rendered = compileToHtml(code);
      return `export default function Page() { return ${JSON.stringify(rendered)}; }`;
    },
    plugins: [],
    runtime: {
      server: new URL("./runtime/server.js", import.meta.url).pathname,
      client: new URL("./runtime/client.js", import.meta.url).pathname,
    },
  };
}
```

---

## Server & Runtime Integration (`xanix/server`)

`serve` exported from `"xanix/server"` accepts:
1. **Web Standard `Request`** (`Bun.serve`, `Deno.serve`, Cloudflare Workers `fetch`)
2. **Node.js `(req: IncomingMessage, res: ServerResponse)`** (Express, Node `node:http`)
3. **Hono Context `{ req: { raw: Request } }`**

It can be called directly (`serve(req)` / `app.use(serve)`) or customized with options (`serve(req, options)` / `serve(options)` middleware factory) to **route dynamically across named `apps[]`** (`resolveApp`) and handle **404 / page-not-found** responses (`notFound`, `onNotFound`).

> Mount custom API routes, WebSockets, auth gates, or health checks **before** `serve`, or disable Xanix's built-in 404 fallback with `{ notFound: false }` so downstream middleware/handlers can render their own 404 page.

### Conditional & Multi-App Routing (`resolveApp`)

Give roots a `name` in `xanix.config.ts` to run multiple isolated apps (for example, role-based `admin` vs `user` portals or multi-tenant workspaces) that can each define their own `/` root, layouts, middleware, and CSS:

```ts
// xanix.config.ts
import react from "xanix/react";

export default {
  adapters: [react()],
  apps: [
    { name: "admin", dir: "apps/admin" },
    { name: "user", dir: "apps/user" },
    { name: "public", dir: "apps/public" }, // shared routes like /login
  ],
};
```

- **Same `name` merges at build time**: Multiple `apps[]` entries sharing the same `name` (such as `{ name: "acme", dir: "tenants/acme" }` and `{ name: "acme", dir: "tenants/acme-billing" }`) merge into a single app group, share layouts/metadata, and reject duplicate pages. Omit `name` to default to `"default"`.
- **Distinct `name` groups stay isolated**: Each group compiles into its own `route-manifest.json` key (`{ admin: [...], user: [...], public: [...] }`) and its own `style-manifest.json` scope, with separate props cache keys.
- **Runtime selection via `resolveApp(ctx)`**: Return a single app name or a priority array (such as `["admin", "public"]`) per request. Xanix dispatches through cached `xanout` sub-routers in order—preserving `ctx.states`, `ctx.cookies`, and `ctx.params`—falling through to later apps on unmatched paths and syncing `window.__XANIX_DATA__.app` for client navigation.

```ts
// server.ts
import { serve } from "xanix/server";

Bun.serve({
  port: 3000,
  fetch: async (req) =>
    (await serve(req, {
      async resolveApp(ctx) {
        const isAdmin = ctx.cookies.get("role") === "admin";
        ctx.states.set("role", isAdmin ? "admin" : "user");
        return isAdmin ? ["admin", "public"] : ["user", "public"];
      },
    })) ?? new Response("Not Found", { status: 404 }),
});
```

> If `resolveApp` is omitted, Xanix tries configured app groups in manifest order (for a standard single-app setup, `["default"]`). Unmatched paths render 404 using the root `/` layout of the first active app in the resolved list.

### Customizing 404 / Not Found in `serve()`

By default, unmatched routes render the root `/` layout with `{ notFound: true }` and HTTP status `404`. To take full control over unmatched routes in `server.ts`:

- **`serve(req, { notFound: false })` / `serve({ notFound: false })`**: Disables Xanix's built-in 404 fallback:
  - In **Node `http` / Bun / Cloudflare / Hono**, `serve()` returns `undefined` (and does not write to `res`) when no Xanix page, API `route.ts`, or static asset matched.
  - In **Express** (`app.use(serve({ notFound: false }))`), it automatically calls `next()`.
  - Matched routes that intentionally return a `404` `Response` (e.g., `ctx.error("User not found", 404)` in `route.ts`) are **not** treated as unmatched routes and still return normally.
- **`onNotFound: ({ request, pathname, renderLayout }) => Response | void`**: Lets you inspect the unmatched `pathname`/`request` and return any custom `Response`, write directly to Node/Express `res`, or call `renderLayout()` to delegate specific URLs back to Xanix's root-layout 404 page.

```ts
// Universal custom 404 (Fetch / Bun / Cloudflare Workers / Express factory):
import { serve } from "xanix/server";

const handler = serve({
  onNotFound: async ({ pathname, renderLayout }) => {
    if (pathname.startsWith("/api/")) {
      return Response.json({ error: "API endpoint not found" }, { status: 404 });
    }
    return new Response(`<h1>404 — ${pathname}</h1>`, {
      status: 404,
      headers: { "Content-Type": "text/html" },
    });
    // Or delegate non-API routes back to root layout: return renderLayout();
  },
});
```

### Express (Node.js)

```ts
// server.ts
import express from "express";
import { serve } from "xanix/server";

const app = express();

// Custom Express routes/middleware run first:
app.get("/healthz", (_req, res) => res.json({ status: "ok" }));

// Option 1: Mount Xanix with built-in layout 404 fallback:
app.use(serve);

// Option 2: Pass unmatched routes downstream to Express's own 404 handler:
// app.use(serve({ notFound: false }));
// app.use((req, res) => res.status(404).send(`Custom 404: ${req.path}`));

app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
});
```

### Hono (Node.js, Bun, Deno, Cloudflare Workers)

```ts
// Hono on Node.js (@hono/node-server)
import { serve as honoServe } from "@hono/node-server";
import { serve } from "xanix/server";
import { Hono } from "hono";

const app = new Hono();
app.get("/healthz", (c) => c.json({ ok: true }));

// With custom 404 / Hono app.notFound() pass-through:
app.use("*", async (c, next) => {
  const res = await serve(c, { notFound: false });
  if (!res) return next();
  return res;
});
app.notFound((c) => c.html(`<h1>404 — ${c.req.path}</h1>`, 404));

honoServe({ fetch: app.fetch, port: 3000 }, () => {
  console.log("Server is running on http://localhost:3000");
});
```

- **Hono + Deno**: `Deno.serve({ port: 3000 }, app.fetch);`
- **Hono + Cloudflare Workers**: `export default app;`
- **Hono + Bun**: Use `Bun.serve({ port: 3000, fetch: (req) => serve(req) })` or `app.fetch`.

### Node.js `http`

Zero external server dependencies:

```ts
import { createServer } from "node:http";
import { serve } from "xanix/server";

createServer(async (req, res) => {
  const handled = await serve(req, res, { notFound: false });
  if (!handled) {
    res.statusCode = 404;
    res.end("Custom Node HTTP 404");
  }
}).listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
});
```

### Bun (`Bun.serve`)

```ts
import { serve } from "xanix/server";

Bun.serve({
  port: 3000,
  fetch: (req) => serve(req),
});
console.log("Server is running on http://localhost:3000");
```

### Cloudflare Workers

```ts
import { serve } from "xanix/server";

export default {
  fetch(request: Request) {
    return serve(request);
  },
};
```

---

## Configuration (`xanix.config.ts`) & Plugins

Config files are loaded via `jiti` from `xanix.config.ts`, `.mts`, `.js`, or `.mjs` in the project root and merged with defaults (`apps: [{ dir: "app", basePath: "", skipDir: [] }]`, `adapters: []`, `plugins: []`, `cache: { ttl: 0, storage: { name: "memory" } }`).

```ts
// xanix.config.ts
import react from "xanix/react";
import html from "xanix/html";
import type { XanixConfig } from "xanix";

const config: XanixConfig = {
  adapters: [react(), html()], // Required to render pages
  apps: [
    { name: "default", dir: "apps", basePath: "", skipDir: [] },
  ],
  plugins: [
    ({ dev, ssr }) => ({
      name: "build-telemetry",
      buildStart() {
        console.log(`Bundling (dev=${dev}, ssr=${ssr})`);
      },
    }),
  ],
  cache: {
    ttl: 0, // Global default TTL in ms (0 disables caching unless overridden)
    storage: {
      name: "memory", // "memory" | "filesystem" | "redis"
      // options: { limit: 100 } | { dir: ".xanix/.cache" } | { url: "redis://..." }
    },
  },
};

export default config;
```

---

## Project Structure

```text
my-xanix-app/
├── xanix.config.ts         # Framework config (adapters, apps, plugins, cache)
├── server.ts               # Your HTTP server mounting `serve` from "xanix/server"
├── tsconfig.json           # `baseUrl` & `paths` aliases supported automatically
├── postcss.config.js       # Optional PostCSS config for imported .css files
├── .env                    # Base environment variables
├── .env.dev                # Development overrides (`xanix dev`)
├── .env.prod               # Production overrides (`xanix build` / `xanix start`)
├── public/                 # Static files served directly at `/`
└── app/                    # App root (configured via `apps` in xanix.config.ts)
    ├── layout.tsx          # Root React layout (wraps .tsx/.jsx pages)
    ├── metadata.ts         # Root <head> metadata (title, SEO, OG, JSON-LD, icons)
    ├── middleware.ts       # Root middleware (runs before matching routes/pages)
    ├── page.tsx            # Route: /
    ├── props.ts            # Server props loader & cache config for `/`
    ├── products/
    │   ├── config.ts       # Section config (direct child of app root ONLY)
    │   ├── page.tsx        # Route: /products
    │   └── [slug]/
    │       ├── page.tsx    # Route: /products/:slug
    │       └── props.ts    # Server props loader for /products/:slug
    ├── docs/
    │   └── [...path]/
    │       └── page.tsx    # Catch-all route: /docs/*path
    ├── shop/
    │   └── [[...filters]]/
    │       └── page.tsx    # Optional catch-all: /shop and /shop/*filters
    ├── (marketing)/
    │   └── pricing/
    │       └── page.tsx    # Route group (omitted from URL): /pricing
    └── api/
        └── health/
            └── route.ts    # API endpoint: /api/health
```

You can mount **multiple app roots** in `xanix.config.ts`—either merged under one `name` (default `"default"`) or kept separate by `name` for runtime selection with `resolveApp`:

```ts
apps: [
  { dir: "app" },
  { dir: "apps/admin", basePath: "/admin", skipDir: ["components", "**/__tests__"] },
]
```

---

## File-Based Routing & Special Files

Special files are discovered relative to each configured app root (`apps[]`).

### Route Patterns & Match Priority

| Folder Pattern                     | Matched URL(s)              | `ctx.params`                          |
| ---------------------------------- | --------------------------- | ------------------------------------- |
| `app/page.tsx`                     | `/`                         | `{}`                                  |
| `app/about/page.tsx`               | `/about`                    | `{}`                                  |
| `app/blog/[slug]/page.tsx`         | `/blog/hello-world`         | `slug: "hello-world"`                 |
| `app/docs/[...path]/page.tsx`      | `/docs/a/b/c`               | `path: "a/b/c"`                       |
| `app/shop/[[...filters]]/page.tsx` | `/shop`, `/shop/shoes/blue` | `undefined` or `"shoes/blue"`         |
| `app/(auth)/login/page.tsx`        | `/login`                    | `{}` (group folder stripped from URL) |

**Validation & Resolution Rules**:
- Parameter names inside `[...]` must match `/^[A-Za-z_$][\w$]*$/`.
- Catch-all `[...slug]` and optional catch-all `[[...slug]]` segments must be the **last segment** of the route path.
- Only **one `page.<ext>`** is allowed per folder (`page.test.tsx`, `page.d.ts`, etc. are ignored).
- Duplicate sibling dynamic shapes (e.g. `users/[id]/page.tsx` and `users/[handle]/page.tsx`) throw at scan time.
- **Match priority** evaluates segments left-to-right: `static` > `:param` > `*catch-all` > `{*optional}`; on ties, shorter routes match first.

---

### Layouts (`layout.<ext>`) & 404 Fallback

Layouts wrap pages **only when they share the exact same file extension** (`layout.tsx` wraps `.tsx` pages; `layout.html` wraps `.html` pages). Layouts cascade outermost → innermost across nested directories and mounted `apps`.

```tsx
// app/layout.tsx
import type { ReactNode } from "react";
import "./globals.css";

export default function RootLayout({
  children,
  notFound,
}: {
  children: ReactNode;
  notFound?: boolean;
}) {
  if (notFound) {
    return (
      <main>
        <h1>404 — Page Not Found</h1>
        <a href="/">Return Home</a>
      </main>
    );
  }

  return (
    <div className="app-shell">
      <header>Xanix App</header>
      <main>{children}</main>
    </div>
  );
}
```

> **Body-Only Rendering**: Both `page.<ext>` and `layout.<ext>` must return body markup only. Emitting `<!doctype>`, `<html>`, `<head>`, or `<body>` causes the document renderer to throw `"rendered a full HTML document"`. Place `<head>` tags inside `metadata.ts`.

> **Unmatched Routes (`notFound`)**: When no route matches, Xanix renders the root `/` layout tree with `{ notFound: true }` and HTTP status **`404`** (or returns plain `404 Not Found` if no root layout exists). To handle unmatched routes yourself in `server.ts`, use `serve(req, { onNotFound })` or `serve({ notFound: false })` — see [Customizing 404 / Not Found in `serve()`](#customizing-404--not-found-in-serve).

---

### Server Props & Page Cache (`props.ts`)

A sibling `props.ts` (or `.js`) runs on the server before rendering its `page.<ext>`, passes its returned object as component props, and serializes it into `window.__XANIX_DATA__.props` for initial hydration and client SPA navigation (`x-xanix-fetch: true`).

```ts
// app/products/[slug]/props.ts
import { context } from "xanix";

export const cache = {
  ttl: 60_000, // milliseconds (or `revalidate: 60` in seconds)
  tags: ["products"],
};

export const props = async () => {
  const ctx = context();
  const slug = ctx.params.get("slug");
  const product = await db.products.findUnique({ where: { slug } });
  return { product };
};
```

```tsx
// app/products/[slug]/page.tsx
export default function ProductPage({ product }: { product: Product }) {
  return <h1>{product.title}</h1>;
}
```

- `props.ts` only runs for directories that also define a `page.<ext>`.
- When `export const cache` is omitted, `props()` defaults to `ttl: 0` (uncached).
- `export const cache` supports `ttl` (milliseconds), `revalidate` (seconds), and `tags` (`string[]`).
- Cache keys are computed per request via `getCacheKeyFromRequest(ctx.request)` (hashing method, sorted URL, request headers `accept-language`, `authorization`, `content-type`, `cookie`, `range`, and non-GET/HEAD body).

---

### Section Config (`config.ts` & `appconfigs`)

**Direct child folders of an app root** may define a `config.ts` (or `.js`) file for section configuration:

```text
app/
├── products/
│   ├── config.ts        ✅ Allowed (direct child of app root `app/`)
│   └── [id]/
│       └── config.ts    ❌ NOT allowed (throws at scan time)
└── order/
    └── config.ts        ✅ Allowed
```

```ts
// app/products/config.ts
export default {
  title: "Product Catalog",
  currency: "USD",
  pageSize: 24,
  features: { compare: true },
};
```

Read section configs on server or client via `appconfigs`:

```ts
import { appconfigs } from "xanix";

const catalogConfig = appconfigs["/products"];
```

- Keys map to normalized base routes (including any `basePath`).
- Duplicate section config routes within the same app group (`name`) throw at scan time.

---

### Cascading Head Metadata (`metadata.ts`)

`metadata.ts` (or `.js`) cascades outermost → innermost across directories for every adapter/extension:

```ts
// app/metadata.ts
import type { Metadata } from "xanix";

export const metadata: Metadata = {
  lang: "en",
  dir: "ltr",
  charset: "utf-8",
  viewport: "width=device-width, initial-scale=1",
  baseUrl: "https://example.com",
  title: {
    default: "Acme Store",
    template: "%s | Acme Store",
  },
  description: "Fast full-stack storefront powered by Xanix.",
  keywords: ["ecommerce", "typescript", "xanix"],
  themeColor: [
    { color: "#ffffff", media: "(prefers-color-scheme: light)" },
    { color: "#09090b", media: "(prefers-color-scheme: dark)" },
  ],
  canonical: "https://example.com",
  robots: {
    index: true,
    follow: true,
    maxImagePreview: "large",
  },
  favicon: "/favicon.ico",
  icons: {
    icon: "/icon.svg",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    siteName: "Acme Store",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Acme Store" }],
  },
  twitter: {
    card: "summary_large_image",
    creator: "@acmestore",
  },
  jsonLd: {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Acme Store",
  },
};
```

**Supported `Metadata` fields**:
- **Document**: `lang`, `dir` (`"ltr" | "rtl" | "auto"`), `charset`, `viewport`, `baseUrl`, `canonical`
- **Core**: `title` (`string | { default, template }`), `description`, `keywords`, `themeColor`, `author`, `authors`, `publisher`, `generator`, `applicationName`, `category`
- **SEO & Verification**: `robots` (`string` or `{ index, follow, noarchive, nosnippet, maxSnippet, maxImagePreview }`), `verification` (`google`, `bing`, `yandex`, custom keys), `jsonLd` (object or array)
- **Icons & PWA**: `favicon`, `icons` (`icon`, `apple`, `shortcut`, `mask`), `manifest`, `appleWebApp`, `formatDetection`
- **Social**: `openGraph` (`type`, `title`, `description`, `url`, `siteName`, `locale`, `images`, `publishedTime`, `modifiedTime`, `authors`, `tags`), `twitter` (`card`, `site`, `creator`, `title`, `description`, `image`)
- **Escape Hatches**: `meta[]`, `links[]`, `scripts[]`

---

### API Route Handlers (`route.ts`)

Export Web HTTP verb handlers (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS`, `HEAD`) from `route.ts` (or `.js`):

```ts
// app/api/orders/route.ts
import { context } from "xanix";

export const GET = async () => {
  const ctx = context();
  const limit = Number(ctx.query.get("limit") ?? 20);
  const orders = await db.orders.list(limit);
  return ctx.success({ orders });
};

export const POST = async () => {
  const ctx = context();
  const payload = await ctx.body<{ itemId: string; qty: number }>();

  if (!payload?.itemId) {
    return ctx.error("itemId is required", { status: 400 });
  }

  const created = await db.orders.create(payload);
  return ctx.send({ order: created }, { status: 201 });
};
```

- Returning or throwing a `Response` sends that response (automatically merging any headers/cookies set on `ctx`).
- Returning anything other than a `Response` falls through to the next matching handler.
- Uncaught non-`Response` errors return HTTP `500` (exposing `error.message` only when `IS_DEV === true`).
- A folder cannot define both a `GET` handler in `route.ts` and a `page.<ext>`.

---

### Directory Middleware (`middleware.ts`)

A `middleware.ts` (or `.js`) default export executes before any `route.ts` or `page.<ext>` in the same folder and all descendant folders:

```ts
// app/admin/middleware.ts
import { context, redirect } from "xanix";
import { Auth } from "../../lib/auth";

export default async function middleware() {
  const user = Auth.data();
  if (!user) {
    return redirect("/login");
  }

  const ctx = context();
  ctx.headers.set("X-Admin-User", String(user.id));
}
```

- Returning or throwing a `Response` (including `redirect(...)` / `navigate(...)` on the server) short-circuits the request.
- Resolving without a `Response` continues to the matched handler/page.
- Uncaught non-`Response` errors return HTTP `500` (with `error.message` only in `IS_DEV`).

---

## Full-Stack Primitives (`"xanix"`)

### Server Functions (`server()`)

Define server RPC handlers with `server()`. At build time, Xanix assigns a deterministic ID (`uid + counter`) and strips the handler body from the client bundle so browser calls invoke `POST /__xanix__/server/:id`.

```ts
// app/actions/billing.ts
import { server } from "xanix";

export const getInvoices = server(async ({ accountId }: { accountId: string }) => {
  return await stripe.invoices.list({ customer: accountId });
});
```

**Execution & Hydration Lifecycle**:
1. **On SSR (`IS_SSR === true`)**: Runs directly on the server and records the result in `ctx.states` under `getInvoices.getDataId(args)`.
2. **During Initial Client Hydration (`IS_SSR === false`)**: The first client call with matching `args` reads the hydrated value from `ctx.states` (`window.__XANIX_DATA__.states`), avoiding an extra network request.
3. **Interactive Client Calls**: Subsequent calls send `POST /__xanix__/server/:id` with `{ args }`.
4. **Helpers & Optional Caching**:
   - `fn.id`: Stable compiled handler ID.
   - `fn.getDataId(args)`: Computes the state serialization key.
   - `await fn.revalidate()`: Invalidates cached server results tagged with `fn.id`.
   - `await fn(args, cacheOpt)`: When `cacheOpt` is passed, wraps execution with `cache()` (using `ttl: 0` unless specified in `cacheOpt`).

---

### Caching (`cache()`)

Wrap expensive server computations or database reads with `cache(handler, options | ttl)`:

```ts
import { cache } from "xanix";

export const getPricingTier = cache(
  async ({ plan, region }: { plan: string; region: string }) => {
    return await db.pricing.findFirst({ where: { plan, region } });
  },
  {
    ttl: 60_000, // 60 seconds (0 disables caching)
    tags: (args) => ["pricing", `pricing:${args.plan}`, `region:${args.region}`],
  },
);
```

**Cache keys, per-call overrides & invalidation**:
- When `__cache.key` is omitted, Xanix automatically hashes `id` + serialized `args` (excluding `__cache`) so calls with different arguments never collide.
- Override TTL, key, or tags per call:

```ts
const data = await getPricingTier({
  plan: "pro",
  region: "eu",
  __cache: {
    key: "custom:pro:eu",
    ttl: 120_000,
    tags: ["promo-active"],
  },
});

// Invalidate specific tags (callable from server or same-origin client):
await cache.invalidate(["pricing:pro"]);

// Purge the entire configured store (callable from server or same-origin client):
await cache.purge();
```

**Client Stubbing & Store Backends**:
- Client builds strip the handler (`cache(void 0, void 0, "<id>")`) and invoke `POST /__xanix__/cache/:id`.
- `resolveStore(name, options)` memoizes store instances per `(name, options)`:
  - `"memory"`: In-memory LRU store (`MemoryOptions`: `{ limit?: number }`, default `100`).
  - `"filesystem"`: Atomic JSON store (`FilesystemOptions`: `{ dir?: string }`, default `".xanix/.cache"`).
  - `"redis"`: Redis store via `ioredis` (`RedisOptions`: `{ client?: Redis; url?: string; prefix?: string }`, default prefix `"cache:"`).
- Shorthand config: `config.cache` also supports `{ cache: true }` (`ttl: 30_000`, `"memory"` store) or `{ cache: false }`.

---

### Encrypted Sessions (`session()`)

Xanix includes a cryptographic cookie session engine using **AES-GCM-256** and **HKDF-SHA-256** (16-byte random salt, 12-byte IV, 16-byte auth tag, `v0x01` base64url envelope, capped at 1 MiB):

```ts
// lib/auth.ts
import { session } from "xanix";

export type AuthUser = {
  id: number;
  email: string;
  role: "user" | "admin";
};

export const Auth = session<AuthUser>("xanix_auth", {
  secret: process.env.SESSION_SECRET!,
  expires: 60 * 60 * 24 * 30, // seconds (default: 1 year / 31,536,000s)

  validate: async (credentials: { email: string; password: string }) => {
    const user = await verifyCredentials(credentials.email, credentials.password);
    if (!user) throw new Error("Invalid credentials");
    return user.id; // numeric UserId
  },

  getUser: async (id) => {
    // Must return an object containing `.id`
    return await db.users.findUniqueOrThrow({ where: { id } });
  },

  onLogin: async ({ user_id, info, token, data }) => {
    await db.auditLog.insert({ event: "login", user_id, token });
  },

  onLogout: async ({ user_id }) => {
    await db.auditLog.insert({ event: "logout", user_id });
  },
});
```

**Calling `session` methods (works in SSR and client)**:

```ts
// Sign in (sets httpOnly SameSite=Lax cookie on server; calls login endpoint on client)
await Auth.login({ email: "ana@example.com", password: "secret" });

// Read current session user synchronously (`AuthUser | null`)
const currentUser = Auth.data();

// Sign out (invokes `onLogout` & expires cookie)
await Auth.logout();
```

Corrupted, expired, or tampered session cookies are automatically cleared by the session middleware without crashing the request.

---

### Request Context (`context()`)

`context()` returns the live request context on the server (`xanout/context`) and reconstructs a consistent context snapshot from `window.__XANIX_DATA__` on the client:

```ts
import { context } from "xanix";

const ctx = context();
```

| Property / Method                        | Server (`IS_SSR`)                                    | Client (`!IS_SSR`)                                                |
| ---------------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------- |
| `ctx.request` / `ctx.url` / `ctx.method` | Live Web `Request`, parsed `URL`, HTTP method        | Synthesized `GET` snapshot from `window.__XANIX_DATA__`           |
| `ctx.pathname` / `ctx.basePath`          | Normalized request path & matched app `basePath`     | Snapshot pathname                                                 |
| `ctx.params`                             | Matched dynamic `Map<string, string>`                | Populated route params                                            |
| `ctx.query`                              | Live `URLSearchParams`                               | Parsed from `window.__XANIX_DATA__.path`                          |
| `ctx.headers`                            | `get`, `has`, `all`, `set`, `append`, `delete`       | Snapshot headers                                                  |
| `ctx.cookies`                            | Cookie jar (`get`, `has`, `all`, `set`, `delete`)    | Synced with `document.cookie`; `set`/`delete` trigger `refresh()` |
| `ctx.states`                             | `Map` serialized to HTML for SSR hydration           | Populated from `window.__XANIX_DATA__.states`                     |
| `ctx.props`                              | Current route props                                  | `window.__XANIX_DATA__.props`                                     |
| `ctx.body<T>()`                          | Reads & parses request body (**single-read stream**) | N/A                                                               |
| `ctx.send(data, init?)`                  | Response with merged headers & cookies               | N/A                                                               |
| `ctx.success(data?, init?)`              | `{ success: true, data }` JSON response              | N/A                                                               |
| `ctx.error(message?, init?)`             | `{ success: false, error }` JSON response            | N/A                                                               |
| `ctx.redirect(url, status?)`             | Redirect `Response`                                  | N/A                                                               |

---

### Navigation & URL Helpers

#### Navigation Functions

```ts
import { navigate, redirect, refresh, reload, back, forward } from "xanix";

// Server: throws a redirect Response (default status 302)
// Client: performs SPA transition via `x-xanix-fetch: true` for registered routes,
//         or sets `window.location.href` for external/unregistered paths
navigate("/dashboard", { status: 307 });

// Alias for navigate():
redirect("/login");

// Re-fetch current route data/markup without a full reload:
refresh();

// Hard reload / history navigation:
reload();
back();
forward();
```

#### `pathname()`

```ts
import { pathname } from "xanix";

const p = pathname();

p.name;                     // Normalized pathname (e.g. "/blog/hello-xanix")
p.segments;                 // ["blog", "hello-xanix"]
p.isRoot;                   // true when "/"
p.basename;                 // Last segment ("hello-xanix")
p.extension;                // File extension if present
p.parent;                   // Parent path ("/blog")

p.is("/blog");              // Exact match by default (pass `{ exact: false }` for prefix match)
p.isAny(["/docs", "/blog"]);
p.startsWith("/blog");
p.endsWith("hello-xanix");
p.stripBase("/blog");       // "/hello-xanix"
p.match("/blog/:slug/*");   // { slug: "hello-xanix", "*": "..." } or null
```

#### `searchParams()`

Debounced query-string helper (`SETTLE_MS = 350ms`):

```ts
import { searchParams } from "xanix";

const q = searchParams();
q.get("tag");
q.getAll("tag");
q.has("tag");

// Queues URL updates using `navigate()`, deferring while `keydown` is active
// and settling 350ms after `keyup` / `blur`:
q.set("tag", "typescript");
q.delete("page");
```

#### `cookies()` & `states()`

```ts
import { cookies, states } from "xanix";

const token = cookies().get("theme");
cookies().set("theme", "dark", { path: "/", maxAge: 86400 });
cookies().delete("theme");

// Request-scoped states (`set` writes only when `IS_SSR === true`):
states().set("requestId", "req_9182");
const reqId = states().get("requestId");
const allStates = states().all();
```

---

## Bundler, Env, Per-Route CSS & Assets

### `IS_SSR` & `IS_DEV`

`IS_SSR`, `IS_DEV`, and `process.env.NODE_ENV` are statically defined at build time so Rolldown tree-shakes unreachable branches:

| Define                 | `xanix dev` (Server) | `xanix dev` (Client) | `xanix build` (Server) | `xanix build` (Client) |
| ---------------------- | -------------------- | -------------------- | ---------------------- | ---------------------- |
| `IS_SSR`               | `true`               | `false`              | `true`                 | `false`                |
| `IS_DEV`               | `true`               | `true`               | `false`                | `false`                |
| `process.env.NODE_ENV` | `"development"`      | `"development"`      | `"production"`         | `"production"`         |

---

### Environment Variables (`.env` & `PUBLIC_*`)

`loadEnv` loads `.env` followed by `.env.dev` (`dev`) or `.env.prod` (`build`):
- **Server bundle**: Receives all env variables.
- **Client bundle & dependency cache**: Receives **only** `PUBLIC_*` variables (`process.env.PUBLIC_*`), keeping server secrets out of client bundles.

---

### Per-Route CSS & PostCSS (`style-manifest.json`)

- Any imported `.css` file is processed through your project's `postcss.config.*` (`postcss-load-config`) and emitted to `.xanix/assets/styles/<hash>.css`.
- In `generateBundle`, Xanix walks the module graph (excluding `virtual:xanix-routes` cross-links) from each route's `layouts` and `page` to emit `.xanix/style-manifest.json`, scoped by app name (`{ [appName]: { [routePath]: string[] } }`).
- **On SSR**: Only the matched route's layout + page stylesheets are rendered as `<link rel="stylesheet" data-xanix-style="true" href="...">` in `<head>`, and `styles` is included in `window.__XANIX_DATA__`.
- **On SPA navigation (`navigate()`)**: New route stylesheets load before old route stylesheets are removed, while shared layout stylesheets stay mounted without flickering.
- **Dev vs Production filenames**:
  - `xanix dev`: Path-based hashes so HMR can refresh matching `<link>` tags cleanly.
  - `xanix build`: Content-hashed filenames (`uuid(id + "\0" + css, 16)`) served with `Cache-Control: public, max-age=31536000, immutable`.

> Import global/Tailwind CSS inside your root `app/layout.tsx` if you want it applied on every page; CSS imported inside a `page.tsx` loads only for that route.

---

### Static Asset Imports & `public/`

Importing `.png`, `.jpe?g`, `.gif`, `.svg`, `.webp`, `.avif`, `.ico`, `.bmp`, `.mp4`, `.webm`, `.ogg`, `.mp3`, `.wav`, `.woff2?`, `.ttf`, or `.otf` returns `{ path, name, src, hash }`:

```tsx
import heroBanner from "@/assets/hero.png";

export default function Hero() {
  return <img src={heroBanner.src} alt={heroBanner.name} />;
}
```

- In production (`!dev`), asset filenames are content-hashed and served under `/assets/*` with `max-age=31536000, immutable`.
- In `dev`, assets are watched and re-emitted on change.
- Files in `public/` are served directly at `/`.

---

### `tsconfig.json` Path Aliases

`XanixTsconfigAlias` reads `compilerOptions.baseUrl` and `compilerOptions.paths` from `tsconfig.json` for both server and client builds (exact aliases like `"@db"` and wildcard prefixes like `"@/*"`).

---

### Dev Dependency Cache (`node_modules/.xanix`)

During `xanix dev`, `XanixCache` pre-bundles third-party `node_modules` dependencies (including `xanix` in external projects, while skipping `xanix` when developing inside the `xanix` repository itself) into `node_modules/.xanix` and serves them from `/__xmod/*`, sharing a single `react` / `react-dom` instance across dependencies. Run `xanix dev --purge` to clear `node_modules/.xanix` before starting.

---

## Client Runtime & Window Lifecycle Events

Client navigation fetches JSON from the server with `x-xanix-fetch: true`, syncs route stylesheets, updates `window.__XANIX_DATA__`, `<title>`, history state, and scroll position, and dispatches lifecycle events on `window`:

| Event Name                 | Fired When                                                                     |
| -------------------------- | ------------------------------------------------------------------------------ |
| `xanix:document:load`      | Before initial client hydration/runtime boot starts                            |
| `xanix:document:loaded`    | Immediately after initial client rendering completes                           |
| `xanix:navigation:start`   | When a subsequent client SPA navigation (`navigate()` / `popstate`) begins     |
| `xanix:navigation:end`     | After the target route markup, styles, and props finish rendering              |
| `xanix:react:page-refresh` | Triggered by `refresh()` / cookie sync inside `xanix/react` `DocumentProvider` |

---

## CLI & Build Output

| Command                   | Behavior |
| ------------------------- | -------- |
| `npx xanix create [dir]`  | Scaffolds a project (`apps/`, `public/`, `xanix.config.*`, `server.*`, `tsconfig.json`, `package.json`, `.gitignore`). Supports `-a/--adapter`, `-l/--language`, `-s/--server`, `-r/--runtime`, and `--no-install`. |
| `npx xanix dev [--purge]` | Watches all configured `apps[]` and source files, rebuilds server & client via `WatchGroup`, pushes client HMR updates over WebSocket (`XANIX_WS_PORT`), and reliably restarts the dev server once per build cycle (with `--purge` clearing `node_modules/.xanix`). |
| `npx xanix build`         | Builds production `.xanix/index.js`, content-hashed `.xanix/static/runtime-[hash].js` + `chunks/[hash]c.js`, `.xanix/assets/*`, `.xanix/client-manifest.json`, `.xanix/style-manifest.json`, and `.xanix/route-manifest.json`. |
| `npx xanix start`         | Starts `.xanix/index.js` and forwards `SIGINT`/`SIGTERM` for graceful shutdown. |
| `npx xanix --version`     | Prints the installed Xanix CLI version. |

Production `.xanix/` layout:

```text
.xanix/
├── index.js                 # Bundled server entry (imports your server.ts + Xanix router)
├── client-manifest.json     # Maps client entry to `runtime-[hash].js`
├── route-manifest.json      # App-grouped routes (`{ [appName]: FileRoute[] }`) with layouts, metadata, props, middleware, configs
├── style-manifest.json      # Per-app, per-route ordered stylesheet map
├── static/
│   ├── runtime-[hash].js    # Content-hashed client runtime (`immutable` in prod)
│   └── chunks/[hash]c.js    # Content-hashed code-split page/vendor chunks (`immutable` in prod)
├── assets/
│   ├── styles/*.css         # Compiled PostCSS stylesheets (`immutable` in prod)
│   ├── images/*             # Bundled images (`immutable` in prod)
│   ├── media/*              # Bundled audio/video (`immutable` in prod)
│   └── fonts/*              # Bundled fonts (`immutable` in prod)
└── .cache/                  # Default directory when `cache.storage.name === "filesystem"`
```

---

## Internal Endpoints & Security

Reserved routes handled by the Xanix router (HTML document responses include `X-Powered-By: Xanix`):

| Method & Path                                  | Purpose & Safeguards |
| ---------------------------------------------- | -------------------- |
| `POST /__xanix__/server/:id`                   | Client execution endpoint for `server()` handlers (same-origin check, JSON validation, `404` on unknown ID). |
| `POST /__xanix__/cache/:id`                    | Client execution endpoint for `cache()` wrappers (same-origin check, JSON validation, `404` on unknown ID). |
| `POST /__xanix__/cache/invalidate`             | Tag-based invalidation `{ tags: string[] }` (same-origin check, validates string array). |
| `POST /__xanix__/cache/purge`                  | Full cache store clear (same-origin check). |
| `POST /__xanix__/session/login` & `DELETE /__xanix__/session/logout` | Encrypted cookie login/logout using `X-Session-Id` (same-origin check, JSON validation). |
| `GET /.xanix/static/*`                         | Client runtime & chunks (`Cache-Control: public, max-age=31536000, immutable` in prod; `no-cache` in dev). |
| `GET /assets/*`                                | Compiled PostCSS CSS & fingerprinted assets (`Cache-Control: public, max-age=31536000, immutable` in prod; `no-cache` in dev). |
| `GET /__xmod/*`                                | Development-only dependency cache (`IS_DEV === true`). |

> **Security Tip**: Because `cache.purge()` and `cache.invalidate()` are callable from same-origin browser code, restrict `/__xanix__/cache/purge` and `/__xanix__/cache/invalidate` with authentication middleware if untrusted visitors should not be able to clear server caches, and always load `session().secret` from `process.env`.

---

## Important Rules & Implementation Notes

1. **Mount Custom Backend Routes Before `serve`**: `serve` handles unmatched paths with Xanix's 404 fallback, so custom Express/Hono endpoints must be registered before `serve`.
2. **Adapters Default to Empty (`[]`)**: Pages require at least one matching adapter (`react()`, `preact()`, `solid()`, `mdx()`, `vue()`, `svelte()`, `html()`, `ejs()`, `pug()`, or `handlebars()`) in `xanix.config.ts`.
3. **Single-Read `ctx.body<T>()`**: Calling `await ctx.body()` consumes the request stream once.
4. **Props Cache Defaults to Uncached (`ttl: 0`)**: Export `cache` from `props.ts` with `ttl` (ms) or `revalidate` (seconds) to opt into props caching.
5. **Client `states().set()` Is a No-Op**: `states().set(key, val)` only writes when `IS_SSR === true`.
6. **Direct-Child `config.ts` Only**: Placing `config.ts` in nested folders (`app/products/[id]/config.ts`) throws during route scanning.
7. **Bind Ports in `server.ts`**: Configure your HTTP server listener inside `server.ts`, not `xanix.config.ts`.

---

## Public Exports Summary

| Import Path      | Exports |
| ---------------- | ------- |
| `"xanix"`        | `context`, `cookies`, `pathname`, `searchParams`, `states`, `navigate`, `redirect`, `refresh`, `reload`, `back`, `forward`, `session`, `cache`, `server`, `appconfigs`, plus types `XanixConfig`, `Adapter`, `AdapterTransformer`, `Metadata`, `CacheOptions`, `CacheStore`, `Cached`, `CacheStoreName`, `SessionOptions`, `UserId`, etc. |
| `"xanix/server"` | `serve`, plus types `ServeOptions`, `ResolveAppResult`, `NotFoundInfo` |
| `"xanix/react"`  | `react` adapter (`() => Adapter`) |
| `"xanix/preact"` | `preact` adapter (`(opts?) => Adapter`) |
| `"xanix/solid"` | `solid` adapter (`(opts?) => Adapter`) |
| `"xanix/mdx"` | `mdx` adapter (`(opts?) => Adapter`) |
| `"xanix/vue"`    | `vue` adapter (`() => Adapter`) |
| `"xanix/svelte"` | `svelte` adapter (`() => Adapter`) |
| `"xanix/ejs"` | `ejs` adapter (`() => Adapter`) |
| `"xanix/pug"` | `pug` adapter (`() => Adapter`) |
| `"xanix/handlebars"` | `handlebars` adapter (`() => Adapter`) |
| `"xanix/html"`   | `html` adapter (`() => Adapter`) |

---

## AI & LLM Documentation

- **Full Specification (`llms-full.txt`)**: [https://xanix.devnax.com/llms-full.txt](https://xanix.devnax.com/llms-full.txt)
- **Framework Skill (`SKILL.md`)**: [https://xanix.devnax.com/SKILL.md](https://xanix.devnax.com/SKILL.md)
- **Web Docs**: [https://xanix.devnax.com](https://xanix.devnax.com)
