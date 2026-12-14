# 08 — Bundler, CSS, Assets, Env & CLI

---

## Compile-Time Globals

Rolldown injects these compile-time constants into server and client builds:
- `IS_SSR`: `true` in server bundle, `false` in client bundle (enables dead-code elimination of server logic from client chunks)
- `IS_DEV`: `true` in `xanix dev`, `false` in `xanix build`
- `XANIX_WS_PORT`: WebSocket port used by dev HMR
- `process.env.NODE_ENV`: `"development"` or `"production"`

---

## Environment Variables (`.env`, `.env.dev`, `.env.prod`)

Loaded via `dotenv`:
- `.env` is loaded first, followed by `.env.dev` (`dev`) or `.env.prod` (`build`).
- **Server bundle** receives all environment variables.
- **Client bundle & dependency cache** receive **only** `PUBLIC_*` variables (`process.env.PUBLIC_*`), keeping secrets out of browser code.

---

## Per-Route CSS & PostCSS (`style-manifest.json`)

- Imported `.css` files run through your `postcss.config.*` (`postcss-load-config`) and emit to `.xanix/assets/styles/<hash>.css`.
- In `generateBundle`, Xanix traverses the module graph from each route's `layouts` and `page` (excluding `virtual:xanix-routes` cross-links) to produce `.xanix/style-manifest.json` keyed by `{ [appName]: { [routePath]: string[], __not_found__?: string[] } }`.
- **Zero-flicker SPA style swapping**: During `navigate()`, new stylesheets finish loading (`load` / `error`) before unused old stylesheets are removed; shared layout stylesheets stay mounted.
- **Dev vs Prod**: Dev uses path-based hashes (`no-cache`) for HMR `<link>` busting; prod uses content-hashes (`max-age=31536000, immutable`).

---

## Static Asset Imports & `public/`

Importing media/font/image extensions (`.png`, `.jpe?g`, `.gif`, `.svg`, `.webp`, `.avif`, `.ico`, `.bmp`, `.mp4`, `.webm`, `.ogg`, `.mp3`, `.wav`, `.woff2?`, `.ttf`, `.otf`) returns:

```ts
{
  path: string; // absolute source path
  name: string; // hashed filename
  src: string;  // "/assets/images/<hash>.png" | "/assets/media/..." | "/assets/fonts/..."
  hash: string;
}
```

Files placed in `public/` are served directly at `/` without hashing.

---

## `tsconfig.json` Path Aliases

`XanixTsconfigAlias` automatically reads `compilerOptions.baseUrl` and `compilerOptions.paths` from `tsconfig.json` for both server and client bundles (supporting exact aliases like `"@db"` and wildcard prefixes like `"@/*"`).

---

## Dev Dependency Cache (`node_modules/.xanix`)

During `xanix dev`, `XanixCache` pre-bundles third-party `node_modules` dependencies (including `xanix` in external apps) into `node_modules/.xanix/` and serves them from `/__xmod/*` so React/Preact/etc. remain singletons across packages.
- Automatically detects outdated entries when `manifest.json` changes, cache files are missing, or a dependency's resolved file `mtimeMs` is newer than its cached `.js` file (such as linked local packages).
- Pass `--purge` to `xanix dev --purge` to wipe and rebuild `node_modules/.xanix` manually.

---

## CLI Reference

| Command | Options | Description |
| --- | --- | --- |
| `npx xanix create [dir]` | `-a`, `-l`, `-s`, `-r`, `--no-install` | Scaffolds a new Xanix project |
| `npx xanix dev` | `--purge`, `-r, --runtime <node\|bun\|deno>` | Starts dev file watchers, HMR WebSocket server, and auto-restarting server process |
| `npx xanix build` | — | Builds production `.xanix/index.js`, client chunks, assets, and manifests |
| `npx xanix start` | `-r, --runtime <node\|bun\|deno>` | Runs production `.xanix/index.js` with `SIGINT`/`SIGTERM` forwarding |
| `npx xanix --version` | — | Prints CLI version |

---

## Internal Endpoints & Security Summary

| Endpoint | Purpose & Safeguards |
| --- | --- |
| `POST /__xanix__/server/:id` | Executes `server()` callbacks from client (same-origin check + JSON validation) |
| `POST /__xanix__/cache/:id` | Executes `cache()` wrappers from client (same-origin check + JSON validation) |
| `POST /__xanix__/cache/invalidate` | Invalidates cache tags `{ tags: string[] }` (same-origin check + string array validation) |
| `POST /__xanix__/cache/purge` | Clears full cache store (same-origin check) |
| `POST /__xanix__/session/login` | Logs in session via `X-Session-Id` header (same-origin check + JSON validation) |
| `DELETE /__xanix__/session/logout` | Logs out session via `X-Session-Id` header (same-origin check) |
| `GET /.xanix/static/*` | Serves client runtime & chunks |
| `GET /assets/*` | Serves compiled CSS & fingerprinted assets |
| `GET /__xmod/*` | Serves dev-only pre-bundled dependencies (`IS_DEV === true`) |
