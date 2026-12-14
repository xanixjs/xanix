# 13 — TypeScript Guide

Xanix ships full `.d.ts` type definitions and triple-slash type references (`globals.d.ts`, `express.d.ts`, `assets.d.ts`, `xanix-virtual.d.ts`) from `"xanix"` and `"xanix/server"`.

---

## 1. Recommended `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "types": ["node"],
    "strict": true,
    "skipLibCheck": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["**/*.ts", "**/*.tsx", ".xanix/**/*.ts"]
}
```

- Use `"types": ["node"]` for Node/Express/Fastify projects, or `"types": ["bun"]` for `Bun.serve` projects.
- For Preact/Solid, add `"jsxImportSource": "preact"` or `"jsx": "preserve", "jsxImportSource": "solid-js"`.

---

## 2. Typing `xanix.config.ts`

```ts
import react from "xanix/react";
import type { XanixConfig } from "xanix";

export default {
  runtime: "node",
  adapters: [react()],
  apps: [
    { name: "admin", dir: "apps/admin" },
    { name: "user", dir: "apps/user" },
  ],
} satisfies XanixConfig;
```

---

## 3. Sharing Types Between `props.ts` and `page.tsx`

Use `Awaited<ReturnType<typeof props>>` so page props stay automatically synced with your server loader:

```ts
// app/users/[id]/props.ts
import { context } from "xanix";

export async function props() {
  const id = context().params.get("id") ?? "";
  return {
    id,
    role: "admin" as const,
  };
}

export type PageProps = Awaited<ReturnType<typeof props>>;
```

```tsx
// app/users/[id]/page.tsx
import type { PageProps } from "./props";

export default function UserPage({ id, role }: PageProps) {
  return (
    <div>
      User #{id} ({role})
    </div>
  );
}
```

---

## 4. Typing Helpers, Sessions & Bodies

- **Typed request body**: `const body = await ctx.body<{ email: string }>()`
- **Typed session data**: `const Auth = session<{ id: number; role: string }>("auth", { ... })`
- **Typed `ServeOptions`**: `import type { ServeOptions, ResolveAppResult, NotFoundInfo } from "xanix/server"`
- **Typed `Metadata`**: `import type { Metadata } from "xanix"`

---

## 5. Built-in Global & Asset Declarations

Importing `"xanix"` includes ambient declarations for:
- `IS_SSR`, `IS_DEV`, `XANIX_WS_PORT`, and `Window["__XANIX_DATA__"]` (`globals.d.ts`)
- Static imports for `.png`, `.jpg`, `.svg`, `.webp`, `.mp4`, `.woff2`, etc. returning `{ path, name, src, hash }` (`assets.d.ts`)
- `virtual:xanix-routes` (`XanixRoute`, `RenderContext`, `Renderer`) and `virtual:xanix-config` (`xanix-virtual.d.ts`)
