"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { Bold, Code2, Heading2, Heading3, ImagePlus, Italic, Link2, Link2Off, List, ListOrdered, Redo2, Strikethrough, Undo2, Underline, TextQuote } from "lucide-react";
import type { BlogContentBlock, BlogTextBlock } from "@/lib/blog-content";

function safeHref(value: string) {
  if (!value.trim()) return "";
  try {
    const url = new URL(value, window.location.href);
    return ["https:", "http:", "mailto:"].includes(url.protocol) ? url.href : "";
  } catch { return ""; }
}

function preAt(node: Node | null): HTMLPreElement | null {
  const element = node instanceof Element ? node : node?.parentElement;
  const pre = element?.closest("pre");
  return pre instanceof HTMLPreElement ? pre : null;
}

function makeBlock(element: Node, index: number, style: BlogTextBlock["style"] = "normal", listItem?: BlogTextBlock["listItem"], level = 1): BlogTextBlock {
  const spans: BlogTextBlock["children"] = [];
  const markDefs: BlogTextBlock["markDefs"] = [];
  function collect(node: Node, marks: string[] = []) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.textContent) spans.push({ _type: "span", _key: `s${index}-${spans.length}`, text: node.textContent, marks });
      return;
    }
    if (!(node instanceof HTMLElement) || ["SCRIPT", "STYLE", "IFRAME", "OBJECT", "UL", "OL", "FIGURE", "BUTTON", "IMG"].includes(node.tagName)) return;
    const nextMarks = [...marks];
    const decorator = node.tagName === "B" || node.tagName === "STRONG" ? "strong"
      : node.tagName === "I" || node.tagName === "EM" ? "em"
        : node.tagName === "U" ? "underline"
          : ["S", "STRIKE", "DEL"].includes(node.tagName) ? "strike-through"
            : node.tagName === "CODE" ? "code" : null;
    if (decorator && !nextMarks.includes(decorator)) nextMarks.push(decorator);
    if (node.tagName === "A") {
      const href = safeHref(node.getAttribute("href") || "");
      if (href) {
        const key = `link-${index}-${markDefs.length}`;
        markDefs.push({ _key: key, _type: "link", href });
        nextMarks.push(key);
      }
    }
    for (const child of Array.from(node.childNodes)) collect(child, nextMarks);
  }
  collect(element);
  const block: BlogTextBlock = {
    _type: "block", _key: `b${index}`, style,
    children: spans.length ? spans : [{ _type: "span", _key: `s${index}-0`, text: "", marks: [] }], markDefs,
  };
  if (listItem) { block.listItem = listItem; block.level = level; }
  return block;
}

function readEditor(root: HTMLElement): BlogContentBlock[] {
  const blocks: BlogContentBlock[] = [];
  function readList(list: HTMLElement, level: number) {
    const listItem: BlogTextBlock["listItem"] = list.tagName === "OL" ? "number" : "bullet";
    function readListContent(node: Node) {
      if (node instanceof HTMLElement && node.dataset.blogImageKey) { readNode(node); return; }
      if (node instanceof HTMLElement && ["UL", "OL"].includes(node.tagName)) return;
      if (node instanceof HTMLElement && node.querySelector("[data-blog-image-key]")) {
        Array.from(node.childNodes).forEach(readListContent);
        return;
      }
      if (node.nodeType === Node.TEXT_NODE && !node.textContent?.trim()) return;
      blocks.push(makeBlock(node, blocks.length, "normal", listItem, level));
    }
    for (const child of Array.from(list.children)) {
      if (child.tagName !== "LI") continue;
      if (child.querySelector("[data-blog-image-key]")) Array.from(child.childNodes).forEach(readListContent);
      else blocks.push(makeBlock(child, blocks.length, "normal", listItem, level));
      for (const nested of Array.from(child.children)) {
        if (nested instanceof HTMLElement && ["UL", "OL"].includes(nested.tagName)) readList(nested, level + 1);
      }
    }
  }
  function readNode(node: Node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.textContent?.trim()) blocks.push(makeBlock(node, blocks.length));
      return;
    }
    if (!(node instanceof HTMLElement) || ["SCRIPT", "STYLE", "IFRAME", "OBJECT"].includes(node.tagName)) return;
    if (node.tagName === "BR") return;
    const imageKey = node.dataset.blogImageKey;
    if (imageKey) { blocks.push({ _type: "blogImagePending", _key: imageKey }); return; }
    if (["UL", "OL"].includes(node.tagName)) { readList(node, 1); return; }
    if (node.tagName === "PRE" && !node.querySelector("[data-blog-image-key]")) {
      const code = node.innerText || node.textContent || "";
      if (code.trim()) blocks.push({ _type: "codeBlock", _key: `code-${blocks.length}`, code, language: "text" });
      return;
    }
    const hasImages = Boolean(node.querySelector("[data-blog-image-key]"));
    if (["H2", "H3", "BLOCKQUOTE"].includes(node.tagName) && !hasImages) {
      const style = node.tagName === "BLOCKQUOTE" ? "blockquote" : node.tagName.toLowerCase() as "h2" | "h3";
      blocks.push(makeBlock(node, blocks.length, style));
      return;
    }
    const children = Array.from(node.childNodes);
    const containsBlocks = children.some(child => child instanceof HTMLElement && (["P", "DIV", "H2", "H3", "UL", "OL", "BLOCKQUOTE", "PRE", "FIGURE"].includes(child.tagName) || child.hasAttribute("data-blog-image-key") || Boolean(child.querySelector("[data-blog-image-key]"))));
    if (containsBlocks) children.forEach(readNode);
    else blocks.push(makeBlock(node, blocks.length));
  }
  Array.from(root.childNodes).forEach(readNode);
  return blocks;
}

