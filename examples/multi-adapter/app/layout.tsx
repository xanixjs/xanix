export default function ReactLayout({ children }: { children: any }) {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 760, margin: "40px auto", padding: "0 20px" }}>
      <nav style={{ display: "flex", gap: 16, paddingBottom: 12, borderBottom: "1px solid #e2e8f0" }}>
        <a href="/">React (/)</a>
        <a href="/report">EJS (/report)</a>
        <a href="/notice">Handlebars (/notice)</a>
      </nav>
      <main style={{ marginTop: 24 }}>{children}</main>
    </div>
  );
}
