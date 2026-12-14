export default function GlobexLayout({
  children,
  notFound,
}: {
  children: any;
  notFound?: boolean;
}) {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 760, margin: "40px auto", padding: "0 20px" }}>
      <header style={{ display: "flex", gap: 16, alignItems: "center", padding: 16, background: "#eff6ff", border: "1px solid #93c5fd", borderRadius: 10 }}>
        <strong style={{ color: "#1e40af" }}>Globex Inc</strong>
        <a href="/?tenant=globex">Home</a>
        <a href="/status?tenant=globex">Shared Status</a>
        <a href="/?tenant=acme" style={{ marginLeft: "auto" }}>Switch to ACME</a>
      </header>
      <main style={{ marginTop: 24 }}>
        {notFound ? <h1>404 — Globex Page Not Found</h1> : children}
      </main>
    </div>
  );
}
