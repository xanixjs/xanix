import { context } from "xanix";

export async function props() {
  const ctx = context();
  const id = ctx.params.get("id") ?? "unknown";
  return {
    id,
    title: `Express Post #${id}`,
    loadedAt: new Date().toISOString(),
  };
}
