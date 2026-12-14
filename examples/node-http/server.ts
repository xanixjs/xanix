import { createServer } from "node:http";
import { serve } from "xanix/server";

const port = Number(process.env.PORT ?? 3011);

createServer((req, res) => {
  void serve(req, res, {
    async onNotFound({ pathname, renderLayout }) {
      if (pathname.startsWith("/api/")) {
        return Response.json(
          { error: "API route not found", pathname },
          { status: 404 },
        );
      }
      return renderLayout();
    },
  });
}).listen(port, () => {
  console.log(`Node HTTP example running at http://localhost:${port}`);
});
