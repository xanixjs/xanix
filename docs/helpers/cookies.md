# `cookies()`

`cookies()` provides a unified cookie API across SSR (`route.ts`, `middleware.ts`, `props.ts`, server-rendered pages) and browser components.

```ts
import { cookies } from "xanix";
```

---

## API Reference

`cookies()` returns `context().cookies` (`Cookies` interface):

| Method | Signature | Description |
| --- | --- | --- |
| `get` | `(name: string) => string \| undefined` | Reads a single cookie value by name. |
| `has` | `(name: string) => boolean` | Returns `true` if the cookie exists. |
| `all` | `() => Record<string, string>` | Returns all visible cookies as a plain key-value object. |
| `set` | `(name: string, value: string, options?: CookieOptions) => Cookies` | Sets or updates a cookie (chainable). |
| `delete` | `(name: string, options?: Pick<CookieOptions, "path" \| "domain">) => Cookies` | Expires/deletes a cookie (chainable). |

### `CookieOptions`

| Option | Type | Notes |
| --- | --- | --- |
| `path` | `string` | Cookie path scope (e.g. `"/"`). |
| `domain` | `string` | Target domain. |
| `maxAge` | `number` | Lifetime in **seconds**. |
| `expires` | `Date` | Explicit expiration timestamp. |
| `httpOnly` | `boolean` | Server-only (`true` prevents `document.cookie` access in browser). |
| `secure` | `boolean` | Send only over HTTPS. |
| `sameSite` | `"lax" \| "strict" \| "none"` | CSRF protection policy. |
| `partitioned` | `boolean` | CHIPS partitioned cookie attribute. |

---

## Server vs. Client Behavior

- **On SSR (`IS_SSR === true`)**:
  - `get()` / `all()` reads parsed cookies from the incoming `Request`'s `Cookie` header (plus any cookies modified earlier in the same request).
  - `set()` / `delete()` queues `Set-Cookie` headers onto the request context; `xanout` merges them into the outgoing `Response` automatically when `finalize()` runs.
- **On Client (`IS_SSR === false`)**:
  - Reads from `document.cookie` (note: `httpOnly` cookies are intentionally hidden from JS by the browser).
  - Calling `set()` or `delete()` writes to `document.cookie` **and automatically calls `refresh()`**, re-fetching server props and active app routes (`resolveApp`) without a full page reload.

---

## Examples

### Theme Switcher in a React Component

```tsx
import { cookies } from "xanix";

export default function ThemeToggle() {
  const c = cookies();
  const theme = c.get("theme") ?? "light";

  return (
    <button
      onClick={() =>
        c.set("theme", theme === "dark" ? "light" : "dark", {
          path: "/",
          maxAge: 60 * 60 * 24 * 365,
          sameSite: "lax",
        })
      }
    >
      Theme: {theme} (Toggle)
    </button>
  );
}
```

### Setting an `httpOnly` Cookie in `route.ts`

```ts
import { context, cookies } from "xanix";

export async function POST() {
  const ctx = context();
  cookies().set("api_token", "secret-token", {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 3600,
  });
  return ctx.success({ saved: true });
}
```
