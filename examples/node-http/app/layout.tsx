export default function Layout({
  children,
  notFound,
}: {
  children: any;
  notFound?: boolean;
}) {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 720, margin: "40px auto", padding: "0 20px" }}>
      {notFound ? <h1>404 — Page Not Found (Node HTTP)</h1> : children}
    </div>
  );
}
