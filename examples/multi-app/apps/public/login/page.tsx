import { navigate } from "xanix";

export default function SharedLoginPage() {
  const setRole = async (role: "admin" | "user") => {
    await fetch("/api/role", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    navigate("/");
  };

  return (
    <div>
      <p style={{ fontSize: 12, fontWeight: 700, color: "#64748b", margin: 0 }}>
        SHARED PUBLIC APP (/login)
      </p>
      <h1 style={{ marginTop: 8 }}>Choose Active Role</h1>
      <p>
        This route lives in <code>apps/public</code> and is shared by both{" "}
        <code>admin</code> and <code>user</code> via{" "}
        <code>resolveApp(ctx)</code>.
      </p>
      <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
        <button
          onClick={() => setRole("admin")}
          style={{
            background: "#f59e0b",
            color: "#0f172a",
            border: 0,
            borderRadius: 8,
            padding: "10px 16px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Login as Admin
        </button>
        <button
          onClick={() => setRole("user")}
          style={{
            background: "#4f46e5",
            color: "#ffffff",
            border: 0,
            borderRadius: 8,
            padding: "10px 16px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Continue as User
        </button>
      </div>
      <p style={{ marginTop: 20 }}>
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate("/");
          }}
        >
          Back to /
        </a>
      </p>
    </div>
  );
}
