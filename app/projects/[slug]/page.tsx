import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Code2 } from "lucide-react";
import { notFound } from "next/navigation";
import ProjectCarousel from "@/components/Projects/ProjectCarousel";
import ProjectDescription from "@/components/Projects/ProjectDescription";
import ProjectImage from "@/components/Projects/ProjectImage";
import { getProjects } from "@/lib/sanity/projects";
import { safeProjectUrl } from "@/lib/projects";
import { createPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = (await getProjects()).find(item => item.slug === slug);
  if (!project) {
    return {
      title: "Project Not Found",
      alternates: { canonical: `/projects/${encodeURIComponent(slug)}` },
      robots: { index: false, follow: true },
    };
  }

  return createPageMetadata({
    title: project.title,
    description: project.summary,
    pathname: `/projects/${encodeURIComponent(slug)}`,
  });
}
export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = (await getProjects()).find(item => item.slug === slug);
  if (!project) notFound();
  const images = project.images.length ? project.images : project.cover ? [project.cover] : [];
  const liveUrl = safeProjectUrl(project.liveUrl);
  const sourceUrl = safeProjectUrl(project.sourceUrl);
  return <main className="mx-auto w-full max-w-6xl px-6 pb-24 pt-20 text-foreground md:px-10 md:pt-24">
    <Link href="/work" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-primary bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:border-primary-hover hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand">
      <ArrowLeft size={18} aria-hidden="true" />
      Back to projects
    </Link>
    <header className="mb-10 mt-10">
      <p className="mb-6 text-xs uppercase tracking-[0.3em] text-brand">Project showcase</p>
      <span className="inline-flex rounded-full border border-brand/25 bg-brand/10 px-3 py-1 text-xs font-medium text-brand">{project.category}</span>
      <h1 className="mt-4 text-4xl font-bold md:text-6xl">{project.title}</h1>
      <p className="mt-6 text-lg leading-8 text-muted-foreground">{project.summary}</p>
    </header>
    {images.length > 0 && <ProjectCarousel label={`${project.title} screenshots`} thumbnails={images.map((image, index) => <Image key={index} src={image.url} alt="" fill sizes="112px" draggable={false} className="object-contain" unoptimized={image.url.startsWith("https://")} />)}>
      {images.map((image, index) => <figure key={`${image.url}-${index}`} className="project-slide overflow-hidden rounded-2xl border border-border bg-inset">
        <ProjectImage src={image.url} alt={image.alt || project.title} caption={image.caption} images={images} index={index} />
        {image.caption && <figcaption className="px-6 pb-5 text-sm text-muted-foreground">{image.caption}</figcaption>}
      </figure>)}
    </ProjectCarousel>}
    <div className="mt-16">
      <article className="min-w-0 space-y-10">
        <section><h2 className="mb-5 text-2xl font-semibold">About the project</h2><ProjectDescription content={project.about} fallback={project.description || project.summary} /></section>
        {project.sections?.map((section, index) => <section key={index}><h2 className="mb-5 text-2xl font-semibold">{section.heading}</h2><ProjectDescription content={section.richBody} fallback={section.body || ""} /></section>)}
      </article>
      <section aria-labelledby="built-with-heading" className="mt-14 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 sm:gap-7">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand">Project details</p>
            <h2 id="built-with-heading" className="text-xl font-semibold sm:text-2xl">Built with</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">The tools and technologies behind this project.</p>
          </div>
          <ul aria-label="Technologies used" className="flex flex-wrap gap-2.5">
            {project.tags.map(tag => <li key={tag} className="rounded-xl border border-border bg-background px-3.5 py-2 text-sm font-medium text-foreground">{tag}</li>)}
          </ul>
          {(liveUrl || sourceUrl) && <nav aria-label="Project links" className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
            {liveUrl && <a href={liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand">Visit live project <ArrowUpRight size={16} aria-hidden="true" /></a>}
            {sourceUrl && <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-brand hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"><Code2 size={16} aria-hidden="true" />View source code <ArrowUpRight size={16} aria-hidden="true" /></a>}
          </nav>}
        </div>
      </section>
    </div>
  </main>;
}
