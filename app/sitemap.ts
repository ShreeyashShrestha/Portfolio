import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/sanity/projects";
import { absoluteUrl } from "@/lib/seo";
import { getPublishedBlogSlugs } from "@/lib/blogs";

export const dynamic = "force-dynamic";

const staticPaths = ["/", "/work", "/services", "/resume", "/contact", "/blogs"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  const blogSlugs = await getPublishedBlogSlugs();

  return [
    ...staticPaths.map((pathname) => ({ url: absoluteUrl(pathname) })),
    ...projects.map((project) => ({
      url: absoluteUrl(`/projects/${encodeURIComponent(project.slug)}`),
    })),
    ...blogSlugs.map((slug) => ({ url: absoluteUrl(`/blogs/${encodeURIComponent(slug)}`) })),
  ];
}
