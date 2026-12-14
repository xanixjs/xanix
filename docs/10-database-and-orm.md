# 10 — Database & ORM Integration

Xanix keeps server and client boundaries explicit—no compiler directives required—so you can pair any SQL/NoSQL client with `props.ts`, `route.ts`, `server()`, and `session()`.

---

## Recommended ORM: `xansql`

If you want a zero-codegen TypeScript SQL ORM built for the same ecosystem, we recommend **[xansql](https://xansql.devnax.com)** (supports **SQLite**, **MySQL**, and **PostgreSQL** with declarative `Model`/`XQL` schemas, migrations, relations, caching, sharding, read replicas, realtime SSE/WebSocket updates, and an optional encrypted browser bridge).

```bash
npm install xansql
npm install better-sqlite3   # SQLite (or mysql2 / pg)
```

For full documentation, schema builders, and CLI commands (`npx xansql push`, `migrate`, `seed`), see **[xansql.devnax.com](https://xansql.devnax.com)**.

Xanix also works seamlessly with **Prisma**, **Drizzle**, **`pg`**, **`mysql2`**, or **MongoDB / Mongoose**.

---

## Where Database Code Belongs

| Safe Server-Only Locations | Unsafe for Direct DB Imports |
| --- | --- |
| `props.ts`, `route.ts`, `middleware.ts`, `server.ts` | `page.tsx`, `layout.tsx` (unless wrapped in `server()` or guarded by `IS_SSR`) |
| Inside `server(...)` callbacks | Client components & event handlers |
| Inside `session()` `validate` / `getUser` / `onLogin` / `onLogout` | Top-level imports in `.tsx`/`.vue`/`.svelte` pages |

> Rolldown keeps third-party server packages external in `.xanix/index.js` (`serverExternalsPlugin`) and strips `server()` / `cache()` callbacks from client chunks.

---

## Dev Connection Pool Singleton Pattern

During `xanix dev`, restarting or reloading modules can re-evaluate files. Store shared DB pools or ORM clients on `globalThis` so connections don't leak:

```ts
// src/db.ts
import { Pool } from "pg";

const globalForDb = globalThis as unknown as { __dbPool?: Pool };

export const pool =
  globalForDb.__dbPool ??
  (globalForDb.__dbPool = new Pool({
    connectionString: process.env.DATABASE_URL,
  }));
```

---

## Common Integration Patterns

### 1. Loading Data in `props.ts`

```ts
// app/posts/[slug]/props.ts
import { context } from "xanix";
import { db } from "@/db";

export const cache = { revalidate: 60, tags: ["posts"] };

export async function props() {
  const slug = context().params.get("slug");
  const post = await db.post.findUnique({ where: { slug } });
  if (!post) throw new Response("Post not found", { status: 404 });
  return { post };
}
```

### 2. Mutations in `route.ts` or `server()`

```ts
// app/api/posts/route.ts
import { context, cache } from "xanix";
import { db } from "@/db";

export async function POST() {
  const ctx = context();
  const body = await ctx.body<{ title: string; slug: string }>();

  const created = await db.post.create({ data: body });
  await cache.invalidate(["posts"]);

  return ctx.success(created, 201);
}
```

```tsx
// app/posts/actions.ts
import { server, cache } from "xanix";
import { db } from "@/db";

export const createPost = server(
  async (args?: { title: string; slug: string }) => {
    const created = await db.post.create({ data: args! });
    await cache.invalidate(["posts"]);
    return created;
  },
);
```

### 3. `session()` with Your Database

```ts
// app/session.ts
import { session } from "xanix";
import { db } from "@/db";
import bcrypt from "bcryptjs";

export const Auth = session("auth", {
  secret: process.env.SESSION_SECRET!,
  async validate({ email, password }: { email: string; password: string }) {
    const user = await db.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new Error("Invalid credentials");
    }
    return user.id;
  },
  async getUser(id) {
    return await db.user.findUniqueOrThrow({
      where: { id },
      select: { id: true, name: true, email: true, role: true },
    });
  },
});
```

> **Security Tip:** Never return password hashes or private tokens from `props.ts`, `server()`, or `session()` `getUser()`—all returned data is serialized into `window.__XANIX_DATA__`.
