import { context } from "xanix";

export default function middleware() {
  const ctx = context();
  ctx.headers.set("X-Xanix-Example", "basic");
}
