# Multi-Tenant Example

Demonstrates:
1. **Same `name` across multiple folders** (`tenants/acme` + `tenants/acme-billing` both use `name: "acme"` and merge at build time).
2. **Tenant switching via `resolveApp(ctx)`** using `Host` header (e.g. `acme.localhost` vs `globex.localhost`) or `?tenant=acme` / `?tenant=globex`.
3. **Shared fallback routes** (`tenants/shared/status`).

## Run

```bash
npm run dev
# or
npm run build && npm run start
```

Open http://localhost:3007/?tenant=acme and http://localhost:3007/?tenant=globex.
