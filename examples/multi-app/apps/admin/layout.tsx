import { navigate } from "xanix";
import "./style.css";

export default function AdminLayout({
  children,
  notFound,
}: {
  children: any;
  notFound?: boolean;
}) {
  const switchToUser = async () => {
    await fetch("/api/role", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: "user" }),
    });
    navigate("/");
  };

  if (notFound) {
    return (
      <div>
        <nav className="admin-nav">
          <span className="badge">ADMIN APPS</span>
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate("/");
            }}
          >
            Dashboard
          </a>
        </nav>
        <main className="admin-main">
          <div className="admin-card">
            <h1>404 — Admin Route Not Found</h1>
            <p>Rendered using the Admin app root layout.</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div>
      <nav className="admin-nav">
        <span className="badge">ADMIN APPS</span>
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate("/");
          }}
        >
          Dashboard (/)
        </a>
        <a
          href="/users"
          onClick={(e) => {
            e.preventDefault();
            navigate("/users");
          }}
        >
          Manage Users (/users)
        </a>
        <a
          href="/login"
          onClick={(e) => {
            e.preventDefault();
            navigate("/login");
          }}
        >
          Shared Login (/login)
        </a>
        <button className="btn-switch" onClick={switchToUser}>
          Logout (Switch to User)
        </button>
      </nav>
      <main className="admin-main">{children}</main>
    </div>
  );
}
