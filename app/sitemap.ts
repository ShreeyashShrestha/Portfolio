import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/sanity/projects";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

const staticPaths = ["/", "/work", "/services", "/resume", "/contact"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();

  return [
    ...staticPaths.map((pathname) => ({ url: absoluteUrl(pathname) })),
    ...projects.map((project) => ({
      url: absoluteUrl(`/projects/${encodeURIComponent(project.slug)}`),
    })),
  ];
}
