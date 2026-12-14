import { navigate } from "xanix";

export default function AdminDashboardPage(props: {
  resolvedRole?: string;
  generatedAt?: string;
}) {
  return (
    <div className="admin-card">
      <h1>Admin Dashboard (/)</h1>
      <p>
        Active app group: <strong>admin</strong> (context state role:{" "}
        <code>{props.resolvedRole}</code>)
      </p>
      <p>Server props timestamp: {props.generatedAt}</p>
      <p>
        Try opening{" "}
        <a
          href="/users"
          style={{ color: "#fbbf24" }}
          onClick={(e) => {
            e.preventDefault();
            navigate("/users");
          }}
        >
          /users
        </a>{" "}
        (admin-only) or{" "}
        <a
          href="/login"
          style={{ color: "#fbbf24" }}
          onClick={(e) => {
            e.preventDefault();
            navigate("/login");
          }}
        >
          /login
        </a>{" "}
        (served from shared public app).
      </p>
    </div>
  );
}
