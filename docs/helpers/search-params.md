# `searchParams()`

`searchParams()` reads and updates URL query parameters (`?q=...&tag=...`) with built-in typing debounce so search/filter inputs stay responsive without triggering navigation on every single keystroke.

```ts
import { searchParams } from "xanix";
```

---

## API Reference

| Method | Signature | Description |
| --- | --- | --- |
| `get` | `(key: string) => string \| null` | Gets the first value for `key`. |
| `getAll` | `(key: string) => string[]` | Gets all values for `key` (useful for repeated params like `?tag=a&tag=b`). |
| `has` | `(key: string) => boolean` | Returns `true` if `key` exists in the query string. |
| `set` | `(key: string, value: string) => void` | Sets `key=value` and schedules an SPA `navigate()`. |
| `delete` | `(key: string) => void` | Removes `key` and schedules an SPA `navigate()`. |

---

## Debounce & Keystroke Protection

When `set()` or `delete()` is called in the browser (`src/core/helpers/searchParams.ts`):
1. Mutations update a pending `URL` snapshot (`pending`) immediately—so subsequent `get()`/`has()` calls reflect pending changes right away.
2. Navigation is debounced by **`350ms` (`SETTLE_MS`)**.
3. If the user is actively holding/typing keys (`window` `keydown`), scheduled navigation pauses until `keyup` (or `window` `blur`) plus the `350ms` quiet period, then flushes a single `navigate(pathname + search + hash)`.

---

## Example: Live Search & Category Filter

```tsx
import { searchParams } from "xanix";

export default function ProductFilter(props: { query: string; items: string[] }) {
  const sp = searchParams();

  return (
    <div>
      <input
        type="search"
        defaultValue={sp.get("q") ?? ""}
        placeholder="Search products..."
        onChange={(e) => {
          const val = e.target.value;
          if (val) sp.set("q", val);
          else sp.delete("q");
        }}
      />
      <button onClick={() => sp.delete("q")}>Clear</button>

      <ul>
        {props.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
```
