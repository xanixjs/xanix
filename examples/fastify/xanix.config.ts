import react from "xanix/react";

export default {
  runtime: "node" as const,
  adapters: [react()],
  apps: [{ dir: "app" }],
};
