# Xanix Examples

| Example | Description | Runtime / Server | Port |
| --- | --- | --- | --- |
| [basic](./basic) | Starter app with layouts, metadata, middleware, dynamic `[id]` params, and API routes | Node + Express | `3006` |
| [multi-app](./multi-app) | Role-based conditional app roots (`admin`, `user`, `public`) sharing `/` via `resolveApp(ctx)` | Node + Express | `3005` |
| [multi-tenant](./multi-tenant) | Subdomain/query tenant routing + merging multiple dirs under the same app `name` | Node + Express | `3007` |
| [multi-adapter](./multi-adapter) | Mixing React (`page.tsx`), EJS (`page.ejs`), and Handlebars (`page.hbs`) in one app | Node + Express | `3008` |
| [express](./express) | Express 5 middleware with `resolveApp(ctx)`, dynamic `/posts/:id`, and `notFound: false` fallthrough | Node + Express | `3009` |
| [hono](./hono) | Hono app on Bun with `serve(c)` and `notFound: false` fallthrough | Bun + Hono | `3010` |
| [node-http](./node-http) | Built-in `node:http` `createServer` with custom `onNotFound` (`renderLayout()`) | Node HTTP | `3011` |
| [fastify](./fastify) | Fastify 5 integration using `serve(req.raw, reply)` and `notFound: false` | Node + Fastify | `3012` |

## Running any example

```bash
cd examples/<name>
bun install     # or npm install
bun run dev     # or npm run dev
# or for production:
bun run build && bun run start   # or npm run build && npm run start
```
