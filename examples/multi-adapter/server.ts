import express from "express";
import { serve } from "xanix/server";

const app = express();
const port = Number(process.env.PORT ?? 3008);

app.use(serve);

app.listen(port, () => {
  console.log(`Multi-adapter example running at http://localhost:${port}`);
});
