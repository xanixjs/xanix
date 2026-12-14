import { context } from "xanix";

const POSTS: Record<string, { title: string; body: string }> = {
  "hello-xanix": {
    title: "Hello Xanix",
    body: "File-based routing with server props and client navigation.",
  },
};

export async function props() {
  const ctx = context();
  const id = ctx.params.get("id") ?? "unknown";
  const post = POSTS[id] ?? {
    title: `Post: ${id}`,
    body: `Rendered dynamically for route param id="${id}".`,
  };
  return { id, ...post };
}
