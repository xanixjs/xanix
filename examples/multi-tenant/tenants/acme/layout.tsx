export default function AcmeLayout({
  children,
  notFound,
}: {
  children: any;
  notFound?: boolean;
}) {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 760, margin: "40px auto", padding: "0 20px" }}>
      <header style={{ display: "flex", gap: 16, alignItems: "center", padding: 16, background: "#ecfdf5", border: "1px solid #6ee7b7", borderRadius: 10 }}>
        <strong style={{ color: "#065f46" }}>ACME Corp</strong>
        <a href="/?tenant=acme">Home</a>
        <a href="/billing?tenant=acme">Billing (merged dir)</a>
        <a href="/status?tenant=acme">Shared Status</a>
        <a href="/?tenant=globex" style={{ marginLeft: "auto" }}>Switch to Globex</a>
      </header>
      <main style={{ marginTop: 24 }}>
        {notFound ? <h1>404 — ACME Page Not Found</h1> : children}
      </main>
    </div>
  );
}
