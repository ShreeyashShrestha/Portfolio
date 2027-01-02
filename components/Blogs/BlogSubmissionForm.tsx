"use client";

import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import Image from "next/image";
import Script from "next/script";
import { Plus, Trash2 } from "lucide-react";
import RichTextEditor from "./RichTextEditor";
import BlogContent from "./BlogContent";
import type { BlogContentBlock } from "@/lib/blog-content";
import FoldSend from "@/components/UI/FoldSend";

type ImageDraft = { id: string; file: File; preview: string; alt: string; caption: string };
type StorySection = { id: string; title: string; body: BlogContentBlock[] };
const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

function textLength(blocks: BlogContentBlock[]) {
  return blocks.reduce((total, block) => total + (block._type === "block"
    ? block.children.reduce((sum, span) => sum + span.text.length, 0)
    : block._type === "codeBlock" ? block.code.length : 0), 0);
}

export default function BlogSubmissionForm() {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [body, setBody] = useState<BlogContentBlock[]>([]);
  const [sections, setSections] = useState<StorySection[]>([]);
  const [images, setImages] = useState<ImageDraft[]>([]);
  const [imageError, setImageError] = useState("");
  const [editorKey, setEditorKey] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewed, setPreviewed] = useState(false);
  const [scriptReady, setScriptReady] = useState(false);
  const [captchaVersion, setCaptchaVersion] = useState(0);
  const [tagsText, setTagsText] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const compiledBody: BlogContentBlock[] = [
    ...body,
    ...sections.flatMap(section => [
      { _type: "block" as const, _key: `section-${section.id}`, style: "h2" as const, children: [{ _type: "span" as const, _key: `section-title-${section.id}`, text: section.title, marks: [] }], markDefs: [] },
      ...section.body,
    ]),
  ];
  const bodyLength = textLength(compiledBody);

  useEffect(() => {
    if (!siteKey || !scriptReady) return;
    const turnstile = (window as unknown as { turnstile?: { render: (selector: string, options: object) => string; remove: (id: string) => void } }).turnstile;
    if (!turnstile) return;
    const id = turnstile.render("#blog-captcha", { sitekey: siteKey, theme: "dark" });
    return () => turnstile.remove(id);
  }, [scriptReady, captchaVersion]);

  function updateBody(blocks: BlogContentBlock[]) {
    setBody(blocks);
    reconcileImages([...blocks, ...sections.flatMap(section => section.body)]);
    setPreviewed(false);
  }

  function reconcileImages(blocks: BlogContentBlock[]) {
    const usedImages = new Set(blocks.filter(block => block._type === "blogImagePending").map(block => block._key));
    setImages(current => {
      current.filter(image => !usedImages.has(image.id)).forEach(image => URL.revokeObjectURL(image.preview));
      return current.filter(image => usedImages.has(image.id));
    });
  }

  function updateSectionBody(id: string, blocks: BlogContentBlock[]) {
    const updated = sections.map(section => section.id === id ? { ...section, body: blocks } : section);
    setSections(updated);
    reconcileImages([...body, ...updated.flatMap(section => section.body)]);
    setPreviewed(false);
  }

  function addSection() {
    setSections(current => [...current, { id: crypto.randomUUID(), title: "", body: [] }]);
    setPreviewed(false);
  }

  function removeSection(id: string) {
    const updated = sections.filter(section => section.id !== id);
    setSections(updated);
    reconcileImages([...body, ...updated.flatMap(section => section.body)]);
    setPreviewed(false);
  }

  async function sendBlog(formElement: HTMLFormElement) {
    setBusy(true); setError(""); setMessage("");
    const form = new FormData(formElement);
    try {
      const payload = new FormData();
      payload.set("payload", JSON.stringify({
        title: form.get("title"), author: form.get("author"), description: form.get("description"),
        body: compiledBody, website: form.get("website"), rightsConfirmed: form.get("rightsConfirmed") === "yes",
        turnstileToken: form.get("cf-turnstile-response"),
        tags: tagsText.split(",").map(tag => tag.trim()).filter(Boolean).slice(0, 5),
        images: images.filter(image => compiledBody.some(block => block._type === "blogImagePending" && block._key === image.id)).map(({ id, alt, caption }) => ({ id, alt, caption })),
      }));
      images.filter(image => compiledBody.some(block => block._type === "blogImagePending" && block._key === image.id)).forEach((image, index) => payload.set(`image-${index}`, image.file));
      const response = await fetch("/api/blogs", { method: "POST", body: payload });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to submit your blog.");
      setMessage(data.message);
      formElement.reset();
      setTitle(""); setAuthor(""); setDescription("");
      setTagsText("");
      setBody([]);
      setSections([]);
      images.forEach(image => URL.revokeObjectURL(image.preview));
      setImages([]);
      setEditorKey(key => key + 1);
      setPreviewed(false);
      setPreviewOpen(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to submit your blog.");
      throw reason;
    } finally { setBusy(false); setCaptchaVersion(value => value + 1); }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendBlog(event.currentTarget).catch(() => {});
  }

  function addImage(file: File, id: string) {
    if (images.length >= 5) { setImageError("Add no more than five images."); return null; }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || !file.size || file.size > 2 * 1024 * 1024) {
      setImageError("Choose a JPEG, PNG, or WebP image smaller than 2 MB."); return null;
    }
    setImageError("");
    setPreviewed(false);
    const preview = URL.createObjectURL(file);
    setImages(current => [...current, { id, file, preview, alt: "", caption: "" }]);
    return preview;
  }

  function removeImage(id: string) {
    const image = images.find(item => item.id === id);
    if (image) URL.revokeObjectURL(image.preview);
    setPreviewed(false);
    setImages(current => current.filter(item => item.id !== id));
  }

  function openPreview(event: MouseEvent<HTMLButtonElement>) {
    const form = event.currentTarget.form;
    if (!form?.reportValidity()) return;
    if (sections.some(section => !section.title.trim() || textLength(section.body) === 0)) {
      setError("Add a title and content to each additional section, or remove any empty section.");
      return;
    }
    const parsedTags = tagsText.split(",").map(tag => tag.trim()).filter(Boolean);
    if (parsedTags.length > 5 || parsedTags.some(tag => tag.length > 40)) {
      setError("Use up to five tags, each no longer than 40 characters.");
      return;
    }
    if (bodyLength < 50) {
      setError("Blog content must be at least 50 characters before previewing.");
      return;
    }
    setError("");
    setPreviewed(true);
    setPreviewOpen(true);
  }

  const tags = tagsText.split(",").map(tag => tag.trim()).filter(Boolean);
  const fieldClass = "mt-2 w-full rounded-xl border border-border bg-input px-4 py-3 text-foreground placeholder:text-muted-foreground shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
  return (
    <form ref={formRef} onSubmit={submit} onInput={() => setPreviewed(false)} onChange={() => setPreviewed(false)} className="space-y-6" aria-describedby="submission-note">
      <p id="submission-note" className="rounded-xl border border-border bg-muted p-4 text-sm text-muted-foreground">Submissions are reviewed before publication. You can&apos;t edit or resubmit a blog after sending it.</p>
      <label className="block text-sm font-medium">Blog title<input className={fieldClass} name="title" value={title} onChange={event => setTitle(event.target.value)} required minLength={3} maxLength={120} /></label>
      <label className="block text-sm font-medium">Author name<input className={fieldClass} name="author" value={author} onChange={event => setAuthor(event.target.value)} required minLength={2} maxLength={80} autoComplete="name" /></label>
      <label className="block text-sm font-medium">Short description<textarea className={fieldClass} name="description" value={description} onChange={event => setDescription(event.target.value)} required minLength={10} maxLength={300} rows={3} /></label>
      <label className="block text-sm font-medium">Tags (optional)<input className={fieldClass} value={tagsText} onChange={event => setTagsText(event.target.value)} maxLength={180} placeholder="Separate up to 5 tags with commas" aria-describedby="blog-tags-help" /><span id="blog-tags-help" className="mt-2 block text-xs text-muted-foreground">For example: web development, Next.js, design</span></label>
      <div>
        <p id="blog-content-label" className="text-sm font-medium">Blog content</p>
      <RichTextEditor key={editorKey} onChange={updateBody} onImageAdd={addImage} onImageRemove={removeImage} />
        <p className="mt-2 text-right text-xs text-muted-foreground">{bodyLength.toLocaleString()} / 30,000 characters (minimum 50)</p>
      </div>
      <section aria-labelledby="additional-sections-label" className="space-y-4">
        <div>
          <h2 id="additional-sections-label" className="text-sm font-medium">Additional story sections</h2>
          <p className="mt-1 text-sm text-muted-foreground">For example: Features, My role, Challenges, or What I learned.</p>
        </div>
        {sections.length === 0 && <p className="rounded-lg border border-border px-4 py-3 text-center text-sm text-muted-foreground">No items</p>}
        {sections.map((section, index) => <fieldset key={section.id} className="space-y-3 rounded-xl border border-border bg-card p-4">
          <legend className="px-2 text-sm font-semibold">Section {index + 1}</legend>
          <div className="flex items-start gap-3">
            <label className="block flex-1 text-sm font-medium">Section title<input className={fieldClass} value={section.title} onChange={event => { setSections(current => current.map(item => item.id === section.id ? { ...item, title: event.target.value } : item)); setPreviewed(false); }} required maxLength={120} placeholder="e.g. What I learned" /></label>
            <button type="button" onClick={() => removeSection(section.id)} aria-label={`Remove section ${index + 1}`} className="mt-7 rounded-lg border border-border p-3 text-muted-foreground hover:bg-muted hover:text-destructive focus-visible:outline-2 focus-visible:outline-ring"><Trash2 aria-hidden="true" className="h-4 w-4" /></button>
          </div>
          <RichTextEditor key={`${editorKey}-${section.id}`} onChange={blocks => updateSectionBody(section.id, blocks)} onImageAdd={addImage} onImageRemove={removeImage} />
        </fieldset>)}
        <button type="button" onClick={addSection} className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"><Plus aria-hidden="true" className="h-4 w-4" />Add item</button>
      </section>
      <section aria-labelledby="blog-images-label" className="space-y-4">
        <div>
          <h2 id="blog-images-label" className="text-sm font-medium">Image descriptions</h2>
          <p className="mt-1 text-xs text-muted-foreground">Images stay where you insert them in the text. Add a description and optional caption for each one.</p>
        </div>
        {imageError && <p role="alert" className="text-sm text-destructive">{imageError}</p>}
        {images.map((image, index) => <div key={image.id} className="grid gap-4 rounded-xl border border-border bg-card p-4 sm:grid-cols-[160px_1fr]">
          <Image src={image.preview} alt={image.alt || "Image preview"} width={160} height={120} unoptimized className="h-32 w-full rounded-lg object-cover sm:w-40" />
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Image {index + 1}</p>
            <label className="block text-sm font-medium">Image description<input required maxLength={200} value={image.alt} onChange={event => setImages(current => current.map(item => item.id === image.id ? { ...item, alt: event.target.value } : item))} className={fieldClass} placeholder="Describe the image for screen readers" /></label>
            <label className="block text-sm font-medium">Caption (optional)<input maxLength={200} value={image.caption} onChange={event => setImages(current => current.map(item => item.id === image.id ? { ...item, caption: event.target.value } : item))} className={fieldClass} /></label>
          </div>
        </div>)}
      </section>
      <label className="hidden" aria-hidden="true">Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <label className="flex items-start gap-3 text-sm text-muted-foreground"><input className="mt-1 accent-brand" type="checkbox" name="rightsConfirmed" value="yes" required /><span>I confirm that I own or have permission to publish this writing and these images, and I agree they may be shown publicly if approved.</span></label>
      {siteKey && <><Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={() => setScriptReady(true)} /><div className="max-w-full overflow-x-auto"><div id="blog-captcha" /></div></>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {message && <p role="status" className="rounded-xl border border-success/30 bg-success/10 p-4 text-sm text-success">{message}</p>}
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" disabled={busy} onClick={openPreview} className="rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:bg-primary-hover disabled:cursor-wait disabled:opacity-60">Preview before submitting</button>
        {previewed && <p className="text-sm text-success">Preview reviewed. Any edits will require a new preview.</p>}
      </div>
      {previewOpen && <div className="fixed inset-0 z-[100100] overflow-y-auto bg-black/75 p-4 sm:p-8" role="presentation">
        <section role="dialog" aria-modal="true" aria-labelledby="blog-preview-title" className="mx-auto my-4 max-w-4xl rounded-2xl border border-border bg-card p-5 shadow-2xl sm:my-8 sm:p-8">
          <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">Reader view</p><h2 id="blog-preview-title" className="mt-2 text-2xl font-bold">Preview your blog</h2><p className="mt-2 text-sm text-muted-foreground">Check the full post before you submit it for approval.</p></div>
            <button type="button" onClick={() => setPreviewOpen(false)} className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted">Keep editing</button>
          </header>
          <article className="rounded-2xl border border-border bg-background p-5 sm:p-8">
            <p className="text-sm text-brand">Preview</p>
            <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">{title || "Untitled blog"}</h1>
            <p className="mt-3 text-sm text-muted-foreground">By {author || "Author"}</p>
            {tags.length > 0 && <ul aria-label="Blog tags" className="mt-4 flex flex-wrap gap-2">{tags.map(tag => <li key={tag} className="rounded-full border border-brand/25 bg-secondary px-3 py-1 text-xs text-secondary-foreground">{tag}</li>)}</ul>}
            <p className="mt-6 rounded-xl border border-border bg-card p-4 text-base leading-7">{description || "Description"}</p>
            <div className="mt-7"><BlogContent body={compiledBody} draftImages={images} /></div>
          </article>
          {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
          <footer className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <button type="button" onClick={() => setPreviewOpen(false)} className="rounded-xl border border-border px-5 py-3 font-medium hover:bg-muted">Edit blog</button>
            <FoldSend label="Looks good - submit for approval" pendingLabel="Submitting…" successLabel="Submitted" retryLabel="Try again" width={310} height={52} disabled={busy} validate={() => previewed && (formRef.current?.reportValidity() ?? false)} onSend={() => formRef.current ? sendBlog(formRef.current) : undefined} />
          </footer>
        </section>
      </div>}
    </form>
  );
}
