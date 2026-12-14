# 03 — File-Based Routing & Special Files

Xanix scans every `AppRoot` configured in `xanix.config.ts` and maps folder hierarchies to URL patterns and special conventions.

---

## Route Segment Patterns

| Folder Pattern | Express / `xanout` Route | Matched Example URL(s) | `ctx.params` |
| --- | --- | --- | --- |
| `app/page.tsx` | `/` | `/` | `{}` |
| `app/about/page.tsx` | `/about` | `/about` | `{}` |
| `app/blog/[slug]/page.tsx` | `/blog/:slug` | `/blog/hello-world` | `slug: "hello-world"` |
| `app/docs/[...path]/page.tsx` | `/docs/*path` | `/docs/a/b/c` | `path: "a/b/c"` |
| `app/shop/[[...filters]]/page.tsx` | `/shop{/*filters}` | `/shop`, `/shop/shoes/blue` | `undefined` or `"shoes/blue"` |
| `app/(auth)/login/page.tsx` | `/login` | `/login` | `{}` (`(auth)` stripped) |

### Validation & Constraints
- Parameter names must match `/^[A-Za-z_$][\w$]*$/`.
- Catch-all (`[...name]`) and optional catch-all (`[[...name]]`) segments **must be the last segment** in the path; placing folders underneath them throws during scanning.
- Static segments containing special characters (`()`, `[]`, `{}`, `?`, `+`, `!`, `*`, `:`, `\`) are escaped automatically.
- Route groups `(group)` organize files and layouts logically without appearing in the URL.

---

## Route Match Priority & Collisions

Routes are sorted left-to-right per segment (`compareRoutes`):

$$\text{static} \;<\; \text{:param} \;<\; \text{*catch-all} \;<\; \text{\{*\}\;optional}$$

If two routes tie segment-by-segment, the shorter route matches first.

### Same-Shape Collision Rules

Within a single app group (`name`):
- Two entries producing the same URL shape (e.g. `users/[id]/page.tsx` and `users/[name]/page.tsx`) throw **`Conflicting route params`** if param names differ.
- Two entries of the same kind on the same path (e.g. two `page.tsx` or two `route.ts` files in the same `name` group) throw **`Duplicate <kind>`**.
- Complementary kinds across folders or same-`name` roots **merge cleanly**:
  `apps-a/blog/page.tsx` + `apps-b/blog/route.ts` → single `/blog` route with both!

---

## Special Files

Every folder inside an app root recognizes these special filenames:

### 1. `page.<ext>`

Renders a UI page for the folder's URL using the adapter whose `filter(ext)` matches `<ext>`.
- Only **one** `page.*` file is allowed per folder (multiple page files like `page.tsx` and `page.vue` in the same folder throw an error).
- Only `page.*` files matching `page` directly are registered (`page.test.tsx`, `page.d.ts`, etc. are ignored).

```tsx
// app/blog/[slug]/page.tsx
export default function BlogPage(props: { title: string; content: string }) {
  return (
    <article>
      <h1>{props.title}</h1>
      <p>{props.content}</p>
    </article>
  );
}
```

### 2. `layout.<ext>`

Wraps pages from outermost root down to the page's folder—**only when the layout shares the exact same extension as the page** (`layout.tsx` wraps `.tsx` pages; `layout.ejs` wraps `.ejs` pages).

```tsx
// app/layout.tsx
export default function RootLayout({
  children,
  notFound,
}: {
  children: React.ReactNode;
  notFound?: boolean;
}) {
  return (
    <div className="shell">
      <header>My App</header>
      <main>{notFound ? <p>404 — Not Found</p> : children}</main>
    </div>
  );
}
```

- When a route is unmatched (404), Xanix finds the `/` root route of the active app and renders its `layouts` tree with `page` omitted and `notFound: true`.
- Folders containing only a `layout.*` file do not create a route entry on their own; child routes inherit them automatically.

### 3. `props.ts` / `props.js`

Server-only data loader for the `page.*` in the **same folder** (ignored if there is no `page.*`). Only `props.ts` / `props.js` (`.ts` wins over `.js`) is loaded.

```ts
// app/blog/[slug]/props.ts
import { context } from "xanix";

export const cache = {
  ttl: 60_000, // or revalidate: 60 (seconds)
  tags: ["blog"],
};

export async function props() {
  const ctx = context();
  const slug = ctx.params.get("slug");
  return {
    title: `Post: ${slug}`,
    content: "Loaded on the server.",
  };
}
```

- Returned data is passed as props to the page component on SSR **and** serialized into `window.__XANIX_DATA__.props` for client hydration / SPA navigation.
- Caching is disabled unless `cache.ttl` or `cache.revalidate` is > `0`. See [`cache()`](./helpers/cache.md).

### 4. `route.ts` / `route.js`

HTTP API / method handler exporting uppercase Web HTTP method handlers:
`GET`, `POST`, `PUT`, `DELETE`, `PATCH`, `OPTIONS`, `HEAD`.

```ts
// app/api/users/[id]/route.ts
import { context } from "xanix";

export async function GET() {
  const ctx = context();
  return ctx.send({ id: ctx.params.get("id") });
}

export async function POST() {
  const ctx = context();
  const body = await ctx.body<{ name: string }>();
  return ctx.success({ created: body.name }, 201);
}
```

- **Conflict Rule**: A `GET` handler and a `page.*` cannot coexist on the same URL path (`Page and GET route cannot coexist for path`). `POST`/`PUT`/`DELETE`/etc. *can* coexist with a `page.*` in the same folder!
- **Fallthrough**: If a method handler returns anything other than a `Response` (e.g. `undefined`), Xanix automatically calls `next()` to continue matching.
- **Errors**: Throwing a `Response` sends that response directly; throwing an `Error` returns status `500` (with `error.message` in dev, `"Internal Server Error"` in prod).

### 5. `middleware.ts` / `middleware.js`

Directory-scoped middleware registered via `router.use(path, ...)` (prefix-matching the folder path and all sub-routes underneath it).

```ts
// app/admin/middleware.ts
import { context } from "xanix";

export default async function middleware() {
  const ctx = context();
  if (ctx.cookies.get("admin") !== "1") {
    return ctx.redirect("/login");
  }
  ctx.headers.set("X-Admin-Checked", "true");
  // Returning nothing (void) automatically continues to the route via next()
}
```

- Export `default` function.
- Return a `Response` (like `ctx.redirect(...)` or `ctx.error("Unauthorized", 401)`) to short-circuit, or return `void` / `undefined` to continue.

### 6. `metadata.ts` / `metadata.js`

Cascades from root down to the page's folder across **all** extensions. See [07 — Metadata, Document & Lifecycle](./07-metadata-and-document.md).

### 7. `config.ts` / `config.js` & `appconfigs`

Per-section configuration allowed **only in a direct child folder of an app root** (e.g. `app/products/config.ts`, never `app/products/[id]/config.ts` or `app/config.ts`):

```ts
// app/products/config.ts
export default {
  title: "Products Catalog",
  itemsPerPage: 24,
};
```

Access configs anywhere (server or client) via `appconfigs`:

```ts
import { appconfigs } from "xanix";

const catalog = appconfigs["/products"];
```

- `appconfigs` uses a lazy `Proxy` so circular virtual imports never trigger TDZ `ReferenceError`.
- On the client in multi-app projects, `appconfigs` automatically prefers the active app (`window.__XANIX_DATA__.app`).
