"use client";

import Image from "next/image";
import Link from "next/link";
import { BarChart3, BrainCircuit, Code2, Database, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { projectCategories, type Project, type ProjectCategory } from "@/lib/projects";

const filters: ("All projects" | ProjectCategory)[] = ["All projects", ...projectCategories];
const categoryIcons: Record<ProjectCategory, LucideIcon> = {
  "Data Engineering": Database,
  "Data Analysis": BarChart3,
  "Data Science": BrainCircuit,
  "Full Stack Development": Code2,
};

export default function WorkProjects({ projects }: { projects: Project[] }) {
  const [activeCategory, setActiveCategory] = useState<(typeof filters)[number]>("All projects");
  const visibleProjects = activeCategory === "All projects"
    ? projects
    : projects.filter(project => project.category === activeCategory);

  return (
    <section className="mx-auto max-w-7xl px-5 pb-20 text-foreground" aria-labelledby="work-heading">
      <header className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand">Selected work</p>
        <h1 id="work-heading" className="mt-3 text-3xl font-bold md:text-5xl">Data and Software Projects</h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground md:text-lg">
          Explore projects in data engineering, data analysis, data science, and full stack development.
        </p>
      </header>

      <div className="mt-9 flex flex-wrap justify-center gap-2" role="group" aria-label="Filter projects by category">
        {filters.map(category => {
          const selected = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={selected}
              onClick={() => setActiveCategory(category)}
              className={`rounded-full border px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${selected
                ? "border-primary bg-primary text-primary-foreground hover:bg-primary-hover"
                : "border-border bg-card text-card-foreground hover:border-brand/60 hover:text-brand"}`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {visibleProjects.length ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {visibleProjects.map(project => (
            <Link
              key={project.slug}
              href={`/projects/${encodeURIComponent(project.slug)}`}
              className="group overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-1 hover:border-brand/50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-[#090919]">
                {project.cover ? (
                  <Image
                    src={project.cover.url}
                    alt={project.cover.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    unoptimized
                    className="object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                ) : (() => {
                  const CategoryIcon = categoryIcons[project.category];
                  return <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center overflow-hidden bg-gradient-to-br from-cyan-400/10 via-[#101627] to-violet-400/10">
                    <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.12)_1px,transparent_1px)] [background-size:32px_32px]" />
                    <div className="relative flex flex-col items-center gap-4 text-cyan-200/80 transition duration-300 group-hover:scale-105 group-hover:text-cyan-200">
                      <CategoryIcon size={54} strokeWidth={1.2} />
                      <span className="text-xs font-medium uppercase tracking-[0.24em]">{project.category}</span>
                    </div>
                  </div>;
                })()}
              </div>
              <div className="p-5 md:p-6">
                <span className="inline-flex rounded-full border border-brand/25 bg-brand/10 px-3 py-1 text-xs font-medium text-brand">
                  {project.category}
                </span>
                <h2 className="mt-4 text-xl font-semibold group-hover:text-brand">{project.title}</h2>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">{project.summary}</p>
                <div className="mt-4 flex flex-wrap gap-2" aria-label="Technologies">
                  {project.tags.slice(0, 4).map(tag => (
                    <span key={tag} className="rounded-md bg-muted px-2.5 py-1 text-xs text-muted-foreground">{tag}</span>
                  ))}
                </div>
                <span className="mt-5 inline-block text-sm font-medium text-brand">View project <span aria-hidden="true">→</span></span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="mt-12 text-center text-muted-foreground" aria-live="polite">
          No projects in this category yet. Projects are Coming Soon..
        </p>
      )}
    </section>
  );
}
