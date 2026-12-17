import { defineArrayMember, defineField, defineType } from "sanity";

export default defineType({
  name: "blog",
  title: "Visitor blogs",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: r => r.required().max(120) }),
    defineField({ name: "slug", title: "URL slug", type: "slug", options: { source: "title", maxLength: 96 }, validation: r => r.required() }),
    defineField({ name: "author", title: "Author name", type: "string", validation: r => r.required().max(80) }),
    defineField({ name: "description", title: "Description", type: "text", rows: 3, validation: r => r.required().max(300) }),
    defineField({ name: "tags", title: "Tags", type: "array", of: [defineArrayMember({ type: "string" })], validation: r => r.max(5) }),
    defineField({
      name: "body", title: "Blog content", type: "array",
      of: [defineArrayMember({
        type: "block",
        styles: [{ title: "Normal", value: "normal" }, { title: "Heading 2", value: "h2" }, { title: "Heading 3", value: "h3" }, { title: "Quote", value: "blockquote" }],
        lists: [{ title: "Bulleted list", value: "bullet" }, { title: "Numbered list", value: "number" }],
        marks: {
          decorators: [
            { title: "Bold", value: "strong" }, { title: "Italic", value: "em" },
            { title: "Underline", value: "underline" }, { title: "Strikethrough", value: "strike-through" },
            { title: "Inline code", value: "code" },
          ],
          annotations: [defineArrayMember({ name: "link", type: "object", fields: [defineField({ name: "href", type: "url", validation: rule => rule.required().uri({ scheme: ["http", "https", "mailto"] }) })] })],
        },
      }), defineArrayMember({
        name: "codeBlock", type: "object", title: "Code block",
        fields: [defineField({ name: "code", type: "text", rows: 12, validation: rule => rule.required() }), defineField({ name: "language", type: "string", initialValue: "text" })],
      }), defineArrayMember({
        name: "image", type: "image", title: "Blog image", options: { hotspot: true },
        fields: [defineField({ name: "alt", title: "Image description", type: "string", validation: rule => rule.required() }), defineField({ name: "caption", title: "Caption", type: "string" })],
      })],
      validation: r => r.required().min(1),
    }),
    defineField({
      name: "status", title: "Approval status", type: "string",
      options: { list: [{ title: "Pending approval", value: "pending" }, { title: "Approved", value: "approved" }, { title: "Rejected", value: "rejected" }], layout: "radio" },
      initialValue: "pending", validation: r => r.required(),
    }),
    defineField({ name: "likes", title: "Likes", type: "number", initialValue: 0, readOnly: true }),
    defineField({ name: "dislikes", title: "Dislikes", type: "number", initialValue: 0, readOnly: true }),
  ],
  orderings: [
    { title: "Newest", name: "newest", by: [{ field: "_createdAt", direction: "desc" }] },
    { title: "Most liked", name: "mostLiked", by: [{ field: "likes", direction: "desc" }] },
  ],
  preview: { select: { title: "title", subtitle: "status" } },
});
