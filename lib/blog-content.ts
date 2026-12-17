export type BlogLinkMark = { _key: string; _type: "link"; href: string };

export type BlogTextBlock = {
  _type: "block";
  _key: string;
  style: "normal" | "h2" | "h3" | "blockquote";
  listItem?: "bullet" | "number";
  level?: number;
  children: { _type: "span"; _key: string; text: string; marks: string[] }[];
  markDefs: BlogLinkMark[];
};

export type BlogCodeBlock = { _type: "codeBlock"; _key: string; code: string; language: string };
export type BlogImageBlock = {
  _type: "image";
  _key: string;
  alt: string;
  caption?: string;
  asset: { _type: "reference"; _ref: string };
  url?: string;
};
export type PendingBlogImageBlock = { _type: "blogImagePending"; _key: string };
export type BlogContentBlock = BlogTextBlock | BlogCodeBlock | BlogImageBlock | PendingBlogImageBlock;
