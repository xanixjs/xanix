# Xanix Documentation

Welcome to the complete technical documentation for **Xanix** (`1.1.14`)—a server-agnostic, adapter-driven full-stack TypeScript framework built on **Rolldown**, **xanout**, **PostCSS**, and **jiti**.

## Architecture at a Glance

```text
xanix.config.ts (build-time) ──▶ FileRoute scanner ──▶ .xanix/route-manifest.json ({ [app]: FileRoute[] })
                                                  └──▶ .xanix/style-manifest.json ({ [app]: { [path]: css[] } })

HTTP Request ──▶ Your server.ts (Express / Hono / Fastify / Node http / Bun / Deno / Workers)
                   └──▶ serve(req, options) [xanix/server]
                          ├── static files (public/, /.xanix/static/*, /assets/*, /__xmod/*)
                          ├── session() decryption middleware -> ctx.states
                          ├── internal RPC endpoints (/__xanix__/server, /cache, /session)
                          └── resolveApp(ctx) -> cached xanout base Router -> sub-routers -> 404
```

## Documentation Index

| Guide | Topic | What It Covers |
| --- | --- | --- |
| [01 — Getting Started](./01-getting-started.md) | Setup & Project Structure | Requirements, `npx xanix create`, manual setup, folder layout, TypeScript setup |
| [02 — Configuration](./02-configuration.md) | `xanix.config.ts` & Build Output | `adapters`, `apps[]`, `plugins[]`, `cache`, `runtime`, `.xanix/` artifacts |
| [03 — File-Based Routing](./03-routing.md) | Routes & Special Files | Static, `[param]`, `[...catchall]`, `[[...optional]]`, `(groups)`, priority, `layout`, `props`, `route`, `middleware`, `config`, `metadata` |
| [04 — Multi-App & Conditional Routing](./04-multi-app-routing.md) | `apps[]` `name` & `resolveApp` | Build-time merging, isolated root groups, `resolveApp(ctx)`, `xanout` sub-router dispatch, per-app CSS & props cache isolation |
| [05 — UI & Template Adapters](./05-adapters.md) | 10 Built-in & Custom Adapters | React (`asyncComponent` + HMR), Preact, Solid, MDX, Vue, Svelte, HTML, EJS, Pug, Handlebars, custom `Adapter` |
| [06 — Server & Runtime Integration](./06-server-integration.md) | `xanix/server` & `serve()` | Express, Hono, Fastify, Node `http`, Bun, Deno, Cloudflare Workers, `notFound: false`, `onNotFound`, `resolveApp` |
| [07 — Metadata, Document & Lifecycle](./07-metadata-and-document.md) | SEO, HTML Shell & Events | Cascading `metadata.ts`, full `Metadata` API, `XanixDocument`, `window.__XANIX_DATA__`, browser lifecycle events |
| [08 — Bundler, CSS, Assets & CLI](./08-bundler-css-assets-cli.md) | Build Pipeline & Tooling | `IS_SSR`/`IS_DEV`, `.env` & `PUBLIC_*`, PostCSS, static assets, `tsconfig` aliases, `/__xmod/*` cache, CLI commands, security |
| [09 — Deployment & Production](./09-deployment.md) | Production & Hosting | Node/Docker/PM2, Bun, Deno, Cloudflare Workers, Nginx reverse proxy, multi-instance Redis cache |
| [10 — Database & ORM Integration](./10-database-and-orm.md) | Data Persistence | Recommended `xansql`, Prisma/Drizzle/`pg`, dev pool singletons, `props.ts`/`route.ts`/`server()`/`session()` |
| [11 — Security Best Practices](./11-security.md) | Hardening & Isolation | Protecting `/__xanix__/cache/*`, `PUBLIC_*` secrets, `session()` safety, `resolveApp` isolation |
| [12 — Testing Your App](./12-testing.md) | Integration & CI Testing | `serve(new Request(...))`, SPA JSON fetch tests, live server tests, CI build checks |
| [13 — TypeScript Guide](./13-typescript.md) | Types & `tsconfig.json` | `XanixConfig`, sharing `props.ts` → `page.tsx` types, typed `body<T>()`, `session<T>()`, global/asset declarations |
| [14 — Troubleshooting & Errors](./14-troubleshooting.md) | Debugging & Fixes | Common route, layout, hook, adapter, alias, and dev cache errors with exact fixes |

### All Helpers (`"xanix"`)

| Helper Guide | Import | What It Covers |
| --- | --- | --- |
| [`server()`](./helpers/server.md) | `import { server } from "xanix"` | Server-only RPCs, SSR `ctx.states` hydration, `getDataId()`, `revalidate()`, `cacheOpt` |
| [`cache()`](./helpers/cache.md) | `import { cache } from "xanix"` | `CacheOptions`, `invalidate()`, `purge()`, `memory` / `filesystem` / `redis` / custom `CacheStore`, `props.ts` caching |
| [`session()`](./helpers/session.md) | `import { session } from "xanix"` | AES-GCM-256 + HKDF-SHA-256 cookies, `login()`, `logout()`, `data()`, `onLogin`, `onLogout`, multi-session setup |
| [`context()`](./helpers/context.md) | `import { context } from "xanix"` | SSR `AsyncLocalStorage` vs client hydration, `request`, `params`, `body()`, `send()`, `redirect()`, `success()`, `error()` |
| [`cookies()`](./helpers/cookies.md) | `import { cookies } from "xanix"` | `get`, `has`, `all`, `set`, `delete`, `CookieOptions`, SSR `Set-Cookie` vs client auto-`refresh()` |
| [`states()`](./helpers/states.md) | `import { states } from "xanix"` | SSR-only `set()`, client hydration reads (`get`, `all`), `window.__XANIX_DATA__.states` |
| [`pathname()`](./helpers/pathname.md) | `import { pathname } from "xanix"` | `segments`, `is`, `isAny`, `match`, `startsWith`, `endsWith`, `stripBase`, `basename`, `extension` |
| [`searchParams()`](./helpers/search-params.md) | `import { searchParams } from "xanix"` | `get`, `getAll`, `has`, `set`, `delete`, `350ms` typing debounce & `keydown` protection |
| [Navigation Helpers](./helpers/navigation.md) | `import { navigate, redirect, refresh, reload, back, forward } from "xanix"` | SSR redirects vs client SPA `renderRoute`, style swapping, `data-disable-xnav` |
| [`appconfigs`](./helpers/appconfigs.md) | `import { appconfigs } from "xanix"` | Direct-child `config.ts` rules, TDZ-safe `Proxy`, multi-app scoping |

## Runnable Examples

Check the [examples](../examples) directory for runnable projects covering single-app starters, role-based `multi-app`, `multi-tenant`, `multi-adapter`, `express`, `hono`, `fastify`, and `node-http`.
