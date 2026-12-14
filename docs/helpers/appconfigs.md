# `appconfigs` (`config.ts`)

`appconfigs` lets you define per-section configuration files (`config.ts` / `config.js`) inside direct-child folders of an app root and read them cleanly on both server and client.

```ts
import { appconfigs } from "xanix";
```

---

## Placement Rules

- `config.ts` (`.ts` wins over `.js`) is **only allowed in a direct child folder of an app root** (for example, `app/products/config.ts` or `app/docs/config.ts`).
- Placing `config.ts` in the root itself (`app/config.ts`) or in nested subdirectories (`app/products/[id]/config.ts`) throws an error during route scanning (`scanRoot`).
- Only the base route (`/products`) receives `route.config`; child routes (`/products/:slug`) do not.
- Two roots within the **same** app group (`name`) defining `config.ts` for the same section throw `Duplicate config`.

---

## How `appconfigs` Works Under the Hood

`appconfigs` is backed by a lazy `Proxy` (`src/core/helpers/appconfigs.ts`):
- **TDZ-safe**: Populates lazily on property access (`get`, `has`, `ownKeys`, `getOwnPropertyDescriptor`) rather than at module evaluation time, preventing `ReferenceError` when `config.ts` imports `appconfigs` in a circular virtual import graph.
- **Multi-app aware**: Internally indexes configs both globally (`configs[route.path]`) and per app (`byApp[appName][route.path]`). In the browser (`typeof window !== "undefined"`), it automatically reads from the active app (`window.__XANIX_DATA__.app`) first.

---

## Example

```ts
// app/products/config.ts
export default {
  title: "Catalog",
  pageSize: 24,
  enableFilters: true,
};
```

```tsx
// app/products/page.tsx
import { appconfigs } from "xanix";

export default function ProductsPage() {
  const section = appconfigs["/products"] as {
    title: string;
    pageSize: number;
  };

  return (
    <div>
      <h1>{section.title}</h1>
      <p>Items per page: {section.pageSize}</p>
    </div>
  );
}
```
