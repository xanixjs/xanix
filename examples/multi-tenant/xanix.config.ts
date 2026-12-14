import react from "xanix/react";

export default {
  adapters: [react()],
  apps: [
    // Two directories sharing the same name merge into one "acme" app at build time
    { name: "acme", dir: "tenants/acme" },
    { name: "acme", dir: "tenants/acme-billing" },
    { name: "globex", dir: "tenants/globex" },
    { name: "shared", dir: "tenants/shared" },
  ],
};
