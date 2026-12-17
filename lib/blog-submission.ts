import type { BlogContentBlock, BlogLinkMark, BlogTextBlock } from "./blog-content";

export function parseBlogBody(value: unknown): { body: BlogContentBlock[]; textLength: number } {
  if (!Array.isArray(value) || value.length > 2000) throw new Error("Write your blog content before submitting.");
  let textLength = 0;
  const body = value.map((item, blockIndex): BlogContentBlock => {
    if (!item || typeof item !== "object") throw new Error("The blog content is invalid.");
    const block = item as Record<string, unknown>;
    if (block._type === "blogImagePending" && typeof block._key === "string" && /^[0-9a-f-]{36}$/i.test(block._key)) {
      return { _type: "blogImagePending", _key: block._key };
    }
    if (block._type === "codeBlock") {
      if (typeof block.code !== "string" || !block.code.trim() || block.code.length > 10000) throw new Error("Code blocks must contain fewer than 10,000 characters.");
      textLength += block.code.length;
      if (textLength > 30000) throw new Error("Blog content must be no more than 30,000 characters.");
      return { _type: "codeBlock", _key: `code-${blockIndex}`, code: block.code, language: typeof block.language === "string" ? block.language.slice(0, 40) : "text" };
    }
    if (block._type !== "block") throw new Error("The blog content is invalid.");
    const style = ["normal", "h2", "h3", "blockquote"].includes(String(block.style)) ? block.style as BlogTextBlock["style"] : "normal";
    const listItem = block.listItem === "bullet" || block.listItem === "number" ? block.listItem : undefined;
    const markDefs: BlogLinkMark[] = [];
    const markKeyMap = new Map<string, string>();
    if (Array.isArray(block.markDefs)) {
      for (const [markIndex, item] of block.markDefs.entries()) {
        if (!item || typeof item !== "object") continue;
        const mark = item as Record<string, unknown>;
        if (mark._type !== "link" || typeof mark.href !== "string") continue;
        try {
          const url = new URL(mark.href);
          if (!["https:", "http:", "mailto:"].includes(url.protocol)) continue;
          const key = `link-${blockIndex}-${markIndex}`;
          if (typeof mark._key === "string") markKeyMap.set(mark._key, key);
          markDefs.push({ _key: key, _type: "link", href: url.href });
        } catch { continue; }
      }
    }
    const rawChildren = block.children;
    if (!Array.isArray(rawChildren) || rawChildren.length > 500) throw new Error("The blog content is invalid.");
    const children = rawChildren.map((child, spanIndex) => {
      if (!child || typeof child !== "object") throw new Error("The blog content is invalid.");
      const span = child as Record<string, unknown>;
      if (span._type !== "span" || typeof span.text !== "string") throw new Error("The blog content is invalid.");
      textLength += span.text.length;
      if (textLength > 30000) throw new Error("Blog content must be no more than 30,000 characters.");
      const safeDecorators = ["strong", "em", "underline", "strike-through", "code"];
      const marks = Array.isArray(span.marks) ? [...new Set(span.marks.flatMap(mark => {
        if (typeof mark !== "string") return [];
        if (safeDecorators.includes(mark)) return [mark];
        const key = markKeyMap.get(mark);
        return key ? [key] : [];
      }))] : [];
      return { _type: "span" as const, _key: `s${blockIndex}-${spanIndex}`, text: span.text, marks };
    });
    const normalized: BlogTextBlock = {
      _type: "block", _key: `b${blockIndex}`, style, children: children.length ? children : [{ _type: "span", _key: `s${blockIndex}-0`, text: "", marks: [] }], markDefs,
    };
    if (listItem) {
      normalized.listItem = listItem;
      normalized.level = typeof block.level === "number" && Number.isInteger(block.level) ? Math.min(Math.max(block.level, 1), 5) : 1;
    }
    return normalized;
  });
  if (textLength < 50) throw new Error("Blog content must be at least 50 characters.");
  return { body, textLength };
}