export default function RichTextEditor({ onChange, onImageAdd, onImageRemove }: {
  onChange: (blocks: BlogContentBlock[]) => void;
  onImageAdd: (file: File, id: string) => string | null;
  onImageRemove: (id: string) => void;
}) {
  const linkInputId = useId();
  const editorRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const savedRange = useRef<Range | null>(null);
  const savedSelectionText = useRef("");
  const linkInputRef = useRef<HTMLInputElement>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkError, setLinkError] = useState("");
  const [active, setActive] = useState({ bold: false, italic: false, underline: false, strike: false, heading2: false, heading3: false, quote: false, bullet: false, number: false, inlineCode: false, codeBlock: false, link: false });

  const refreshActive = useCallback(() => {
    const editor = editorRef.current;
    const selection = document.getSelection();
    if (!editor || !selection?.anchorNode || !editor.contains(selection.anchorNode)) return;
    const block = document.queryCommandValue("formatBlock").toLowerCase().replace(/[<>]/g, "");
    setActive({
      bold: document.queryCommandState("bold"), italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"), strike: document.queryCommandState("strikeThrough"),
      heading2: block === "h2", heading3: block === "h3", quote: block === "blockquote",
      bullet: document.queryCommandState("insertUnorderedList"), number: document.queryCommandState("insertOrderedList"),
      inlineCode: Boolean(selection.anchorNode.parentElement?.closest("code")), codeBlock: Boolean(preAt(selection.anchorNode)), link: Boolean(selection.anchorNode.parentElement?.closest("a")),
    });
  }, []);

  useEffect(() => {
    document.addEventListener("selectionchange", refreshActive);
    return () => document.removeEventListener("selectionchange", refreshActive);
  }, [refreshActive]);

  function commitEditor() {
    if (editorRef.current) onChange(readEditor(editorRef.current));
    refreshActive();
  }
  function run(command: string, value?: string) {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    commitEditor();
  }
  function exitCodeBlock() {
    const editor = editorRef.current;
    const selection = document.getSelection();
    const pre = preAt(selection?.anchorNode ?? null);
    if (!editor || !pre || !editor.contains(pre)) return;
    const paragraph = document.createElement("p");
    paragraph.append(document.createElement("br"));
    pre.after(paragraph);
    const range = document.createRange();
    range.setStart(paragraph, 0);
    range.collapse(true);
    selection?.removeAllRanges();
    selection?.addRange(range);
    savedRange.current = null;
    commitEditor();
  }
  function insertImage(file: File) {
    const id = crypto.randomUUID();
    const preview = onImageAdd(file, id);
    if (!preview) return;
    const editor = editorRef.current;
    if (!editor) { onImageRemove(id); return; }
    editor.focus();
    const selection = document.getSelection();
    let range = savedRange.current;
    if (!range || !editor.contains(range.startContainer)) {
      range = document.createRange();
      range.selectNodeContents(editor);
      range.collapse(false);
    }
    selection?.removeAllRanges();
    if (!range.collapsed) range.collapse(false);
    selection?.addRange(range);
    const figure = document.createElement("figure");
    figure.className = "blog-editor-image";
    figure.dataset.blogImageKey = id;
    figure.contentEditable = "false";
    const image = document.createElement("img");
    image.src = preview;
    image.alt = "Uploaded blog image";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Remove image";
    remove.setAttribute("aria-label", "Remove image from blog");
    remove.addEventListener("click", () => {
      figure.remove();
      onImageRemove(id);
      commitEditor();
    }, { once: true });
    figure.append(image, remove);
    range.insertNode(figure);
    const spacer = document.createElement("br");
    figure.after(spacer);
    const nextRange = document.createRange();
    nextRange.setStartAfter(spacer);
    nextRange.collapse(true);
    selection?.removeAllRanges();
    selection?.addRange(nextRange);
    savedRange.current = null;
    commitEditor();
  }
  function handleImageSelection(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) insertImage(file);
    event.target.value = "";
  }
  function rememberSelection() {
    const selection = document.getSelection();
    const selectedInEditor = Boolean(selection?.anchorNode && editorRef.current?.contains(selection.anchorNode));
    savedRange.current = selectedInEditor && selection?.rangeCount ? selection.getRangeAt(0).cloneRange() : null;
    savedSelectionText.current = savedRange.current ? selection?.toString() || "" : "";
  }
  function openLink() {
    rememberSelection();
    setLinkError(""); setLinkUrl(""); setLinkOpen(true);
    window.setTimeout(() => linkInputRef.current?.focus(), 0);
  }
  function applyLink() {
    const href = safeHref(linkUrl.trim());
    if (!href) { setLinkError("Enter a valid http, https, or email link."); return; }
    if (!savedRange.current || !savedSelectionText.current) { setLinkError("Select text in your blog first, then add a link."); return; }
    const editor = editorRef.current;
    const selection = document.getSelection();
    editor?.focus();
    if (selection && savedRange.current) { selection.removeAllRanges(); selection.addRange(savedRange.current); }
    document.execCommand("createLink", false, href);
    commitEditor(); setLinkOpen(false); savedRange.current = null; savedSelectionText.current = "";
  }
  function insertInlineCode() {
    const selection = document.getSelection();
    const selected = selection?.toString();
    if (!selected) return;
    const escaped = selected.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[char] || char);
    editorRef.current?.focus();
    document.execCommand("insertHTML", false, `<code>${escaped}</code>`);
    commitEditor();
  }
  const toolbarButton = (selected = false) => `inline-flex h-9 w-9 items-center justify-center rounded-lg transition focus-visible:outline-2 focus-visible:outline-ring ${selected ? "bg-primary/15 text-brand ring-1 ring-brand/30" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`;
  return <div className="mt-2 overflow-hidden rounded-xl border border-border bg-card shadow-sm focus-within:ring-2 focus-within:ring-ring/50">
    <div role="toolbar" aria-label="Blog formatting" className="flex flex-wrap gap-1 border-b border-border bg-muted/60 p-2">
      <button type="button" title="Bold" aria-label="Bold" aria-pressed={active.bold} className={toolbarButton(active.bold)} onMouseDown={event => event.preventDefault()} onClick={() => run("bold")}><Bold className="h-4 w-4" /></button>
      <button type="button" title="Italic" aria-label="Italic" aria-pressed={active.italic} className={toolbarButton(active.italic)} onMouseDown={event => event.preventDefault()} onClick={() => run("italic")}><Italic className="h-4 w-4" /></button>
      <button type="button" title="Underline" aria-label="Underline" aria-pressed={active.underline} className={toolbarButton(active.underline)} onMouseDown={event => event.preventDefault()} onClick={() => run("underline")}><Underline className="h-4 w-4" /></button>
      <button type="button" title="Strikethrough" aria-label="Strikethrough" aria-pressed={active.strike} className={toolbarButton(active.strike)} onMouseDown={event => event.preventDefault()} onClick={() => run("strikeThrough")}><Strikethrough className="h-4 w-4" /></button>
      <span aria-hidden="true" className="mx-1 my-1 w-px bg-border" />
      <button type="button" title={active.heading2 ? "Normal text" : "Heading 2"} aria-label={active.heading2 ? "Normal text" : "Heading 2"} aria-pressed={active.heading2} className={toolbarButton(active.heading2)} onMouseDown={event => event.preventDefault()} onClick={() => run("formatBlock", active.heading2 ? "<p>" : "<h2>")}><Heading2 className="h-4 w-4" /></button>
      <button type="button" title={active.heading3 ? "Normal text" : "Heading 3"} aria-label={active.heading3 ? "Normal text" : "Heading 3"} aria-pressed={active.heading3} className={toolbarButton(active.heading3)} onMouseDown={event => event.preventDefault()} onClick={() => run("formatBlock", active.heading3 ? "<p>" : "<h3>")}><Heading3 className="h-4 w-4" /></button>
      <button type="button" title="Quote" aria-label="Quote" aria-pressed={active.quote} className={toolbarButton(active.quote)} onMouseDown={event => event.preventDefault()} onClick={() => run("formatBlock", active.quote ? "<p>" : "<blockquote>")}><TextQuote className="h-4 w-4" /></button>
      <button type="button" title="Inline code" aria-label="Inline code" aria-pressed={active.inlineCode} className={toolbarButton(active.inlineCode)} onMouseDown={event => event.preventDefault()} onClick={insertInlineCode}><Code2 className="h-4 w-4" /></button>
      <button type="button" title={active.codeBlock ? "Exit code block" : "Code block"} aria-label={active.codeBlock ? "Exit code block" : "Code block"} aria-pressed={active.codeBlock} className={toolbarButton(active.codeBlock)} onMouseDown={event => event.preventDefault()} onClick={() => preAt(document.getSelection()?.anchorNode ?? null) ? exitCodeBlock() : run("formatBlock", "<pre>")}><span className="font-mono text-xs">{`</>`}</span></button>
      <span aria-hidden="true" className="mx-1 my-1 w-px bg-border" />
      <button type="button" title="Bulleted list" aria-label="Bulleted list" aria-pressed={active.bullet} className={toolbarButton(active.bullet)} onMouseDown={event => event.preventDefault()} onClick={() => run("insertUnorderedList")}><List className="h-4 w-4" /></button>
      <button type="button" title="Numbered list" aria-label="Numbered list" aria-pressed={active.number} className={toolbarButton(active.number)} onMouseDown={event => event.preventDefault()} onClick={() => run("insertOrderedList")}><ListOrdered className="h-4 w-4" /></button>
      <button type="button" title={active.link ? "Remove link" : "Add link"} aria-label={active.link ? "Remove link" : "Add link"} aria-pressed={active.link} className={toolbarButton(active.link)} onMouseDown={event => { event.preventDefault(); rememberSelection(); }} onClick={() => active.link ? run("unlink") : openLink()}>{active.link ? <Link2Off className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}</button>
      <button type="button" title="Insert image at cursor" aria-label="Insert image at cursor" className={toolbarButton()} onMouseDown={event => { event.preventDefault(); rememberSelection(); }} onClick={() => imageInputRef.current?.click()}><ImagePlus className="h-4 w-4" /></button>
      <input ref={imageInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" aria-label="Choose an image to insert" onChange={handleImageSelection} />
      <span aria-hidden="true" className="mx-1 my-1 w-px bg-border" />
      <button type="button" title="Undo" aria-label="Undo" className={toolbarButton()} onMouseDown={event => event.preventDefault()} onClick={() => run("undo")}><Undo2 className="h-4 w-4" /></button>
      <button type="button" title="Redo" aria-label="Redo" className={toolbarButton()} onMouseDown={event => event.preventDefault()} onClick={() => run("redo")}><Redo2 className="h-4 w-4" /></button>
    </div>
    {linkOpen && <div className="flex flex-wrap items-center gap-2 border-b border-border bg-card p-3">
      <label htmlFor={linkInputId} className="sr-only">Link URL</label>
      <input ref={linkInputRef} id={linkInputId} type="text" value={linkUrl} onChange={event => setLinkUrl(event.target.value)} onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); applyLink(); } }} placeholder="https://example.com" className="min-w-0 flex-1 rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground" />
      <button type="button" onClick={applyLink} className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">Apply link</button>
      <button type="button" className="rounded-lg px-3 py-2 text-sm hover:bg-muted" onClick={() => setLinkOpen(false)}>Cancel</button>
      {linkError && <p role="alert" className="w-full text-sm text-destructive">{linkError}</p>}
    </div>}
    <div ref={editorRef} contentEditable suppressContentEditableWarning role="textbox" aria-labelledby="blog-content-label" aria-multiline="true" data-placeholder="Write your blog here..." className="blog-editor min-h-64 max-h-[32rem] overflow-y-auto bg-input px-4 py-3 text-base leading-7 text-foreground outline-none" onInput={commitEditor} onKeyUp={refreshActive} onMouseUp={refreshActive} />
    <div className="border-t border-border px-4 py-2 text-xs text-muted-foreground">Select text to format. Use the image button to insert an image at the cursor.</div>
  </div>;
}
