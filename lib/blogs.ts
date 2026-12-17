import "server-only";
import { cache } from "react";
import { getSanityClient } from "./sanity/server";
import type { BlogContentBlock } from "./blog-content";

export type Blog = {
  _id: string;
  _createdAt: string;
  title: string;
  slug: string;
  author: string;
  description: string;
  tags: string[];
  body: BlogContentBlock[] | null;
  likes: number;
  dislikes: number;
};

export type BlogSummary = Omit<Blog, "body">;
export const BLOGS_PER_PAGE = 20;
export type BlogSort = "latest" | "likes";

export const getPublishedBlogs = cache(async (page = 1, pageSize = BLOGS_PER_PAGE, sort: BlogSort = "latest"): Promise<BlogSummary[]> => {
  const client = getSanityClient();
  if (!client) return [];
  try {
    const start = (page - 1) * pageSize;
    const ordering = sort === "likes" ? "coalesce(likes, 0) desc, _createdAt desc" : "_createdAt desc";
    return await client.fetch<BlogSummary[]>(`*[_type == "blog" && status == "approved" && defined(slug.current) && !(_id in path("drafts.**"))] | order(${ordering})[$start...$end] {
      _id, _createdAt, title, "slug": slug.current, author, description, "tags": coalesce(tags, []),
      "likes": coalesce(likes, 0), "dislikes": coalesce(dislikes, 0)
    }`, { start, end: start + pageSize }, { cache: "no-store", timeout: 10000 });
  } catch {
    console.warn("Published blogs could not be loaded from Sanity.");
    return [];
  }
});

export const getPublishedBlogCount = cache(async (): Promise<number> => {
  const client = getSanityClient();
  if (!client) return 0;
  try {
    return await client.fetch<number>(`count(*[_type == "blog" && status == "approved" && defined(slug.current) && !(_id in path("drafts.**"))])`, {}, { cache: "no-store", timeout: 10000 });
  } catch {
    console.warn("Published blog count could not be loaded from Sanity.");
    return 0;
  }
});

export const getPublishedBlogSlugs = cache(async (): Promise<string[]> => {
  const client = getSanityClient();
  if (!client) return [];
  try {
    return await client.fetch<string[]>(`*[_type == "blog" && status == "approved" && defined(slug.current) && !(_id in path("drafts.**"))].slug.current`, {}, { cache: "no-store", timeout: 10000 });
  } catch {
    console.warn("Published blog URLs could not be loaded from Sanity.");
    return [];
  }
});

export const getPublishedBlog = cache(async (slug: string): Promise<Blog | null> => {
  const client = getSanityClient();
  if (!client) return null;
  try {
    return await client.fetch<Blog | null>(`*[_type == "blog" && status == "approved" && slug.current == $slug && !(_id in path("drafts.**"))][0] {
      _id, _createdAt, title, "slug": slug.current, author, description, "tags": coalesce(tags, []),
      "body": body[]{..., _type == "image" => {"url": asset->url}},
      "likes": coalesce(likes, 0), "dislikes": coalesce(dislikes, 0)
    }`, { slug }, { cache: "no-store", timeout: 10000 });
  } catch {
    return null;
  }
});
