export default function HomePage() {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 720, margin: "40px auto", padding: "0 20px" }}>
      <h1>Hono + Xanix</h1>
      <p>
        Xanix runs inside Hono via <code>serve(c)</code> on{" "}
        <code>Bun.serve</code>.
      </p>
      <p>
        <a href="/hono-health">/hono-health (Hono route)</a> |{" "}
        <a href="/missing">/missing (Hono 404)</a>
      </p>
    </div>
  );
}
