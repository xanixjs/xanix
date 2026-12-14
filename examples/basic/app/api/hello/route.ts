import { context } from "xanix";

export function GET() {
  const ctx = context();
  return ctx.send({ message: "Hello from Xanix API!" });
}

export async function POST() {
  const ctx = context();
  const body = await ctx.body<{ name?: string }>();
  return ctx.send({ greeting: `Hello, ${body?.name ?? "Guest"}!` });
}
