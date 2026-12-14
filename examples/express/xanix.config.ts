import react from "xanix/react";

export default {
  runtime: "node" as const,
  adapters: [react()],
  apps: [
    { name: "admin", dir: "apps/admin" },
    { name: "user", dir: "apps/user" },
  ],
};
