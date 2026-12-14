export default function AdminHome() {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 720, margin: "40px auto", padding: "0 20px" }}>
      <h1>Express + Xanix (Admin App)</h1>
      <p>
        Mounted via <code>app.use(serve(...))</code> with <code>notFound: false</code>.
      </p>
      <p>
        <a href="/">User Home</a> | <a href="/express-health">/express-health</a> |{" "}
        <a href="/missing-route">/missing-route (Express 404)</a>
      </p>
    </div>
  );
}
