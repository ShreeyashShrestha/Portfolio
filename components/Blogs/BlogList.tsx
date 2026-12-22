"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { BlogSort, BlogSummary } from "@/lib/blogs";
import BlogVotes from "./BlogVotes";
import { ArrowRight } from "lucide-react";

export default function BlogList({ blogs, total, page, pageCount, sortBy }: { blogs: BlogSummary[]; total: number; page: number; pageCount: number; sortBy: BlogSort }) {
  const router = useRouter();
  const [sort, setSort] = useState(sortBy);
  const [query, setQuery] = useState("");
  const [currentBlogs, setCurrentBlogs] = useState(blogs);
  const [voterReady, setVoterReady] = useState(false);
  const updateCounts = useCallback((id: string, likes: number, dislikes: number) => {
    setCurrentBlogs(items => items.map(item => item._id === id ? { ...item, likes, dislikes } : item));
  }, []);
  useEffect(() => {
    fetch("/api/blogs/voter", { cache: "no-store" }).then(response => {
      if (response.ok) setVoterReady(true);
    }).catch(() => {});
  }, []);
  const sorted = useMemo(() => currentBlogs.filter(blog => [blog.title, blog.author, blog.description, ...blog.tags].join(" ").toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => sort === "likes"
    ? b.likes - a.likes || Date.parse(b._createdAt) - Date.parse(a._createdAt)
    : Date.parse(b._createdAt) - Date.parse(a._createdAt)), [currentBlogs, sort, query]);

  return <>
    <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">{sorted.length} matching on this page; {total} published {total === 1 ? "blog" : "blogs"} total</p>
      <div className="flex flex-wrap items-center gap-4">
      <label className="flex items-center gap-2 text-sm font-medium">Search
        <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search this page" className="w-52 rounded-lg border border-border bg-card px-3 py-2 text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring" aria-label="Search this page of blogs" />
      </label>
      <label className="flex items-center gap-3 text-sm font-medium">Sort by
        <select value={sort} onChange={event => {
          const value = event.target.value as BlogSort;
          setSort(value);
          router.push(value === "likes" ? "/blogs?sort=likes" : "/blogs");
        }} className="rounded-lg border border-border bg-card px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-ring">
          <option value="latest">Latest</option><option value="likes">Most liked</option>
        </select>
      </label>
      </div>
    </div>
    {sorted.length ? <div className={`grid gap-5 ${sorted.length === 1 ? "grid-cols-1" : "md:grid-cols-2"}`}>
      {sorted.map(blog => <article key={blog._id} className={`flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm ${sorted.length === 1 ? "mx-auto w-full max-w-3xl" : ""}`}>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">{new Date(blog._createdAt).toISOString().slice(0, 10)}</p>
        <h2 className="mt-3 text-2xl font-bold"><Link className="hover:text-brand focus-visible:outline-2 focus-visible:outline-ring" href={`/blogs/${blog.slug}`}>{blog.title}</Link></h2>
        <p className="mt-2 text-sm text-muted-foreground">By {blog.author}</p>
        <p className="mt-4 flex-1 leading-7 text-muted-foreground">{blog.description}</p>
        {blog.tags.length > 0 && <ul aria-label="Blog tags" className="mt-4 flex flex-wrap gap-2">{blog.tags.map(tag => <li key={tag} className="rounded-full border border-brand/25 bg-brand/10 px-3 py-1 text-xs text-foreground">{tag}</li>)}</ul>}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
          <Link className="inline-flex items-center gap-2 font-semibold text-brand hover:underline" href={`/blogs/${blog.slug}`}>Read more <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" /></Link>
          <BlogVotes id={blog._id} initialLikes={blog.likes} initialDislikes={blog.dislikes} onCountsChange={updateCounts} voterReady={voterReady} />
        </div>
      </article>)}
    </div> : <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">{blogs.length ? "No blogs match your search. Try a different title, author, or tag." : "No published blogs yet. Check back soon."}</div>}
    {pageCount > 1 && <nav aria-label="Blog pages" className="mt-8 flex items-center justify-center gap-4">
      {page > 1 ? <Link href={pageUrl(page - 1, sortBy)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted">Previous</Link> : <span className="rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground opacity-50">Previous</span>}
      <span className="text-sm text-muted-foreground">Page {page} of {pageCount}</span>
      {page < pageCount ? <Link href={pageUrl(page + 1, sortBy)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted">Next</Link> : <span className="rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground opacity-50">Next</span>}
    </nav>}
  </>;
}

function pageUrl(page: number, sort: BlogSort) {
  const params = new URLSearchParams();
  if (page > 1) params.set("page", String(page));
  if (sort === "likes") params.set("sort", sort);
  const query = params.toString();
  return query ? `/blogs?${query}` : "/blogs";
}
