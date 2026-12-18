import { notFound } from "next/navigation";
import Link from "next/link";
import { createPageMetadata } from "@/lib/seo";
import { getPublishedBlog } from "@/lib/blogs";
import BlogVotes from "@/components/Blogs/BlogVotes";
import { BlogVoteSecurity } from "@/components/Blogs/BlogVoteSecurity";
import BlogContent from "@/components/Blogs/BlogContent";
import BlogShare from "@/components/Blogs/BlogShare";
import { absoluteUrl } from "@/lib/seo";
import { ArrowLeft } from "lucide-react";

export async function generateMetadata({ params }: PageProps<"/blogs/[slug]">) {
  const { slug } = await params;
  const blog = await getPublishedBlog(slug);
  const title = blog?.title || "Blog";
  const description = blog?.description || "Read community blogs shared with Shreeyash Shrestha.";
  return {
    ...createPageMetadata({ title, description, pathname: `/blogs/${slug}` }),
    openGraph: { type: "article", title, description, url: absoluteUrl(`/blogs/${slug}`), ...(blog ? { publishedTime: blog._createdAt } : {}) },
    twitter: { card: "summary", title, description },
  };
}

export default async function BlogPage({ params }: PageProps<"/blogs/[slug]">) {
  const { slug } = await params;
  const blog = await getPublishedBlog(slug);
  if (!blog) notFound();
  return <main className="mx-auto w-[90%] max-w-3xl pb-20 pt-32 md:pt-40">
    <Link href="/blogs" className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"><ArrowLeft aria-hidden="true" className="h-4 w-4" />Back to all published blogs</Link>
    <article className="mt-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">{new Date(blog._createdAt).toISOString().slice(0, 10)}</p>
      <h1 className="mt-3 text-4xl font-bold leading-tight md:text-5xl">{blog.title}</h1>
      <p className="mt-4 text-muted-foreground">By {blog.author}</p>
      {blog.tags.length > 0 && <ul aria-label="Blog tags" className="mt-4 flex flex-wrap gap-2">{blog.tags.map(tag => <li key={tag} className="rounded-full border border-brand/25 bg-brand/10 px-3 py-1 text-xs text-foreground">{tag}</li>)}</ul>}
      <p className="mt-8 rounded-2xl border border-border bg-card p-5 text-lg leading-8">{blog.description}</p>
      <div className="mt-8"><BlogContent body={blog.body} /></div>
      <div className="mt-10 space-y-5 border-t border-border pt-5">
        <BlogShare />
        <div className="flex flex-wrap items-center justify-between gap-4"><span className="font-medium">Was this blog helpful?</span><BlogVoteSecurity><BlogVotes id={blog._id} initialLikes={blog.likes} initialDislikes={blog.dislikes} /></BlogVoteSecurity></div>
      </div>
    </article>
  </main>;
}
