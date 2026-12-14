# 01 — Getting Started

## Requirements

- **Runtime**: Node.js `>=20.0.0`, Bun, Deno, or Cloudflare Workers (`nodejs_compat` when using Node APIs)
- **Module System**: ESM (`"type": "module"` in `package.json`)
- **TypeScript**: Recommended (`^5.x`) — Xanix also supports `.js`/`.jsx` projects

---

## Scaffolding with `npx xanix create`

Run the interactive generator:

```bash
npx xanix create my-app
```

Or pass flags to scaffold non-interactively:

```bash
npx xanix create my-app -a react -l typescript -s express -r node
```

### Supported CLI Flags

| Flag | Values |
| --- | --- |
| `-a, --adapter <adapter>` | `react`, `preact`, `solid`, `mdx`, `vue`, `svelte`, `html`, `ejs`, `pug`, `handlebars` |
| `-l, --language <language>` | `typescript`, `javascript` |
| `-s, --server <server>` | `express`, `hono`, `node-http`, `bun`, `cloudflare` |
| `-r, --runtime <runtime>` | `node`, `bun`, `deno`, `cloudflare` |
| `--no-install` | Skip installing dependencies |

---

## Manual Setup

1. Install Xanix and your chosen UI adapter + server dependencies (for example, React + Bun):

```bash
npm install xanix react react-dom
npm install -D typescript @types/react @types/react-dom @types/bun
```

2. Ensure `package.json` uses ESM and scripts:

```json
{
  "name": "my-xanix-app",
  "type": "module",
  "scripts": {
    "dev": "xanix dev",
    "build": "xanix build",
    "start": "xanix start"
  }
}
```

3. Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "skipLibCheck": true
  },
  "include": ["**/*.ts", "**/*.tsx", ".xanix/**/*.ts"]
}
```

4. Create `xanix.config.ts`:

```ts
import react from "xanix/react";

export default {
  adapters: [react()],
  apps: [{ dir: "app" }],
};
```

5. Create `server.ts` (your HTTP server entry):

```ts
import { serve } from "xanix/server";

Bun.serve({
  port: 3000,
  fetch: async (req) =>
    (await serve(req)) ?? new Response("Not Found", { status: 404 }),
});
```

6. Create your first layout and page (`app/layout.tsx` and `app/page.tsx`):

```tsx
// app/layout.tsx
export default function RootLayout({
  children,
  notFound,
}: {
  children: React.ReactNode;
  notFound?: boolean;
}) {
  return (
    <main>
      {notFound ? <h1>404 — Page Not Found</h1> : children}
    </main>
  );
}
```

```tsx
// app/page.tsx
export default function HomePage() {
  return <h1>Hello Xanix!</h1>;
}
```

> **Important:** Layouts and pages must return **body content only**. Do **not** return `<!doctype>`, `<html>`, `<head>`, or `<body>`—Xanix's `XanixDocument` wraps your rendered output in the full HTML document automatically and throws an error in dev/SSR if a route emits a full HTML document shell.

7. Start developing:

```bash
npx xanix dev
```

---

## Standard Project Layout

```text
my-xanix-app/
├── xanix.config.ts         # Adapters, app roots, Rolldown plugins, cache & runtime config
├── server.ts               # Your HTTP server calling serve() from "xanix/server"
├── tsconfig.json           # TypeScript & path alias configuration (baseUrl / paths)
├── postcss.config.js       # Optional PostCSS config for CSS / Tailwind
├── .env                    # Base env vars (PUBLIC_* exposed to client)
├── .env.dev                # Development overrides (xanix dev)
├── .env.prod               # Production overrides (xanix build / xanix start)
├── public/                 # Static files served directly at /
└── app/                    # Default app root (or multiple named roots in apps[])
    ├── layout.tsx          # Root layout
    ├── metadata.ts         # Root <head> metadata
    ├── middleware.ts       # Root middleware
    ├── page.tsx            # Route: /
    ├── props.ts            # Server props loader for /
    └── api/
        └── hello/
            └── route.ts    # Endpoint: /api/hello
```
