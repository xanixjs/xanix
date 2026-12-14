# 12 — Testing Your Xanix App

Because `serve(request, options)` accepts a standard Web `Request` and returns a `Response`, you can integration-test your Xanix routes, `middleware.ts`, `props.ts`, and `resolveApp(ctx)` directly using `node:test` or `bun:test`—**without binding a TCP port**.

---

## 1. Testing the Built Server with `serve(new Request(...))`

Build your app (`npx xanix build`), then test HTTP requests directly against your built router or `serve`:

```ts
// tests/app.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { serve } from "xanix/server";

test("resolveApp switches between admin and user roots", async () => {
  const resolveApp = (ctx) => {
    return ctx.headers.get("x-role") === "admin"
      ? ["admin", "public"]
      : ["user", "public"];
  };

  // User request
  let res = await serve(new Request("http://localhost/"), { resolveApp });
  assert.equal(res.status, 200);
  assert.match(await res.text(), /User Home/);

  // Admin request
  res = await serve(
    new Request("http://localhost/", { headers: { "x-role": "admin" } }),
    { resolveApp },
  );
  assert.equal(res.status, 200);
  assert.match(await res.text(), /Admin Dashboard/);

  // Unauthorized admin-only route returns 404 for user
  res = await serve(new Request("http://localhost/users"), { resolveApp });
  assert.equal(res.status, 404);
});
```

---

## 2. Testing SPA Fetch Responses (`x-xanix-fetch: true`)

Verify what `navigate()` receives from the server during client SPA navigation:

```ts
test("SPA navigation returns JSON payload with app and props", async () => {
  const res = await serve(
    new Request("http://localhost/blog/hello", {
      headers: { "x-xanix-fetch": "true" },
    }),
  );

  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type") ?? "", /application\/json/);

  const payload = await res.json();
  assert.equal(payload.route, "/blog/:slug");
  assert.equal(payload.params.slug, "hello");
  assert.ok(Array.isArray(payload.styles));
});
```

---

## 3. Testing `Express` / Live Server Integration

When testing a full `server.ts` (including Express routes, custom middleware, or cookies), spawn your built `.xanix/index.js` on an ephemeral/test `PORT` and assert via `fetch()`:

```ts
import assert from "node:assert/strict";
import test from "node:test";
import { spawn } from "node:child_process";

test("live Express server handles routes and 404 fallback", async () => {
  const proc = spawn("node", [".xanix/index.js"], {
    env: { ...process.env, PORT: "3999" },
    stdio: ["ignore", "pipe", "pipe"],
  });

  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Startup timeout")), 5000);
      proc.stdout.on("data", (d) => {
        if (d.toString().includes("3999")) {
          clearTimeout(timer);
          resolve(undefined);
        }
      });
    });

    const health = await fetch("http://localhost:3999/express-health");
    assert.equal(health.status, 200);
    assert.deepEqual(await health.json(), { ok: true, server: "express" });
  } finally {
    proc.kill();
  }
});
```

---

## 4. Validating Route Manifests in CI

Run `npx xanix build` in CI before running tests—route scanning (`route-manifest.json`) automatically catches duplicate routes, conflicting parameter names, nested `config.ts`, or catch-all placement errors at build time.
