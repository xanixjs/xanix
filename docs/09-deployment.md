# 09 — Deployment & Production Guide

Running Xanix in production requires building `.xanix/` once and serving it with your configured runtime (`node`, `bun`, `deno`, or Cloudflare Workers).

---

## 1. Production Build & Required Files

Build your application:

```bash
npx xanix build
```

This generates `.xanix/` (`index.js`, `static/`, `assets/`, `route-manifest.json`, `style-manifest.json`, `client-manifest.json`).

### Files Needed on Your Production Server

- `.xanix/` (compiled server bundle, client chunks, assets, manifests)
- `public/` (if used; served directly at `/`)
- `package.json` + `node_modules/` (production runtime dependencies—third-party packages stay external in `.xanix/index.js`)
- `.env` / `.env.prod` (or platform environment variables)

> **Note:** Remember to run `npx xanix build` with production environment variables (`.env.prod`) available so `PUBLIC_*` client env values are baked into client chunks accurately.

---

## 2. Node.js (VPS / PM2 / Docker)

Start the built server directly:

```bash
npx xanix start
# or directly:
NODE_ENV=production node .xanix/index.js
```

### Example `Dockerfile` (Node 22)

```dockerfile
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/.xanix ./.xanix
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["node", ".xanix/index.js"]
```

### PM2 Ecosystem (`ecosystem.config.cjs`)

```js
module.exports = {
  apps: [
    {
      name: "xanix-app",
      script: ".xanix/index.js",
      instances: "max",
      exec_mode: "cluster",
      env: { NODE_ENV: "production", PORT: 3000 },
    },
  ],
};
```

> **Cluster / Multi-Instance Note:** When running multiple workers (`instances: "max"`) or multiple containers, switch `cache.storage.name` in `xanix.config.ts` from `"memory"` to `"redis"` so `cache()` and `props.ts` caches stay consistent across instances.

---

## 3. Bun & Deno

```bash
# Bun
xanix build
xanix start -r bun
# or: NODE_ENV=production bun .xanix/index.js

# Deno
xanix build
xanix start -r deno
# or: deno run --allow-all .xanix/index.js
```

---

## 4. Cloudflare Workers

With a Cloudflare-targeted `server.ts` (`export default { fetch: (req) => serve(req) }` or Hono `export default app`):
- Ensure `nodejs_compat` compatibility flag is enabled in `wrangler.toml` / `wrangler.jsonc` (required for `AsyncLocalStorage` in `xanout` and Web Crypto session helpers).
- Avoid `"filesystem"` cache storage on Workers; use `"memory"` or a custom `CacheStore` backed by Workers KV / Cache API.

---

## 5. Reverse Proxy (Nginx)

Xanix already emits `Cache-Control: public, max-age=31536000, immutable` on production `/.xanix/static/*` and `/assets/*` files, so Nginx can proxy straight through while forwarding `Host` and `X-Forwarded-*` headers (important for `resolveApp` host routing and same-origin checks):

```nginx
server {
  listen 80;
  server_name example.com *.example.com;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```
