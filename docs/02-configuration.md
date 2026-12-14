# 02 — Configuration (`xanix.config.ts`) & Build Artifacts

Xanix loads configuration using `jiti` from the first matching file in your project root:
1. `xanix.config.ts`
2. `xanix.config.mts`
3. `xanix.config.js`
4. `xanix.config.mjs`

If none exists, `DEFAULT_CONFIG` is used:

```ts
export const DEFAULT_CONFIG: XanixConfig = {
  apps: [{ name: "default", dir: "app", basePath: "", skipDir: [] }],
  adapters: [],
  plugins: [],
  cache: { ttl: 0, storage: { name: "memory" } },
};
```

> **Note:** `loadConfig()` caches the loaded promise per working directory, deep-merges plain objects onto `DEFAULT_CONFIG` (blocking `__proto__`, `constructor`, and `prototype` keys), and validates `runtime` and every `adapter`.

---

## Full `XanixConfig` Reference

```ts
import react from "xanix/react";
import ejs from "xanix/ejs";
import type { XanixConfig } from "xanix";

const config: XanixConfig = {
  runtime: "node", // optional: "node" | "bun" | "deno"
  adapters: [react(), ejs()],
  apps: [
    { name: "default", dir: "app", basePath: "", skipDir: ["components", "**/__tests__"] },
  ],
  plugins: [
    ({ dev, ssr }) => ({
      name: "custom-telemetry",
      buildStart() {
        console.log(`Building (dev=${dev}, ssr=${ssr})`);
      },
    }),
  ],
  cache: {
    ttl: 0, // Default TTL in ms (0 = uncached unless overridden per call)
    storage: {
      name: "memory", // "memory" | "filesystem" | "redis"
      options: { limit: 100 },
    },
  },
};

export default config;
```

### `adapters` (Required for rendering pages)

An array of `Adapter` objects (`react()`, `preact()`, `solid()`, `mdx()`, `vue()`, `svelte()`, `html()`, `ejs()`, `pug()`, `handlebars()`, or custom adapters).
Each adapter is validated at config load time for:
- `name`: non-empty string
- `filter(ext)`: function matching page/layout extensions without the leading dot (`"tsx"`, `"vue"`, `"ejs"`, etc.)
- `transform(code, id, { dev, ssr })`: Rolldown transform hook
- `plugins`: array of `({ dev, ssr }) => RolldownPlugin`
- `runtime.server` & `runtime.client`: paths to server/client renderer modules

### `apps` (`AppRoot[]`)

Each entry configures a directory to scan for file routes:

```ts
export type AppRoot = {
  name?: string;
  dir: string;
  basePath?: string;
  basepath?: string; // alias for basePath
  skipDir?: string | string[];
};
```

| Field | Default | Description |
| --- | --- | --- |
| `name` | `"default"` | Logical app group name. Roots with the same `name` merge at build time; distinct `name` groups stay isolated and can be selected dynamically at request time via `serve({ resolveApp })`. |
| `dir` | `"app"` | Folder on disk relative to `process.cwd()` (`""` scans the root itself). |
| `basePath` | `""` | URL prefix mounted for every route inside `dir` (e.g. `basePath: "/docs"` maps `docs/intro/page.tsx` to `/docs/intro`). Normalized to strip leading/trailing slashes internally. |
| `skipDir` | `[]` | Subfolders inside `dir` to exclude from route scanning. `"components"` skips `<dir>/components`; `"**/__tests__"` skips `__tests__` at any depth. |

> `node_modules` inside any app root is always ignored automatically.

### `plugins`

Array of Rolldown plugin factories invoked for both server (`ssr: true`) and client (`ssr: false`) builds:

```ts
plugins: [
  ({ dev, ssr }) => ({
    name: "my-plugin",
    transform(code, id) {
      // customize Rolldown bundling
      return null;
    },
  }),
]
```

### `cache`

Configures the default cache backend used by `cache()`, `server(..., cacheOpt)`, and `props.ts` caching:

| Storage Name | Options Type | Default Options |
| --- | --- | --- |
| `"memory"` | `{ limit?: number }` | `{ limit: 100 }` (LRU eviction) |
| `"filesystem"` | `{ dir?: string }` | `{ dir: ".xanix/.cache" }` (atomic JSON writes) |
| `"redis"` | `{ client?: Redis; url?: string; prefix?: string }` | `{ prefix: "cache:" }` (requires `client` or `url`) |

If `cache.ttl` is omitted or `0`, calls to `cache()` without a per-function or per-call `ttl` execute directly without storing results.

### `runtime`

Optional `"node" | "bun" | "deno"`. Overrides automatic runtime detection when `xanix dev` or `xanix start` spawns your built server entry.
If omitted, `resolveServerCommand()` inspects:
1. Whether the CLI itself is running inside Bun or Deno
2. Usage of `Bun.*` / `bun:*` or `Deno.*` in `.xanix/index.js`, `server.ts`, or `server.js`
3. `npm_config_user_agent` (`bun/...` or `deno/...`)
4. Falls back to `"node"`

---

## Build Output Directory (`.xanix/`)

Running `npx xanix build` (or `dev`) writes all generated artifacts to `.xanix/`:

```text
.xanix/
├── index.js                  # Bundled server entry (loads your server.ts + Xanix router)
├── client-manifest.json      # `{ "entry": "runtime-[hash].js" }`
├── route-manifest.json       # `{ [appName]: FileRoute[] }`
├── style-manifest.json       # `{ [appName]: { [routePath]: string[], __not_found__?: string[] } }`
├── static/
│   ├── runtime-[hash].js     # Content-hashed client runtime entry
│   └── chunks/[hash]c.js     # Code-split client page & vendor chunks
├── assets/
│   ├── styles/*.css          # Compiled PostCSS stylesheets
│   ├── images/*              # Bundled image assets
│   ├── media/*               # Bundled audio/video assets
│   └── fonts/*               # Bundled font assets
└── .cache/                   # Default filesystem cache directory
```

### `route-manifest.json` Structure

Routes are grouped by app `name` (`"default"` when omitted):

```json
{
  "default": [
    {
      "ext": "tsx",
      "path": "/",
      "page": "C:/project/app/page.tsx",
      "props": "C:/project/app/props.ts",
      "layouts": ["C:/project/app/layout.tsx"],
      "isBase": false,
      "config": null,
      "metadatas": ["C:/project/app/metadata.ts"],
      "route": null,
      "middleware": "C:/project/app/middleware.ts"
    }
  ]
}
```
