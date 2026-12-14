import express from "express";
import { serve } from "xanix/server";

const app = express();
const port = Number(process.env.PORT ?? 3005);

app.use(
  serve({
    async resolveApp(ctx) {
      const role = ctx.cookies.get("role");
      if (role === "admin") {
        ctx.states.set("role", "admin");
        return ["admin", "public"];
      }
      ctx.states.set("role", "user");
      return ["user", "public"];
    },
  }),
);

app.listen(port, () => {
  console.log(`Multi-app example running at http://localhost:${port}`);
});
