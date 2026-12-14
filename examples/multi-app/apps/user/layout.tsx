import { navigate } from "xanix";
import "./style.css";

export default function UserLayout({
  children,
  notFound,
}: {
  children: any;
  notFound?: boolean;
}) {
  const switchToAdmin = async () => {
    await fetch("/api/role", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: "admin" }),
    });
    navigate("/");
  };

  if (notFound) {
    return (
      <div>
        <nav className="user-nav">
          <span className="badge">USER APP</span>
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate("/");
            }}
          >
            Home
          </a>
        </nav>
        <main className="user-main">
          <div className="user-card">
            <h1>404 — User Route Not Found</h1>
            <p>Rendered using the User app root layout.</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div>
      <nav className="user-nav">
        <span className="badge">USER APP</span>
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate("/");
          }}
        >
          Home (/)
        </a>
        <a
          href="/profile"
          onClick={(e) => {
            e.preventDefault();
            navigate("/profile");
          }}
        >
          Profile (/profile)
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
        <button className="btn-login" onClick={switchToAdmin}>
          Login as Admin
        </button>
      </nav>
      <main className="user-main">{children}</main>
    </div>
  );
}
