import express from "express";
import { serve } from "xanix/server";

const app = express();
const port = Number(process.env.PORT ?? 3009);

// Native Express route
app.get("/express-health", (_req, res) => {
  res.json({ ok: true, server: "express" });
});

// Mount Xanix middleware with conditional app resolution + Express fallthrough
app.use(
  serve({
    notFound: false,
    resolveApp(ctx) {
      return ctx.query.get("role") === "admin" ||
        ctx.headers.get("x-role") === "admin"
        ? "admin"
        : "user";
    },
  }),
);

// Express handles 404 when Xanix did not match a route (notFound: false)
app.use((req, res) => {
  res.status(404).send(`Express 404: ${req.method} ${req.url} not found`);
});

app.listen(port, () => {
  console.log(`Express example running at http://localhost:${port}`);
});
