# Express Example

Demonstrates mounting Xanix as Express 5 middleware with:
- Native Express routes (`/express-health`)
- Conditional app routing via `resolveApp(ctx)` (`?role=admin` or `x-role: admin`)
- Dynamic file route (`/posts/[id]`) with client-side `navigate()`
- `notFound: false` falling through to Express's own 404 handler

## Run

```bash
npm install
npm run dev
# or
npm run build && npm run start
```

Runs on http://localhost:3009.
