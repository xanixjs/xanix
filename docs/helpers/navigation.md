# Navigation Helpers

Xanix exports declarative/programmatic navigation helpers from `"xanix"` that work uniformly on SSR and in client SPA routing.

```ts
import { navigate, redirect, refresh, reload, back, forward } from "xanix";
```

---

## API Reference

| Function | Signature | SSR Behavior | Client Behavior |
| --- | --- | --- | --- |
| `navigate` | `(path: string, opts?: { status?: number }) => void` | Throws a `Response` redirect (`302` by default) with `Location: path`. | If `path` matches a Xanix route, triggers `renderRoute({ path, mode: "navigation" })`. Otherwise sets `window.location.href` for a full page load. |
| `redirect` | `(path: string) => void` | Throws a `302` redirect `Response`. | Calls `navigate(path)`. |
| `refresh` | `() => void` | No-op. | Re-navigates current `pathname + search + hash` via `navigate()`. |
| `reload` | `() => void` | No-op. | Calls `window.location.reload()`. |
| `back` | `() => void` | No-op. | Calls `window.history.back()`. |
| `forward` | `() => void` | No-op. | Calls `window.history.forward()`. |

---

## How Client SPA Navigation Works (`renderRoute`)

1. Dispatches `xanix:navigation:start` on `window`.
2. Fetches JSON from the server with header `x-xanix-fetch: true` (including `404` JSON payloads when an internal path does not match an active app route).
3. Resolves the target route by `(ctx.route, ctx.app)`—falling back to the active app's `"/"` layout when rendering a 404.
4. Loads the new page/layout chunks and preloads new route CSS (`syncStyles`) **before** unmounting old stylesheets.
5. Determines `mode`:
   - Uses `"refresh"` (props-only update) **only** when staying on the exact same `path` and same `app` without transitioning from/to a 404 error view.
   - Uses `"navigation"` (full component/layout swap) in all other cases—including switching apps (`user` ↔ `admin`) or navigating from `404` → `/`.
6. Updates `document.title`, pushes history (`history.pushState`), scrolls to `(0, 0)`, and dispatches `xanix:navigation:end`.

---

## Examples

### Client Link & Redirect in `props.ts`

```ts
// app/dashboard/props.ts
import { redirect } from "xanix";
import { Auth } from "../session";

export async function props() {
  const user = Auth.data();
  if (!user) {
    redirect("/login"); // Throws 302 Response on SSR; triggers SPA navigate on client fetch
  }
  return { user };
}
```

### Opting Out of SPA Interception on Links

Add `data-disable-xnav` (or `target="_blank"`, `download`) to force standard browser navigation:

```tsx
<a href="/logout-legacy" data-disable-xnav>
  Full Reload Link
</a>
```
