import { createHash, randomUUID } from "node:crypto";
import { getSanityClient } from "@/lib/sanity/server";
import { calculateVoteCounts, isValidVoter, nextVote, type Vote } from "@/lib/blog-votes";
import { isTurnstileResponseValid } from "@/lib/turnstile-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const reply = (error: string, status: number) => Response.json({ error }, { status });
const voterCookie = "portfolio_voter";
const voterFrom = (request: Request) => request.headers.get("cookie")?.split(";").map(v => v.trim()).find(v => v.startsWith(`${voterCookie}=`))?.slice(voterCookie.length + 1);
const validVoter = (value?: string) => isValidVoter(value) ? value : undefined;
const voteId = (blogId: string, voter: string) => `blogVote-${createHash("sha256").update(`${blogId}:${voter}`).digest("hex")}`;

export async function GET(request: Request, { params }: RouteContext<"/api/blogs/[id]/vote">) {
  const client = getSanityClient();
  if (!client) return reply("Voting is temporarily unavailable.", 503);
  const { id } = await params;
  if (!/^[-\w]{1,128}$/.test(id)) return reply("Invalid blog.", 400);
  const voter = validVoter(voterFrom(request));
  try {
    const blog = await client.fetch<{ likes: number; dislikes: number; status: string } | null>(`*[_type == "blog" && _id == $id && status == "approved"][0]{"likes": coalesce(likes, 0), "dislikes": coalesce(dislikes, 0), status}`, { id });
    if (!blog) return reply("Blog not found.", 404);
    const vote = voter ? await client.fetch<{ value: Vote } | null>(`*[_type == "blogVote" && _id == $voteId][0]{value}`, { voteId: voteId(id, voter) }) : null;
    const response = Response.json({ ...blog, myVote: vote?.value || null }, { headers: { "Cache-Control": "no-store" } });
    if (!voter) response.headers.append("Set-Cookie", `${voterCookie}=${randomUUID()}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${process.env.NODE_ENV === "production" ? "; Secure" : ""}`);
    return response;
  } catch { return reply("Unable to load votes.", 502); }
}

export async function POST(request: Request, { params }: RouteContext<"/api/blogs/[id]/vote">) {
  const client = getSanityClient();
  if (!client) return reply("Voting is temporarily unavailable.", 503);
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (process.env.NODE_ENV === "production" && (!secret || !process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)) return reply("Voting is temporarily unavailable.", 503);
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) return reply("Invalid vote origin.", 403);
  const { id } = await params;
  if (!/^[-\w]{1,128}$/.test(id)) return reply("Invalid blog.", 400);
  let value: Vote;
  let turnstileToken: unknown;
  try {
    const payload = await request.json();
    if (!payload || typeof payload !== "object" || (payload.value !== "like" && payload.value !== "dislike")) return reply("Choose like or dislike.", 400);
    value = payload.value;
    turnstileToken = payload.turnstileToken;
  } catch { return reply("Invalid vote.", 400); }
  if (secret) {
    if (typeof turnstileToken !== "string" || !turnstileToken) return reply("Please complete the spam check.", 400);
    try {
      const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        body: new URLSearchParams({ secret, response: turnstileToken }),
        signal: AbortSignal.timeout(10000),
      });
      const result: unknown = await verification.json();
      if (!verification.ok || !isTurnstileResponseValid(result, new URL(origin).hostname, "vote")) return reply("Spam check expired. Please try again.", 400);
    } catch { return reply("Spam check unavailable. Please try again later.", 502); }
  }
  const existingVoter = validVoter(voterFrom(request));
  if (!existingVoter) return reply("Refresh the page before voting.", 400);
  const voter = existingVoter;
  const idForVote = voteId(id, voter);
  try {
    const blog = await client.fetch<{ _id: string; _rev: string; likes: number; dislikes: number; status: string } | null>(`*[_type == "blog" && _id == $id && status == "approved"][0]{_id, _rev, "likes": coalesce(likes, 0), "dislikes": coalesce(dislikes, 0), status}`, { id });
    if (!blog) return reply("Blog not found.", 404);
    const previous = await client.fetch<{ value: Vote } | null>(`*[_type == "blogVote" && _id == $idForVote][0]{value}`, { idForVote });
    const next = nextVote(previous?.value || null, value);
    const counts = calculateVoteCounts(blog.likes, blog.dislikes, previous?.value || null, next);
    let transaction = client.transaction().patch(id, p => p.ifRevisionId(blog._rev).set(counts));
    transaction = next ? (previous ? transaction.patch(idForVote, p => p.set({ value: next })) : transaction.create({ _id: idForVote, _type: "blogVote", blogId: id, value: next })) : transaction.delete(idForVote);
    await transaction.commit();
    const response = Response.json({ ...counts, myVote: next }, { headers: { "Cache-Control": "no-store" } });
    return response;
  } catch { return reply("Your vote could not be saved. Please try again.", 409); }
}
