import { useState } from "react";
import { navigate } from "xanix";

export default function HomePage() {
  const [apiResult, setApiResult] = useState<string>("");

  const callApi = async () => {
    const res = await fetch("/api/hello", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Xanix Developer" }),
    });
    const data = await res.json();
    setApiResult(JSON.stringify(data));
  };

  return (
    <div>
      <h1>Xanix Basic Example</h1>
      <p>Demonstrates file-based React pages, dynamic params, middleware, and API routes.</p>
      <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
        <button onClick={() => navigate("/blog/hello-xanix")}>
          Open /blog/hello-xanix
        </button>
        <button onClick={callApi}>Call POST /api/hello</button>
      </div>
      {apiResult && (
        <pre style={{ marginTop: 16, padding: 12, background: "#f1f5f9", borderRadius: 8 }}>
          {apiResult}
        </pre>
      )}
    </div>
  );
}
