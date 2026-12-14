import Fastify from "fastify";
import { serve } from "xanix/server";

const fastify = Fastify();
const port = Number(process.env.PORT ?? 3012);

fastify.get("/fastify-health", async () => {
  return { ok: true, server: "fastify" };
});

fastify.all("/*", async (req, reply) => {
  const res = await serve(req.raw, reply, { notFound: false });
  if (!res) {
    return reply.code(404).send(`Fastify 404: ${req.url} not found`);
  }
  return reply;
});

await fastify.listen({ port });
console.log(`Fastify example running at http://localhost:${port}`);
