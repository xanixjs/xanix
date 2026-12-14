import { context } from "xanix";

export async function POST() {
  const ctx = context();
  const body = await ctx.body<{ role?: string }>();
  const role = body?.role === "admin" ? "admin" : "user";

  ctx.cookies.set("role", role, { path: "/" });
  return ctx.send({ ok: true, role });
}
