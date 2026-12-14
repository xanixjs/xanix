import { Hono } from "hono";
import { serve } from "xanix/server";

const app = new Hono();
const port = Number(process.env.PORT ?? 3010);

app.get("/hono-health", (c) => c.json({ ok: true, server: "hono" }));

app.use("*", async (c, next) => {
  const res = await serve(c, { notFound: false });
  if (res) return res;
  await next();
});

app.notFound((c) => c.text(`Hono 404: ${c.req.path} not found`, 404));

Bun.serve({
  port,
  fetch: app.fetch,
});

console.log(`Hono example running at http://localhost:${port}`);
