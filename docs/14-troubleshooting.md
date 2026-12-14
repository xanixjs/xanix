# 14 — Troubleshooting & Common Errors

Quick fixes for the most common build-time and runtime errors in Xanix.

---

## 1. `Page and GET route cannot coexist for path: /...`

**Cause:** A folder has both `page.<ext>` and a `route.ts` exporting `GET`.  
**Fix:** Remove `GET` from `route.ts` (keep `POST`/`PUT`/`DELETE`/etc., which *can* coexist with `page.*`) or move the JSON endpoint into `/api/...`.

---

## 2. `Duplicate page for /...` / `Duplicate layout for /...` / `Duplicate config for /...`

**Cause:** Two folders or two `apps[]` entries sharing the same `name` (or default `"default"`) both define the same URL path, root layout extension, or section `config.ts`.  
**Fix:**
- If they are separate apps (e.g. `admin` and `user` both defining `/`), give each a distinct `name` in `xanix.config.ts` and select them dynamically with `serve({ resolveApp })`.
- If they belong to the same app, remove the duplicate file so only one root owns that page/layout/config.

---

## 3. `Conflicting route params: /users/:id ... /users/:name`

**Cause:** Two entries map to the same URL shape (`shapeOf`) with different parameter names.  
**Fix:** Standardize the dynamic folder name (e.g. `[id]` everywhere).

---

## 4. `config.ts is only allowed in a direct child folder of the root`

**Cause:** `config.ts` was placed in the app root itself (`app/config.ts`) or in a nested folder (`app/products/[id]/config.ts`).  
**Fix:** Move `config.ts` to a direct child folder (`app/products/config.ts`).

---

## 5. `Route "..." rendered a full HTML document (<!doctype>, <html>, <head> or <body>)`

**Cause:** A layout or page returned `<!DOCTYPE html>`, `<html>`, `<head>`, or `<body>` tags.  
**Fix:** Return **body markup only** from layouts and pages (`<main>...</main>`). Xanix's `XanixDocument` generates `<!DOCTYPE html>`, `<head>`, `metadata.ts`, and `<script>` tags automatically.

---

## 6. `hooks are not allowed before the last await`

**Cause:** An `async` React component called `useState`, `useEffect`, `useMemo`, or another `use*` hook before its final `await`.  
**Fix:** Perform all `await` calls first at the top of the async component (or move hooks into a child component rendered after the `await`).

---

## 7. `route.context() called outside of a request`

**Cause:** `context()`, `cookies()`, `states()`, `pathname()`, `searchParams()`, or `Auth.data()` was called at module top-level during startup instead of inside a request/component.  
**Fix:** Call these helpers inside route handlers (`GET`/`POST`), `middleware.ts`, `props.ts`, `resolveApp(ctx)`, or UI component render/event callbacks.

---

## 8. `No adapter found for route with extension ...`

**Cause:** A `page.<ext>` file exists in an app root, but no matching adapter is registered in `xanix.config.ts` `adapters[]`.  
**Fix:** Add the matching adapter (e.g. `react()`, `vue()`, `ejs()`) to `adapters` in `xanix.config.ts`.

---

## 9. `No server entry file found (server.ts or server.js)` / `xanix dev` stale dependencies

**Cause:** `server.ts` / `server.js` is missing in the project root, or `node_modules/.xanix` holds an older pre-bundled dependency.  
**Fix:** Ensure `server.ts` exists at project root, and run `npx xanix dev --purge` to rebuild `node_modules/.xanix`.

---

## 10. `[xanix] Cannot resolve "..."` with `tsconfig.json` `paths`

**Cause:** A `tsconfig.json` `paths` alias (such as `"xanix/*"` or `"@/*"`) points to a missing file or intercepts a package export.  
**Fix:** Only map your own workspace aliases in `tsconfig.json` `paths` (e.g. `"@/*": ["./*"]`) and verify the target file exists.
