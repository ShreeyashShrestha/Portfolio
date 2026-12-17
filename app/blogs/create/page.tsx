import Link from "next/link";
import BlogSubmissionForm from "@/components/Blogs/BlogSubmissionForm";
import { createPageMetadata } from "@/lib/seo";
import { ArrowLeft } from "lucide-react";

export const metadata = createPageMetadata({ title: "Create a blog", description: "Submit a blog for review and publication on the portfolio site.", pathname: "/blogs/create" });

export default function CreateBlogPage() {
  return <main className="mx-auto w-[90%] max-w-3xl pb-20 pt-32 md:pt-40">
    <Link href="/blogs" className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"><ArrowLeft aria-hidden="true" className="h-4 w-4" />Back to published blogs</Link>
    <p className="mt-8 text-sm font-semibold uppercase tracking-[0.2em] text-brand">Share your writing</p>
    <h1 className="mt-3 text-4xl font-bold md:text-5xl">Create a blog</h1>
    <p className="mb-8 mt-4 leading-7 text-muted-foreground">Use the toolbar for text styles, headings, lists, links, quotes, and code. You can also attach images with descriptions and captions. Blogs are reviewed before they appear publicly.</p>
    <BlogSubmissionForm />
  </main>;
}
