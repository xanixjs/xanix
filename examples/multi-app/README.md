# Multi-App Conditional Routing Example

This example demonstrates three app roots (`admin`, `user`, and `public`) in `xanix.config.ts` where both `admin` and `user` define `/`, switched dynamically per request via `resolveApp(ctx)` in `server.ts`.

## Run

From `examples/multi-app`:

```bash
npm run dev
```

Or in production mode:

```bash
npm run build
npm run start
```

Then open http://localhost:3005:
- Default (`role` cookie unset or `user`): serves `apps/user` on `/`, `/profile` works, `/users` returns 404.
- Click **Login as Admin** (or visit `/login`): sets `role=admin` cookie; `/` now serves `apps/admin` (dark theme + `/users` works, `/profile` returns 404).
- `/login` and `/api/role` live in `apps/public` and fall through for both roles.
