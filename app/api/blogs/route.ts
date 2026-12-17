import { getSanityClient } from "@/lib/sanity/server";
import sharp from "sharp";
import type { BlogContentBlock } from "@/lib/blog-content";
import { parseBlogBody } from "@/lib/blog-submission";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const reply = (error: string, status: number) => Response.json({ error }, { status });
const slugify = (value: string) => value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
const MAX_REQUEST_BYTES = 12 * 1024 * 1024;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

async function readForm(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing form.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_REQUEST_BYTES) { await reader.cancel(); throw new Error("Submission is too large."); }
    chunks.push(value);
  }
  return new Response(Buffer.concat(chunks), { headers: { "Content-Type": request.headers.get("content-type") || "" } }).formData();
}

export async function POST(request: Request) {
  const client = getSanityClient();
  if (!client) return reply("Blog submissions are temporarily unavailable.", 503);
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) return reply("Invalid submission origin.", 403);
  if (!request.headers.get("content-type")?.includes("multipart/form-data")) return reply("Please submit the blog form.", 415);
  const length = Number(request.headers.get("content-length") || 0);
  if (length > MAX_REQUEST_BYTES) return reply("Submission is too large.", 413);
  let form: FormData;
  try { form = await readForm(request); } catch { return reply("Submission is too large or invalid.", 400); }
  let data: Record<string, unknown>;
  try {
    const payload = form.get("payload");
    if (typeof payload !== "string") return reply("Invalid submission.", 400);
    const parsed: unknown = JSON.parse(payload);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return reply("Invalid submission.", 400);
    data = parsed as Record<string, unknown>;
  } catch { return reply("Invalid submission.", 400); }
  if (typeof data.website === "string" && data.website) return reply("Unable to submit this form.", 400);
  if (data.rightsConfirmed !== true) return reply("Please confirm you have permission to publish this writing and these images.", 400);
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (process.env.NODE_ENV === "production" && (!secret || !process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)) return reply("Blog submissions are temporarily unavailable.", 503);
  if (secret) {
    if (typeof data.turnstileToken !== "string" || !data.turnstileToken) return reply("Please complete the spam check.", 400);
    try {
      const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST", body: new URLSearchParams({ secret, response: data.turnstileToken }), signal: AbortSignal.timeout(10000),
      });
      const result = await verification.json();
      if (!verification.ok || !result.success || result.hostname !== new URL(origin).hostname) return reply("Spam check expired. Please try again.", 400);
    } catch { return reply("Spam check unavailable. Please try again later.", 502); }
  }
  const title = typeof data.title === "string" ? data.title.trim() : "";
  const author = typeof data.author === "string" ? data.author.trim() : "";
  const description = typeof data.description === "string" ? data.description.trim() : "";
  let parsedBody: ReturnType<typeof parseBlogBody>;
  try { parsedBody = parseBlogBody(data.body); }
  catch (error) { return reply((error as Error).message, 400); }
  if (title.length < 3 || title.length > 120) return reply("Title must be between 3 and 120 characters.", 400);
  if (author.length < 2 || author.length > 80) return reply("Author name must be between 2 and 80 characters.", 400);
  if (description.length < 10 || description.length > 300) return reply("Description must be between 10 and 300 characters.", 400);
  const rawTags = Array.isArray(data.tags) ? data.tags : [];
  if (rawTags.length > 5 || rawTags.some(tag => typeof tag !== "string" || tag.trim().length > 40)) return reply("Use up to five tags, each no longer than 40 characters.", 400);
  const tags = [...new Set(rawTags.map(tag => (tag as string).trim()).filter(Boolean))];
  const imageMeta = Array.isArray(data.images) ? data.images : [];
  if (imageMeta.length > 5) return reply("Add no more than five images.", 400);
  const pendingImageIds = parsedBody.body.filter(block => block._type === "blogImagePending").map(block => block._key);
  const submittedImageIds = imageMeta.map(item => item && typeof item === "object" ? (item as Record<string, unknown>).id : null);
  if (pendingImageIds.length !== imageMeta.length || new Set(pendingImageIds).size !== pendingImageIds.length || new Set(submittedImageIds).size !== submittedImageIds.length || submittedImageIds.some(id => typeof id !== "string" || !pendingImageIds.includes(id)) || pendingImageIds.some(id => !submittedImageIds.includes(id))) {
    return reply("Each inserted image must be present in the blog content.", 400);
  }
  const assets: string[] = [];
  try {
    const imageBlocks = new Map<string, BlogContentBlock>();
    for (const [index, metadata] of imageMeta.entries()) {
      const image = form.get(`image-${index}`);
      if (!(image instanceof File) || !["image/jpeg", "image/png", "image/webp"].includes(image.type) || !image.size || image.size > MAX_IMAGE_BYTES) {
        throw new Error("Use JPEG, PNG, or WebP images smaller than 2 MB each.");
      }
      if (!metadata || typeof metadata !== "object") throw new Error("Add a description for each image.");
      const meta = metadata as Record<string, unknown>;
      const id = typeof meta.id === "string" ? meta.id : "";
      const alt = typeof meta.alt === "string" ? meta.alt.trim() : "";
      const caption = typeof meta.caption === "string" ? meta.caption.trim() : "";
      if (!pendingImageIds.includes(id) || !alt || alt.length > 200 || caption.length > 200) throw new Error("Image descriptions are required and must be 200 characters or fewer.");
      const input = Buffer.from(await image.arrayBuffer());
      let optimized: Buffer;
      try {
        const info = await sharp(input, { limitInputPixels: 25000000 }).metadata();
        if (!["jpeg", "png", "webp"].includes(info.format || "") || (info.pages || 1) > 1) throw new Error("format");
        optimized = await sharp(input, { limitInputPixels: 25000000 }).rotate().resize(1600, 1600, { fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
      } catch { throw new Error("This image could not be read. Choose a still JPEG, PNG, or WebP image."); }
      const asset = await client.assets.upload("image", optimized, { contentType: "image/webp", filename: `blog-image-${index + 1}.webp` });
      assets.push(asset._id);
      imageBlocks.set(id, { _type: "image", _key: `image-${index}`, alt, ...(caption ? { caption } : {}), asset: { _type: "reference", _ref: asset._id } });
    }
    const baseSlug = slugify(title) || "blog";
    const slug = `${baseSlug}-${crypto.randomUUID().slice(0, 8)}`;
    const body = parsedBody.body.map(block => block._type === "blogImagePending" ? imageBlocks.get(block._key)! : block);
    await client.create({ _type: "blog", title, author, description, tags, body, slug: { _type: "slug", current: slug }, status: "pending", likes: 0, dislikes: 0 });
    return Response.json({ message: "Your blog was submitted for approval. You can't edit it after submission." }, { status: 201 });
  } catch (error) {
    await Promise.all(assets.map(assetId => client.delete(assetId).catch(() => {})));
    if (error instanceof Error && (error.message.startsWith("Use ") || error.message.startsWith("Add ") || error.message.startsWith("Image ") || error.message.startsWith("Choose ") || error.message.startsWith("This image "))) return reply(error.message, 400);
    return reply("Unable to save your blog. Please try again later.", 502);
  }
}
