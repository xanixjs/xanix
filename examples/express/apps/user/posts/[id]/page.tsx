import { navigate } from "xanix";

export default function UserPostPage(props: {
  id: string;
  title: string;
  loadedAt: string;
}) {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 720, margin: "40px auto", padding: "0 20px" }}>
      <h1>{props.title}</h1>
      <p>
        Dynamic param <code>id</code>: <code>{props.id}</code>
      </p>
      <p>
        Props loaded at: <code>{props.loadedAt}</code>
      </p>
      <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
        <button type="button" onClick={() => navigate("/")}>
          Back Home (navigate)
        </button>
        <button type="button" onClick={() => navigate("/posts/1")}>
          Post 1
        </button>
        <button type="button" onClick={() => navigate("/posts/2")}>
          Post 2
        </button>
        <button type="button" onClick={() => navigate("/posts/hello-xanix")}>
          Post hello-xanix
        </button>
      </div>
    </div>
  );
}
