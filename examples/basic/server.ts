import express from "express";
import { serve } from "xanix/server";

const app = express();
const port = Number(process.env.PORT ?? 3006);

app.use(serve);

app.listen(port, () => {
  console.log(`Basic example running at http://localhost:${port}`);
});
