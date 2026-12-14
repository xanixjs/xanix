# 04 — Multi-App & Conditional Routing

Xanix natively supports running **multiple logical applications** inside a single project and deciding **per HTTP request** which app(s) are active—without URL prefix hacks or separate deployments.

Common use cases:
- **Role-based portals sharing `/`**: Logged-in admins see `apps/admin` at `/`, while regular users see `apps/user` at `/`, and both share `apps/public` (`/login`, `/api/auth`).
- **Multi-tenant SaaS**: Route `acme.example.com` vs `globex.example.com` to tenant-specific layouts, pages, and CSS.
- **Feature flags / A/B testing**: Serve `"variant-b"` vs `"variant-a"` based on cookies or headers.

---

## 1. Configuring Named `apps[]` in `xanix.config.ts`

Add a `name` to each `AppRoot` entry:

```ts
// xanix.config.ts
import react from "xanix/react";

export default {
  adapters: [react()],
  apps: [
    { name: "admin", dir: "apps/admin" },
    { name: "user", dir: "apps/user" },
    { name: "public", dir: "apps/public" },
  ],
};
```

### How `name` Grouping Works

1. **Same `name` → Build-time merge**:
   If multiple entries share the same `name`:
   ```ts
   apps: [
     { name: "acme", dir: "tenants/acme" },
     { name: "acme", dir: "tenants/acme-billing" },
   ]
   ```
   Xanix merges them into a single `"acme"` group at build time. Layouts in `tenants/acme/layout.tsx` wrap pages in `tenants/acme-billing/`, complementary `page.tsx` + `route.ts` merge, and duplicate pages inside `"acme"` throw a build error.
2. **Different `name` → Isolated groups**:
   `"admin"`, `"user"`, and `"public"` each scan and merge independently. Both `"admin"` and `"user"` can define `/`, `layout.tsx`, `middleware.ts`, `props.ts`, and `style.css` without colliding.
3. **Default `name`**:
   Any entry without `name` defaults to `"default"`.

### Generated Manifests

- **`.xanix/route-manifest.json`**:
  ```json
  {
    "admin": [ ... ],
    "user": [ ... ],
    "public": [ ... ]
  }
  ```
- **`.xanix/style-manifest.json`**:
  ```json
  {
    "admin": { "/": ["/assets/styles/a1b2.css"], "__not_found__": ["/assets/styles/a1b2.css"] },
    "user":  { "/": ["/assets/styles/c3d4.css"], "__not_found__": ["/assets/styles/c3d4.css"] },
    "public": { "/login": [] }
  }
  ```

---

## 2. Runtime Selection with `resolveApp(ctx)`

Pass `resolveApp(ctx)` inside `serve()` options in `server.ts`:

```ts
// server.ts
import { serve } from "xanix/server";

Bun.serve({
  port: 3000,
  fetch: async (req) =>
    (await serve(req, {
      async resolveApp(ctx) {
        const role = ctx.cookies.get("role");
        if (role === "admin") {
          ctx.states.set("actor", "admin");
          return ["admin", "public"];
        }
        ctx.states.set("actor", "user");
        return ["user", "public"];
      },
    })) ?? new Response("Not Found", { status: 404 }),
});
```

### Accepted Return Values

```ts
export type ResolveAppResult = string | string[] | null | undefined;
```

- **Single string** (`"admin"`): Only routes in `"admin"` are active.
- **Priority array** (`["admin", "public"]`): `"admin"` is checked first; any unmatched path automatically falls through to `"public"`.
- **Empty / `null` / `undefined`**: No app routes match (falls through to `onNotFound` / `notFound: false` / 404).
- **Omitted `resolveApp`**: All configured app groups run in manifest order (for standard single-app projects, `["default"]`).

---

## 3. How `xanout` Sub-Router Dispatch Works Under the Hood

1. **Startup**: Xanix creates one dedicated `xanout` `Router` instance per app group (`instances["admin"]`, `instances["user"]`, `instances["public"]`), compiling all `regexparam` patterns and loading `route.ts` modules once—**without** attaching per-app 404 handlers.
2. **Per-Request Resolution**: After static files, `session()` decryption, and internal `/__xanix__/*` endpoints run, Xanix invokes `resolveApp(ctx)` inside the active `xanout` request context (`session()`, `ctx.cookies`, `ctx.headers`, `ctx.query`, `ctx.states`, `ctx.pathname` all work seamlessly).
3. **Combination Caching (`baseCache`)**: For each resolved list (e.g. `["admin", "public"]`), Xanix lazily builds and caches one composite `Router` keyed by `appNames.join("\0")` with `base.use(instances[name])` in priority order.
4. **Context-Preserving `base.dispatch(ctx)`**: Xanix invokes `base.dispatch(ctx, ...)` instead of `fetch()`, preserving the exact `Context` (`ctx.states`, `ctx.cookies`, `ctx.params`) across `resolveApp` → `middleware.ts` → `props.ts` → `page.tsx` and finalizing headers/cookies once at the end of the request.
5. **Fallback & 404**:
   - If `"admin"` does not define `/login`, `xanout` automatically falls through to `"public"` and serves `/login`.
   - If `"user"` visits `/users` (which only exists in `"admin"`), neither `"user"` nor `"public"` matches—`"admin"` is never touched, and Xanix renders 404 using the `"/"` layout of the **first** active app (`"user"`).

---

## 4. Isolation Guarantees (CSS, Props Cache, Client Hydration)

- **Stylesheets**: `XanixDocument` reads `styleManifest[activeApp][routePath]` (and `styleManifest[activeApp].__not_found__` on 404), so admin CSS never bleeds into user pages.
- **Props Cache**: `props.ts` cache keys are prefixed with `${appName}:`, preventing cached user props from leaking to admins on the same `/` URL.
- **Client SPA Hydration & Role Switching**: `window.__XANIX_DATA__` includes `app: activeApp`. Client `getRoute(path, ctx.app)` matches `(path, app)` precisely, and switching between `"user"` `/` and `"admin"` `/` triggers a full `"navigation"` swap (replacing layouts and CSS cleanly) rather than a props-only `"refresh"`.
- **404 → `/` Client Navigation**: Error pages are flagged (`__isError`), so navigating from a 404 page back to `/` always mounts the real `/` page instead of refreshing the 404 view.
