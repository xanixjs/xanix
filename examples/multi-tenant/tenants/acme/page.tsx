export default function AcmeHome() {
  return (
    <div>
      <h1>ACME Workspace (/)</h1>
      <p>
        This tenant merges two folders (<code>tenants/acme</code> +{" "}
        <code>tenants/acme-billing</code>) under the same{" "}
        <code>name: "acme"</code> in <code>xanix.config.ts</code>.
      </p>
      <p>
        Visit <a href="/billing?tenant=acme">/billing</a> to see a route from{" "}
        <code>tenants/acme-billing</code> wrapped in ACME&apos;s layout!
      </p>
    </div>
  );
}
