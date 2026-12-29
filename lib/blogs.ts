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
};

export type BlogSummary = Omit<Blog, "body">;
export const BLOGS_PER_PAGE = 20;

export const getPublishedBlogs = cache(async (page = 1, pageSize = BLOGS_PER_PAGE): Promise<BlogSummary[]> => {
  const client = getSanityClient();
  if (!client) return [];
  try {
    const start = (page - 1) * pageSize;
    return await client.fetch<BlogSummary[]>(`*[_type == "blog" && status == "approved" && defined(slug.current) && !(_id in path("drafts.**"))] | order(_createdAt desc)[$start...$end] {
      _id, _createdAt, title, "slug": slug.current, author, description, "tags": coalesce(tags, [])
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
      "body": body[]{..., _type == "image" => {"url": asset->url}}
    }`, { slug }, { cache: "no-store", timeout: 10000 });
  } catch {
    return null;
  }
});
