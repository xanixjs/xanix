import { context } from "xanix";

export function props() {
  const ctx = context();
  return {
    tenant: ctx.states.get("tenant") ?? "unknown",
  };
}
