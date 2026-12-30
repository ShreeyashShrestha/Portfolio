import "server-only";
import { cache } from "react";
import { getSanityClient } from "./server";
import { initialProjects, type Project } from "../projects";
export const getProjects = cache(async (): Promise<Project[]> => {
  const client = getSanityClient();
  if (!client) return initialProjects;
  try {
    const projects = await client.fetch<Project[]>(`*[_type == "project" && defined(slug.current)] | order(coalesce(order, 999) asc, _createdAt desc) {
    title, "slug": slug.current, summary, "category": coalesce(category, "Full Stack Development"), "tags": coalesce(tags, []), description,
    "about": about[]{..., _type == "image" => {"url": asset->url}},
    "sections": sections[]{..., "richBody": richBody[]{..., _type == "image" => {"url": asset->url}}},
    liveUrl, sourceUrl,
    "cover": select(defined(cover.asset) => {"url": cover.asset->url, "alt": coalesce(cover.alt, title)}, null),
    "images": coalesce(images[]{"url": asset->url, "alt": coalesce(alt, ^.title), caption}[defined(url)], [])
  }`, {}, { cache: "no-store", timeout: 10000 });
    return projects.length ? projects : initialProjects;
  } catch {
    console.warn("Projects could not be loaded from Sanity; showing the local project collection.");
    return initialProjects;
  }
});
