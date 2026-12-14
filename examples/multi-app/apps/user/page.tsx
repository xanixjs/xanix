import { navigate } from "xanix";

export default function UserHomePage() {
  return (
    <div className="user-card">
      <h1>User Home (/)</h1>
      <p>
        Active app group: <strong>user</strong>
      </p>
      <p>
        Both <code>apps/admin</code> and <code>apps/user</code> define{" "}
        <code>/</code>, and <code>resolveApp(ctx)</code> picks which root is
        active per request.
      </p>
      <p>
        Try{" "}
        <a
          href="/profile"
          onClick={(e) => {
            e.preventDefault();
            navigate("/profile");
          }}
        >
          /profile
        </a>{" "}
        (user-only),{" "}
        <a
          href="/login"
          onClick={(e) => {
            e.preventDefault();
            navigate("/login");
          }}
        >
          /login
        </a>{" "}
        (shared public route), or visit <a href="/users">/users</a> (returns 404
        because it only exists in admin).
      </p>
    </div>
  );
}
