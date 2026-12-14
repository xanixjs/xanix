# `pathname()`

`pathname()` inspects and matches the current URL pathname (`context().url.pathname`) on both SSR and client. Trailing slashes are normalized (e.g. `"/about/"` becomes `"/about"`, while `"/"` stays `"/"`).

```ts
import { pathname } from "xanix";
```

---

## Properties & Methods

Suppose the current URL is `/en/blog/hello-world`:

| Property / Method | Return Value / Signature | Example on `/en/blog/hello-world` |
| --- | --- | --- |
| `name` | `string` | `"/en/blog/hello-world"` |
| `segments` | `string[]` (URI-decoded) | `["en", "blog", "hello-world"]` |
| `isRoot` | `boolean` | `false` (`true` only on `"/"`) |
| `basename` | `string` | `"hello-world"` |
| `extension` | `string` | `""` (`"json"` on `"/feed.json"`, `""` on dotfiles like `"/.env"`) |
| `parent` | `string` | `"/en/blog"` (`"/"` for single-segment paths) |
| `is(path, opts?)` | `boolean` | `is("/en/blog", { exact: false })` → `true`; `exact: true` (default) → `false` |
| `isAny(paths, opts?)` | `boolean` | `isAny(["/home", "/en/blog"], { exact: false })` → `true` |
| `match(pattern)` | `Record<string, string> \| null` | `match("/en/blog/:slug")` → `{ slug: "hello-world" }`; supports `"/en/*"` → `{ "*": "blog/hello-world" }` |
| `startsWith(prefix)` | `boolean` | `startsWith("/en")` → `true` (`startsWith("/e")` → `false`, segment-safe!) |
| `endsWith(suffix)` | `boolean` | `endsWith("world")` → `true` |
| `stripBase(base)` | `string` | `stripBase("/en")` → `"/blog/hello-world"` (`"/en"` alone → `"/"`) |

---

## Examples

### Active Navigation Links

```tsx
import { pathname, navigate } from "xanix";

export default function Nav() {
  const p = pathname();

  return (
    <nav>
      <a
        href="/"
        style={{ fontWeight: p.is("/") ? "bold" : "normal" }}
        onClick={(e) => {
          e.preventDefault();
          navigate("/");
        }}
      >
        Home
      </a>
      <a
        href="/docs"
        style={{ fontWeight: p.is("/docs", { exact: false }) ? "bold" : "normal" }}
        onClick={(e) => {
          e.preventDefault();
          navigate("/docs");
        }}
      >
        Docs
      </a>
    </nav>
  );
}
```

### Pattern Matching & Locale Stripping

```ts
const p = pathname();

const postParams = p.match("/blog/:category/:slug");
if (postParams) {
  console.log(postParams.category, postParams.slug);
}

const cleanPath = p.stripBase("/bn"); // "/bn/pricing" -> "/pricing"
```
