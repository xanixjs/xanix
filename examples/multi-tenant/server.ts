import express from "express";
import { serve } from "xanix/server";

const app = express();
const port = Number(process.env.PORT ?? 3007);

app.use(
  serve({
    resolveApp(ctx) {
      const host = ctx.headers.get("host") ?? "";
      const queryTenant = ctx.query.get("tenant");

      if (queryTenant === "globex" || host.startsWith("globex.")) {
        ctx.states.set("tenant", "globex");
        return ["globex", "shared"];
      }
      if (queryTenant === "acme" || host.startsWith("acme.")) {
        ctx.states.set("tenant", "acme");
        return ["acme", "shared"];
      }

      const cookieTenant = ctx.cookies.get("tenant");
      if (cookieTenant === "globex") {
        ctx.states.set("tenant", "globex");
        return ["globex", "shared"];
      }

      ctx.states.set("tenant", "acme");
      return ["acme", "shared"];
    },
  }),
);

app.listen(port, () => {
  console.log(`Multi-tenant example running at http://localhost:${port}`);
});
