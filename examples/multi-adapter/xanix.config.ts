import react from "xanix/react";
import ejs from "xanix/ejs";
import handlebars from "xanix/handlebars";

export default {
  adapters: [react(), ejs(), handlebars()],
  apps: [{ dir: "app" }],
};
