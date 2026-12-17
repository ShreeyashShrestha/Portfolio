import Image from "next/image";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import type { BlogContentBlock, BlogImageBlock } from "@/lib/blog-content";

type DraftImage = { id: string; preview: string; alt: string; caption: string };

const components: Partial<PortableTextComponents> = {
  block: {
    normal: ({ children }) => <p className="whitespace-pre-wrap">{children}</p>,
    h2: ({ children }) => <h2 className="pt-3 text-2xl font-bold text-foreground">{children}</h2>,
    h3: ({ children }) => <h3 className="pt-2 text-xl font-semibold text-foreground">{children}</h3>,
    blockquote: ({ children }) => <blockquote className="border-l-4 border-brand pl-5 italic text-muted-foreground">{children}</blockquote>,
  },
  list: {
    bullet: ({ children }) => <ul className="list-disc space-y-2 pl-6">{children}</ul>,
    number: ({ children }) => <ol className="list-decimal space-y-2 pl-6">{children}</ol>,
  },
  listItem: {
    bullet: ({ children }) => <li className="pl-1">{children}</li>,
    number: ({ children }) => <li className="pl-1">{children}</li>,
  },
  marks: {
    link: ({ children, value }) => {
      const href = typeof value?.href === "string" ? value.href : "#";
      return <a href={href} target="_blank" rel="noreferrer" className="font-medium text-brand underline underline-offset-4">{children}</a>;
    },
    underline: ({ children }) => <u>{children}</u>,
    "strike-through": ({ children }) => <del>{children}</del>,
    code: ({ children }) => <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.9em]">{children}</code>,
  },
  types: {
    codeBlock: ({ value }) => <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 text-sm leading-6 text-slate-100"><code>{value.code}</code></pre>,
    image: ({ value }) => value.url ? <figure className="my-8">
      <Image src={value.url} alt={value.alt || "Blog image"} width={1200} height={800} unoptimized className="h-auto max-h-[42rem] w-full rounded-xl object-contain" />
      {value.caption && <figcaption className="mt-2 text-center text-sm text-muted-foreground">{value.caption}</figcaption>}
    </figure> : null,
  },
};

export default function BlogContent({ body, draftImages = [] }: { body: BlogContentBlock[] | null | undefined; draftImages?: DraftImage[] }) {
  const value = (Array.isArray(body) ? body : []).flatMap(block => {
    if (!block || typeof block !== "object") return [];
    if (block._type !== "blogImagePending") return [block];
    const image = draftImages.find(item => item.id === block._key);
    if (!image) return [];
    const imageBlock: BlogImageBlock = {
      _type: "image", _key: block._key, alt: image.alt, ...(image.caption ? { caption: image.caption } : {}),
      asset: { _type: "reference", _ref: "draft-preview" }, url: image.preview,
    };
    return [imageBlock];
  });
  return <div className="blog-content space-y-5 break-words text-base leading-8 text-muted-foreground"><PortableText value={value} components={components} /></div>;
}
