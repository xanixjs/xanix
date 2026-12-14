import { navigate } from "xanix";

export default function UserHome() {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 720, margin: "40px auto", padding: "0 20px" }}>
      <h1>Express + Xanix (User App)</h1>
      <p>
        Served by Express 5. Pass <code>?role=admin</code> or header{" "}
        <code>x-role: admin</code> to switch to the Admin app.
      </p>
      <div style={{ display: "flex", gap: 10, margin: "16px 0" }}>
        <button type="button" onClick={() => navigate("/posts/1")}>
          Open /posts/1 (navigate)
        </button>
        <button type="button" onClick={() => navigate("/posts/hello-xanix")}>
          Open /posts/hello-xanix (navigate)
        </button>
      </div>
      <p>
        <a href="/?role=admin">Switch to Admin</a> |{" "}
        <a href="/express-health">/express-health</a> |{" "}
        <a href="/missing-route">/missing-route (Express 404)</a>
      </p>
    </div>
  );
}
