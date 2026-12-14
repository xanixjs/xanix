import { context } from "xanix";

export function props() {
  const ctx = context();
  return {
    resolvedRole: ctx.states.get("role") ?? "admin",
    generatedAt: new Date().toISOString(),
  };
}
