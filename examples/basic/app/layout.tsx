import { navigate } from "xanix";

export default function Layout({
  children,
  notFound,
}: {
  children: any;
  notFound?: boolean;
}) {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 760, margin: "40px auto", padding: "0 20px" }}>
      <nav style={{ display: "flex", gap: 16, paddingBottom: 16, borderBottom: "1px solid #e2e8f0" }}>
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate("/");
          }}
        >
          Home
        </a>
        <a
          href="/blog/hello-xanix"
          onClick={(e) => {
            e.preventDefault();
            navigate("/blog/hello-xanix");
          }}
        >
          Blog Post
        </a>
        <a href="/api/hello">API (/api/hello)</a>
      </nav>
      <main style={{ marginTop: 24 }}>
        {notFound ? <h1>404 — Page Not Found</h1> : children}
      </main>
    </div>
  );
}
