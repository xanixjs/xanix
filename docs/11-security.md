# 11 — Security Best Practices

Xanix includes built-in safeguards on internal endpoints, environment variables, and encrypted cookies—while giving you full control over authentication and authorization in `server.ts`, `middleware.ts`, and `props.ts`.

---

## 1. Protecting Internal Cache Endpoints

Built-in internal endpoints (`/__xanix__/server/:id`, `/__xanix__/cache/:id`, `/__xanix__/cache/invalidate`, `/__xanix__/cache/purge`, `/__xanix__/session/*`) verify same-origin requests (`new URL(origin).host === host` when `Origin` is present) and validate JSON payloads.

However, `cache.purge()` and `cache.invalidate()` are designed to be callable from browser code—which means an unauthenticated visitor could call `/__xanix__/cache/purge` or `/__xanix__/cache/invalidate` directly unless restricted!

**Guard cache mutation endpoints in `server.ts` before `serve`:**

```ts
import express from "express";
import { serve } from "xanix/server";

const app = express();

app.post("/__xanix__/cache/*path", (req, res, next) => {
  if (!isAuthorizedAdmin(req)) {
    return res.status(403).json({ error: "Forbidden" });
  }
  next();
});

app.use(serve);
```

---

## 2. Environment Secrets vs. `PUBLIC_*`

- Never prefix secrets (`DATABASE_URL`, `SESSION_SECRET`, `STRIPE_SECRET_KEY`, `REDIS_URL`) with `PUBLIC_`.
- Only `process.env.PUBLIC_*` variables are inlined into client bundles and `node_modules/.xanix`.
- Keep `.env`, `.env.dev`, and `.env.prod` out of version control (`.gitignore`).

---

## 3. Session & Cookie Security

- Always supply a strong, random `secret` from `process.env.SESSION_SECRET` to `session()`.
- Never return password hashes, API tokens, or private internal fields from `session()`'s `getUser(id)`—returned objects serialize into `window.__XANIX_DATA__.states` so `Auth.data()` works in the browser.
- Note in `src/core/helpers/session/index.ts`: `session()` cookies use `httpOnly: true` and `sameSite: "lax"`. Always run HTTPS in production behind your reverse proxy (`X-Forwarded-Proto: https`).

---

## 4. Multi-App (`resolveApp`) Security

When using `apps: [{ name: "admin", dir: "apps/admin" }, { name: "user", dir: "apps/user" }]`:
1. **Enforce auth inside `resolveApp(ctx)` (and `middleware.ts`)**: Never trust client-supplied role headers (`x-role`) or unsigned plain cookies for authorization—verify a signed/encrypted `session()` (`Auth.data()`) or server-side token inside `resolveApp(ctx)`.
2. **Keep secrets in `props.ts` / `route.ts`, never in JSX**:
   - On the server, `admin` `middleware.ts`, `props.ts`, `route.ts`, and `page.tsx` never execute when `resolveApp(ctx)` returns `["user"]`.
   - On the client, lazy JS chunks in `.xanix/static/chunks/` are static files; keep sensitive data and authorization checks in `props.ts`, `route.ts`, and `server()` rather than hardcoding privileged data inside page components.

---

## 5. Safe HTML & JSON Serialization

- `XanixDocument` escapes `<`, `>`, `\u2028`, and `\u2029` when embedding `window.__XANIX_DATA__`, and escapes `<` in `jsonLd` (`\u003c`).
- Metadata attributes and `<title>` values are HTML-escaped by `metadataToHtml`.
- Always sanitize untrusted user-submitted HTML before passing it to `dangerouslySetInnerHTML`, `<%- ... %>` (EJS), `!= ...` (Pug), or `{{{ ... }}}` (Handlebars).
