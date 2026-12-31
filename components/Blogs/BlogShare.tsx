"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

async function copyText(value: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const field = document.createElement("textarea");
  field.value = value;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.append(field);
  field.select();
  const copied = document.execCommand("copy");
  field.remove();
  if (!copied) throw new Error("Copy is unavailable in this browser.");
}

export default function BlogShare() {
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    try {
      await copyText(window.location.href);
      setCopied(true);
      setNotice("Blog link copied.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setNotice("Could not copy the link. You can copy it from your browser address bar.");
    }
  }

  async function shareBlog() {
    if (!navigator.share) {
      await copyLink();
      return;
    }
    try {
      await navigator.share({ url: window.location.href });
      setNotice("Blog shared.");
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      await copyLink();
    }
  }

  return <div className="flex flex-wrap items-center gap-3">
    <button type="button" onClick={shareBlog} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
      <Share2 aria-hidden="true" className="h-4 w-4" /> Share blog
    </button>
    <button type="button" onClick={copyLink} className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-semibold text-card-foreground transition hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
      {copied ? <Check aria-hidden="true" className="h-4 w-4" /> : <Copy aria-hidden="true" className="h-4 w-4" />}
      {copied ? "Copied" : "Copy link"}
    </button>
    <span className="sr-only" role="status" aria-live="polite">{notice}</span>
  </div>;
}
