export default function HomePage() {
  return (
    <div>
      <h1>Node HTTP + Xanix</h1>
      <p>
        Served using Node&apos;s built-in <code>node:http</code>{" "}
        <code>createServer</code> with custom <code>onNotFound</code> handling.
      </p>
      <p>
        Try <a href="/api/missing">/api/missing</a> (returns JSON 404) or{" "}
        <a href="/unknown">/unknown</a> (renders React 404 layout).
      </p>
    </div>
  );
}
