import Link from "next/link";
import { createPageMetadata } from "@/lib/seo";
import { BLOGS_PER_PAGE, getPublishedBlogCount, getPublishedBlogs, type BlogSort } from "@/lib/blogs";
import BlogList from "@/components/Blogs/BlogList";
import { BlogVoteSecurity } from "@/components/Blogs/BlogVoteSecurity";

export const metadata = createPageMetadata({ title: "Blogs", description: "Read community blogs and stories shared with Shreeyash Shrestha.", pathname: "/blogs" });

export default async function BlogsPage({ searchParams }: PageProps<"/blogs">) {
  const params = await searchParams;
  const requestedPage = Number(params.page);
  const sort: BlogSort = params.sort === "likes" ? "likes" : "latest";
  const total = await getPublishedBlogCount();
  const pageCount = Math.max(1, Math.ceil(total / BLOGS_PER_PAGE));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, pageCount) : 1;
  const blogs = await getPublishedBlogs(page, BLOGS_PER_PAGE, sort);
  return <main className="mx-auto w-[90%] max-w-6xl pb-20 pt-32 md:pt-40">
    <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
      <div><p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand">Community writing</p><h1 className="mt-3 text-4xl font-bold md:text-5xl">Published blogs</h1><p className="mt-4 max-w-2xl leading-7 text-muted-foreground">Stories, ideas, and experiences shared by visitors.</p></div>
      <Link href="/blogs/create" className="rounded-xl bg-primary px-5 py-3 font-semibold text-primary-foreground transition hover:bg-primary-hover">Create a blog</Link>
    </div>
    <BlogVoteSecurity><BlogList key={`${page}-${sort}`} blogs={blogs} total={total} page={page} pageCount={pageCount} sortBy={sort} /></BlogVoteSecurity>
  </main>;
}
