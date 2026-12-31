"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { BlogSummary } from "@/lib/blogs";
import { ArrowRight } from "lucide-react";

export default function BlogList({ blogs, total, page, pageCount }: { blogs: BlogSummary[]; total: number; page: number; pageCount: number }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => blogs.filter(blog => [blog.title, blog.author, blog.description, ...blog.tags].join(" ").toLowerCase().includes(query.trim().toLowerCase())), [blogs, query]);

  return <>
    <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">{filtered.length} matching on this page; {total} published {total === 1 ? "blog" : "blogs"} total</p>
      <label className="flex items-center gap-2 text-sm font-medium">Search
        <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search this page" className="w-52 rounded-lg border border-border bg-input px-3 py-2 text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring" aria-label="Search this page of blogs" />
      </label>
    </div>
    {filtered.length ? <div className={`grid gap-5 ${filtered.length === 1 ? "grid-cols-1" : "md:grid-cols-2"}`}>
      {filtered.map(blog => <article key={blog._id} className={`flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm ${filtered.length === 1 ? "mx-auto w-full max-w-3xl" : ""}`}>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">{new Date(blog._createdAt).toISOString().slice(0, 10)}</p>
        <h2 className="mt-3 text-2xl font-bold"><Link className="hover:text-brand focus-visible:outline-2 focus-visible:outline-ring" href={`/blogs/${blog.slug}`}>{blog.title}</Link></h2>
        <p className="mt-2 text-sm text-muted-foreground">By {blog.author}</p>
        <p className="mt-4 flex-1 leading-7 text-muted-foreground">{blog.description}</p>
        {blog.tags.length > 0 && <ul aria-label="Blog tags" className="mt-4 flex flex-wrap gap-2">{blog.tags.map(tag => <li key={tag} className="rounded-full border border-brand/25 bg-secondary px-3 py-1 text-xs text-secondary-foreground">{tag}</li>)}</ul>}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
          <Link className="inline-flex items-center gap-2 font-semibold text-brand hover:underline" href={`/blogs/${blog.slug}`}>Read more <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" /></Link>
        </div>
      </article>)}
    </div> : <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">{blogs.length ? "No blogs match your search. Try a different title, author, or tag." : "No published blogs yet. Check back soon."}</div>}
    {pageCount > 1 && <nav aria-label="Blog pages" className="mt-8 flex items-center justify-center gap-4">
      {page > 1 ? <Link href={pageUrl(page - 1)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted">Previous</Link> : <span className="rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground opacity-50">Previous</span>}
      <span className="text-sm text-muted-foreground">Page {page} of {pageCount}</span>
      {page < pageCount ? <Link href={pageUrl(page + 1)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted">Next</Link> : <span className="rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground opacity-50">Next</span>}
    </nav>}
  </>;
}

function pageUrl(page: number) {
  return page > 1 ? `/blogs?page=${page}` : "/blogs";
}
