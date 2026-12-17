import { randomUUID } from "node:crypto";
import { isValidVoter } from "@/lib/blog-votes";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const current = request.headers.get("cookie")?.split(";").map(value => value.trim()).find(value => value.startsWith("portfolio_voter="));
  const voter = current?.slice("portfolio_voter=".length);
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (!isValidVoter(voter)) headers.append("Set-Cookie", `portfolio_voter=${randomUUID()}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${process.env.NODE_ENV === "production" ? "; Secure" : ""}`);
  return new Response(null, { status: 204, headers });
}
