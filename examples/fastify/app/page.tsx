export default function HomePage() {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 720, margin: "40px auto", padding: "0 20px" }}>
      <h1>Fastify + Xanix</h1>
      <p>
        Served via Fastify 5 using <code>serve(req.raw, reply)</code>.
      </p>
      <p>
        <a href="/fastify-health">/fastify-health (Fastify route)</a> |{" "}
        <a href="/missing">/missing (Fastify 404)</a>
      </p>
    </div>
  );
}
