export default function PublicLayout({ children }: { children: any }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        fontFamily: "system-ui, -apple-system, sans-serif",
        background: "#f1f5f9",
        color: "#0f172a",
        padding: "48px 24px",
      }}
    >
      <div
        style={{
          maxWidth: 520,
          margin: "0 auto",
          background: "#ffffff",
          border: "1px solid #cbd5e1",
          borderRadius: 12,
          padding: 28,
        }}
      >
        {children}
      </div>
    </div>
  );
}
