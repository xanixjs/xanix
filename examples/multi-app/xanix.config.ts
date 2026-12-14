import react from "xanix/react";

const config = {
  adapters: [react()],
  apps: [
    { name: "admin", dir: "apps/admin" },
    { name: "user", dir: "apps/user" },
    { name: "public", dir: "apps/public" },
  ],
};

export default config;
