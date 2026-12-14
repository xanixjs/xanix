export default function SharedStatusPage(props: { tenant: string }) {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 760, margin: "40px auto", padding: "0 20px" }}>
      <h1>Shared Platform Status (/status)</h1>
      <p>
        Served from <code>tenants/shared</code> for tenant:{" "}
        <strong>{props.tenant}</strong>
      </p>
      <p>
        <a href={`/?tenant=${props.tenant}`}>Back to {props.tenant} home</a>
      </p>
    </div>
  );
}
